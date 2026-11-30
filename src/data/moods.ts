// Настроение девушки: меняется каждый день и от событий
import type { MoodId, Tone } from '../types';
import { S } from '../core/state';
import { DIFF } from './difficulty';

export const MOODS: Record<MoodId, { n: string; ic: string; mod: number; tones: Partial<Record<Tone, number>>; d: string }> = {
  happy:    { n: 'Радостная',    ic: '😊', mod: 5,   tones: { joke: 2, romance: 2, flirt: 1 },                 d: 'Всё в радость. Хорошо заходят шутки и нежность.' },
  playful:  { n: 'Игривая',      ic: '😜', mod: 3,   tones: { joke: 4, flirt: 4, calm: -2 },                  d: 'Хочет дурачиться и флиртовать. Скука — враг.' },
  romantic: { n: 'Романтичная',  ic: '🥰', mod: 6,   tones: { romance: 5, flirt: 2, joke: -1, cold: -3 },    d: 'Ждёт нежности и красивых слов.' },
  tired:    { n: 'Уставшая',     ic: '😴', mod: -6,  tones: { calm: 4, care: 3, joke: -2, flirt: -3 },        d: 'Хочет тишины и заботы. Никаких громких планов.' },
  sad:      { n: 'Грустная',     ic: '😢', mod: -4,  tones: { care: 5, calm: 1, joke: -4, flirt: -3, cold: -4 }, d: 'Нужна поддержка. Шутки сейчас не к месту.' },
  angry:    { n: 'Раздражённая', ic: '😠', mod: -10, tones: { calm: 3, care: 2, joke: -5, flirt: -5, cold: -5 }, d: 'Лучше не спорить. Спокойствие и терпение.' },
};

/** Бонус/штраф к ответу от её настроения */
export const toneAdj = (mood: MoodId, tone?: Tone) => (tone ? MOODS[mood].tones[tone] || 0 : 0);

/** Случайное настроение: чем лучше отношения, тем чаще хорошее */
export function rollMood(tierN: number): MoodId {
  const w: [MoodId, number][] = [
    ['happy', 3], ['playful', 2], ['romantic', 0.6 + tierN * 0.6], ['tired', 2],
    ['sad', Math.max(0.4, 1.6 - tierN * 0.25)], ['angry', Math.max(0.3, 1.6 - tierN * 0.25)],
  ];
  // характер по сложности: цундэрэ чаще злится, дэрэдэрэ чаще радуется
  const bias = S ? DIFF[S.diff || 'normal'].mood : {};
  for (const p of w) p[1] *= bias[p[0]] ?? 1;
  let r = Math.random() * w.reduce((a, [, x]) => a + x, 0);
  for (const [m, x] of w) { r -= x; if (r <= 0) return m; }
  return 'happy';
}
