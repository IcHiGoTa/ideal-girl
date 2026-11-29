// Ядро правил: шансы, отношения, совместимость, этапы
import { S, G, save, log } from './state';
import { clamp, pick } from './util';
import { MAX_ENERGY, DAY_MS, MAX_REL } from '../data/config';
import { APPEAR, AGES } from '../data/appearance';
import { BODY, MSTYLE, SECRETS, FACTS, bodyIdx } from '../data/profile';
import { tier, QUOTES, STYLEQ, DREAMS } from '../data/relationship';
import { STAGES } from '../data/tasks';
import type { Girl, StatId } from '../types';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from '../systems/lifecycle';

export function inAge(g: Girl, k: string) { const r = AGES[k].r; return g.age >= r[0] && g.age <= r[1]; }

/** Насколько девушка совпадает с твоими предпочтениями */
export function matchInfo() {
  let tot = 0, ok = 0;
  for (const k in APPEAR) { if (S.prefs[k] !== 'any') { tot++; if (G().app[k] === S.prefs[k]) ok++; } }
  if (S.prefs.age && S.prefs.age !== 'any') { tot++; if (inAge(G(), S.prefs.age)) ok++; }
  return { tot, ok, pct: tot ? ok / tot : 1 };
}

/** Совместимость тебя с её типажом: 0..1 */
export function compat() {
  const g = G(), m = S.me;
  const body = 1 - Math.abs(bodyIdx(m.fit) - g.likes.body) / 3;
  const style = m.style === g.likes.style ? 1 : 0.3;
  return body * 0.4 + style * 0.3 + (m.groom / 100) * 0.3;
}
export const compatMod = () => Math.round((compat() - 0.5) * 24);

export function chance(stat: StatId, mod: number) {
  const g = G();
  return clamp(Math.round(30 + g.stats[stat] * 1.6 + g.rel * 0.12 + mod + compatMod()), 5, 95);
}

/** Изменить отношения. Плюс усиливается характером и совместимостью. Возвращает фактическое изменение. */
export function addRel(x: number) {
  const g = G();
  if (x > 0) x = Math.round(x * (1 + g.stats.char / 90) * (0.8 + compat() * 0.4));
  g.rel = clamp(g.rel + x, 0, MAX_REL);
  return x;
}

export function factVal(f: string) {
  const g = G();
  if (f === 'type') return `${BODY[g.likes.body]}, стиль «${MSTYLE[g.likes.style]}»`;
  if (f === 'secret') return SECRETS.find(s => s.id === g.secret).t;
  return g[f as 'music'];
}
/** Открыть факт из анкеты. Возвращает HTML-строку для окна (или пустую). */
export function learn(f: string | undefined, src?: string) {
  const g = G(); if (!f || g.known[f]) return '';
  g.known[f] = true;
  log(`📝 ${src ? src + ': ' : ''}${FACTS[f]} — ${factVal(f)}`, 'i');
  return `<p class="center">📝 Ты узнал: <b>${FACTS[f]}</b> — ${factVal(f)}</p>`;
}

export function newQuote() {
  const g = G(); const t = tier(g.rel); let q = pick(QUOTES[t]);
  if (t >= 2 && Math.random() < .35) q = STYLEQ[g.app.style];
  else if (t >= 1 && Math.random() < .3) q = pick([`Весь день сегодня — ${g.hobby}. Обожаю!`, `Ты когда-нибудь пробовал ${g.hobby}?`, 'Мне сегодня так хочется чего-нибудь вкусного...']);
  S.quote = q;
}

/** Потратить 1 энергию. Первая трата запускает 24-часовой таймер. */
export function useEnergy() {
  if (S.energy <= 0) return false;
  if (S.energy === MAX_ENERGY && !S.resetAt) S.resetAt = Date.now() + DAY_MS;
  S.energy--; return true;
}

/** Вызывается после каждого действия */
export function after() {
  if (G().rel <= 0) return breakup(false);
  checkStage(); newQuote(); save(); renderGame();
}

export function checkStage() {
  const g = G(), st = STAGES[g.stage];
  if (g.stage < 5 && st.tasks.every(t => g.done[t]) && g.rel >= st.need) {
    g.stage++; S.points += 2;
    log(`Новый этап отношений: «${STAGES[g.stage].name}»! +2 ⭐`, 'g');
    let extra = '';
    if (g.stage === 1) {
      const d = dream();
      extra = `<p>💭 ${g.name} поделилась своей мечтой: <b>${d.name}</b>. Помоги её исполнить!</p><p>👥 Теперь ты можешь общаться со всеми её друзьями.</p>`;
      log(`Мечта ${g.name}: ${d.name}`, 'g');
    }
    setTimeout(() => modal(`<div class="res">🎉</div><h3 class="center">Новый этап: ${STAGES[g.stage].name}</h3><p class="center">Ваши отношения вышли на новый уровень. +2 ⭐ очка прокачки.</p>${extra}<button class="btn big" onclick="closeModal()">Отлично</button>`), 50);
  }
}

export const dream = () => DREAMS.find(d => d.id === G().dream.id);
export const dreamChance = (s: { stat: StatId }) => clamp(Math.round(40 + G().stats[s.stat] * 1.6 + G().rel * 0.15 + compatMod()), 5, 95);
export const changeChance = () => { const g = G(); return clamp(Math.round(5 + g.rel * 0.5 + g.stats.look * 0.3), 5, 95); };
export const friendsAvail = () => { const g = G(); return g.stage >= 1 ? g.friends : g.friends.filter(f => f.role === 'Лучшая подруга'); };
