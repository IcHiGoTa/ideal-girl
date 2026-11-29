export const rnd = (a: number, b: number) => Math.floor(Math.random() * (b - a + 1)) + a;
export const pick = <T>(a: T[]): T => a[Math.floor(Math.random() * a.length)];
export const shuffle = <T>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** Форматирование изменения отношений: +5% / −3% */
export const dl = (x: number) =>
  x > 0 ? `<span class="delta p">+${x}%</span>` : x < 0 ? `<span class="delta m">${x}%</span>` : '<span class="delta">±0%</span>';

/** мс → ЧЧ:ММ:СС */
export const hms = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map(x => String(x).padStart(2, '0')).join(':');
};
