// Свидание: место + образ + тема разговора
import type { Girl, Tone } from '../types';
import { S } from '../core/state';
import { pick } from '../core/util';
import { FOOD, MUSIC, MSTYLE } from './profile';

export interface DatePart { id: string; l: string; cost: number; mod: number; tone?: Tone; learn?: string; note?: string }

/** Места. Варианты «наугад» решаются при открытии окна. */
export function datePlaces(g: Girl): DatePart[] {
  const food = g.known.food ? g.food : pick(FOOD), music = g.known.music ? g.music : pick(MUSIC);
  return [
    { id: 'park', l: 'Прогулка по парку', cost: 0, mod: 0, tone: 'calm' },
    { id: 'cafe', l: 'Уютное кафе', cost: 40, mod: 4, tone: 'calm' },
    { id: 'rest', l: g.known.food ? `Ресторан: ${food} ★` : `Ресторан наугад: ${food}`, cost: 120, mod: food === g.food ? 16 : 2, tone: 'romance', learn: 'food',
      note: food === g.food ? 'Её любимая кухня!' : `Вообще-то она любит ${g.food}` },
    { id: 'hobby', l: `Мастер-класс: ${g.hobby}`, cost: 60, mod: 12, tone: 'care', note: 'Её хобби — она в восторге' },
    { id: 'concert', l: g.known.music ? `Концерт: ${music} ★` : `Концерт наугад: ${music}`, cost: 150, mod: music === g.music ? 18 : -2, tone: 'flirt', learn: 'music',
      note: music === g.music ? 'Её любимая музыка!' : `Не её музыка — она любит ${g.music}` },
    { id: 'fun', l: 'Парк аттракционов', cost: 50, mod: 5, tone: 'joke' },
    { id: 'roof', l: 'Ужин на крыше на закате' + (g.secret === 'heights' && g.known.secret ? ' ⚠ боится высоты' : ''), cost: 200, mod: g.secret === 'heights' ? -25 : 14, tone: 'romance',
      note: g.secret === 'heights' ? 'Она панически боится высоты!' : 'Невероятно красиво' },
  ];
}

export function dateOutfits(g: Girl): DatePart[] {
  const my = S.me.style, likes = g.likes.style;
  const list: DatePart[] = [
    { id: 'own', l: `Как обычно (${MSTYLE[my]})`, cost: 0, mod: my === likes ? 10 : 0, note: my === likes ? 'Ей нравится твой стиль' : '' },
    { id: 'suit', l: 'Нарядный костюм', cost: 0, mod: likes === 'classic' ? 10 : 2 },
    { id: 'track', l: 'Спортивный костюм', cost: 0, mod: likes === 'sport' ? 6 : -8, note: likes === 'sport' ? '' : 'Не самый праздничный вид' },
  ];
  if (g.known.type && my !== likes) list.push({ id: 'rent', l: `Взять напрокат образ «${MSTYLE[likes]}» ★`, cost: 40, mod: 10, note: 'Точно в её вкусе' });
  return list;
}

export function dateTopics(g: Girl): DatePart[] {
  return [
    { id: 'hobby', l: `Расспрашивать о её хобби (${g.hobby})`, cost: 0, mod: 6 + Math.floor(g.stats.intel / 10), tone: 'care' },
    { id: 'joke', l: 'Шутить весь вечер', cost: 0, mod: 3, tone: 'joke' },
    { id: 'future', l: 'Говорить о будущем', cost: 0, mod: g.stage >= 2 ? 8 : -6, tone: 'romance', note: g.stage >= 2 ? '' : 'Слишком рано для таких разговоров' },
    { id: 'work', l: 'Рассказывать о своей работе', cost: 0, mod: S.job.lvl >= g.demand ? 3 : -6, tone: 'calm', note: S.job.lvl >= g.demand ? '' : 'Твоя работа её не впечатляет' },
    { id: 'compl', l: 'Делать комплименты', cost: 0, mod: 4, tone: 'flirt' },
  ];
}
