// Разговоры с девушкой
import { S, G, CUR, setCUR, save, log } from '../core/state';
import { clamp, dl } from '../core/util';
import { useEnergy, after, addRel, learn } from '../core/logic';
import { makeDialog } from '../data/dialogs';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';

export function actTalk() {
  if (!useEnergy()) return; S.interacted = true;
  const d = makeDialog(G());
  setCUR({ kind: 'dialog', opts: d.opts }); save(); renderGame();
  modal(`<div class="say"><span class="who">${G().name}:</span><span>«${d.q}»</span></div>
    <div class="opts">${d.opts.map((o, i) => `<button class="opt" ${S.money < (o.cost || 0) ? 'disabled' : ''} onclick="answer(${i})"><span>${o.l}</span>${o.cost ? `<small>${o.cost}$</small>` : ''}</button>`).join('')}</div>`);
}

export function answer(i: number) {
  if (!CUR || CUR.kind !== 'dialog') return;
  const g = G(), o = CUR.opts[i]; if (S.money < (o.cost || 0)) return;
  S.money -= o.cost || 0; setCUR(null);
  const r = addRel(o.rel); let extra = learn(o.learn, 'Из разговора');
  if (o.fr) { const f = g.friends[o.fr[0]]; f.att = clamp(f.att + o.fr[1], 0, 100); extra += `<p class="center">${f.name}: отношение ${o.fr[1] > 0 ? '+' : ''}${o.fr[1]}</p>`; }
  if (o.secret) g.secretUsed = true;
  log(`💬 «${o.l}» → ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : r < 0 ? 'b' : 'n');
  modal(`<div class="say"><span class="who">Ты:</span><span>«${o.l.replace(' ★', '')}»</span></div>
    <div class="say"><span class="who">${g.name}:</span><span>«${o.say}»</span></div>
    <p class="center">Отношения: ${dl(r)}</p>${extra}<button class="btn big" onclick="closeModal()">Дальше</button>`);
  after();
}
