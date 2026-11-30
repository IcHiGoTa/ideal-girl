import type { State, Setup, Option, DialogOpt, Girl, ByGirl } from '../types';
import { MAX_ENERGY, ENERGY_MS, DAY_START, PATIENCE_START } from '../data/config';

export const SAVE = 'ideal_gf_save_v2';
export const META = 'ideal_gf_meta_v1';

/** localStorage, а если он недоступен — память */
export const store: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> = (() => {
  try { const t = '__t'; localStorage.setItem(t, t); localStorage.removeItem(t); return localStorage; }
  catch { const m: Record<string, string> = {}; return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; }
})();

// Живые привязки: другие модули читают S, меняют только через setS
export let S: State = null;
export function setS(v: State) { S = v; }

export let SETUP: Setup = null;
export function setSETUP(v: Setup) { SETUP = v; }

/** Открытое сейчас задание/диалог (варианты фиксируются в момент открытия) */
export let CUR: { kind: 'task'; id: string; opts: Option[] } | { kind: 'dialog'; opts: DialogOpt[] } | null = null;
export function setCUR(v: typeof CUR) { CUR = v; }

/** Выбор в окне «изменение внешности» */
export const CH: { attr: string; v: string | null } = { attr: 'hair', v: null };

/** Состояние интерфейса (не сохраняется) */
export const UI: { tab: 'girl' | 'me' | 'friends' | 'diary'; chat: string | null; look?: { hair: string; hairC: string; beard: string } | null; phoneOpen?: boolean; sub?: Record<string, string>; cardOpen?: boolean } = { tab: 'girl', chat: null };

export const G = (): Girl => S.girl;
export const val = <T>(x: ByGirl<T>): T => (typeof x === 'function' ? (x as (g: Girl) => T)(S.girl) : x);

/** Абсолютное игровое время в часах */
export const now = () => S.day * 24 + S.hour;

export function save() { store.setItem(SAVE, JSON.stringify(S)); }
export function load(): State | null {
  try { const s = JSON.parse(store.getItem(SAVE)); return s ? migrate(s) : null; } catch { return null; }
}
export function clearSave() { store.removeItem(SAVE); setS(null); }

/** Дополняет старые сохранения новыми полями */
function migrate(s: any): State {
  s.hour ??= DAY_START;
  if (s.regenAt === undefined) s.regenAt = s.energy < MAX_ENERGY ? Date.now() + ENERGY_MS : null;
  if (s.tokens) s.points += s.tokens * 3;
  delete s.tokens; delete s.resetAt; delete s.tasksToday;
  s.job ??= { lvl: 0, xp: 0, perf: 50, lastWork: s.day };
  s.xp ??= 0;
  s.phone ??= { chats: [] };
  s.diary ??= [];
  s.cnt ??= {};
  const g = s.girl;
  if (g) {
    g.mood ??= 'happy'; g.demand ??= 1; g.bad ??= 0; g.lifeDay ??= 0;
    g.cheat ??= { risk: 0, happened: false, day: 0, with: '', revealed: false, forgiven: false };
    g.ignores ??= 0; g.onTime ??= 0; g.patience ??= PATIENCE_START;
    g.wants ??= {}; g.bday ??= g.since + 10 + Math.floor(Math.random() * 15); g.bdayDone ??= false;
    g.obsess ??= 0; g.nextChange ??= s.day + 4;
  }
  s.diff ??= 'normal';
  s.me.charm ??= 3; s.me.mind ??= 3; s.me.wear ??= 0;
  s.me.hair ??= 'short'; s.me.hairC ??= 'dark'; s.me.beard ??= 'none'; s.me.beardFrom ??= 0;
  s.arc ??= null;
  s.phone.nextAt ??= Date.now() + 30 * 60000;
  s.phone.recent ??= [];
  // старые ожидания считались в игровых часах — переводим в реальное время
  for (const c of s.phone.chats) if (c.wait && c.wait.until < 1e12) { c.wait.until = c.id === 'her' ? Date.now() + PATIENCE_START * 60000 : 0; c.wait.sent = Date.now(); }
  s.dayStartRel ??= g ? g.rel : 30;
  return s;
}

export function log(text: string, cls = 'n') {
  S.log.unshift({ d: S.day, text, cls });
  S.log = S.log.slice(0, 80);
}

/* --- Мета-прогресс: достижения и рекорды переживают «начать с нуля» --- */
export interface Rec { name: string; ending: string; score: number; days: number; at: number; diff?: string }
export interface Meta {
  ach: Record<string, number>; records: Rec[];
  tut: Record<string, 1>; tutOff?: boolean;        // пройденные подсказки обучения
  sound?: boolean; music?: boolean;                // настройки звука (по умолчанию включены)
}
export function loadMeta(): Meta {
  let m: Meta = null;
  try { m = JSON.parse(store.getItem(META)); } catch { /* пусто */ }
  m ||= { ach: {}, records: [], tut: {} };
  m.ach ||= {}; m.records ||= []; m.tut ||= {};
  return m;
}
export function saveMeta(m: Meta) { store.setItem(META, JSON.stringify(m)); }


/** Увеличить счётчик для статистики финала (S.cnt) */
export const bump = (k: string, n = 1) => { S.cnt[k] = (S.cnt[k] || 0) + n; };
