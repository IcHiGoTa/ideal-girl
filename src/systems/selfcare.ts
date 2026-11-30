// Уход за собой и саморазвитие: телосложение, стиль, ухоженность, гардероб, обаяние, ум
import { S, UI, save, log } from '../core/state';
import { spend, grow, after } from '../core/logic';
import { BODY, MSTYLE, bodyIdx } from '../data/profile';
import { WEAR } from '../data/career';
import { renderGame } from '../ui/game';
import { jealous } from './yandere';
import { GUY_HAIR, GUY_HAIRC, BEARD, HAIRCUT_PRICE, DYE_PRICE, tasteOf, styleTaste } from '../data/guy';
import { COST, DAY_END, type CostKey } from '../data/config';
import { herSay } from './phone';
import { G } from '../core/state';

export const SELF_PRICE = { gym: 20, cardio: 0, barber: 60, skin: 30, read: 0, party: 40 } as const;
export const WARDROBE_PRICE = 200;

/** Открыть вкладку «Ты» */
export function openSelf() { UI.tab = 'me'; renderGame(); }

export function selfAct(k: keyof typeof SELF_PRICE) {
  const m = S.me, cost = SELF_PRICE[k];
  if (S.money < cost || !spend(k)) return; S.money -= cost;
  if (k === 'gym') { m.fit = Math.min(100, m.fit + 7); log(`🏋️ Спортзал: телосложение ${m.fit}/100 (${BODY[bodyIdx(m.fit)]})`); }
  if (k === 'cardio') { m.fit = Math.max(0, m.fit - 7); log(`🏃 Бег и диета: телосложение ${m.fit}/100 (${BODY[bodyIdx(m.fit)]})`); }
  if (k === 'barber') { m.groom = Math.min(100, m.groom + 35); log(`💈 Барбершоп: ухоженность ${m.groom}%`); }
  if (k === 'skin') { m.groom = Math.min(100, m.groom + 15); log(`🧴 Уход: ухоженность ${m.groom}%`); }
  if (k === 'read') { grow('mind', 0.5); log('📖 Вечер с книгой: ум растёт'); }
  if (k === 'party') { grow('charm', 0.6); log('🎤 Тусовка и стендап: обаяние растёт'); jealous(15, 'тусовался без неё'); if (S.phase !== 'game') return; }
  save(); after();
}

/* --- образ: причёска, цвет волос, борода, гардероб --- */
type Look = { hair: string; hairC: string; beard: string; style: string };
type Seen = Partial<Look>;
/** Черновик образа: сначала примеряешь (бесплатно), потом подтверждаешь */
export const lookDraft = (): Look => ({ hair: S.me.hair, hairC: S.me.hairC, beard: S.me.beard, style: S.me.style, ...UI.look });
/** Что меняется, сколько стоит и какие походы нужны (барбершоп, магазин) */
export function lookCost(d = lookDraft()) {
  const hair = d.hair !== S.me.hair, color = d.hairC !== S.me.hairC, style = d.style !== S.me.style;
  const keys: CostKey[] = [...(hair || color ? ['barber' as CostKey] : []), ...(style ? ['wardrobe' as CostKey] : [])];
  const energy = keys.reduce((a, k) => a + COST[k][0], 0), hours = keys.reduce((a, k) => a + COST[k][1], 0);
  return {
    hair, color, style, beard: d.beard !== S.me.beard, keys, energy, hours,
    money: (hair ? HAIRCUT_PRICE : 0) + (color ? DYE_PRICE : 0) + (style ? WARDROBE_PRICE : 0),
    why: S.energy < energy ? 'не хватает ⚡' : S.hour + hours > DAY_END ? 'поздно — ложись спать' : '',
  };
}
export function tryLook(kind: keyof Look, k: string) {
  if (kind === 'hair' && !GUY_HAIR[k] || kind === 'hairC' && !GUY_HAIRC[k] || kind === 'beard' && !BEARD[k] || kind === 'style' && !MSTYLE[k]) return;
  UI.look = { ...lookDraft(), [kind]: k }; renderGame();
}
export function resetLook() { UI.look = null; renderGame(); }
/** Подтвердить примерку: стрижка и покраска — один поход в барбершоп, одежда — в магазин; борода — бесплатно, но отрастает */
export function applyLook() {
  const d = lookDraft(), c = lookCost(d);
  if (!c.hair && !c.color && !c.beard && !c.style) return;
  if (S.money < c.money || c.why) return;
  c.keys.forEach(k => spend(k));
  S.money -= c.money;
  const m = S.me;
  if (c.hair) { m.hair = d.hair; m.groom = Math.min(100, m.groom + 10); log(`💇 Новая причёска: ${GUY_HAIR[d.hair]}`); }
  if (c.color) { m.hairC = d.hairC; log(`🎨 Ты покрасил волосы: ${GUY_HAIRC[d.hairC].n.toLowerCase()}`); }
  if (c.style) { m.style = d.style; log(`👕 Новый гардероб: ${MSTYLE[d.style]}`); }
  if (c.beard) {
    m.beard = d.beard; m.beardFrom = S.day;
    log(d.beard === 'none' ? '🪒 Ты гладко побрился' : `🧔 Ты решил отрастить: ${BEARD[d.beard].n.toLowerCase()} (${BEARD[d.beard].days} дн.)`);
  }
  // она заметит: стрижку, покраску, одежду и бритьё — сразу; бороду и усы — когда отрастут
  const seen: Seen = {};
  if (c.hair) seen.hair = d.hair;
  if (c.color) seen.hairC = d.hairC;
  if (c.style) seen.style = d.style;
  if (c.beard && d.beard === 'none') seen.beard = 'none';
  UI.look = null;
  if (Object.keys(seen).length) lookReact(seen);
  save();
  if (c.keys.length) after(); else renderGame();
}
/** Её реакция в телефоне на твой новый образ — по её вкусу */
export function lookReact(seen: Seen) {
  const g = G(); if (!g) return;
  const st = g.likes.style;
  const parts: string[] = [];
  let score = 0;
  if (seen.hair) { score += tasteOf(st, seen.hair); parts.push(seen.hair === 'bald' ? 'ты побрился налысо' : `новая причёска — ${GUY_HAIR[seen.hair].toLowerCase()}`); }
  if (seen.hairC) { score += tasteOf(st, seen.hairC); parts.push(`волосы теперь ${GUY_HAIRC[seen.hairC].n.toLowerCase()}`); }
  if (seen.style) { score += styleTaste(st, seen.style); parts.push(`новый стиль — ${MSTYLE[seen.style].toLowerCase()}`); }
  if (seen.beard) { score += tasteOf(st, seen.beard); parts.push(seen.beard === 'none' ? 'ты гладко побрился' : `у тебя ${BEARD[seen.beard].n.toLowerCase()}`); }
  const what = parts.join(', ');
  if (score > 0) {
    herSay(`Ого, ${what}! 😍 Тебе так идёт, я прям залипла`, [
      { l: 'Старался для тебя 😏', rel: 5, tone: 'flirt', say: 'Засчитано 💕 Теперь не налюбуюсь' },
      { l: 'Да так, захотелось перемен', rel: 3, tone: 'calm', say: 'Перемены тебе к лицу!' }]);
  } else if (score < 0) {
    herSay(`Эээ... ${what}? 😬 Скажи, что это шутка`, [
      { l: 'Не нравится? Могу вернуть как было', rel: 1, tone: 'care', say: 'Было бы неплохо 🙈 Но ты всё равно милый' },
      { l: 'Мне нравится, привыкай', rel: -3, tone: 'cold', say: 'Хмф. Посмотрим, сколько я выдержу.' },
      { l: 'Я ради тебя старался... 😔', rel: 0, tone: 'joke', say: 'Ой, ну ладно, не дуйся. Просто непривычно' }]);
  } else {
    herSay(`Хм, ${what}? Непривычно... но вроде ничего 🙂`, [
      { l: 'Тебе нравится?', rel: 2, tone: 'care', say: 'Мне надо привыкнуть. Но ты — это ты 😊' },
      { l: 'Главное, что мне нравится', rel: -1, tone: 'cold', say: 'Ну да, конечно...' }]);
  }
  log(`📱 ${g.name} заметила твой новый образ`, 'i');
}

/** Утром: если борода или усы как раз отросли — она заметит */
export function beardGrownCheck() {
  const m = S.me, b = BEARD[m.beard];
  if (b && b.days > 1 && S.day - m.beardFrom === b.days) lookReact({ beard: m.beard });
}

/** Купить вещи подороже: гардероб даёт до +2 к внешности */
export function wearUp() {
  const w = WEAR[S.me.wear];
  if (!w || !w.price || S.money < w.price || !spend('shop')) return;
  S.money -= w.price; S.me.wear++;
  log(`🛍️ Гардероб обновлён: «${WEAR[S.me.wear].n}» — внешность растёт`, 'g'); save(); after();
}
