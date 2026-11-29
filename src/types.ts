// Общие типы игры

export type StatId = 'char' | 'look' | 'skill' | 'intel' | 'social';
export type Stats = Record<StatId, number>;
export type MoodId = 'happy' | 'playful' | 'romantic' | 'tired' | 'sad' | 'angry';
/** Тон ответа: настроение девушки усиливает или гасит его */
export type Tone = 'joke' | 'care' | 'romance' | 'calm' | 'cold' | 'flirt';

export interface Appearance {
  ethnic: string; hair: string; length: string; glasses: string;
  figure: string; chest: string; style: string;
}

export interface Friend { name: string; role: string; pers: string; att: number }

export interface Cheat { risk: number; happened: boolean; day: number; with: string; revealed: boolean; forgiven: boolean }

export interface Girl {
  name: string; age: number; stats: Stats; app: Appearance;
  hobby: string; music: string; food: string; movie: string; color: string;
  likes: { body: number; style: string };
  secret: string; secretUsed: boolean;
  known: Record<string, boolean>;
  dream: { id: string; step: number; done: boolean };
  rel: number; stage: number; done: Record<string, boolean>; since: number;
  friends: Friend[];
  mood: MoodId;
  demand: number;            // какой уровень работы парня она ждёт (индекс в JOBS)
  cheat: Cheat;
  bad: number;               // плохих ответов с ней
  lifeDay: number;           // день последнего неожиданного события
  ignores: number;           // сколько раз ты не ответил вовремя (растёт штраф)
  onTime: number;            // ответов вовремя подряд (каждые 3 прощают один игнор)
  patience: number;          // сколько реальных минут она ждёт ответа
}

export interface Me { fit: number; style: string; groom: number }
export interface Job { lvl: number; xp: number; perf: number; lastWork: number }
export interface LogEntry { d: number; text: string; cls: string }

export interface PhoneOpt { l: string; rel: number; say: string; tone?: Tone; att?: number; act?: string }
export interface ChatMsg { me: boolean; t: string; h: number; d: number }
export interface Chat {
  id: string; name: string; icon: string; msgs: ChatMsg[]; unread: number;
  /** until — реальное время (мс), до которого надо ответить; 0 — без срока. late — уже обиделась. */
  wait?: { opts: PhoneOpt[]; until: number; sent: number; late?: boolean };
}

export interface DiaryEntry { d: number; mood: MoodId; me: string; rel: number; delta: number; text: string; ev: string[] }

export interface State {
  v: number;
  phase: 'game' | 'newgirl' | 'win';
  day: number; hour: number; money: number;
  energy: number; regenAt: number | null;
  points: number;
  prefs: Record<string, string>;
  me: Me; job: Job; xp: number;
  girl: Girl;
  special: { i: number; left: number } | null;
  log: LogEntry[];
  phone: { chats: Chat[]; nextAt: number };
  diary: DiaryEntry[];
  dayStartRel: number;
  cnt: Record<string, number>;
  breakups: number; girls: number;
  interacted: boolean; quote: string;
  lastBreak?: { name: string; days: number; voluntary: boolean; stage: string };
  ending?: string;
}

/** Значение или функция от девушки (для вариантов, зависящих от её анкеты) */
export type ByGirl<T> = T | ((g: Girl) => T);

export interface Option {
  l: ByGirl<string>;
  cost?: number;
  mod?: ByGirl<number>;
  learn?: string;
  end?: string;              // выбор, который сразу ведёт к концовке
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
  cost?: number; learn?: string; tone?: Tone;
  fr?: [number, number];   // [индекс друга, изменение отношения]
  secret?: boolean;
}
export interface Dialog { q: string; opts: DialogOpt[] }

export interface Setup {
  agency: boolean; left: number; stats: Stats; prefs: Record<string, string>;
}
