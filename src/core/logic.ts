// Ядро правил: шансы, отношения, совместимость, этапы, энергия и время
import { S, G, save, log } from './state';
import { clamp, pick } from './util';
import { MAX_ENERGY, ENERGY_MS, MAX_REL, DAY_END, COST, type CostKey } from '../data/config';
import { APPEAR, AGES } from '../data/appearance';
import { BODY, MSTYLE, SECRETS, FACTS, bodyIdx } from '../data/profile';
import { tier, QUOTES, STYLEQ, DREAMS } from '../data/relationship';
import { STAGES } from '../data/tasks';
import { MOODS } from '../data/moods';
import { JOBS, RANKS, rankOf, MYSTAT, REL_FRIEND } from '../data/career';
import { DIFF, DIFF_QUOTES } from '../data/difficulty';
import type { Girl, StatId, MyStat } from '../types';
import { unlock } from '../systems/meta';
import { tip } from '../systems/tutorial';
import { scene, STAGE_SCENE } from '../ui/scenes';
import { ageQuote } from '../data/voice';
import { modal, toast } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from '../systems/lifecycle';
import { advance } from '../systems/day';
import { checkAch } from '../systems/meta';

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

/* --- опыт парня --- */
export const rank = () => rankOf(S.xp);
export const rankBonus = () => rank() * 2;
export function gainXp(n: number) {
  const before = rank(); S.xp += n;
  const r = rank();
  if (r > before) { log(`${RANKS[r].ic} Новый ранг: «${RANKS[r].n}»! ${RANKS[r].perk}`, 'g'); toast(`${RANKS[r].ic} Новый ранг: <b>${RANKS[r].n}</b>`); }
}

/** Общий бонус к шансам: её настроение и твой опыт */
export const sideMod = () => MOODS[G().mood].mod + rankBonus();

export function chance(stat: StatId, mod: number) {
  const g = G();
  return clamp(Math.round(30 + g.stats[stat] * 1.6 + g.rel * 0.12 + mod + compatMod() + sideMod()), 5, 95);
}

/* --- твои характеристики (из 10) --- */
export const diff = () => DIFF[S.diff || 'normal'];
export function myStat(k: MyStat) {
  const m = S.me;
  if (k === 'look') return clamp(Math.round(1 + m.groom / 100 * 4 + m.fit / 100 * 3 + m.wear), 1, 10);
  return clamp(Math.floor(m[k]), 1, 10);
}
/** Прокачать обаяние или ум (дробно; на новой целой единице — уведомление) */
export function grow(k: 'charm' | 'mind', d: number) {
  const before = Math.floor(S.me[k]);
  S.me[k] = Math.min(10, S.me[k] + d);
  if (Math.floor(S.me[k]) > before) { const s = MYSTAT[k]; toast(`${s.ic} ${s.n}: <b>${Math.floor(S.me[k])}/10</b>`); log(`${s.ic} ${s.n} выросло до ${Math.floor(S.me[k])}/10`, 'g'); }
}
/** Её требования, до которых ты не дотягиваешь */
export const unmetWants = () => Object.entries(G().wants || {}).filter(([k, v]) => myStat(k as MyStat) < v) as [MyStat, number][];
export const relCap = () => unmetWants().length ? REL_FRIEND : MAX_REL;

/** Изменить отношения. Плюс усиливается характером, совместимостью и сложностью;
 *  но если ты не дотягиваешь до её ожиданий — выше дружбы не поднимется. Возвращает фактическое изменение. */
export function addRel(x: number) {
  const g = G(), D = diff();
  if (x > 0) x = Math.round(x * (1 + g.stats.char / 90) * (0.8 + compat() * 0.4) * D.gain);
  else if (x < 0) x = Math.round(x * D.loss);
  const before = g.rel;
  if (x > 0) {
    const cap = relCap();
    const next = Math.min(before + x, Math.max(cap, before));
    if (next < before + x && before + x > cap && !S.cnt.fz) {
      S.cnt.fz = 1; unlock('friendzone');
      log(`🧊 Френдзона: ${g.name} видит в тебе друга. Пока ты не дотянешь до её ожиданий, дальше ${REL_FRIEND}% не пойдёт`, 'b');
      toast(`🧊 Френдзона! Ей чего-то в тебе не хватает — загляни во вкладку «Ты»`);
      tip('friendzone');
    }
    g.rel = clamp(next, 0, MAX_REL);
  } else g.rel = clamp(before + x, 0, MAX_REL);
  return g.rel - before;
}

/** Цены растут вместе с её запросами */
export const price = (cost: number) => Math.round(cost * (1 + (S.girl ? G().demand : 0) * 0.15));

export function factVal(f: string) {
  const g = G();
  if (f === 'type') return `${BODY[g.likes.body]}, стиль «${MSTYLE[g.likes.style]}»`;
  if (f === 'secret') return SECRETS.find(s => s.id === g.secret).t;
  if (f === 'demand') return g.demand <= 0 ? 'неприхотлива, работа парня не важна' : `ждёт парня не ниже, чем «${JOBS[g.demand].n}»`;
  if (f === 'wants') { const w = Object.entries(g.wants || {}); return w.length ? w.map(([k, v]) => `${MYSTAT[k].ic} ${MYSTAT[k].n.toLowerCase()} от ${v}/10`).join(', ') : 'любит тебя таким, какой ты есть'; }
  if (f === 'bday') { const d = g.bday - S.day; return d > 0 ? `день ${g.bday} (через ${d} дн.)` : d === 0 ? 'сегодня!' : `был в день ${g.bday}`; }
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
  if (g.mood === 'angry' && Math.random() < .5) q = pick(['Не трогай меня сейчас.', 'Всё нормально. Просто отстань.', 'Угу.']);
  else if (g.mood === 'tired' && Math.random() < .5) q = pick(['Я так хочу спать...', 'Давай сегодня без приключений?', 'Сил нет вообще.']);
  else if (g.mood === 'sad' && Math.random() < .5) q = pick(['Обнимешь меня?..', 'Мне как-то грустно сегодня.', 'Побудь со мной.']);
  else if (t >= 2 && Math.random() < .35) q = STYLEQ[g.app.style];
  else if (t >= 1 && Math.random() < .3) q = pick([`Весь день сегодня — ${g.hobby}. Обожаю!`, `Ты когда-нибудь пробовал ${g.hobby}?`, 'Мне сегодня так хочется чего-нибудь вкусного...']);
  // характер по сложности: цундэрэ огрызается, яндэрэ пугает
  if (Math.random() < .4) q = ageQuote(g, t);   // голос по возрасту
  const dq = DIFF_QUOTES[S.diff];
  if (dq && Math.random() < .6) q = pick(dq[t]);
  S.quote = q;
}

/* --- энергия и время --- */
/** Потратить энергию. Пока энергия неполная, каждый час восстанавливается 1. */
export function useEnergy(n = 1) {
  if (S.energy < n) return false;
  if (S.energy >= MAX_ENERGY || !S.regenAt) S.regenAt = Date.now() + ENERGY_MS;
  S.energy -= n; return true;
}
/** Хватает ли энергии и времени до полуночи */
export const canDo = (k: CostKey) => S.energy >= COST[k][0] && S.hour + COST[k][1] <= DAY_END;
/** Почему нельзя (для подписи кнопки) */
export const whyNot = (k: CostKey) => S.energy < COST[k][0] ? 'не хватает ⚡' : S.hour + COST[k][1] > DAY_END ? 'поздно — ложись спать' : '';
/** Подпись стоимости: «2⚡ · 3ч» */
export const costTag = (k: CostKey) => `${COST[k][0]}⚡ · ${COST[k][1]}ч`;
/** Списать энергию и промотать время. false — нельзя. */
export function spend(k: CostKey) {
  if (!canDo(k)) return false;
  useEnergy(COST[k][0]); advance(COST[k][1]);
  return true;
}

/** Вызывается после каждого действия */
export function after() {
  if (G().rel <= 0) return breakup(false);
  checkStage(); newQuote(); checkAch(); save(); renderGame();
}

export function checkStage() {
  const g = G(), st = STAGES[g.stage];
  if (g.stage < 5 && st.tasks.every(t => g.done[t]) && g.rel >= st.need) {
    g.stage++; S.points += 2; gainXp(8);
    log(`Новый этап отношений: «${STAGES[g.stage].name}»! +2 ⭐`, 'g');
    let extra = '';
    if (g.stage === 1) {
      const d = dream();
      extra = `<p>💭 ${g.name} поделилась своей мечтой: <b>${d.name}</b>. Помоги её исполнить!</p><p>👥 Теперь ты можешь общаться со всеми её друзьями.</p>`;
      log(`Мечта ${g.name}: ${d.name}`, 'g');
    }
    setTimeout(() => modal(`${scene(STAGE_SCENE[g.stage])}<h3 class="center">Новый этап: ${STAGES[g.stage].name}</h3><p class="center">Ваши отношения вышли на новый уровень. +2 ⭐ очка прокачки.</p>${extra}<button class="btn big" onclick="closeModal()">Отлично</button>`), 50);
  }
}

export const dream = () => DREAMS.find(d => d.id === G().dream.id);
export const dreamChance = (s: { stat: StatId }) => clamp(Math.round(40 + G().stats[s.stat] * 1.6 + G().rel * 0.15 + compatMod() + sideMod()), 5, 95);
export const changeChance = () => { const g = G(); return clamp(Math.round(5 + g.rel * 0.5 + g.stats.look * 0.3 + MOODS[g.mood].mod), 5, 95); };
export const friendsAvail = () => { const g = G(); return g.stage >= 1 ? g.friends : g.friends.filter(f => f.role === 'Лучшая подруга'); };
