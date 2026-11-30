// Уход за собой и саморазвитие: телосложение, стиль, ухоженность, гардероб, обаяние, ум
import { S, UI, save, log } from '../core/state';
import { spend, grow, after } from '../core/logic';
import { BODY, MSTYLE, bodyIdx } from '../data/profile';
import { WEAR } from '../data/career';
import { renderGame } from '../ui/game';
import { jealous } from './yandere';
import { GUY_HAIR, GUY_HAIRC, BEARD, HAIRCUT_PRICE, DYE_PRICE } from '../data/guy';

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

export function selfStyle(k: string) {
  if (S.money < WARDROBE_PRICE || S.me.style === k || !spend('wardrobe')) return;
  S.money -= WARDROBE_PRICE; S.me.style = k;
  log(`👕 Новый гардероб: ${MSTYLE[k]}`); save(); after();
}

/* --- образ: причёска, цвет волос, борода --- */
/** Черновик образа: сначала примеряешь (бесплатно), потом подтверждаешь */
export const lookDraft = () => UI.look || { hair: S.me.hair, hairC: S.me.hairC, beard: S.me.beard };
/** Сколько стоит черновик: деньги и нужен ли поход в барбершоп */
export function lookCost(d = lookDraft()) {
  const hair = d.hair !== S.me.hair, color = d.hairC !== S.me.hairC;
  return { hair, color, beard: d.beard !== S.me.beard, money: (hair ? HAIRCUT_PRICE : 0) + (color ? DYE_PRICE : 0) };
}
export function tryLook(kind: 'hair' | 'hairC' | 'beard', k: string) {
  if (kind === 'hair' && !GUY_HAIR[k] || kind === 'hairC' && !GUY_HAIRC[k] || kind === 'beard' && !BEARD[k]) return;
  UI.look = { ...lookDraft(), [kind]: k }; renderGame();
}
export function resetLook() { UI.look = null; renderGame(); }
/** Подтвердить примерку: стрижка и покраска — один поход в барбершоп; борода — бесплатно, но отрастает */
export function applyLook() {
  const d = lookDraft(), c = lookCost(d);
  if (!c.hair && !c.color && !c.beard) return;
  if (c.money) {
    if (S.money < c.money || !spend('barber')) return;
    S.money -= c.money;
  }
  const m = S.me;
  if (c.hair) { m.hair = d.hair; m.groom = Math.min(100, m.groom + 10); log(`💇 Новая причёска: ${GUY_HAIR[d.hair]}`); }
  if (c.color) { m.hairC = d.hairC; log(`🎨 Ты покрасил волосы: ${GUY_HAIRC[d.hairC].n.toLowerCase()}`); }
  if (c.beard) {
    m.beard = d.beard; m.beardFrom = S.day;
    log(d.beard === 'none' ? '🪒 Ты гладко побрился' : `🧔 Ты решил отрастить: ${BEARD[d.beard].n.toLowerCase()} (${BEARD[d.beard].days} дн.)`);
  }
  UI.look = null; save();
  if (c.money) after(); else renderGame();
}

/** Купить вещи подороже: гардероб даёт до +2 к внешности */
export function wearUp() {
  const w = WEAR[S.me.wear];
  if (!w || !w.price || S.money < w.price || !spend('shop')) return;
  S.money -= w.price; S.me.wear++;
  log(`🛍️ Гардероб обновлён: «${WEAR[S.me.wear].n}» — внешность растёт`, 'g'); save(); after();
}
