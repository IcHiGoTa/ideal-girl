// Задания этапов, особые задания, мечта, изменение внешности
import { S, G, CUR, setCUR, CH, val, log } from '../core/state';
import { clamp, dl } from '../core/util';
import { useEnergy, after, chance, addRel, learn, dream, dreamChance, changeChance } from '../core/logic';
import { TASKS_PER_DAY } from '../data/config';
import { STATNAME, APPEAR, CHANGEABLE } from '../data/appearance';
import { TASKS } from '../data/tasks';
import { SPECIALS } from '../data/events';
import { modal } from '../ui/modal';
import { avatar } from '../ui/avatar';
import { win } from './lifecycle';

/* --- Задания этапа --- */
export function openTask(id: string) {
  const t = TASKS[id], g = G();
  const opts = typeof t.opts === 'function' ? t.opts(g) : t.opts;
  setCUR({ kind: 'task', id, opts });
  modal(`<h3>${t.title}</h3><p>${t.text(g)}</p><small>Влияет: ${STATNAME[t.stat]}, уровень отношений и твоя совместимость с её типажом</small>
    <div class="opts">${opts.map((o, i) => {
      const c = chance(t.stat, val(o.mod) || 0), cost = o.cost || 0;
      return `<button class="opt" ${S.money < cost ? 'disabled' : ''} onclick="doTask(${i})"><span>${val(o.l)}</span><small>${cost ? cost + '$ · ' : ''}шанс ${c}%</small></button>`;
    }).join('')}</div>
    <button class="btn ghost" onclick="closeModal()">Отмена</button>`);
}

export function doTask(i: number) {
  if (!CUR || CUR.kind !== 'task') return;
  const id = CUR.id, t = TASKS[id], o = CUR.opts[i], g = G(), cost = o.cost || 0;
  if (S.money < cost || S.tasksToday >= TASKS_PER_DAY || !useEnergy()) return;
  S.money -= cost; S.interacted = true; S.tasksToday++; setCUR(null);
  const ok = Math.random() * 100 < chance(t.stat, val(o.mod) || 0);
  const lr = learn(o.learn, t.title);
  if (ok) {
    g.done[id] = true;
    if (id === 'wedding') { addRel(t.win.rel); return win(); }
    const r = addRel(Math.round(t.win.rel * 0.7)); S.points += t.win.pts;
    if (t.win.friends) g.friends.forEach(f => f.att = clamp(f.att + t.win.friends, 0, 100));
    log(`✔ ${t.title}: +${r}%, +${t.win.pts} ⭐`, 'g');
    modal(`<div class="res">💖</div><h3 class="center">Успех!</h3><p class="center">${t.ok}</p><p class="center">${dl(r)} · +${t.win.pts} ⭐</p>${lr}<button class="btn big" onclick="closeModal()">Дальше</button>`);
  } else {
    addRel(t.lose.rel);
    if (t.lose.friends) g.friends.forEach(f => f.att = clamp(f.att + t.lose.friends, 0, 100));
    log(`✘ ${t.title}: ${t.lose.rel}%`, 'b');
    modal(`<div class="res">💔</div><h3 class="center">Не получилось</h3><p class="center">${t.bad}</p><p class="center">${dl(t.lose.rel)}. Можно попробовать снова.</p>${lr}<button class="btn big" onclick="closeModal()">Ох...</button>`);
  }
  after();
}

/* --- Особое задание --- */
export function openSpecial() {
  const sp = SPECIALS[S.special.i];
  modal(`<h3>⭐ ${sp.t}</h3><p>${sp.d}</p><small>Награда: 🪄 очко изменения. Влияет: ${STATNAME[sp.stat]}</small>
    <div class="opts">${sp.opts.map((o, i) => { const cost = o.cost || 0; return `<button class="opt" ${S.money < cost ? 'disabled' : ''} onclick="doSpecial(${i})"><span>${o.l}</span><small>${cost ? cost + '$ · ' : ''}шанс ${chance(sp.stat, o.mod)}%</small></button>`; }).join('')}</div>
    <button class="btn ghost" onclick="closeModal()">Позже</button>`);
}

export function doSpecial(i: number) {
  if (!S.special) return;
  const sp = SPECIALS[S.special.i], o = sp.opts[i], cost = o.cost || 0;
  if (S.money < cost || !useEnergy()) return;
  S.money -= cost; S.interacted = true; S.special = null;
  if (Math.random() * 100 < chance(sp.stat, o.mod)) {
    S.tokens++; const r = addRel(6); log(`⭐ ${sp.t}: получено 🪄 очко изменения, +${r}%`, 'g');
    modal(`<div class="res">🪄</div><h3 class="center">Особое задание выполнено!</h3><p class="center">Ты получил очко изменения и ${dl(r)} отношений.</p><button class="btn big" onclick="closeModal()">Супер</button>`);
  } else {
    addRel(-3); log(`⭐ ${sp.t}: провал, −3%`, 'b');
    modal(`<div class="res">😕</div><h3 class="center">Не вышло</h3><p class="center">Она оценила попытку, но... ${dl(-3)}</p><button class="btn big" onclick="closeModal()">Ладно</button>`);
  }
  after();
}

/* --- Мечта --- */
export function openDream() {
  const g = G(), d = dream(), s = d.steps[g.dream.step];
  modal(`<h3>💭 Мечта: ${d.name}</h3><p>Шаг ${g.dream.step + 1} из 3: <b>${s.t}</b></p>
    <small>Влияет: ${STATNAME[s.stat]}. Деньги списываются только при успехе.</small>
    <div class="opts"><button class="opt" ${S.money < s.cost ? 'disabled' : ''} onclick="doDream()"><span>Сделать</span><small>${s.cost ? s.cost + '$ · ' : ''}шанс ${dreamChance(s)}%</small></button></div>
    <button class="btn ghost" onclick="closeModal()">Отмена</button>`);
}

export function doDream() {
  const g = G(), d = dream(), s = d.steps[g.dream.step];
  if (S.money < s.cost || !useEnergy()) return;
  S.interacted = true;
  if (Math.random() * 100 < dreamChance(s)) {
    S.money -= s.cost; g.dream.step++;
    if (g.dream.step >= 3) {
      g.dream.done = true; const r = addRel(25); S.points += 3;
      log(`🌟 Мечта «${d.name}» исполнена! +${r}%, +3 ⭐`, 'g');
      modal(`<div class="res">🌟</div><h3 class="center">Мечта исполнена!</h3><p class="center">«${d.name}» — она не верит своему счастью.<br>${dl(r)}, +3 ⭐</p><button class="btn big" onclick="closeModal()">💕</button>`);
    } else { const r = addRel(5); log(`💭 Шаг мечты «${s.t}» выполнен: +${r}%`, 'g'); document.getElementById('ov')?.remove(); }
  } else { addRel(-2); log(`💭 Шаг «${s.t}» не удался: −2%`, 'b'); document.getElementById('ov')?.remove(); }
  after();
}

/* --- Изменение внешности --- */
export function chAttr(k: string) { CH.attr = k; CH.v = null; openChange(); }
export function chVal(v: string) { CH.v = v; openChange(); }

export function openChange() {
  const g = G(); if (!CH.v || g.app[CH.attr] === CH.v) CH.v = null;
  modal(`<h3>🪄 Попросить изменение</h3><p>Шанс, что ${g.name} согласится, зависит от уровня отношений (${g.rel}%).</p>
    <div class="lbl">Что изменить</div><div class="chips">${CHANGEABLE.map(k => `<span class="chip ${CH.attr === k ? 'on' : ''}" onclick="chAttr('${k}')">${APPEAR[k].name}</span>`).join('')}</div>
    <div class="lbl" style="margin-top:10px">Сейчас: <b>${APPEAR[CH.attr].opts[g.app[CH.attr]]}</b>. Хочу:</div>
    <div class="chips">${Object.entries(APPEAR[CH.attr].opts).filter(([v]) => v !== g.app[CH.attr]).map(([v, n]) => `<span class="chip ${CH.v === v ? 'on' : ''}" onclick="chVal('${v}')">${n}${S.prefs[CH.attr] === v ? ' ★' : ''}</span>`).join('')}</div>
    <p>Шанс: <b>${changeChance()}%</b> · Тратится 1 🪄 (есть ${S.tokens})</p>
    <div class="row"><button class="btn" ${!CH.v || S.tokens < 1 ? 'disabled' : ''} onclick="doChange()">Попросить</button><button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
}

export function doChange() {
  const g = G(); if (S.tokens < 1 || !CH.v) return;
  S.tokens--;
  const from = APPEAR[CH.attr].opts[g.app[CH.attr]], to = APPEAR[CH.attr].opts[CH.v];
  if (Math.random() * 100 < changeChance()) {
    g.app[CH.attr] = CH.v; log(`🪄 ${g.name} согласилась: ${APPEAR[CH.attr].name} — «${to}»`, 'g');
    modal(`<div class="center">${avatar(g.app, g.rel, 130)}</div><h3 class="center">Она согласилась!</h3><p class="center">${APPEAR[CH.attr].name}: ${from} → <b>${to}</b></p><button class="btn big" onclick="closeModal()">💕</button>`);
  } else {
    addRel(-2); log(`🪄 ${g.name} отказалась менять «${from}»: −2%`, 'b');
    modal(`<div class="res">🙅‍♀️</div><h3 class="center">Она отказалась</h3><p class="center">«Мне и так нравится!» ${dl(-2)}</p><button class="btn big" onclick="closeModal()">Понятно</button>`);
  }
  after();
}
