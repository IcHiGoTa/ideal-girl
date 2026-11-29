import type { State, Setup, Option, DialogOpt, Girl, ByGirl } from '../types';

export const SAVE = 'ideal_gf_save_v2';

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

export const G = (): Girl => S.girl;
export const val = <T>(x: ByGirl<T>): T => (typeof x === 'function' ? (x as (g: Girl) => T)(S.girl) : x);

export function save() { store.setItem(SAVE, JSON.stringify(S)); }
export function load(): State | null { try { return JSON.parse(store.getItem(SAVE)); } catch { return null; } }
export function clearSave() { store.removeItem(SAVE); setS(null); }

export function log(text: string, cls = 'n') {
  S.log.unshift({ d: S.day, text, cls });
  S.log = S.log.slice(0, 50);
}
