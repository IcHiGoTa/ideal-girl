// Время: энергия в реальном времени, игровые часы, сон и смена дня
import { S, G, save, log } from '../core/state';
import { clamp, hms, pick, rnd, dl } from '../core/util';
import { addRel, after, newQuote, gainXp } from '../core/logic';
import { MAX_ENERGY, ENERGY_MS, DAY_START, DAY_END } from '../data/config';
import { SPECIALS, BAD_EVENTS, GOOD_EVENTS } from '../data/events';
import { DIARY, CHEAT_HINTS } from '../data/diary';
import { MOODS, rollMood } from '../data/moods';
import { JOBS } from '../data/career';
import { CHEAT_WITH } from '../data/life';
import { tier } from '../data/relationship';
import { modal, closeModal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from './lifecycle';
import { friendsDaily } from './friends';
import { phoneHours, herMorning, friendText, bossText, phoneReal } from './phone';
import { maybeLife } from './life';
import { checkAch, unlock } from './meta';
import { jealous, calm } from './yandere';
import { bdayMorning, bdayNight } from './birthday';
import { beardGrownCheck } from './selfcare';
import { evolve } from './evolve';
import { arcDaily, arcSilent } from './arcs';
import { diff } from '../core/logic';

/* --- энергия (реальное время) --- */
/** Каждую секунду: восстановление энергии и таймер */
export function tick() {
  if (!S || S.phase !== 'game') return;
  if (phoneReal()) { if (S.phase !== 'game') return; save(); renderGame(); return; }
  const cd = document.getElementById('phcd'), w = S.phone.chats.find(x => x.id === 'her')?.wait;
  if (cd && w && !w.late && w.until) cd.textContent = `⏳ Ответь в течение ${hms(w.until - Date.now())}`;
  if (S.regenAt && S.energy < MAX_ENERGY && Date.now() >= S.regenAt) {
    while (S.energy < MAX_ENERGY && Date.now() >= S.regenAt) { S.energy++; S.regenAt += ENERGY_MS; }
    if (S.energy >= MAX_ENERGY) S.regenAt = null;
    save(); renderGame(); return;
  }
  const el = document.getElementById('timer');
  if (el) el.textContent = S.energy >= MAX_ENERGY || !S.regenAt ? 'энергия полная'
    : `+1 через ${hms(S.regenAt - Date.now())} · полная через ${hms(S.regenAt - Date.now() + (MAX_ENERGY - S.energy - 1) * ENERGY_MS)}`;
}

export function skipWait() { if (S) { S.energy = MAX_ENERGY; S.regenAt = null; save(); renderGame(); } }

/* --- игровое время --- */
export const clock = () => `${String(Math.min(S.hour, 24) % 24).padStart(2, '0')}:00`;
export const dayPart = () => S.hour < 12 ? '🌅 Утро' : S.hour < 18 ? '☀️ День' : S.hour < 22 ? '🌆 Вечер' : '🌙 Ночь';

/** Промотать игровое время на h часов */
export function advance(h: number) {
  const from = S.hour;
  S.hour = Math.min(DAY_END, S.hour + h);
  phoneHours(S.hour - from);
  // настроение может смениться посреди дня
  if (h >= 2 && Math.random() < 0.12) { const g = G(); g.mood = rollMood(tier(g.rel)); log(`Настроение ${g.name} сменилось: ${MOODS[g.mood].ic} ${MOODS[g.mood].n}`, 'n'); }
  // жизнь шла спокойно — и вдруг...
  if (h >= 1) maybeLife();
}

/** Лечь спать — наступает следующий день */
export function sleep() {
  if (!S || S.phase !== 'game') return;
  closeModal(); newDay();
}

export function newDay() {
  const g = G(), j = S.job;
  writeDiary();

  // внимание и рутина
  if (!S.interacted) { addRel(-5); log(`${g.name} весь день ждала от тебя внимания`, 'b'); jealous(25, 'целый день без тебя'); }
  else { if (g.rel > 60) addRel(-1); calm(5); }
  if (S.phase !== 'game') return;
  bdayNight();
  S.me.groom = Math.max(0, S.me.groom - 4);
  friendsDaily();

  // работа: если не работаешь — начальство недовольно
  if (j.lastWork < S.day) {
    j.perf = clamp(j.perf - 15, 0, 100);
    if (j.perf <= 0 && j.lvl > 0) {
      j.lvl--; j.perf = 40; j.xp = 0;
      log(`📉 Тебя понизили до «${JOBS[j.lvl].n}» — слишком много прогулов`, 'b');
      unlock('demoted');
      bossText(`Мы вынуждены перевести тебя на должность «${JOBS[j.lvl].n}». Прогулы недопустимы.`);
    } else if (j.perf <= 25) bossText('Ты где пропадаешь? Ещё пара прогулов — и поговорим о понижении.');
  }

  // её запросы: если твоя работа не дотягивает
  if (j.lvl < g.demand && g.stage >= 1 && Math.random() < 0.5) {
    const d = addRel(-(g.demand - j.lvl));
    log(`${g.name} вздыхает, что ты всё ещё «${JOBS[j.lvl].n}»: ${d}%`, 'b');
  }

  // расходы на жизнь
  const rent = 20 + (g.done.movein ? 20 : 0) + g.demand * 5;
  if (S.money >= rent) { S.money -= rent; }
  else { S.money = 0; addRel(-3); log(`💸 Не хватило денег на жизнь (${rent}$). ${g.name} это заметила: −3%`, 'b'); }

  cheatDaily();

  S.day++; S.hour = DAY_START; S.interacted = false; S.dayStartRel = g.rel;
  g.mood = rollMood(tier(g.rel));
  log(`☀️ День ${S.day}. Расходы: −${rent}$. Её настроение: ${MOODS[g.mood].ic} ${MOODS[g.mood].n}`, 'n');

  if (S.special) { S.special.left--; if (S.special.left <= 0) { log(`Особое задание «${SPECIALS[S.special.i].t}» упущено`, 'b'); S.special = null; } }
  if (!S.special && S.day > 2 && Math.random() < .35) { S.special = { i: rnd(0, SPECIALS.length - 1), left: 2 }; log(`⭐ Появилось особое задание: ${SPECIALS[S.special.i].t}`, 'g'); }
  if (!bdayMorning() && !arcSilent() && Math.random() < 0.45) herMorning();
  if (S.day >= g.nextChange) evolve();
  beardGrownCheck();
  arcDaily();

  if (g.rel <= 0) return breakup(false);
  newQuote(); checkAch(); save(); renderGame();
  if (Math.random() < .3) randomEvent();
}

/* --- дневник --- */
function writeDiary() {
  const g = G(), delta = g.rel - S.dayStartRel;
  const b = DIARY.find(x => delta >= x.min);
  const extra: string[] = [];
  extra.push(`${g.name} сегодня: ${MOODS[g.mood].ic} ${MOODS[g.mood].n.toLowerCase()}.`);
  if (S.job.lastWork === S.day) extra.push(`На работе всё по плану (${JOBS[S.job.lvl].n}).`);
  if (g.cheat.happened && !g.cheat.revealed && Math.random() < 0.6) extra.push(pick(CHEAT_HINTS)(g));
  const ev = S.log.filter(l => l.d === S.day && l.cls !== 'n').slice(0, 5).map(l => l.text).reverse();
  S.diary.unshift({ d: S.day, mood: g.mood, me: b.me, rel: g.rel, delta, text: pick(b.lines)(g) + ' ' + extra.join(' '), ev });
  S.diary = S.diary.slice(0, 60);
}

/* --- измена --- */
function cheatDaily() {
  const g = G(), c = g.cheat, k = diff().cheat;
  if (!k) return;   // яндэрэ не изменяет
  if (!c.happened) {
    let d = g.rel > 90 ? -4 : -1;
    if (g.rel < 45) d += (45 - g.rel) / 5;
    if (!S.interacted) d += 4;
    if (g.secret === 'ex' && !g.secretUsed) d += 1;
    if (S.job.lvl < g.demand) d += 1;
    if (g.mood === 'angry') d += 1;
    if (c.forgiven) d += 1;
    c.risk = clamp(Math.round(c.risk + (d > 0 ? d * k : d)), 0, 100);
    if (Math.random() < Math.max(0, c.risk - 25) / 300 * k) {
      c.happened = true; c.day = S.day;
      c.with = g.secret === 'ex' ? 'с бывшим' : pick(CHEAT_WITH);
    }
  } else if (!c.revealed && S.day > c.day) {
    // кто-то из друзей может проговориться
    const f = g.friends.filter(x => x.att >= 45 && x.pers !== 'envious');
    if (f.length && Math.random() < 0.3) friendText(pick(f), 'cheat');
  }
}

/* --- случайные события утром --- */
const talkChance = () => { const g = G(); return clamp(Math.round(40 + g.stats.intel * 1.2 + g.stats.char * 1.2), 5, 95); };

export function randomEvent() {
  const g = G();
  const badP = clamp(0.55 - g.stats.char * 0.015 - g.rel * 0.0015, 0.07, 0.6);
  if (Math.random() < badP) {
    const e = pick(BAD_EVENTS); if (e.money) S.money = Math.max(0, S.money + e.money);
    save(); renderGame();
    modal(`<div class="res">😤</div><h3 class="center">${e.t}</h3><p class="center">${e.d(g)}${e.money ? `<br><b>${e.money}$</b>` : ''}</p>
      <div class="opts">
        <button class="opt" onclick="badChoice('forgive')"><span>Простить</span><small>−2%</small></button>
        <button class="opt" onclick="badChoice('talk')"><span>Спокойно поговорить</span><small>может помочь, а может и нет</small></button>
        <button class="opt" onclick="badChoice('fight')"><span>Устроить скандал</span><small>−10%, но она может сделать выводы</small></button>
        <button class="opt" onclick="badChoice('leave')"><span style="color:var(--red)">Предложить расстаться</span><small>конец отношений</small></button>
      </div>`);
  } else {
    const pool = GOOD_EVENTS.filter(e => g.stats[e.stat] >= 4); const e = pool.length ? pick(pool) : pick(GOOD_EVENTS);
    const r = addRel(e.rel); if (e.money) S.money += e.money;
    log(`😊 ${e.t}: +${r}%${e.money ? `, +${e.money}$` : ''}`, 'g'); save(); renderGame();
    modal(`<div class="res">🥰</div><h3 class="center">${e.t}</h3><p class="center">${e.d(g)}</p><p class="center">${dl(r)}${e.money ? ` · +${e.money}$` : ''}</p><button class="btn big" onclick="closeModal()">Приятно!</button>`);
  }
}

export function badChoice(c: 'forgive' | 'talk' | 'fight' | 'leave') {
  const g = G();
  if (c === 'leave') { closeModal(); return breakup(true); }
  if (c === 'forgive') { addRel(-2); log('Ты простил её: −2%', 'n'); }
  if (c === 'talk') {
    if (Math.random() * 100 < talkChance()) {
      const r = addRel(4); let t = `Вы поговорили и разобрались: +${r}%`;
      if (Math.random() < .3 && g.stats.char < 30) { g.stats.char++; t += ', её 💗 Характер +1'; }
      log(t, 'g'); gainXp(1);
    } else { addRel(-6); log('Разговор перерос в ссору: −6%', 'b'); }
  }
  if (c === 'fight') {
    addRel(-10); let t = 'Скандал: −10%';
    if (Math.random() < .35 && g.stats.char < 30) { g.stats.char++; t += '. Но она задумалась — 💗 Характер +1'; }
    log(t, 'b');
  }
  closeModal(); after();
}
