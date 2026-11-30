// Телефон: переписка с ней, её друзьями и начальником.
// Она пишет по реальным часам. Не ответил вовремя — обида, и чем чаще это происходит,
// тем сильнее падают отношения и тем меньше она готова ждать.
import { S, G, UI, save, log } from '../core/state';
import { clamp, pick, rnd } from '../core/util';
import { addRel, after, gainXp, rank, diff, grow } from '../core/logic';
import { jealous, calm } from './yandere';
import { tip } from './tutorial';
import { sfx } from './audio';
import { voice } from '../data/voice';
import { arcSilent } from './arcs';
import { herMessage, MORNING, IGNORED, LATE } from '../data/phone';
import { toneAdj, MOODS } from '../data/moods';
import { PATIENCE_MIN, PATIENCE_STEP, MSG_EVERY, QUIET } from '../data/config';
import { renderGame } from '../ui/game';
import { toast } from '../ui/modal';
import { revealCheat } from './life';
import { breakup } from './lifecycle';
import type { Chat, Friend, PhoneOpt } from '../types';

const MIN = 60000;

function chat(id: string, name: string, icon: string): Chat {
  let c = S.phone.chats.find(x => x.id === id);
  if (!c) { c = { id, name, icon, msgs: [], unread: 0 }; S.phone.chats.unshift(c); }
  c.name = name;
  return c;
}
const herChat = () => chat('her', G().name, '💖');

function push(c: Chat, t: string, me = false) {
  c.msgs.push({ me, t, h: S.hour, d: S.day });
  c.msgs = c.msgs.slice(-40);
  if (!me && UI.chat !== c.id) c.unread++;
  S.phone.chats = [c, ...S.phone.chats.filter(x => x !== c)];
}

/* --- реальное время --- */
const isQuiet = (t: number) => { const h = new Date(t).getHours(); return h >= QUIET[0] && h < QUIET[1]; };
const interval = () => rnd(MSG_EVERY[0], MSG_EVERY[1]) * MIN;
/** Ближайшее утро после ночной тишины */
function morning(t: number) { const d = new Date(t); d.setHours(QUIET[1], rnd(0, 59), 0, 0); if (d.getTime() <= t) d.setDate(d.getDate() + 1); return d.getTime(); }

/** Она пишет сама. at — когда отправлено (для догоняющей обработки). */
function herText(m?: ReturnType<typeof herMessage>, at = Date.now()) {
  const c = herChat(); if ((c.wait && !c.wait.late) || arcSilent()) return false;
  // не повторяться: берём сообщение, которого не было среди последних
  if (!m) { for (let i = 0; i < 10; i++) { m = herMessage(G()); if (!S.phone.recent.includes(m.t)) break; } }
  S.phone.recent = [m.t, ...S.phone.recent].slice(0, 20);
  push(c, m.t);
  c.wait = { opts: m.opts, sent: at, until: at + G().patience * MIN };
  if (at > Date.now() - 5000) { sfx('msg'); tip('phone'); }
  return true;
}
export function herMorning() { herText(pick(MORNING)(G())); }
/** Она пишет конкретное сообщение (новости, день рождения) */
export function herSay(t: string, opts: PhoneOpt[]) {
  const c = herChat();
  if (c.wait && !c.wait.late) { push(c, t); return; }   // уже ждёт ответа — просто ещё одно сообщение
  herText({ t, opts });
}

/** Не ответил вовремя: обида, падают отношения и настроение, терпение уменьшается */
function offend(c: Chat) {
  const g = G(), w = c.wait;
  w.late = true;
  g.ignores++; g.onTime = 0;
  const pen = Math.round(Math.min(20, 3 + g.ignores * 2) * diff().loss);
  g.rel = clamp(g.rel - pen, 0, 169);
  jealous(30, 'ты не ответил на сообщение');
  g.mood = Math.random() < 0.6 ? 'angry' : 'sad';
  g.patience = Math.max(PATIENCE_MIN, g.patience - PATIENCE_STEP);
  push(c, pick(IGNORED[Math.min(2, Math.floor((g.ignores - 1) / 2))]));
  S.cnt.ignored = (S.cnt.ignored || 0) + 1;
  log(`📱 ${g.name} не дождалась ответа и обиделась: −${pen}%, ${MOODS[g.mood].ic} ${MOODS[g.mood].n.toLowerCase()}. Теперь ждёт не дольше ${fmtMin(g.patience)}`, 'b');
  return pen;
}

/** Каждую секунду из tick(): сроки ответов и новые сообщения. true — что-то изменилось. */
export function phoneReal(): boolean {
  if (!S || S.phase !== 'game' || !S.girl) return false;
  const nowMs = Date.now(), c = S.phone.chats.find(x => x.id === 'her');
  let changed = false;
  if (c?.wait && !c.wait.late && c.wait.until && nowMs > c.wait.until) {
    const pen = offend(c); changed = true;
    if (S.phase !== 'game') return false;
    toast(`😠 ${G().name} обиделась, что ты не ответил: −${pen}%`);
    if (G().rel <= 0) { breakup(false); return false; }
  }
  if (nowMs >= S.phone.nextAt) {
    if (isQuiet(nowMs)) S.phone.nextAt = morning(nowMs);
    else {
      if (herText()) { changed = true; toast(`💬 ${G().name}: ${herChat().msgs.at(-1).t}`); }
      S.phone.nextAt = nowMs + interval();
    }
  }
  return changed;
}

/** При входе в игру: что она писала, пока тебя не было */
export function phoneCatchUp() {
  if (!S || S.phase !== 'game' || !S.girl) return;
  const nowMs = Date.now(); let t = S.phone.nextAt, total = 0, n = 0, guard = 0;
  // сначала — уже висящее сообщение
  const c0 = S.phone.chats.find(x => x.id === 'her');
  if (c0?.wait && !c0.wait.late && c0.wait.until && nowMs > c0.wait.until) { total += offend(c0); n++; }
  while (t <= nowMs && n < 4 && guard++ < 50 && S.phase === 'game') {
    if (isQuiet(t)) { t = morning(t); continue; }
    if (herText(undefined, t)) {
      const w = herChat().wait;
      if (w.until <= nowMs) { total += offend(herChat()); n++; t = w.until + interval(); continue; }
    }
    t += interval();
  }
  if (S.phase !== 'game') return;
  S.phone.nextAt = Math.max(t, nowMs + 5 * MIN);
  if (n) {
    const times = `${n} ${n >= 2 && n <= 4 ? 'раза' : 'раз'}`;
    log(`📱 Пока тебя не было, ${G().name} писала и не дождалась ответа (${times}): −${total}%`, 'b');
    setTimeout(() => toast(`📱 Пока тебя не было, ${G().name} обиделась ${times}: −${total}%`), 300);
    if (G().rel <= 0) return breakup(false);
  }
  save();
}

/** Прошло h игровых часов: она может написать и по ходу событий */
export function phoneHours(h: number) {
  const p = 0.08 + Math.min(0.1, G().rel / 1000);
  for (let i = 0; i < h; i++) if (Math.random() < p) { herText(); break; }
}

/** Сообщение от подруги/друга */
export function friendText(f: Friend, kind: 'cheat' | 'gossip' | 'thanks' | 'bday') {
  if (kind === 'bday') { push(chat('f_' + f.name, f.name, '👤'), `Пс! Завтра у ${G().name} день рождения 🎂 Не вздумай забыть! Она обожает ${G().known.color ? 'всё ' + G().color + 'ое... ну, ты понял' : 'сюрпризы'}.`); sfx('msg'); return; }
  const c = chat('f_' + f.name, f.name, '👤');
  if (kind === 'cheat') {
    if (c.wait) return;
    push(c, `Слушай... я не должна этого говорить. Но ты нормальный парень, и мне надоело на это смотреть.`);
    c.wait = { opts: [
      { l: 'Что случилось? Говори как есть', rel: 0, say: '', act: 'cheat' },
      { l: 'Если это сплетни — не надо', rel: 0, say: '', act: 'cheat' }], sent: Date.now(), until: 0 };
  }
  if (kind === 'gossip') push(c, pick([`${G().name} вчера весь вечер про тебя рассказывала 😏`, `Она мне все уши про тебя прожужжала, кстати`, 'Не обижай её, ладно? Она хорошая.']));
  if (kind === 'thanks') push(c, 'Спасибо за кофе! Ты лучше, чем я думала 😄');
}

/** Сообщение от начальника */
export function bossText(t: string) { push(chat('boss', 'Начальник', '👔'), t); }

/* --- интерфейс --- */
export function openChat(id: string) {
  UI.chat = id;
  const c = S.phone.chats.find(x => x.id === id); if (c) c.unread = 0;
  save(); renderGame();
}
export function closeChat() { UI.chat = null; renderGame(); }

export const fmtMin = (m: number) => m >= 60 ? `${Math.floor(m / 60)} ч${m % 60 ? ' ' + (m % 60) + ' мин' : ''}` : `${m} мин`;

/** Лучший ответ для подсказки 💡 (ранг «Опытный» и выше) */
export function bestOpt(opts: { rel: number; tone?: any }[]) {
  if (rank() < 3) return -1;
  let bi = -1, bv = -99;
  opts.forEach((o, i) => { const v = o.rel + toneAdj(G().mood, o.tone); if (v > bv) { bv = v; bi = i; } });
  return bi;
}

export function reply(id: string, i: number) {
  const c = S.phone.chats.find(x => x.id === id); if (!c || !c.wait) return;
  const w = c.wait, o: PhoneOpt = w.opts[i]; c.wait = undefined;
  push(c, o.l, true);
  S.cnt.replies = (S.cnt.replies || 0) + 1;
  if (o.act === 'cheat') {
    push(c, `${G().name} тебе изменила. ${cap1(G().cheat.with)}. Я видела их вместе. Мне жаль...`);
    save(); renderGame();
    return revealCheat(c.name);
  }
  if (id === 'her') {
    const g = G(), adj = toneAdj(g.mood, o.tone);
    let base = o.rel + adj;
    if (w.late) {
      // поздно: хорошее слово весит вдвое меньше, обида уже случилась
      base = base > 0 ? Math.floor(base / 2) : base;
      push(c, pick(LATE));
      if (base > 0) push(c, o.say);
    } else {
      push(c, voice(o.say, g, base >= 0 ? 'pos' : 'neg'));
      g.onTime++;
      g.patience = Math.min(diff().patience, g.patience + 5);
      calm(3);
      if (g.onTime >= 3 && g.ignores > 0) { g.ignores--; g.onTime = 0; log(`📱 ${g.name} оттаивает: ты стабильно отвечаешь вовремя`, 'g'); }
    }
    const r = addRel(base);
    if (r < 0) { g.bad++; S.cnt.bad = (S.cnt.bad || 0) + 1; jealous(10, 'холодный ответ'); if (S.phase !== 'game') return; }
    else if (r > 2) { gainXp(1); grow('charm', 0.1); }
    if (o.rel > 0) S.interacted = true;
    log(`📱 «${o.l}»${w.late ? ' (поздно)' : ''} → ${r > 0 ? '+' : ''}${r}%`, r > 0 ? 'g' : r < 0 ? 'b' : 'n');
    return after();
  }
  if (o.att) { const f = G().friends.find(x => 'f_' + x.name === id); if (f) f.att = clamp(f.att + o.att, 0, 100); }
  save(); renderGame();
}
const cap1 = (s: string) => s ? s[0].toUpperCase() + s.slice(1) : s;
