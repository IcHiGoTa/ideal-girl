// Создание девушки, начало игры, расставание, свадьба
import { S, setS, SETUP, setSETUP, G, save, load, clearSave, log } from '../core/state';
import { pick, rnd } from '../core/util';
import { matchInfo, newQuote } from '../core/logic';
import { MAX_ENERGY, START_MONEY, AGENCY_PRICE } from '../data/config';
import { STATS, APPEAR, ETHNIC, AGES } from '../data/appearance';
import { HOBBIES, MUSIC, FOOD, MOVIES, COLORS, SECRETS, MSTYLE, STYLE2M } from '../data/profile';
import { DREAMS } from '../data/relationship';
import { STAGES } from '../data/tasks';
import { closeModal, modal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { screenMenu, screenSetup, screenNewGirl, screenWin } from '../ui/screens';
import { makeFriends } from './friends';
import { tick } from './day';
import type { Girl, Stats, StatId } from '../types';

/* --- меню --- */
export function startCareer() {
  const has = load();
  if (has && has.phase !== 'win' && !confirm('Начать новую игру? Текущее сохранение будет удалено.')) return;
  setS(null); initSetup(false); screenSetup();
}
export function continueGame() { setS(load()); if (!S) return screenMenu(); route(); tick(); }
export function route() {
  if (S.phase === 'game') renderGame();
  else if (S.phase === 'newgirl') screenNewGirl();
  else if (S.phase === 'win') screenWin();
}
export function toMenu() { save(); screenMenu(); }
export function resetAll() { clearSave(); startCareer(); }
export function resetToMenu() { clearSave(); screenMenu(); }

/* --- экран создания --- */
export function initSetup(agency: boolean) {
  setSETUP({
    agency, left: 10,
    stats: Object.fromEntries(STATS.map(s => [s.id, 0])) as Stats,
    prefs: S && S.prefs ? { ...S.prefs } : { ...Object.fromEntries(Object.keys(APPEAR).map(k => [k, 'any'])), age: 'any' },
  });
}
export function openAgency() { initSetup(true); screenSetup(); }
export function setPref(k: string, v: string) { SETUP.prefs[k] = v; screenSetup(); }
export function alloc(id: StatId, d: number) {
  const v = SETUP.stats[id] + d;
  if (v < 0 || v > 30 || (d > 0 && SETUP.left <= 0)) return;
  SETUP.stats[id] = v; SETUP.left -= d; screenSetup();
}

export function makeGirl(stats: Stats, prefs: Record<string, string>, guaranteed: boolean): Girl {
  const app = {} as Girl['app'];
  for (const k in APPEAR) { const keys = Object.keys(APPEAR[k].opts); const p = prefs[k]; app[k] = (guaranteed && p && p !== 'any') ? p : pick(keys); }
  const ar = (guaranteed && prefs.age && prefs.age !== 'any') ? AGES[prefs.age].r : [18, 35];
  const g: Girl = {
    name: pick(ETHNIC[app.ethnic].names), age: rnd(ar[0], ar[1]), stats: { ...stats }, app,
    hobby: pick(HOBBIES), music: pick(MUSIC), food: pick(FOOD), movie: pick(MOVIES), color: pick(COLORS),
    likes: { body: rnd(0, 3), style: Math.random() < .6 ? STYLE2M[app.style] : pick(Object.keys(MSTYLE)) },
    secret: pick(SECRETS).id, secretUsed: false, known: {},
    dream: { id: pick(DREAMS).id, step: 0, done: false }, rel: 30, stage: 0, done: {}, since: S ? S.day : 1,
    friends: [],
  };
  g.friends = makeFriends(g);
  return g;
}
export function randomStats(): Stats {
  const s = Object.fromEntries(STATS.map(x => [x.id, 0])) as Stats;
  for (let i = 0; i < 10; i++) s[pick(STATS).id]++;
  return s;
}

export function finishSetup() {
  if (!S) {
    setS({
      v: 2, phase: 'game', day: 1, money: START_MONEY, energy: MAX_ENERGY, resetAt: null, points: 0, tokens: 0,
      prefs: { ...SETUP.prefs }, me: { fit: 35, style: 'casual', groom: 50 },
      girl: null, special: null, log: [], breakups: 0, girls: 0, interacted: false, tasksToday: 0, quote: '',
    });
  } else { S.money -= AGENCY_PRICE; S.prefs = { ...SETUP.prefs }; }
  startWithGirl(makeGirl(SETUP.stats, SETUP.prefs, true));
}

export function startWithGirl(g: Girl) {
  S.girl = g; S.girls++; S.phase = 'game'; S.special = null; S.interacted = false;
  log(`Ты познакомился с ${g.name}, ${g.age} лет. Её хобби — ${g.hobby}.`, 'g');
  newQuote(); save(); renderGame();
}
export function freeGirl() { startWithGirl(makeGirl(randomStats(), S.prefs, false)); }

/* --- расставание --- */
export function askBreakup() {
  modal(`<h3>Расстаться с ${G().name}?</h3><p>Отношения закончатся, придётся искать новую девушку. Деньги, очки и твоя форма останутся.</p>
    <div class="row"><button class="btn danger" onclick="closeModal();breakup(true)">Да, расстаться</button><button class="btn ghost" onclick="closeModal()">Передумал</button></div>`);
}
export function breakup(voluntary: boolean) {
  const g = G(); S.breakups++; S.phase = 'newgirl';
  S.lastBreak = { name: g.name, days: S.day - g.since, voluntary, stage: STAGES[g.stage].name };
  log(voluntary ? `Ты расстался с ${g.name}.` : `${g.name} ушла от тебя.`, 'b');
  save(); closeModal(); screenNewGirl();
}

/* --- свадьба --- */
export function finalScore() {
  const g = G(), m = matchInfo().pct, avg = Object.values(g.stats).reduce((a, b) => a + b, 0) / 150;
  return { m, avg, total: Math.round(m * 30 + avg * 25 + (g.rel / 169) * 30 + (g.dream.done ? 15 : 0)) };
}
export function win() {
  S.phase = 'win'; log(`💍 Свадьба с ${G().name}!`, 'g'); save(); closeModal(); screenWin();
}
