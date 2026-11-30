// День рождения девушки: у каждой свой, случайный. Узнай заранее — и подготовься.
import { S, G, log, save } from '../core/state';
import { pick, dl } from '../core/util';
import { addRel, after, gainXp, price } from '../core/logic';
import { modal, toast } from '../ui/modal';
import { herSay, friendText } from './phone';
import { unlock } from './meta';
import { jealous } from './yandere';
import { tip } from './tutorial';
import { sfx } from './audio';
import { scene } from '../ui/scenes';

export const isBday = () => S && S.girl && S.day === G().bday && !G().bdayDone;

/** Утро: напоминание от подруги накануне, поздравление в сам день. true — она уже написала. */
export function bdayMorning(): boolean {
  const g = G();
  if (S.day === g.bday - 1 && !g.known.bday) {
    const f = g.friends.find(x => x.att >= 40) || g.friends[0];
    friendText(f, 'bday');
    g.known.bday = true;
    log(`🎂 ${f.name} напомнила: завтра день рождения ${g.name}!`, 'i');
  }
  if (S.day !== g.bday) return false;
  g.bdayPrep = !!g.known.bday;
  g.known.bday = true;
  herSay('Сегодня мой день рождения!!! 🎂🎉 Ты же помнишь, правда?', [
    { l: g.bdayPrep ? 'Конечно помню! У меня для тебя сюрприз 😏' : 'С днём рождения, солнце! 🎉', rel: 4, tone: 'romance', say: 'Ааа, жду-жду-жду! 💕' },
    { l: 'Ой... с днём рождения!', rel: -2, tone: 'calm', say: 'Ты забыл, да? Ладно...' }]);
  toast(`🎂 Сегодня день рождения ${g.name}! Не забудь поздравить`);
  tip('bday');
  return true;
}

/** Ночь: если так и не поздравил — обида */
export function bdayNight() {
  const g = G();
  if (S.day !== g.bday || g.bdayDone) return;
  g.bdayDone = true;
  const pen = g.bdayPrep ? 15 : 10;
  addRel(-pen); g.mood = 'sad';
  unlock('bday_miss');
  log(`🎂 Ты так и не поздравил ${g.name} с днём рождения. Она проплакала весь вечер: −${pen}%`, 'b');
  jealous(40, 'ты забыл про её день рождения');
}

type Gift = { l: string; cost: number; rel: number; perfect?: boolean; say: string };
function gifts(): Gift[] {
  const g = G(), list: Gift[] = [];
  if (g.known.color) list.push({ l: `Платье её любимого цвета (${g.color}) ★`, cost: 120, rel: 16, perfect: true, say: 'Это же мой цвет!!! Ты запомнил!' });
  if (g.known.music) list.push({ l: `Билеты на концерт: ${g.music} ★`, cost: 160, rel: 18, perfect: true, say: 'НЕ МОЖЕТ БЫТЬ! Мы идём на концерт?!' });
  list.push({ l: `Подарок для хобби (${g.hobby})`, cost: 100, rel: 11, say: 'Как раз то, что мне было нужно! Спасибо!' });
  list.push({ l: 'Букет и торт со свечами', cost: 50, rel: 7, say: 'Мило! Загадываю желание...' });
  list.push({ l: 'Сертификат в магазин', cost: 80, rel: 4, say: 'Спасибо... практично.' });
  list.push({ l: 'Просто написать «С ДР!»', cost: 0, rel: -6, say: 'И всё?..' });
  return list;
}

export function openBday() {
  const g = G();
  modal(`<div class="res">🎂</div><h3 class="center">День рождения ${g.name}</h3>
    <p class="center">${g.bdayPrep ? 'Ты знал заранее и успел подготовиться — она это оценит.' : 'Ты узнал только сегодня — выбирай с умом.'}</p>
    <div class="opts">${gifts().map((x, i) => { const c = price(x.cost); return `<button class="opt" ${S.money < c ? 'disabled' : ''} onclick="doBday(${i})"><span>${x.l}</span><small>${c ? c + '$' : ''}</small></button>`; }).join('')}</div>
    <button class="btn ghost" onclick="closeModal()">Позже</button>`);
}

export function doBday(i: number) {
  const g = G(), x = gifts()[i], c = price(x.cost);
  if (!isBday() || S.money < c) return;
  S.money -= c; g.bdayDone = true; S.interacted = true;
  const r = addRel(x.rel + (g.bdayPrep && x.rel > 0 ? 4 : 0));
  if (x.perfect) { unlock('bday'); gainXp(4); } else if (x.rel > 0) gainXp(2);
  if (x.rel > 0) sfx('good'); else sfx('bad');
  log(`🎂 День рождения: ${x.l.replace(' ★', '')} → ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : 'b');
  modal(`${x.rel > 0 ? scene('bday') : '<div class="res">😞</div>'}
    <div class="say"><span class="who">${g.name}:</span><span>«${x.say}»</span></div>
    <p class="center">Отношения: ${dl(r)}</p><button class="btn big" onclick="closeModal()">${pick(['💕', 'Ура!', 'Дальше'])}</button>`);
  save(); after();
}
