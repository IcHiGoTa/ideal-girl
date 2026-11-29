// Друзья девушки: информация, секреты, влияние на отношения
import { S, G, save, log } from '../core/state';
import { clamp, pick, rnd, shuffle } from '../core/util';
import { useEnergy, addRel, learn, compatMod, friendsAvail } from '../core/logic';
import { ETHNIC } from '../data/appearance';
import { FROLES, MALE, PERS } from '../data/profile';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from './lifecycle';
import type { Girl, Friend } from '../types';

export function makeFriends(g: Girl): Friend[] {
  const roles = shuffle(FROLES).slice(0, 3);
  if (!roles.includes('Лучшая подруга')) roles[0] = 'Лучшая подруга';
  const used = new Set([g.name]);
  return roles.map(role => {
    const pool = role === 'Друг детства' ? MALE : ETHNIC[g.app.ethnic].names.concat(ETHNIC.slavic.names);
    let name: string; do { name = pick(pool); } while (used.has(name)); used.add(name);
    const pers = role === 'Лучшая подруга' ? pick(['chatty', 'kind', 'skeptic']) : pick(Object.keys(PERS));
    return { name, role, pers, att: PERS[pers].att + rnd(-5, 5) };
  });
}

export function openFriends(note = '') {
  const g = G(), noE = S.energy <= 0;
  modal(`${note ? `<div class="panel" style="margin-bottom:10px;border-color:var(--pink)">${note}</div>` : ''}
    <h3>👥 Друзья ${g.name}</h3>
    ${g.stage < 1 ? '<p><small>Пока ты знаком только с её лучшей подругой. Остальные — после этапа «Знакомство».</small></p>' : ''}
    ${friendsAvail().map(f => { const i = g.friends.indexOf(f); return `<div class="panel" style="margin:10px 0;padding:12px">
      <div class="row" style="justify-content:space-between"><b>${f.name}</b><small>${f.role} · ${PERS[f.pers].n}</small></div>
      <small>${PERS[f.pers].d}</small>
      <div class="relrow"><span>Отношение к тебе</span><span>${f.att}/100</span></div><div class="bar g"><i style="width:${f.att}%"></i></div>
      <div class="row" style="margin-top:10px">
        <button class="btn sm ghost" ${noE ? 'disabled' : ''} onclick="friendAct(${i},'chat')">💬 Поболтать</button>
        <button class="btn sm ghost" ${noE ? 'disabled' : ''} onclick="friendAct(${i},'ask')">❓ Расспросить о ней</button>
        <button class="btn sm ghost" ${noE || S.money < 40 ? 'disabled' : ''} onclick="friendAct(${i},'gift')">🎁 Угостить (40$)</button>
        <button class="btn sm" ${noE || f.att < 60 || g.known.secret ? 'disabled' : ''} onclick="friendAct(${i},'secret')" title="Нужно отношение 60+">🤫 Узнать секрет</button>
      </div></div>`; }).join('')}
    <button class="btn ghost" onclick="closeModal()">Закрыть</button>`);
}

export function friendAct(i: number, k: 'chat' | 'ask' | 'gift' | 'secret') {
  const g = G(), f = g.friends[i], P = PERS[f.pers];
  if (k === 'gift' && S.money < 40) return;
  if (!useEnergy()) return;
  let res = '';
  if (k === 'chat') {
    if (Math.random() * 100 < clamp(45 + g.stats.social + compatMod() * 2, 10, 95)) { const d = rnd(6, 12); f.att = clamp(f.att + d, 0, 100); res = `Вы отлично поболтали. ${f.name}: +${d}`; }
    else { f.att = clamp(f.att - 3, 0, 100); res = `Разговор не клеился. ${f.name}: −3`; }
  }
  if (k === 'gift') { S.money -= 40; f.att = clamp(f.att + 15, 0, 100); res = `Ты угостил ${f.name} кофе с десертом. +15`; }
  if (k === 'ask') {
    const unknown = ['music', 'food', 'movie', 'color', 'type'].filter(x => !g.known[x]);
    if (!unknown.length) res = `«Да ты уже знаешь о ней больше, чем я!» — смеётся ${f.name}.`;
    else if (Math.random() * 100 < clamp(f.att + P.info + 10, 5, 95)) res = `${f.name} рассказала кое-что интересное.` + learn(pick(unknown), `От ${f.name}`);
    else { f.att = clamp(f.att - 4, 0, 100); res = `«А тебе зачем? Ты что, шпион?» — ${f.name} насторожилась. −4`; }
  }
  if (k === 'secret') {
    if (Math.random() * 100 < clamp(f.att - 20 + P.info, 5, 90)) res = `${f.name} понизила голос: «Только я тебе ничего не говорила...»` + learn('secret', `Секрет от ${f.name}`);
    else {
      f.att = clamp(f.att - 10, 0, 100); res = `«Я не буду сдавать подругу!» ${f.name}: −10`;
      if (Math.random() < .4) {
        addRel(-8);
        res += `<br>Хуже того — ${f.name} рассказала ${g.name}, что ты выпытывал её секреты. Отношения −8%`;
        log(`${f.name} рассказала ${g.name} о твоих расспросах: −8%`, 'b');
      }
    }
  }
  log(`👥 ${f.name}: ${res.replace(/<[^>]+>/g, ' ')}`, 'n');
  save();
  if (g.rel <= 0) return breakup(false);
  renderGame(); openFriends(res);
}

/** Ежедневное влияние друзей на отношения */
export function friendsDaily() {
  const g = G();
  g.friends.forEach(f => {
    if (f.att >= 70 && Math.random() < .2) { const r = addRel(3); log(`👥 ${f.name} хвалила тебя при ${g.name}: +${r}%`, 'g'); }
    if (f.att <= 20 && Math.random() < .25) { addRel(f.pers === 'envious' ? -6 : -3); log(`👥 ${f.name} настраивает ${g.name} против тебя`, 'b'); }
  });
}
