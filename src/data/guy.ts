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
