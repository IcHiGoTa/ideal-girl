// Общие типы игры

export type StatId = 'char' | 'look' | 'skill' | 'intel' | 'social';
export type Stats = Record<StatId, number>;

export interface Appearance {
  ethnic: string; hair: string; length: string; glasses: string;
  figure: string; chest: string; style: string;
}

export interface Friend { name: string; role: string; pers: string; att: number }

export interface Girl {
  name: string; age: number; stats: Stats; app: Appearance;
  hobby: string; music: string; food: string; movie: string; color: string;
  likes: { body: number; style: string };
  secret: string; secretUsed: boolean;
  known: Record<string, boolean>;
  dream: { id: string; step: number; done: boolean };
  rel: number; stage: number; done: Record<string, boolean>; since: number;
  friends: Friend[];
}

export interface Me { fit: number; style: string; groom: number }
export interface LogEntry { d: number; text: string; cls: string }

export interface State {
  v: number;
  phase: 'game' | 'newgirl' | 'win';
  day: number; money: number; energy: number; resetAt: number | null;
  points: number; tokens: number;
  prefs: Record<string, string>;
  me: Me;
  girl: Girl;
  special: { i: number; left: number } | null;
  log: LogEntry[];
  breakups: number; girls: number;
  interacted: boolean; tasksToday: number; quote: string;
  lastBreak?: { name: string; days: number; voluntary: boolean; stage: string };
}

/** Значение или функция от девушки (для вариантов, зависящих от её анкеты) */
export type ByGirl<T> = T | ((g: Girl) => T);

export interface Option {
  l: ByGirl<string>;
  cost?: number;
  mod?: ByGirl<number>;
  learn?: string;
}

export interface Task {
  title: string; stat: StatId; minRel?: number; req?: string;
  text: (g: Girl) => string;
  opts: Option[] | ((g: Girl) => Option[]);
  win: { rel: number; pts: number; friends?: number };
  lose: { rel: number; friends?: number };
  ok: string; bad: string;
}

export interface DialogOpt {
  l: string; rel: number; say: string;
  cost?: number; learn?: string;
  fr?: [number, number];   // [индекс друга, изменение отношения]
  secret?: boolean;
}
export interface Dialog { q: string; opts: DialogOpt[] }

export interface Setup {
  agency: boolean; left: number; stats: Stats; prefs: Record<string, string>;
}
