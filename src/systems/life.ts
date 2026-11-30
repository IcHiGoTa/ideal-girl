// Неожиданные события и измена
import { S, G, save, log } from '../core/state';
import { clamp, pick, dl } from '../core/util';
import { addRel, after, chance, gainXp } from '../core/logic';
import { LIFE, type LifeOpt } from '../data/life';
import { MOODS } from '../data/moods';
import { STATNAME } from '../data/appearance';
import { modal, closeModal, later } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from './lifecycle';
import { unlock } from './meta';
import { jealous, calm } from './yandere';
import { sfx } from './audio';
import { scene } from '../ui/scenes';
import { voice } from '../data/voice';

let CUR_LIFE: { id: string; opts: LifeOpt[] } | null = null;
const onGame = () => S && S.phase === 'game' && !!document.getElementById('game');

/** Шанс неожиданного события, не чаще раза в день */
export function maybeLife() {
  const g = G();
  if (g.lifeDay === S.day || S.day < 2 || Math.random() > 0.16) return;
  const seen = S.lifeSeen || [];
  const pool = LIFE.filter(e => !e.when || e.when(g));
  const fresh = pool.filter(e => !seen.includes(e.id));   // сначала то, чего ещё не было
  const e = pick(fresh.length ? fresh : pool); g.lifeDay = S.day;
  S.lifeSeen = fresh.length ? [...seen, e.id] : [e.id];
  if (e.mood) g.mood = e.mood;
  later(() => { if (onGame()) openLife(e.id); });
}

export function openLife(id: string) {
  const g = G(), e = LIFE.find(x => x.id === id), opts = e.opts(g);
  CUR_LIFE = { id, opts };
  modal(`<div class="res">${e.ic}</div><h3 class="center">Неожиданно: ${e.t}</h3><p class="center">${e.d(g)}</p>
    <p class="center"><small>Её настроение: ${MOODS[g.mood].ic} ${MOODS[g.mood].n}</small></p>
    <div class="opts">${opts.map((o, i) => {
      const tags = [o.cost ? o.cost + '$' : '', o.hours ? o.hours + 'ч' : '', o.stat ? `зависит от: ${STATNAME[o.stat]}` : ''].filter(Boolean).join(' · ');
      return `<button class="opt" ${S.money < (o.cost || 0) ? 'disabled' : ''} onclick="doLife(${i})"><span>${o.l}</span><small>${tags}</small></button>`;
    }).join('')}</div>`);
}

export function doLife(i: number) {
  if (!CUR_LIFE) return;
  const g = G(), o = CUR_LIFE.opts[i], e = LIFE.find(x => x.id === CUR_LIFE.id);
  if (S.money < (o.cost || 0)) return;
  CUR_LIFE = null;
  S.money -= o.cost || 0;
  if (o.hours) S.hour = Math.min(24, S.hour + o.hours);
  let ok = true;
  if (o.stat) ok = Math.random() * 100 < chance(o.stat, 0);
  const r = addRel(ok ? o.rel : (o.fail ?? -3));
  if (o.mood && ok) g.mood = o.mood;
  if (o.risk) g.cheat.risk = clamp(g.cheat.risk + o.risk, 0, 100);
  if (r > 0) { S.interacted = true; gainXp(2); }
  if (r < 0) { g.bad++; S.cnt.bad = (S.cnt.bad || 0) + 1; jealous(10, 'не поддержал в трудную минуту'); if (S.phase !== 'game') return; }
  else calm(3);
  sfx(r > 0 ? 'good' : r < 0 ? 'bad' : 'msg');
  const say = voice(ok ? o.say : o.failSay, g, r >= 0 ? 'pos' : 'neg');
  log(`${e.ic} ${e.t}: «${o.l}» → ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : r < 0 ? 'b' : 'n');
  modal(`<div class="res">${e.ic}</div>${say ? `<div class="say"><span class="who">${g.name}:</span><span>«${say}»</span></div>` : ''}
    <p class="center">Отношения: ${dl(r)}</p><button class="btn big" onclick="closeModal()">Дальше</button>`);
  after();
}

/* --- измена раскрыта --- */
export function revealCheat(from: string) {
  const g = G(), c = g.cheat; c.revealed = true;
  log(`💔 ${from} рассказала: ${g.name} изменила тебе ${c.with}`, 'b');
  save(); renderGame();
  later(() => modal(`${scene('broken')}<h3 class="center">${g.name} тебе изменила</h3>
    <p class="center">${from} рассказала всё: это было ${c.with}, ${S.day - c.day > 0 ? `${S.day - c.day} дн. назад` : 'совсем недавно'}.</p>
    <div class="opts">
      <button class="opt" onclick="cheatChoice('talk')"><span>Поговорить с ней начистоту</span><small>зависит от: 💗 Характер</small></button>
      <button class="opt" onclick="cheatChoice('forgive')"><span>Простить и попробовать сначала</span><small>отношения сильно упадут</small></button>
      <button class="opt" onclick="cheatChoice('scandal')"><span>Устроить скандал</span><small>−35%</small></button>
      <button class="opt" onclick="cheatChoice('leave')"><span style="color:var(--red)">Уйти. Без разговоров</span><small>конец отношений</small></button>
    </div>`));
}

export function cheatChoice(k: 'talk' | 'forgive' | 'scandal' | 'leave') {
  const g = G(), c = g.cheat;
  if (k === 'leave') { unlock('pride'); closeModal(); return breakup(true); }
  let text = '';
  if (k === 'forgive') {
    g.rel = Math.max(8, g.rel - 30); c.forgiven = true; c.risk = 25; unlock('forgive');
    text = `«Я не заслуживаю тебя...» — ${g.name} плачет. Вы начинаете заново.`;
  }
  if (k === 'talk') {
    if (Math.random() * 100 < chance('char', -10)) {
      g.rel = Math.max(10, g.rel - 15); c.forgiven = true; c.risk = 10; g.stats.char = Math.min(30, g.stats.char + 1); unlock('forgive');
      text = `Долгий, тяжёлый разговор до утра. Она призналась во всём и пообещала, что это не повторится. 💗 Характер +1`;
    } else { g.rel = Math.max(0, g.rel - 40); text = 'Разговор превратился в крики. Она хлопнула дверью.'; }
  }
  if (k === 'scandal') { addRel(-35); c.risk = 40; text = 'Посуда летала по кухне. Соседи вызвали полицию.'; }
  c.happened = false; c.revealed = false;   // история закрыта, но может повториться
  log(`💔 Измена: ${text}`, 'b');
  modal(`<div class="res">💔</div><p class="center">${text}</p><button class="btn big" onclick="closeModal()">...</button>`);
  after();
}
