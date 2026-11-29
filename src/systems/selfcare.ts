// Уход за собой: телосложение, стиль, ухоженность
import { S, UI, save, log } from '../core/state';
import { spend } from '../core/logic';
import { BODY, MSTYLE, bodyIdx } from '../data/profile';
import { renderGame } from '../ui/game';

export const SELF_PRICE = { gym: 20, cardio: 0, barber: 60, skin: 30 } as const;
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
  save(); renderGame();
}

export function selfStyle(k: string) {
  if (S.money < WARDROBE_PRICE || S.me.style === k || !spend('wardrobe')) return;
  S.money -= WARDROBE_PRICE; S.me.style = k;
  log(`👕 Новый гардероб: ${MSTYLE[k]}`); save(); renderGame();
}
