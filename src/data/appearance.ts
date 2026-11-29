import type { StatId } from '../types';

export const STATS: { id: StatId; name: string; icon: string; desc: string }[] = [
  { id: 'char',   name: 'Характер',             icon: '💗', desc: 'Мягкость, верность, меньше ссор. Усиливает рост отношений.' },
  { id: 'look',   name: 'Внешность',            icon: '✨', desc: 'Свидания, поездки, готовность менять внешность.' },
  { id: 'skill',  name: 'Навыки и быт',         icon: '🍳', desc: 'Готовка, уют, совместная жизнь, помощь с деньгами.' },
  { id: 'intel',  name: 'Интеллект и интересы', icon: '📚', desc: 'Разговоры, хобби, умение решать конфликты.' },
  { id: 'social', name: 'Социальный круг',      icon: '👥', desc: 'Друзья, родители, полезные знакомства.' },
];
export const STATNAME = Object.fromEntries(STATS.map(s => [s.id, s.icon + ' ' + s.name])) as Record<StatId, string>;

export const ETHNIC: Record<string, { n: string; skin: string; sh: string; names: string[] }> = {
  slavic:   { n: 'Славянка',    skin: '#f8dcc8', sh: '#eebfa6', names: ['Аня','Лиза','Маша','Катя','Соня','Вика','Алина','Даша','Полина','Настя','Варя','Лера'] },
  asian:    { n: 'Азиатка',     skin: '#f6dcc0', sh: '#e8c29f', names: ['Юки','Сакура','Мин-джи','Лин','Мэй','Хана','Аюми','Джи-ын'] },
  latina:   { n: 'Латинка',     skin: '#e2b48e', sh: '#c99470', names: ['Изабелла','Камила','Валентина','Лусия','Марисоль','Габриэла','Каролина'] },
  european: { n: 'Европейка',   skin: '#f6d6c2', sh: '#e8b9a0', names: ['Клэр','Софи','Эмма','Лаура','Джулия','Хлоя','Элен'] },
  scandi:   { n: 'Скандинавка', skin: '#fbe6da', sh: '#efc7b4', names: ['Астрид','Фрея','Ингрид','Сигрид','Лив','Майя'] },
  african:  { n: 'Мулатка',     skin: '#a8714f', sh: '#8a5a3e', names: ['Амара','Зара','Нала','Аиша','Имани','Келли'] },
  eastern:  { n: 'Восточная',   skin: '#e9c29e', sh: '#d3a57e', names: ['Лейла','Ясмин','Амира','Дина','Самира','Мадина'] },
};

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
