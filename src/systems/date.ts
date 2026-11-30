// Свидание из трёх выборов: место, образ, тема разговора
import { S, G, log, bump } from '../core/state';
import { rnd, dl } from '../core/util';
import { spend, canDo, whyNot, costTag, after, chance, addRel, learn, price, gainXp, grow } from '../core/logic';
import { jealous, calm } from './yandere';
import { tip } from './tutorial';
import { arcBlocks } from './arcs';
import { datePlaces, dateOutfits, dateTopics, type DatePart } from '../data/date';
import { toneAdj, MOODS } from '../data/moods';
import { modal } from '../ui/modal';

let D: { places: DatePart[]; outfits: DatePart[]; topics: DatePart[]; p: number; o: number; t: number } | null = null;

export function actDate() {
  if (arcBlocks()) return;
  const g = G();
  D = { places: datePlaces(g), outfits: dateOutfits(g), topics: dateTopics(g), p: 0, o: 0, t: 0 };
  drawDate(); tip('date');
}
export function datePick(k: 'p' | 'o' | 't', i: number) { if (D) { D[k] = i; drawDate(); } }

const partMod = (x: DatePart) => x.mod + toneAdj(G().mood, x.tone) * 2;
const total = () => { const p = D.places[D.p], o = D.outfits[D.o]; return price(p.cost) + o.cost; };
const dateChance = () => chance('look', partMod(D.places[D.p]) + partMod(D.outfits[D.o]) + partMod(D.topics[D.t]));

function drawDate() {
  const g = G();
  const chips = (k: 'p' | 'o' | 't', list: DatePart[], showCost: boolean) => `<div class="chips">${list.map((x, i) =>
    `<span class="chip ${D[k] === i ? 'on' : ''}" onclick="datePick('${k}',${i})">${x.l}${showCost && x.cost ? ` · ${k === 'p' ? price(x.cost) : x.cost}$` : ''}</span>`).join('')}</div>`;
  const cost = total(), ok = canDo('date') && S.money >= cost;
  modal(`<h3>🌹 Свидание</h3>
    <p><small>${g.name} сегодня:${MOODS[g.mood].ic} ${MOODS[g.mood].n} — ${MOODS[g.mood].d}</small></p>
    <div class="lbl">📍 Куда пойдёте</div>${chips('p', D.places, true)}
    <div class="lbl" style="margin-top:12px">👔 Что надеть</div>${chips('o', D.outfits, true)}
    <div class="lbl" style="margin-top:12px">💬 О чём говорить</div>${chips('t', D.topics, false)}
    <div class="relrow" style="margin-top:14px"><span>Итого: <b>${cost}$</b> · ${costTag('date')}</span><span><small>Выбирай под неё: её вкусы, настроение и твой образ</small></span></div>
    <div class="row" style="margin-top:10px"><button class="btn" ${ok ? '' : 'disabled'} onclick="goDate()">Пойти ${ok ? '' : '(' + (S.money < cost ? 'не хватает денег' : whyNot('date')) + ')'}</button>
    <button class="btn ghost" onclick="closeModal()">Отмена</button></div>`);
}

export function goDate() {
  if (!D) return;
  const g = G(), p = D.places[D.p], o = D.outfits[D.o], t = D.topics[D.t], cost = total();
  if (S.money < cost || !spend('date')) return;
  const c = dateChance(); D = null;
  S.money -= cost; S.interacted = true; bump('dates'); bump('spentHer', cost);
  const learned = learn(p.learn, 'На свидании');
  const verdict = (x: DatePart) => { const m = partMod(x); return `<div class="relrow"><span>${m >= 6 ? '👍' : m >= 0 ? '😐' : '👎'} ${x.l}</span><small>${x.note || (m >= 6 ? 'Ей понравилось' : m >= 0 ? 'Нормально' : 'Мимо')}</small></div>`; };
  let r: number, head: string;
  if (Math.random() * 100 < c) {
    r = addRel(rnd(4, 7) + Math.floor(g.stats.look / 8) + (partMod(p) + partMod(o) + partMod(t) >= 25 ? 3 : 0));
    head = '💖 Свидание удалось!'; gainXp(2); grow('charm', 0.3); calm(10);
    log(`🌹 Свидание (${p.l}) удалось: +${r}%`, 'g');
  } else {
    r = addRel(-3); head = '😕 Свидание не задалось';
    log(`🌹 Свидание (${p.l}) не задалось: −3%`, 'b');
    jealous(8, 'неудачное свидание');
    if (S.phase !== 'game') return;
  }
  modal(`<h3 class="center">${head}</h3>${verdict(p)}${verdict(o)}${verdict(t)}
    <p class="center">Отношения: ${dl(r)}</p>${learned}<button class="btn big" onclick="closeModal()">Дальше</button>`);
  after();
}
