// Разговоры с девушкой
import { S, G, CUR, setCUR, save, log } from '../core/state';
import { clamp, dl } from '../core/util';
import { spend, after, addRel, learn, gainXp, rank, grow } from '../core/logic';
import { jealous, calm } from './yandere';
import { voice } from '../data/voice';
import { arcBlocks } from './arcs';
import { makeDialog } from '../data/dialogs';
import { toneAdj, MOODS } from '../data/moods';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';

export function actTalk() {
  if (arcBlocks() || !spend('talk')) return; S.interacted = true;
  const g = G(), d = makeDialog(g);
  setCUR({ kind: 'dialog', opts: d.opts }); save(); renderGame();
  // подсказка 💡 с ранга «Профессионал»
  let best = -1;
  if (rank() >= 4) { let bv = -99; d.opts.forEach((o, i) => { const v = o.rel + toneAdj(g.mood, o.tone); if (v > bv) { bv = v; best = i; } }); }
  modal(`<p class="center"><small>Её настроение: ${MOODS[g.mood].ic} ${MOODS[g.mood].n}</small></p>
    <div class="say"><span class="who">${g.name}:</span><span>«${d.q}»</span></div>
    <div class="opts">${d.opts.map((o, i) => `<button class="opt" ${S.money < (o.cost || 0) ? 'disabled' : ''} onclick="answer(${i})"><span>${i === best ? '💡 ' : ''}${o.l}</span>${o.cost ? `<small>${o.cost}$</small>` : ''}</button>`).join('')}</div>`);
}

export function answer(i: number) {
  if (!CUR || CUR.kind !== 'dialog') return;
  const g = G(), o = CUR.opts[i]; if (S.money < (o.cost || 0)) return;
  S.money -= o.cost || 0; setCUR(null);
  const adj = toneAdj(g.mood, o.tone);
  const r = addRel(o.rel + adj); let extra = learn(o.learn, 'Из разговора');
  if (adj) extra += `<p class="center"><small>${adj > 0 ? 'Попал в её настроение' : 'Не попал в её настроение'} ${MOODS[g.mood].ic}</small></p>`;
  if (o.fr) { const f = g.friends[o.fr[0]]; f.att = clamp(f.att + o.fr[1], 0, 100); extra += `<p class="center">${f.name}: отношение ${o.fr[1] > 0 ? '+' : ''}${o.fr[1]}</p>`; }
  if (o.secret) g.secretUsed = true;
  if (r < 0) { g.bad++; S.cnt.bad = (S.cnt.bad || 0) + 1; jealous(12, 'грубый ответ'); }
  else if (r > 2) { gainXp(1); grow('charm', 0.15); if (o.learn || o.tone === 'care') grow('mind', 0.1); calm(4); }
  if (S.phase !== 'game') return;
  log(`💬 «${o.l}» → ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : r < 0 ? 'b' : 'n');
  modal(`<div class="say"><span class="who">Ты:</span><span>«${o.l.replace(' ★', '')}»</span></div>
    <div class="say"><span class="who">${g.name}:</span><span>«${voice(o.say, g, r >= 0 ? 'pos' : 'neg')}»</span></div>
    <p class="center">Отношения: ${dl(r)}</p>${extra}<button class="btn big" onclick="closeModal()">Дальше</button>`);
  after();
}
