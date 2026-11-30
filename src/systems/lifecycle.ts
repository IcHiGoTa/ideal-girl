// Создание девушки, начало игры, расставание
import { S, setS, SETUP, setSETUP, G, UI, save, load, clearSave, log } from '../core/state';
import { pick, rnd, clamp, shuffle } from '../core/util';
import { newQuote, gainXp, rank } from '../core/logic';
import { MAX_ENERGY, START_MONEY, AGENCY_PRICE, DAY_START, PATIENCE_START } from '../data/config';
import { STATS, APPEAR, ETHNIC, AGES } from '../data/appearance';
import { HOBBIES, MUSIC, FOOD, MOVIES, COLORS, SECRETS, MSTYLE, STYLE2M, FACTS } from '../data/profile';
import { DREAMS } from '../data/relationship';
import { STAGES } from '../data/tasks';
import { rollMood } from '../data/moods';
import { closeModal, clearQueue, modal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { screenMenu, screenSetup, screenNewGirl, screenEnding } from '../ui/screens';
import { makeFriends } from './friends';
import { phoneCatchUp } from './phone';
import { tick } from './day';
import { checkAch } from './meta';
import type { Girl, Stats, StatId, DiffId, MyStat } from '../types';
import { DIFF } from '../data/difficulty';
import { tip } from './tutorial';
import { yandereEnd } from './yandere';

/* --- меню --- */
export function startCareer() {
  const has = load();
  if (has && has.phase !== 'win' && !confirm('Начать новую игру? Текущее сохранение будет удалено.')) return;
  setS(null); initSetup(false); screenSetup();
}
export function continueGame() {
  setS(load()); if (!S) return screenMenu();
  UI.chat = null; phoneCatchUp();   // что она писала, пока тебя не было
  route(); tick();
  if (S.phase === 'game') tip('welcome');
}
export function route() {
  if (S.phase === 'game') renderGame();
  else if (S.phase === 'newgirl') screenNewGirl();
  else if (S.phase === 'win') screenEnding();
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
    diff: S ? S.diff : 'normal',
  });
}
export function openAgency() { initSetup(true); screenSetup(); }
export function setPref(k: string, v: string) { SETUP.prefs[k] = v; screenSetup(); }
export function setDiff(d: DiffId) { SETUP.diff = d; screenSetup(); }
export function alloc(id: StatId, d: number) {
  const v = SETUP.stats[id] + d;
  if (v < 0 || v > 30 || (d > 0 && SETUP.left <= 0)) return;
  SETUP.stats[id] = v; SETUP.left -= d; screenSetup();
}

/** Какой уровень работы парня она ждёт */
function makeDemand(style: string, age: number) {
  const base: Record<string, number> = { business: 3, classic: 2, jirai: 2, kawaii: 1, goth: 0, punk: 0, sport: 1 };
  return clamp((base[style] ?? 1) + rnd(-1, 1) + (age >= 26 ? 1 : 0), 0, 5);
}

/** Её ожидания к парню: сколько и насколько высоко — зависит от сложности и её запросов */
function makeWants(d: DiffId, demand: number) {
  const D = DIFF[d], w: Girl['wants'] = {};
  shuffle(['look', 'charm', 'mind'] as MyStat[]).slice(0, D.wants).forEach(k => { w[k] = clamp(rnd(D.wantMin, D.wantMax) + (demand >= 3 ? 1 : 0), 1, 10); });
  return w;
}

export function makeGirl(stats: Stats, prefs: Record<string, string>, guaranteed: boolean, d: DiffId = S ? S.diff : 'normal'): Girl {
  const app = {} as Girl['app'];
  for (const k in APPEAR) { const keys = Object.keys(APPEAR[k].opts); const p = prefs[k]; app[k] = (guaranteed && p && p !== 'any') ? p : pick(keys); }
  const ar = (guaranteed && prefs.age && prefs.age !== 'any') ? AGES[prefs.age].r : [18, 35];
  const age = rnd(ar[0], ar[1]), day = S ? S.day : 1, demand = makeDemand(app.style, age);
  const g: Girl = {
    name: pick(ETHNIC[app.ethnic].names), age, stats: { ...stats }, app,
    hobby: pick(HOBBIES), music: pick(MUSIC), food: pick(FOOD), movie: pick(MOVIES), color: pick(COLORS),
    likes: { body: rnd(0, 3), style: Math.random() < .6 ? STYLE2M[app.style] : pick(Object.keys(MSTYLE)) },
    secret: pick(SECRETS).id, secretUsed: false, known: {},
    dream: { id: pick(DREAMS).id, step: 0, done: false }, rel: DIFF[d].startRel, stage: 0, done: {}, since: day,
    friends: [], mood: 'happy', demand,
    cheat: { risk: 0, happened: false, day: 0, with: '', revealed: false, forgiven: false }, bad: 0, lifeDay: 0,
    ignores: 0, onTime: 0, patience: DIFF[d].patience,
    wants: makeWants(d, demand), bday: day + rnd(6, 22), bdayDone: false, obsess: 0, nextChange: day + rnd(4, 7),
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
      v: 3, phase: 'game', day: 1, hour: DAY_START, money: START_MONEY, energy: MAX_ENERGY, regenAt: null, points: 0,
      prefs: { ...SETUP.prefs }, me: { fit: 35, style: 'casual', groom: 50, charm: 3, mind: 3, wear: 0, hair: 'short', hairC: 'dark', beard: 'none', beardFrom: 0 },
      job: { lvl: 0, xp: 0, perf: 50, lastWork: 1 }, xp: 0,
      girl: null, special: null, log: [], phone: { chats: [], nextAt: 0, recent: [] }, diary: [], dayStartRel: 30, cnt: {},
      breakups: 0, girls: 0, interacted: false, quote: '', diff: SETUP.diff,
    });
  } else { S.money -= AGENCY_PRICE; S.prefs = { ...SETUP.prefs }; S.diff = SETUP.diff; }
  startWithGirl(makeGirl(SETUP.stats, SETUP.prefs, true, SETUP.diff));
}

export function startWithGirl(g: Girl) {
  S.girl = g; S.girls++; S.phase = 'game'; S.special = null; S.interacted = false; S.dayStartRel = g.rel;
  S.phone.chats = S.phone.chats.filter(c => c.id === 'boss');   // старая переписка удалена
  S.phone.nextAt = Date.now() + 15 * 60000;                      // первое сообщение — минут через 15
  S.arc = null; S.arcsSeen = [];                                 // сюжетные события — у каждой девушки свои
  UI.chat = null; UI.tab = 'girl';
  log(`Ты познакомился с ${g.name}, ${g.age} лет. Её хобби — ${g.hobby}.`, 'g');
  // опыт: опытный парень сразу кое-что понимает о девушке
  const perk = rank() >= 5 ? 2 : rank() >= 2 ? 1 : 0;
  shuffle(Object.keys(FACTS).filter(f => f !== 'secret')).slice(0, perk).forEach(f => { g.known[f] = true; });
  if (perk) log(`😎 Опыт подсказывает: ты сразу кое-что понял о ней (${perk} факт.)`, 'i');
  g.mood = rollMood(1);
  newQuote(); save(); renderGame();
  tip('welcome');
  if (S.diff === 'extreme') tip('yandere');
  if (S.diff === 'hard') tip('tsundere');
}
export function freeGirl() { startWithGirl(makeGirl(randomStats(), S.prefs, false)); }

/* --- расставание --- */
export function askBreakup() {
  modal(`<h3>Расстаться с ${G().name}?</h3><p>Отношения закончатся, придётся искать новую девушку. Деньги, работа, очки, опыт и твоя форма останутся.</p>
    <div class="row"><button class="btn danger" onclick="closeModal();breakup(true)">Да, расстаться</button><button class="btn ghost" onclick="closeModal()">Передумал</button></div>`);
}
export function breakup(voluntary: boolean) {
  if (voluntary && S.diff === 'extreme') return yandereEnd('Ты сказал, что уходишь. Она улыбнулась: «Нет. Не уходишь».');
  const g = G(); S.breakups++; S.phase = 'newgirl';
  S.lastBreak = { name: g.name, days: S.day - g.since, voluntary, stage: STAGES[g.stage].name };
  log(voluntary ? `Ты расстался с ${g.name}.` : `${g.name} ушла от тебя.`, 'b');
  gainXp(3);   // горький, но опыт
  checkAch(); save(); clearQueue(); closeModal(); screenNewGirl();
}
