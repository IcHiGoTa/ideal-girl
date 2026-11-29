// Темы разговоров. Каждая тема — функция, которая собирает вопрос и варианты ответа
// с учётом анкеты девушки. Чтобы добавить тему — добавь функцию в TOPICS.
import type { Dialog, Girl } from '../types';
import { pick, rnd, shuffle, cap } from '../core/util';
import { compat } from '../core/logic';
import { APPEAR } from './appearance';
import { MUSIC, FOOD, MOVIES, COLORS, BODY, MSTYLE, SECRETS } from './profile';
import { DREAMS } from './relationship';

/** Тема «угадай любимое»: верный ответ +6, неверный −2, но она в любом случае раскрывает правду */
function favTopic(g: Girl, field: 'music' | 'food' | 'movie' | 'color', list: string[], q: string,
  lab: (x: string) => string, ok: (x: string) => string, bad: (fav: string) => string): Dialog {
  const fav = g[field];
  const opts = shuffle([fav, ...shuffle(list.filter(x => x !== fav)).slice(0, 3)]).map(x => ({
    l: lab(x) + (g.known[field] && x === fav ? ' ★' : ''), rel: x === fav ? 6 : -2, learn: field, say: x === fav ? ok(x) : bad(fav),
  }));
  return { q, opts };
}

type Topic = { when?: (g: Girl) => boolean; make: (g: Girl) => Dialog };

const TOPICS: Topic[] = [
  { make: g => favTopic(g, 'music', MUSIC, 'Что у тебя сейчас в плейлисте?', x => `Я фанатею от: ${x}`, x => `Серьёзно?! Я тоже обожаю ${x}! Скинь плейлист!`, f => `Хм... Не моё. Я больше по ${f}.`) },
  { make: g => favTopic(g, 'food', FOOD, 'Я голодная! Что закажем?', x => `Давай закажем: ${x}`, () => 'Да! Ты читаешь мои мысли!', f => `Ну... я бы лучше выбрала: ${f}.`) },
  { make: g => favTopic(g, 'movie', MOVIES, 'Что посмотрим вечером?', x => `Может, ${x}?`, () => 'Идеально! Я как раз хотела!', f => `Фу, нет. Я люблю ${f}.`) },
  { make: g => favTopic(g, 'color', COLORS, 'Угадай мой любимый цвет!', x => cap(x), () => 'Угадал! Какой ты внимательный 💕', f => `Неа! Мой любимый — ${f}.`) },

  { make: g => ({ q: `Угадай, чем я весь день занималась? Конечно, ${g.hobby}!`, opts: [
    { l: 'Покажешь? Мне правда интересно', rel: 5 + Math.floor(g.stats.intel / 10), say: 'Правда?! Сейчас всё покажу!' },
    { l: 'Опять? Сколько можно...', rel: -6, say: 'Ну и ладно. Не очень-то и хотелось с тобой делиться.' },
    { l: 'Круто! Давай в следующий раз вместе', rel: 4, say: 'Ловлю на слове!' },
    { l: 'Угу. А я в игру весь день играл', rel: -2, say: '...Понятно.' }] }) },

  { make: g => { const st = APPEAR.style.opts[g.app.style]; const ins = g.secret === 'insecure'; return { q: 'Как я тебе сегодня?', opts: [
    { l: `Этот образ в стиле «${st}» тебе безумно идёт`, rel: 5, say: 'Ты заметил! Я старалась.' },
    { l: 'Нормально', rel: -4, say: 'Нормально?! Я два часа собиралась!' },
    { l: 'Ты прекрасна такая, какая есть', rel: ins ? 10 : 3, say: ins ? 'Ты... правда так думаешь? Мне это было очень нужно.' : 'Ой, ну перестань~' },
    { l: 'Ты похудела, что ли?', rel: ins ? -10 : -3, say: ins ? '...Значит, раньше я была толстой?' : 'Это вопрос или намёк?' }] }; } },

  { make: () => ({ q: 'У меня ужасный день...', opts: [
    { l: 'Расскажи, я слушаю', rel: 6, say: 'Спасибо... Ты один меня понимаешь.' },
    { l: 'Да ладно, у всех так', rel: -5, say: 'Вот спасибо за поддержку.' },
    { l: 'Еду к тебе с шоколадкой', cost: 15, rel: 7, say: 'Ты лучший! Жду!' },
    { l: 'Может, ты сама виновата?', rel: -10, say: 'Серьёзно?! Не звони мне сегодня.' }] }) },

  { make: g => ({ q: 'А кто тебе там всё время пишет?', opts: [
    { l: 'Смотри сама, мне нечего скрывать', rel: 4, say: 'Ладно... прости, что накрутила себя.' },
    { l: 'Не твоё дело', rel: -8, say: 'Ах вот как?!' },
    { l: 'Ревнуешь? Это мило', rel: g.stats.char >= 8 ? 3 : -4, say: g.stats.char >= 8 ? 'Хи-хи, немножко~' : 'Я не шучу вообще-то.' }] }) },

  { when: g => !g.known.type, make: g => {
    const type = `${BODY[g.likes.body]} парни, в стиле «${MSTYLE[g.likes.style]}»`; const c = compat();
    return { q: 'Слушай... а ты знаешь, какие парни мне вообще нравятся?', opts: [
      { l: 'Расскажи, мне интересно', rel: 3, learn: 'type', say: `Мне нравятся ${type}.` },
      { l: 'Такие, как я, конечно 😎', rel: c > 0.6 ? 4 : -2, learn: 'type', say: c > 0.6 ? 'Хах, вообще-то да!' : `Ну-у... вообще мне нравятся ${type}.` },
      { l: 'Мне всё равно', rel: -3, say: 'Эх. Ну ладно.' }] };
  } },

  { when: g => g.stage >= 1 && !g.dream.done, make: g => {
    const d = DREAMS.find(x => x.id === g.dream.id);
    return { q: `Знаешь, я правда мечтаю: ${d.name.toLowerCase()}...`, opts: [
      { l: 'Я помогу тебе это осуществить!', rel: 6, say: 'Правда? Ты самый лучший!' },
      { l: 'Звучит дорого', rel: -3, say: 'Ну да... мечтать не вредно.' },
      { l: 'Это нереально', rel: -8, say: 'Спасибо, что веришь в меня.' }] };
  } },

  { make: g => {
    const fi = rnd(0, g.friends.length - 1), f = g.friends[fi];
    return { q: `${f.name} (${f.role.toLowerCase()}) опять попала в какую-то драму...`, opts: [
      { l: `Бедная ${f.name}. Может, ей помочь?`, rel: 4, fr: [fi, 6], say: 'Ты такой заботливый. Я ей передам!' },
      { l: 'Твои друзья вечно в драмах', rel: -5, fr: [fi, -12], say: `Не говори так про ${f.name}! Я ей всё расскажу.` },
      { l: 'Угу.', rel: -1, say: 'Ты меня вообще слушаешь?' }] };
  } },
];

export function makeDialog(g: Girl): Dialog {
  // разговор по душам, если ты знаешь её секрет
  if (g.known.secret && !g.secretUsed && Math.random() < .5) {
    const s = SECRETS.find(x => x.id === g.secret);
    return { q: 'Ты сегодня какая-то задумчивая...', opts: [
      { l: s.talk, rel: 12, secret: true, say: s.ok },
      { l: 'Ладно, не буду лезть', rel: 1, say: 'Спасибо... Может, потом расскажу.' }] };
  }
  return pick(TOPICS.filter(t => !t.when || t.when(g))).make(g);
}
