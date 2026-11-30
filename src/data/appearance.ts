import type { StatId } from '../types';

export const STATS: { id: StatId; name: string; icon: string; desc: string }[] = [
  { id: 'char',   name: 'Характер',             icon: '💗', desc: 'Мягкость, верность, меньше ссор. Усиливает рост отношений.' },
  { id: 'look',   name: 'Внешность',            icon: '✨', desc: 'Свидания, поездки, готовность менять внешность.' },
  { id: 'skill',  name: 'Навыки и быт',         icon: '🍳', desc: 'Готовка, уют, совместная жизнь, помощь с деньгами.' },
  { id: 'intel',  name: 'Интеллект и интересы', icon: '📚', desc: 'Разговоры, хобби, умение решать конфликты.' },
  { id: 'social', name: 'Социальный круг',      icon: '👥', desc: 'Друзья, родители, полезные знакомства.' },
];
export const STATNAME = Object.fromEntries(STATS.map(s => [s.id, s.icon + ' ' + s.name])) as Record<StatId, string>;

/** Черты лица по типажу — чтобы типажи легко различались на портрете */
export interface Face {
  eyeW: number; eyeH: number;            // ширина и высота глаз
  mono?: boolean;                        // без складки века (азиатский разрез)
  liner?: boolean; lashes?: boolean;     // стрелки / пышные ресницы
  brow: number;                          // толщина бровей
  nose: 'small' | 'straight' | 'button' | 'bridge' | 'wide';
  lips: 'thin' | 'normal' | 'full';
  hair: 'default' | 'straight' | 'wavy' | 'curly' | 'part';   // фактура и укладка
  faceW: number; jaw: number;            // ширина лица и челюсти
  cheek?: boolean; freckles?: boolean;   // скулы / веснушки
  iris?: string;                         // цвет глаз, если он «типажный»
  ear?: 'hoops' | 'drops';               // серьги
}

export const ETHNIC: Record<string, { n: string; skin: string; sh: string; names: string[]; f: Face }> = {
  slavic:   { n: 'Славянка',    skin: '#f8dcc8', sh: '#eebfa6', names: ['Аня','Лиза','Маша','Катя','Соня','Вика','Алина','Даша','Полина','Настя','Варя','Лера'],
    f: { eyeW: 1, eyeH: 1, brow: 2.2, nose: 'straight', lips: 'normal', hair: 'default', faceW: 0, jaw: 0, cheek: true, iris: '#6b8fb8' } },
  asian:    { n: 'Азиатка',     skin: '#f7e1c2', sh: '#e8c49c', names: ['Юки','Сакура','Мин-джи','Лин','Мэй','Хана','Аюми','Джи-ын'],
    f: { eyeW: 1.15, eyeH: 0.6, mono: true, brow: 2, nose: 'small', lips: 'normal', hair: 'straight', faceW: 2, jaw: 3 } },
  latina:   { n: 'Латинка',     skin: '#d9a378', sh: '#bd845a', names: ['Изабелла','Камила','Валентина','Лусия','Марисоль','Габриэла','Каролина'],
    f: { eyeW: 1.05, eyeH: 1.08, lashes: true, brow: 3, nose: 'button', lips: 'full', hair: 'wavy', faceW: 1, jaw: 1, ear: 'hoops' } },
  european: { n: 'Европейка',   skin: '#f4d3bd', sh: '#e3b399', names: ['Клэр','Софи','Эмма','Лаура','Джулия','Хлоя','Элен'],
    f: { eyeW: 1, eyeH: 0.95, brow: 2.4, nose: 'bridge', lips: 'normal', hair: 'default', faceW: -1, jaw: -1, iris: '#5f8a5a' } },
  scandi:   { n: 'Скандинавка', skin: '#fdeee6', sh: '#f0cfbf', names: ['Астрид','Фрея','Ингрид','Сигрид','Лив','Майя'],
    f: { eyeW: 0.95, eyeH: 0.95, brow: 1.6, nose: 'straight', lips: 'thin', hair: 'default', faceW: -2, jaw: -2, freckles: true, iris: '#5fb0e6' } },
  african:  { n: 'Мулатка',     skin: '#8f5b3b', sh: '#704429', names: ['Амара','Зара','Нала','Аиша','Имани','Келли'],
    f: { eyeW: 1.05, eyeH: 1, lashes: true, brow: 2.6, nose: 'wide', lips: 'full', hair: 'curly', faceW: 1, jaw: 1 } },
  eastern:  { n: 'Восточная',   skin: '#e2b68d', sh: '#c8976c', names: ['Лейла','Ясмин','Амира','Дина','Самира','Мадина'],
    f: { eyeW: 1.12, eyeH: 0.85, liner: true, lashes: true, brow: 3.8, nose: 'bridge', lips: 'full', hair: 'part', faceW: 0, jaw: -1, ear: 'drops' } },
};

/** Возрастная группа для портрета: 0 — 18–21, 1 — 22–25, 2 — 26–30, 3 — 31+ */
export const ageGroup = (age: number) => age <= 21 ? 0 : age <= 25 ? 1 : age <= 30 ? 2 : 3;

export const AGES: Record<string, { n: string; r: [number, number] }> = {
  a18: { n: '18–21', r: [18, 21] }, a22: { n: '22–25', r: [22, 25] },
  a26: { n: '26–30', r: [26, 30] }, a31: { n: '31–35', r: [31, 35] },
};

export const APPEAR: Record<string, { name: string; opts: Record<string, string> }> = {
  ethnic:  { name: 'Типаж',       opts: Object.fromEntries(Object.entries(ETHNIC).map(([k, v]) => [k, v.n])) },
  hair:    { name: 'Цвет волос',  opts: { blonde: 'Блондинка', brunette: 'Брюнетка', red: 'Рыжая', brown: 'Шатенка', black: 'Чёрные', pink: 'Розовые', silver: 'Серебристые' } },
  length:  { name: 'Длина волос', opts: { short: 'Короткие', medium: 'Средние', long: 'Длинные' } },
  glasses: { name: 'Очки',        opts: { yes: 'В очках', no: 'Без очков' } },
  figure:  { name: 'Фигура',      opts: { slim: 'Стройная', sport: 'Спортивная', curvy: 'Пышная' } },
  chest:   { name: 'Грудь',       opts: { small: 'Маленькая', medium: 'Средняя', big: 'Большая' } },
  style:   { name: 'Стиль',       opts: { classic: 'Классика', goth: 'Гот', jirai: 'Джирай-кэй', sport: 'Спортивный', kawaii: 'Кавай', business: 'Деловой', punk: 'Панк' } },
};
export const CHANGEABLE = ['hair', 'length', 'glasses', 'style', 'figure'];

export const HAIRC: Record<string, string> = { blonde: '#f3d27a', brunette: '#3b2417', red: '#c4472a', brown: '#7a4a2a', black: '#17121b', pink: '#f08cc0', silver: '#c9cfd8' };
export const STYLEC: Record<string, [string, string]> = {
  classic: ['#e9dcc9', '#7d5a50'], goth: ['#3a2c44', '#2a1d2e'], jirai: ['#f7c6d9', '#1d1a24'], sport: ['#bfe3f5', '#2b7bb9'],
  kawaii: ['#ffe0ef', '#ff7eb6'], business: ['#dfe4ea', '#2f3a4a'], punk: ['#d9d9d9', '#c0262d'],
};
