// Она живая: со временем меняет увлечения, вкусы, внешность и характер
import { S, G, log } from '../core/state';
import { pick, rnd } from '../core/util';
import { HOBBIES, MUSIC, FOOD, MOVIES } from '../data/profile';
import { APPEAR, STATS } from '../data/appearance';
import { herSay } from './phone';
import type { StatId } from '../types';

const other = <T>(list: T[], cur: T) => pick(list.filter(x => x !== cur));

export function evolve() {
  const g = G();
  g.nextChange = S.day + rnd(4, 7);
  const kind = pick(['hobby', 'taste', 'look', 'look', 'grow']);

  if (kind === 'hobby') {
    g.hobby = other(HOBBIES, g.hobby);
    log(`🌱 ${g.name} нашла новое увлечение: ${g.hobby}`, 'i');
    herSay(`У меня новое увлечение — ${g.hobby}! Затянуло с головой 😍`, [
      { l: 'Круто! Покажешь, научишь?', rel: 5, tone: 'care', say: 'Конечно! Ты будешь моим первым учеником 😄' },
      { l: 'А старое куда делось?', rel: -1, tone: 'cold', say: 'Ну... надоело. Люди меняются, знаешь ли.' },
      { l: 'Надолго ли? 😏', rel: -3, tone: 'joke', say: 'Вот увидишь! Хмф.' }]);
  }

  if (kind === 'taste') {
    const f = pick(['music', 'food', 'movie'] as const);
    const list = { music: MUSIC, food: FOOD, movie: MOVIES }[f];
    g[f] = other(list, g[f]);
    const was = g.known[f]; delete g.known[f];
    log(`🌱 Кажется, у ${g.name} поменялись вкусы (${f === 'music' ? 'музыка' : f === 'food' ? 'еда' : 'кино'})${was ? ' — придётся узнать заново' : ''}`, 'i');
    herSay(f === 'music' ? 'Открыла для себя новую музыку, слушаю на повторе 🎧' : f === 'food' ? 'Я, кажется, влюбилась в новую кухню 🤤' : 'Подсела на новый жанр фильмов, не оторваться!', [
      { l: 'О, расскажи! Что именно?', rel: 4, tone: 'care', say: 'При встрече расскажу, это надо показывать!' },
      { l: 'Опять что-то новое...', rel: -2, tone: 'cold', say: 'Ну извини, что я развиваюсь.' }]);
  }

  if (kind === 'look') {
    const attr = pick(['hair', 'length', 'glasses'] as const);
    const v = other(Object.keys(APPEAR[attr].opts), g.app[attr]);
    const from = APPEAR[attr].opts[g.app[attr]], to = APPEAR[attr].opts[v];
    g.app[attr] = v;
    const liked = S.prefs[attr] === v;
    log(`💇 ${g.name} сама решила измениться: ${APPEAR[attr].name.toLowerCase()} — ${from} → ${to}${liked ? ' ★ как ты любишь!' : ''}`, liked ? 'g' : 'i');
    const what = attr === 'hair' ? `покрасилась — теперь «${to.toLowerCase()}»` : attr === 'length' ? `сменила стрижку — ${to.toLowerCase()} волосы` : v === 'yes' ? 'теперь ношу очки' : 'перешла на линзы';
    herSay(`Смотри! Я ${what} 🙈 Как тебе?`, [
      { l: 'Тебе безумно идёт 😍', rel: liked ? 7 : 4, tone: 'flirt', say: 'Правда? Я так волновалась!' },
      { l: 'Непривычно, но мне нравится', rel: 2, tone: 'calm', say: 'Привыкнешь 😊' },
      { l: 'Раньше было лучше', rel: -6, tone: 'cold', say: '...Спасибо за честность. Наверное.' }]);
  }

  if (kind === 'grow') {
    if (g.rel >= 80) {
      const s = pick(STATS.filter(x => g.stats[x.id] < 30));
      if (s) { g.stats[s.id as StatId]++; log(`🌸 Рядом с тобой ${g.name} расцветает: ${s.icon} ${s.name} +1`, 'g'); }
    } else if (g.rel < 40 && g.stats.char > 0) {
      g.stats.char--; log(`🥀 ${g.name} стала замкнутее и колючее: 💗 Характер −1`, 'b');
    } else {
      g.hobby = other(HOBBIES, g.hobby); log(`🌱 ${g.name} теперь увлекается: ${g.hobby}`, 'i');
    }
  }
}
