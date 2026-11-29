// Смена дня (реальное время) и случайные события
import { S, G, save, log } from '../core/state';
import { clamp, hms, pick, rnd, dl } from '../core/util';
import { addRel, after, newQuote } from '../core/logic';
import { MAX_ENERGY } from '../data/config';
import { SPECIALS, BAD_EVENTS, GOOD_EVENTS } from '../data/events';
import { modal, closeModal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from './lifecycle';
import { friendsDaily } from './friends';

/** Вызывается каждую секунду: обновляет таймер и наступает новый день */
export function tick() {
  if (!S || S.phase !== 'game') return;
  if (S.resetAt && Date.now() >= S.resetAt) { newDay(); return; }
  const el = document.getElementById('timer');
  if (el) el.textContent = S.resetAt
    ? `⏳ Энергия восстановится через ${hms(S.resetAt - Date.now())}`
    : '⚡ Таймер запустится, когда потратишь первую энергию';
}

export function skipWait() { if (S) { S.resetAt = Date.now(); tick(); } }

export function newDay() {
  const g = G();
  if (!S.interacted) { addRel(-5); log(`${g.name} весь день ждала от тебя внимания: −5%`, 'b'); }
  else if (g.rel > 60) addRel(-1);   // рутина: чувства нужно поддерживать
  S.me.groom = Math.max(0, S.me.groom - 4);
  friendsDaily();
  S.day++; S.energy = MAX_ENERGY; S.resetAt = null; S.interacted = false; S.tasksToday = 0;
  log(`☀️ Наступил день ${S.day}. Энергия восстановлена.`, 'n');
  if (S.special) { S.special.left--; if (S.special.left <= 0) { log(`Особое задание «${SPECIALS[S.special.i].t}» упущено`, 'b'); S.special = null; } }
  if (!S.special && S.day > 2 && Math.random() < .35) { S.special = { i: rnd(0, SPECIALS.length - 1), left: 2 }; log(`⭐ Появилось особое задание: ${SPECIALS[S.special.i].t}`, 'g'); }
  if (g.rel <= 0) return breakup(false);
  newQuote(); save(); renderGame();
  if (Math.random() < .45) randomEvent();
}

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
        <button class="opt" onclick="badChoice('talk')"><span>Спокойно поговорить</span><small>шанс ${talkChance()}%</small></button>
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
      log(t, 'g');
    } else { addRel(-6); log('Разговор перерос в ссору: −6%', 'b'); }
  }
  if (c === 'fight') {
    addRel(-10); let t = 'Скандал: −10%';
    if (Math.random() < .35 && g.stats.char < 30) { g.stats.char++; t += '. Но она задумалась — 💗 Характер +1'; }
    log(t, 'b');
  }
  closeModal(); after();
}
