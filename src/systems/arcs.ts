// Сюжетные события на несколько дней: авария, внезапное молчание, отец против.
// Жили спокойно — и вдруг. Решать нужно за пару дней, иначе последствия.
import { S, G, log, save } from '../core/state';
import { clamp, pick, dl } from '../core/util';
import { addRel, after, chance, gainXp, spend, canDo, whyNot, costTag, myStat } from '../core/logic';
import { MALE } from '../data/profile';
import { modal, closeModal, later } from '../ui/modal';
import { scene } from '../ui/scenes';
import { renderGame } from '../ui/game';
import { unlock } from './meta';
import { sfx } from './audio';

type ArcId = 'accident' | 'silence' | 'father';
const LOAN = { take: 2000, back: 2600, daily: 200 };

/** Блокирует ли событие разговоры и свидания (её нет рядом) */
export const arcBlocks = () => !!S?.arc && (S.arc.id === 'accident' || (S.arc.id === 'silence' && S.arc.step < 2));
export const arcBlockWhy = () => S.arc?.id === 'accident' ? 'она в больнице' : 'она не отвечает';
/** Пишет ли она в телефон */
export const arcSilent = () => !!S?.arc && (S.arc.id === 'accident' || (S.arc.id === 'silence' && S.arc.step < 2));

/** Утром: может начаться новое событие; старое — подходит к развязке */
export function arcDaily() {
  const g = G(), a = S.arc;
  // кредит
  if (S.debt > 0) {
    const pay = Math.min(S.debt, LOAN.daily);
    if (S.money >= pay) { S.money -= pay; S.debt -= pay; log(`💳 Платёж по кредиту: −${pay}$ (осталось ${S.debt}$)`, 'n'); }
    else { addRel(-2); log(`💳 Нечем платить кредит — стресс сказывается на отношениях`, 'b'); }
  }
  if (a) return arcTimeout();
  const seen = S.arcsSeen || [];
  if (S.day < 5 || g.stage < 1 || Math.random() > 0.1) return;
  const pool: ArcId[] = (['accident', 'silence', 'father'] as ArcId[]).filter(id => !seen.includes(id) && (id !== 'father' || g.stage >= 2));
  if (!pool.length) return;
  startArc(pick(pool));
}

export function startArc(id: ArcId) {
  const g = G();
  S.arcsSeen = [...(S.arcsSeen || []), id];
  if (id === 'accident') {
    S.arc = { id, day: S.day, step: 0, need: 2000, used: [] };
    log(`🚑 ${g.name} попала в аварию. Нужна срочная операция — 2000$`, 'b');
    later(() => modal(`${scene('hospital')}<h3 class="center">${g.name} попала в аварию</h3>
      <p class="center">Звонит её мама, голос дрожит: «Её сбила машина... Врачи говорят, нужна срочная операция. Это 2000$. У нас столько нет...»</p>
      <p class="center"><b>У тебя 2 дня, чтобы найти деньги.</b></p>
      <button class="btn big" onclick="closeModal();openArc()">Что делать?</button>`));
  }
  if (id === 'silence') {
    const male = g.friends.find(f => f.role === 'Друг детства');
    S.arc = { id, day: S.day, step: 0, with: male ? male.name : pick(MALE), innocent: Math.random() < 0.6 };
    log(`📵 ${g.name} перестала отвечать. Ни звонков, ни сообщений`, 'b');
  }
  if (id === 'father') {
    S.arc = { id, day: S.day, step: 0 };
    log(`👨 Отец ${g.name} запретил ей с тобой встречаться`, 'b');
    later(() => modal(`${scene('father')}<h3 class="center">Отец против</h3>
      <p class="center">${g.name} плачет в трубку: «Папа сказал, что ты мне не пара и чтобы я с тобой больше не виделась. Я не знаю, что делать...»</p>
      <button class="btn big" onclick="closeModal();openArc()">Что делать?</button>`));
  }
}

/** Срок вышел — развязка без тебя */
function arcTimeout() {
  const g = G(), a = S.arc, days = S.day - a.day;
  if (a.id === 'accident' && days >= 2) {
    const r = addRel(-30); S.arc = null; g.mood = 'sad';
    log(`🚑 Её родители продали машину и оплатили операцию сами. ${g.name} поправится, но запомнила, что тебя не было рядом: ${r}%`, 'b');
    later(() => modal(`${scene('hospital')}<h3 class="center">Операцию оплатили без тебя</h3><p class="center">Родители ${g.name} продали машину. Она поправится... но смотрит на тебя иначе.</p><p class="center">${dl(r)}</p><button class="btn big" onclick="closeModal()">...</button>`));
  }
  if (a.id === 'silence' && days >= 3 && a.step < 2) {
    const r = addRel(-10); S.arc = null;
    if (!a.innocent) g.cheat.risk = clamp(g.cheat.risk + 15, 0, 100);
    log(`📵 ${g.name} объявилась сама: «Прости, мне нужно было побыть одной». Ты так и не узнал, где она была: ${r}%`, 'b');
  }
  if (a.id === 'father') {
    addRel(-2);
    if (days >= 6) {
      S.arc = null;
      if (g.rel >= 90) log(`👨 Отец ${g.name} смирился: «Раз она так тебя любит — что уж»`, 'g');
      else { const r = addRel(-15); log(`👨 ${g.name} не выдержала давления отца: ${r}%`, 'b'); }
    }
  }
}

/* --- окно события --- */
export function openArc() {
  const g = G(), a = S.arc; if (!a) return;
  if (a.id === 'accident') {
    const used = a.used || [];
    const opt = (k: string, l: string, sub: string, dis = false) => `<button class="opt" ${dis || used.includes(k) ? 'disabled' : ''} onclick="arcAct('${k}')"><span>${l}</span><small>${used.includes(k) ? 'уже сделано' : sub}</small></button>`;
    modal(`${scene('hospital')}<h3 class="center">Операция для ${g.name}</h3>
      <p class="center">Осталось собрать: <b>${a.need}$</b> · у тебя ${S.money}$ · срок: ${Math.max(0, 2 - (S.day - a.day))} дн.</p>
      <div class="opts">
        ${opt('pay', `💳 Оплатить операцию (${a.need}$)`, S.money >= a.need ? 'всё, что осталось' : 'не хватает денег', S.money < a.need)}
        ${opt('loan', `🏦 Взять кредит: +${LOAN.take}$ сейчас`, `вернуть ${LOAN.back}$ по ${LOAN.daily}$ в день`, (S.debt || 0) > 0)}
        ${opt('parents', '👪 Попросить её родителей вложиться', 'могут покрыть часть')}
        ${opt('friends', '👥 Устроить сбор среди её друзей', 'зависит от того, как они к тебе относятся')}
        ${opt('sell', '🛍️ Продать свои дорогие вещи', S.me.wear > 0 ? '+600$, внешность −1' : 'нечего продавать', S.me.wear <= 0)}
      </div><button class="btn ghost" onclick="closeModal()">Позже</button>`);
  }
  if (a.id === 'silence') {
    if (a.step < 1) return modal(`${scene('silence')}<h3 class="center">${g.name} не отвечает</h3>
      <p class="center">Уже ${S.day - a.day + 1} дн. ни сообщений, ни звонков. В соцсетях — тишина.</p>
      <div class="opts">
        <button class="opt" ${canDo('friend') ? '' : 'disabled'} onclick="arcAct('ask')"><span>👥 Спросить у её подруг</span><small>${canDo('friend') ? costTag('friend') : whyNot('friend')}</small></button>
        <button class="opt" ${canDo('gift') ? '' : 'disabled'} onclick="arcAct('visit')"><span>🚪 Приехать к ней домой</span><small>${canDo('gift') ? costTag('gift') : whyNot('gift')}</small></button>
        <button class="opt" onclick="closeModal()"><span>⏳ Подождать, сама объявится</span><small>но можешь так и не узнать правду</small></button>
      </div>`);
    return modal(`${scene('rain')}<h3 class="center">Ты нашёл её</h3>
      <p class="center">${g.name} гуляла с <b>${a.with}</b> — другом детства. Увидев тебя, она побледнела.</p>
      <div class="opts">
        <button class="opt" onclick="arcAct('talk')"><span>🗣 Спокойно поговорить</span><small>зависит от: 💗 её Характер</small></button>
        <button class="opt" onclick="arcAct('meet')"><span>🤝 Предложить познакомиться с ним</span><small>показать, что ты не ревнуешь</small></button>
        <button class="opt" onclick="arcAct('scene')"><span>😡 Устроить сцену ревности</span><small>прямо при нём</small></button>
      </div>`);
  }
  if (a.id === 'father') {
    modal(`${scene('father')}<h3 class="center">Её отец против вас</h3>
      <p class="center">Каждый день под запретом — ей тяжело (−2% в день). Через неделю что-то решится само — но не факт, что в твою пользу.</p>
      <div class="opts">
        <button class="opt" ${canDo('date') ? '' : 'disabled'} onclick="arcAct('talkdad')"><span>👔 Прийти к нему на серьёзный разговор</span><small>${canDo('date') ? costTag('date') + ' · поможет хорошая работа и ум' : whyNot('date')}</small></button>
        <button class="opt" ${canDo('work') ? '' : 'disabled'} onclick="arcAct('helpdad')"><span>🔨 Помочь ему на даче целый день</span><small>${canDo('work') ? costTag('work') + ' · без зарплаты' : whyNot('work')}</small></button>
        <button class="opt" onclick="arcAct('secret')"><span>🤫 Встречаться тайно</span><small>ей приятно, но проблему не решает</small></button>
      </div><button class="btn ghost" onclick="closeModal()">Позже</button>`);
  }
}

function done(text: string, rel: number, sc: string, ach?: string) {
  const r = addRel(rel);
  S.arc = null; S.interacted = true;
  if (ach) unlock(ach);
  if (r > 0) { gainXp(5); sfx('good'); } else sfx('bad');
  log(`${text.replace(/<[^>]+>/g, '')} ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : 'b');
  modal(`${scene(sc)}<p class="center">${text}</p><p class="center">Отношения: ${dl(r)}</p><button class="btn big" onclick="closeModal()">Дальше</button>`);
  save(); after();
}

export function arcAct(k: string) {
  const g = G(), a = S.arc; if (!a) return;
  if (a.id === 'accident') {
    a.used = a.used || [];
    if (k === 'pay') {
      if (S.money < a.need) return;
      S.money -= a.need; g.mood = 'romantic';
      return done(`Операция прошла успешно. ${g.name} открывает глаза и первым видит тебя: «Ты... это ты всё оплатил? Я никогда этого не забуду».`, 25, 'hospital', 'hero');
    }
    if (k === 'loan') { S.money += LOAN.take; S.debt = (S.debt || 0) + LOAN.back; a.used.push(k); log(`🏦 Ты взял кредит: +${LOAN.take}$, вернуть ${LOAN.back}$`, 'i'); }
    if (k === 'parents') {
      a.used.push(k);
      if (Math.random() * 100 < chance('social', 10)) { a.need = Math.max(0, a.need - 1000); log('👪 Её родители собрали 1000$', 'g'); }
      else { a.need = Math.max(0, a.need - 200); log('👪 Родители смогли дать совсем немного: 200$', 'n'); }
    }
    if (k === 'friends') {
      a.used.push(k);
      const avg = g.friends.reduce((s, f) => s + f.att, 0) / g.friends.length;
      const sum = Math.round(avg * 12 / 50) * 50;
      a.need = Math.max(0, a.need - sum);
      log(`👥 Её друзья собрали ${sum}$`, sum >= 600 ? 'g' : 'n');
    }
    if (k === 'sell' && S.me.wear > 0) { a.used.push(k); S.me.wear--; S.money += 600; log('🛍️ Ты продал дорогие вещи: +600$', 'i'); }
    if (a.need <= 0) return done(`Все вместе вы собрали нужную сумму. Операция прошла успешно, и ${g.name} знает, кто всё это организовал.`, 20, 'hospital', 'hero');
    save(); renderGame(); return openArc();
  }

  if (a.id === 'silence') {
    if (k === 'ask') {
      if (!spend('friend')) return;
      const f = [...g.friends].sort((x, y) => y.att - x.att)[0];
      if (f.att >= 40) { a.step = 1; unlock('childhood'); log(`👥 ${f.name}: «Она с ${a.with}... это её друг детства. Я тебе ничего не говорила»`, 'i'); }
      else { f.att = clamp(f.att - 5, 0, 100); log(`👥 ${f.name} отмахнулась: «Не знаю я ничего»`, 'n'); save(); renderGame(); return openArc(); }
      save(); renderGame(); return openArc();
    }
    if (k === 'visit') {
      if (!spend('gift')) return;
      if (Math.random() < 0.6) { a.step = 1; unlock('childhood'); log(`🚪 Соседка сказала: ${g.name} ушла с каким-то парнем. Ты догнал их в парке`, 'i'); }
      else { log('🚪 Дома никого. Дверь не открыли', 'n'); save(); renderGame(); return openArc(); }
      save(); renderGame(); return openArc();
    }
    a.step = 2;
    if (k === 'talk') {
      if (Math.random() * 100 < chance('char', 0)) {
        if (a.innocent) return done(`«У ${a.with} умер отец, он был на грани. Я не могла его бросить... и не знала, как тебе объяснить. Прости, что пропала». Она обнимает тебя.`, 6, 'rain');
        g.cheat.risk = clamp(g.cheat.risk + 10, 0, 100);
        return done(`«Я... запуталась. Он был моей первой любовью. Но я выбираю тебя. Правда». Звучит не очень уверенно.`, -5, 'rain');
      }
      return done('Разговор превратился в ссору. Она ушла, хлопнув дверью.', -10, 'broken');
    }
    if (k === 'meet') {
      if (a.innocent) return done(`Ты протянул ${a.with} руку. Он оказался нормальным парнем, а ${g.name} смотрела на тебя с гордостью.`, 9, 'friends');
      g.cheat.risk = clamp(g.cheat.risk - 10, 0, 100);
      return done(`${a.with} неловко ушёл. ${g.name} поняла, что зашла слишком далеко, и оборвала с ним общение.`, -3, 'rain');
    }
    if (k === 'scene') { g.mood = 'angry'; return done(a.innocent ? 'Ты кричал при нём, а она ведь просто поддерживала друга в беде. Ей было стыдно за тебя.' : 'Ты устроил скандал. Она молча ушла с ним.', a.innocent ? -15 : -20, 'broken'); }
  }

  if (a.id === 'father') {
    if (k === 'talkdad') {
      if (!spend('date')) return;
      const ok = S.job.lvl > g.demand || Math.random() * 100 < 25 + myStat('mind') * 5 + myStat('charm') * 3;
      if (ok) return done(`Вы проговорили два часа. В конце он пожал тебе руку: «Ладно. Вижу, парень ты серьёзный».`, 12, 'parents', 'father_ok');
      addRel(-5); log('👨 Разговор с её отцом не задался: −5%', 'b'); save(); renderGame(); return openArc();
    }
    if (k === 'helpdad') {
      if (!spend('work')) return;
      if (Math.random() * 100 < 40 + myStat('mind') * 3 + (S.me.fit > 50 ? 15 : 0)) return done('Вы вместе перекрыли крышу на даче. Вечером он налил тебе чаю и сказал: «Руки у тебя откуда надо растут».', 14, 'parents', 'father_ok');
      addRel(-3); log('🔨 На даче ты больше мешал, чем помогал: −3%', 'b'); save(); renderGame(); return openArc();
    }
    if (k === 'secret') { const r = addRel(3); S.interacted = true; log(`🤫 Тайная встреча с ${g.name}: +${r}%`, 'g'); closeModal(); save(); after(); }
  }
}

/** Баннер на вкладке «Она» */
export function arcBanner() {
  const a = S.arc; if (!a) return '';
  const g = G(), d = S.day - a.day;
  const t = a.id === 'accident' ? `🚑 ${g.name} в больнице — нужно ${a.need}$ на операцию` : a.id === 'silence' ? (a.step < 1 ? `📵 ${g.name} не отвечает уже ${d + 1} дн.` : `📵 Ты знаешь, где она была`) : `👨 Отец ${g.name} против ваших отношений`;
  const sub = a.id === 'accident' ? `Срок: ${Math.max(0, 2 - d)} дн. Разговоры и свидания недоступны.` : a.id === 'silence' ? 'Разговоры и свидания недоступны. Что случилось?' : `Каждый день под запретом: −2%. Решится само через ${Math.max(0, 6 - d)} дн.`;
  return `<section class="panel arc"><div class="row" style="justify-content:space-between"><div><h3>${t}</h3><small>${sub}</small></div>
    <button class="btn" onclick="openArc()">Действовать</button></div></section>`;
}
