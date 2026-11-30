// Задания этапов, особые задания, мечта, изменение внешности
import { S, G, CUR, setCUR, CH, val, log, bump } from '../core/state';
import { clamp, dl } from '../core/util';
import { spend, canDo, whyNot, costTag, after, chance, addRel, learn, dream, dreamChance, changeChance, price, gainXp } from '../core/logic';
import { CHANGE_COST } from '../data/config';
import { STATNAME, APPEAR, CHANGEABLE } from '../data/appearance';
import { TASKS } from '../data/tasks';
import { SPECIALS } from '../data/events';
import { modal } from '../ui/modal';
import { avatar } from '../ui/avatar';
import { weddingEnding, finish, unlock } from './meta';
import { sfx } from './audio';
import { scene, TASK_SCENE } from '../ui/scenes';
import { grow } from '../core/logic';

/* --- Задания этапа --- */
export function openTask(id: string) {
  const t = TASKS[id], g = G();
  const opts = typeof t.opts === 'function' ? t.opts(g) : t.opts;
  setCUR({ kind: 'task', id, opts });
  const can = canDo('task');
  modal(`<h3>${t.title}</h3><p>${t.text(g)}</p><small>Влияет: ${STATNAME[t.stat]}, отношения, совместимость, её настроение и твой опыт · ${costTag('task')}</small>
    ${can ? '' : `<p class="center" style="color:var(--red)">Сейчас нельзя: ${whyNot('task')}</p>`}
    <div class="opts">${opts.map((o, i) => {
      const cost = price(o.cost || 0);
      const sub = o.end ? (cost ? cost + '$ · ' : '') + 'сразу финал' : cost ? cost + '$' : '';
      return `<button class="opt" ${S.money < cost || !can ? 'disabled' : ''} onclick="doTask(${i})"><span>${val(o.l)}</span><small>${sub}</small></button>`;
    }).join('')}</div>
    <button class="btn ghost" onclick="closeModal()">Отмена</button>`);
}

export function doTask(i: number) {
  if (!CUR || CUR.kind !== 'task') return;
  const id = CUR.id, t = TASKS[id], o = CUR.opts[i], g = G(), cost = price(o.cost || 0);
  if (S.money < cost || !spend('task')) return;
  S.money -= cost; S.interacted = true; setCUR(null); bump('spentHer', cost);
  if (o.end) { g.done[id] = true; return finish(o.end); }
  const label = val(o.l);
  if (id === 'proposal' && label.includes('крыше') && g.secret === 'heights') unlock('roof');
  const ok = Math.random() * 100 < chance(t.stat, val(o.mod) || 0);
  if (ok && id === 'wedding' && label.startsWith('Шикарная')) unlock('lavish');
  const lr = learn(o.learn, t.title);
  if (ok) {
    g.done[id] = true;
    if (id === 'wedding') { addRel(t.win.rel); return finish(weddingEnding()); }
    const r = addRel(Math.round(t.win.rel * 0.7)); S.points += t.win.pts; gainXp(3);
    if (t.win.friends) g.friends.forEach(f => f.att = clamp(f.att + t.win.friends, 0, 100));
    log(`✔ ${t.title}: +${r}%, +${t.win.pts} ⭐`, 'g'); sfx('good');
    if (id === 'hobby' || id === 'future') grow('mind', 0.3);
    modal(`${scene(TASK_SCENE[id]) || '<div class="res">💖</div>'}<h3 class="center">Успех!</h3><p class="center">${t.ok}</p><p class="center">${dl(r)} · +${t.win.pts} ⭐</p>${lr}<button class="btn big" onclick="closeModal()">Дальше</button>`);
  } else {
    addRel(t.lose.rel);
    if (t.lose.friends) g.friends.forEach(f => f.att = clamp(f.att + t.lose.friends, 0, 100));
    log(`✘ ${t.title}: ${t.lose.rel}%`, 'b'); sfx('bad');
    modal(`<div class="res">💔</div><h3 class="center">Не получилось</h3><p class="center">${t.bad}</p><p class="center">${dl(t.lose.rel)}. Можно попробовать снова.</p>${lr}<button class="btn big" onclick="closeModal()">Ох...</button>`);
  }
  after();
}

/* --- Особое задание --- */
export function openSpecial() {
  const sp = SPECIALS[S.special.i], can = canDo('special');
  modal(`<h3>⭐ ${sp.t}</h3><p>${sp.d}</p><small>Награда: +2 ⭐ очка прокачки. Влияет: ${STATNAME[sp.stat]} · ${costTag('special')}</small>
    <div class="opts">${sp.opts.map((o, i) => { const cost = o.cost || 0; return `<button class="opt" ${S.money < cost || !can ? 'disabled' : ''} onclick="doSpecial(${i})"><span>${o.l}</span><small>${cost ? cost + '$' : ''}</small></button>`; }).join('')}</div>
    <button class="btn ghost" onclick="closeModal()">Позже</button>`);
}

export function doSpecial(i: number) {
  if (!S.special) return;
  const sp = SPECIALS[S.special.i], o = sp.opts[i], cost = o.cost || 0;
  if (S.money < cost || !spend('special')) return;
  S.money -= cost; S.interacted = true; S.special = null;
  if (Math.random() * 100 < chance(sp.stat, o.mod)) {
    S.points += 2; const r = addRel(6); gainXp(2); log(`⭐ ${sp.t}: +2 ⭐, +${r}%`, 'g');
    modal(`<div class="res">⭐</div><h3 class="center">Особое задание выполнено!</h3><p class="center">+2 ⭐ очка прокачки и ${dl(r)} отношений.</p><button class="btn big" onclick="closeModal()">Супер</button>`);
  } else {
    addRel(-3); log(`⭐ ${sp.t}: провал, −3%`, 'b');
    modal(`<div class="res">😕</div><h3 class="center">Не вышло</h3><p class="center">Она оценила попытку, но... ${dl(-3)}</p><button class="btn big" onclick="closeModal()">Ладно</button>`);
  }
  after();
}

/* --- Мечта --- */
export function openDream() {
  const g = G(), d = dream(), s = d.steps[g.dream.step], can = canDo('dream');
  modal(`<h3>💭 Мечта: ${d.name}</h3><p>Шаг ${g.dream.step + 1} из 3: <b>${s.t}</b></p>
    <small>Влияет: ${STATNAME[s.stat]}. Деньги списываются только при успехе · ${costTag('dream')}</small>
    <div class="opts"><button class="opt" ${S.money < s.cost || !can ? 'disabled' : ''} onclick="doDream()"><span>Сделать</span><small>${s.cost ? s.cost + '$' : ''}</small></button></div>
    ${can ? '' : `<p class="center"><small>${whyNot('dream')}</small></p>`}
    <button class="btn ghost" onclick="closeModal()">Отмена</button>`);
}

export function doDream() {
  const g = G(), d = dream(), s = d.steps[g.dream.step];
  if (S.money < s.cost || !spend('dream')) return;
  S.interacted = true;
  if (Math.random() * 100 < dreamChance(s)) {
    S.money -= s.cost; g.dream.step++;
    if (g.dream.step >= 3) {
      g.dream.done = true; const r = addRel(25); S.points += 3; gainXp(10);
      log(`🌟 Мечта «${d.name}» исполнена! +${r}%, +3 ⭐`, 'g');
      modal(`${scene('dream')}<h3 class="center">Мечта исполнена!</h3><p class="center">«${d.name}» — она не верит своему счастью.<br>${dl(r)}, +3 ⭐</p><button class="btn big" onclick="closeModal()">💕</button>`);
    } else { const r = addRel(5); gainXp(2); log(`💭 Шаг мечты «${s.t}» выполнен: +${r}%`, 'g'); document.getElementById('ov')?.remove(); }
  } else { addRel(-2); log(`💭 Шаг «${s.t}» не удался: −2%`, 'b'); document.getElementById('ov')?.remove(); }
  after();
}

/* --- Изменение внешности (стоит ⭐) --- */
export function chAttr(k: string) { CH.attr = k; CH.v = null; openChange(); }
export function chVal(v: string) { CH.v = v; openChange(); }

export function openChange() {
  const g = G(); if (!CH.v || g.app[CH.attr] === CH.v) CH.v = null;
  modal(`<h3>🪄 Попросить изменение</h3><p>Согласится ли ${g.name}, зависит от ваших отношений, её внешности и настроения. Лучше просить, когда она в духе.</p>
    <div class="lbl">Что изменить</div><div class="chips">${CHANGEABLE.map(k => `<span class="chip ${CH.attr === k ? 'on' : ''}" onclick="chAttr('${k}')">${APPEAR[k].name}</span>`).join('')}</div>
    <div class="lbl" style="margin-top:10px">Сейчас: <b>${APPEAR[CH.attr].opts[g.app[CH.attr]]}</b>. Хочу:</div>
    <div class="chips">${Object.entries(APPEAR[CH.attr].opts).filter(([v]) => v !== g.app[CH.attr]).map(([v, n]) => `<span class="chip ${CH.v === v ? 'on' : ''}" onclick="chVal('${v}')">${n}${S.prefs[CH.attr] === v ? ' ★' : ''}</span>`).join('')}</div>
    <p>Стоит ${CHANGE_COST} ⭐ (есть ${S.points})</p>
    <div class="row"><button class="btn" ${!CH.v || S.points < CHANGE_COST ? 'disabled' : ''} onclick="doChange()">Попросить</button><button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
}

export function doChange() {
  const g = G(); if (S.points < CHANGE_COST || !CH.v) return;
  S.points -= CHANGE_COST;
  const from = APPEAR[CH.attr].opts[g.app[CH.attr]], to = APPEAR[CH.attr].opts[CH.v];
  if (Math.random() * 100 < changeChance()) {
    g.app[CH.attr] = CH.v; log(`🪄 ${g.name} согласилась: ${APPEAR[CH.attr].name} — «${to}»`, 'g');
    modal(`<div class="center">${avatar(g.app, g.rel, 130, g.mood, g.age)}</div><h3 class="center">Она согласилась!</h3><p class="center">${APPEAR[CH.attr].name}: ${from} → <b>${to}</b></p><button class="btn big" onclick="closeModal()">💕</button>`);
  } else {
    addRel(-2); log(`🪄 ${g.name} отказалась менять «${from}»: −2%`, 'b');
    modal(`<div class="res">🙅‍♀️</div><h3 class="center">Она отказалась</h3><p class="center">«Мне и так нравится!» ${dl(-2)}</p><button class="btn big" onclick="closeModal()">Понятно</button>`);
  }
  after();
}
