// Твой внешний вид: причёски, цвет волос, борода и усы

export const GUY_HAIR: Record<string, string> = {
  short: 'Классика', undercut: 'Андеркат', long: 'Длинные', curly: 'Кудри', buzz: 'Ёжик', bald: 'Налысо',
};
export const GUY_HAIRC: Record<string, { n: string; c: string }> = {
  dark: { n: 'Тёмные', c: '#3a2618' }, brown: { n: 'Каштан', c: '#6b4426' }, black: { n: 'Чёрные', c: '#141018' },
  blonde: { n: 'Блонд', c: '#d9b56a' }, red: { n: 'Рыжие', c: '#b5482a' }, ash: { n: 'Пепельные', c: '#b8b8c0' },
  blue: { n: 'Синие', c: '#3a6ad0' }, pink: { n: 'Розовые', c: '#e07ab0' },
};
/** days — сколько игровых дней отращивать */
export const BEARD: Record<string, { n: string; days: number }> = {
  none: { n: 'Бритый', days: 0 }, stubble: { n: 'Щетина', days: 1 }, mustache: { n: 'Усы', days: 3 },
  goatee: { n: 'Бородка', days: 3 }, full: { n: 'Борода', days: 5 },
};
export const HAIRCUT_PRICE = 40, DYE_PRICE = 70;

/** Что нравится (love) и что раздражает (hate) девушке — по тому, какой стиль парней ей по вкусу (g.likes.style) */
export const GUY_TASTE: Record<string, { love: string[]; hate: string[] }> = {
  classic: { love: ['short', 'undercut', 'dark', 'brown', 'black', 'none', 'stubble'], hate: ['long', 'bald', 'blue', 'pink', 'full'] },
  casual:  { love: ['short', 'curly', 'long', 'brown', 'blonde', 'stubble', 'goatee'], hate: ['bald', 'blue'] },
  street:  { love: ['undercut', 'buzz', 'curly', 'ash', 'blonde', 'blue', 'pink', 'stubble'], hate: ['full', 'mustache'] },
  sport:   { love: ['buzz', 'short', 'bald', 'dark', 'black', 'none', 'stubble'], hate: ['long', 'curly', 'pink', 'full'] },
  alt:     { love: ['long', 'undercut', 'bald', 'black', 'red', 'blue', 'pink', 'full', 'goatee'], hate: ['short', 'brown'] },
};
/** +1 — в её вкусе, −1 — ей не нравится, 0 — всё равно */
export const tasteOf = (style: string, k: string) => {
  const t = GUY_TASTE[style] || GUY_TASTE.casual;
  return t.love.includes(k) ? 1 : t.hate.includes(k) ? -1 : 0;
};

/** Стиль одежды: её любимый — +1; противоположный — −1 */
const STYLE_CLASH: Record<string, string[]> = {
  classic: ['street', 'alt'], casual: [], street: ['classic'], sport: ['alt'], alt: ['classic', 'sport'],
};
export const styleTaste = (liked: string, k: string) => k === liked ? 1 : (STYLE_CLASH[liked] || []).includes(k) ? -1 : 0;