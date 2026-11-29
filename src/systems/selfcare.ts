// Уход за собой: телосложение, стиль, ухоженность
import { S, G, save, log } from '../core/state';
import { useEnergy } from '../core/logic';
import { BODY, MSTYLE, bodyIdx } from '../data/profile';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';

const COST = { gym: 20, cardio: 0, barber: 60, skin: 30 } as const;
export const WARDROBE_PRICE = 200;

export function openSelf() {
  const m = S.me, noE = S.energy <= 0, g = G();
  const it = (fn: string, ic: string, t: string, sub: string, dis: boolean) =>
    `<button class="opt" ${dis ? 'disabled' : ''} onclick="${fn}"><span>${ic} ${t}</span><small>${sub}</small></button>`;
  modal(`<h3>🪞 Уход за собой</h3>
    <p>Телосложение: <b>${BODY[bodyIdx(m.fit)]}</b> (${m.fit}/100) · Стиль: <b>${MSTYLE[m.style]}</b> · Ухоженность: <b>${m.groom}%</b></p>
    <div class="opts">
      ${it("selfAct('gym')", '🏋️', 'Спортзал', '1⚡ · 20$ · мышцы +7', noE || S.money < 20 || m.fit >= 100)}
      ${it("selfAct('cardio')", '🏃', 'Бег и диета', '1⚡ · бесплатно · стройнее −7', noE || m.fit <= 0)}
      ${it("selfAct('barber')", '💈', 'Барбершоп', '1⚡ · 60$ · ухоженность +35', noE || S.money < 60)}
      ${it("selfAct('skin')", '🧴', 'Уход за кожей и парфюм', '1⚡ · 30$ · ухоженность +15', noE || S.money < 30)}
    </div>
    <div class="lbl">👕 Сменить гардероб — ${WARDROBE_PRICE}$, 1⚡</div>
    <div class="chips">${Object.entries(MSTYLE).map(([k, n]) => `<span class="chip ${m.style === k ? 'on' : ''}" onclick="${m.style === k || noE || S.money < WARDROBE_PRICE ? '' : `selfStyle('${k}')`}">${n}</span>`).join('')}</div>
    <p><small>Ухоженность падает на 4% каждый день. ${g.known.type ? `Ей нравятся: <b>${BODY[g.likes.body]}</b>, стиль <b>${MSTYLE[g.likes.style]}</b>.` : 'Какие парни ей нравятся — узнай в разговоре с ней или у её друзей.'}</small></p>
    <button class="btn ghost" onclick="closeModal()">Закрыть</button>`);
}

export function selfAct(k: keyof typeof COST) {
  const m = S.me, cost = COST[k];
  if (S.money < cost || !useEnergy()) return; S.money -= cost;
  if (k === 'gym') { m.fit = Math.min(100, m.fit + 7); log(`🏋️ Спортзал: телосложение ${m.fit}/100 (${BODY[bodyIdx(m.fit)]})`); }
  if (k === 'cardio') { m.fit = Math.max(0, m.fit - 7); log(`🏃 Бег и диета: телосложение ${m.fit}/100 (${BODY[bodyIdx(m.fit)]})`); }
  if (k === 'barber') { m.groom = Math.min(100, m.groom + 35); log(`💈 Барбершоп: ухоженность ${m.groom}%`); }
  if (k === 'skin') { m.groom = Math.min(100, m.groom + 15); log(`🧴 Уход: ухоженность ${m.groom}%`); }
  save(); renderGame(); openSelf();
}

export function selfStyle(k: string) {
  if (S.money < WARDROBE_PRICE || !useEnergy()) return;
  S.money -= WARDROBE_PRICE; S.me.style = k;
  log(`👕 Новый гардероб: ${MSTYLE[k]}`); save(); renderGame(); openSelf();
}
