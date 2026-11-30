// Настройки баланса
export const ENERGY_MS = 60 * 60 * 1000;      // 1 энергия восстанавливается за 1 реальный час
export const MAX_ENERGY = 10;
export const DAY_START = 8;                    // игровой день начинается в 8:00
export const DAY_END = 24;                     // после полуночи — только спать
export const START_MONEY = 300;
export const AGENCY_PRICE = 300;
export const MAX_REL = 169;
export const CHANGE_COST = 3;                  // ⭐ за попытку изменить её внешность

/* Переписка в реальном времени */
export const PATIENCE_START = 120;   // сколько реальных минут она ждёт ответа
export const PATIENCE_MIN = 30;      // ниже не падает
export const PATIENCE_STEP = 15;     // на столько меньше после каждого игнора
export const MSG_EVERY = [40, 100];  // она пишет раз в 40–100 реальных минут
export const QUIET = [0, 8];         // ночью (по твоим часам) она спит и не пишет

/** [энергия, игровые часы] для каждого действия */
export const COST = {
  talk: [1, 1], gift: [1, 1], date: [2, 3], task: [2, 3], work: [2, 8], study: [1, 3],
  gym: [1, 2], cardio: [1, 1], barber: [1, 1], skin: [1, 1], wardrobe: [1, 2],
  friend: [1, 1], dream: [2, 3], special: [1, 2],
  read: [1, 2], party: [1, 3], shop: [1, 2],
} as const;
export type CostKey = keyof typeof COST;
