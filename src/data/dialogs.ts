// Темы разговоров. Каждая тема — функция, которая собирает вопрос и варианты ответа
// с учётом анкеты и настроения девушки. Чтобы добавить тему — добавь функцию в TOPICS.
// tone у ответа: её настроение усиливает или гасит эффект (см. data/moods.ts)
import type { Dialog, Girl, MoodId } from '../types';
import { pick, rnd, shuffle, cap } from '../core/util';
import { compat } from '../core/logic';
import { S } from '../core/state';
import { APPEAR } from './appearance';
import { MUSIC, FOOD, MOVIES, COLORS, BODY, MSTYLE, SECRETS } from './profile';
import { DREAMS } from './relationship';
import { JOBS } from './career';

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
    { l: 'Покажешь? Мне правда интересно', rel: 5 + Math.floor(g.stats.intel / 10), tone: 'care', say: 'Правда?! Сейчас всё покажу!' },
    { l: 'Опять? Сколько можно...', rel: -6, tone: 'cold', say: 'Ну и ладно. Не очень-то и хотелось с тобой делиться.' },
    { l: 'Круто! Давай в следующий раз вместе', rel: 4, tone: 'romance', say: 'Ловлю на слове!' },
    { l: 'Угу. А я в игру весь день играл', rel: -2, tone: 'cold', say: '...Понятно.' }] }) },

  { make: g => { const st = APPEAR.style.opts[g.app.style]; const ins = g.secret === 'insecure'; return { q: 'Как я тебе сегодня?', opts: [
    { l: `Этот образ в стиле «${st}» тебе безумно идёт`, rel: 5, tone: 'flirt', say: 'Ты заметил! Я старалась.' },
    { l: 'Нормально', rel: -4, tone: 'cold', say: 'Нормально?! Я два часа собиралась!' },
    { l: 'Ты прекрасна такая, какая есть', rel: ins ? 10 : 3, tone: 'romance', say: ins ? 'Ты... правда так думаешь? Мне это было очень нужно.' : 'Ой, ну перестань~' },
    { l: 'Ты похудела, что ли?', rel: ins ? -10 : -3, tone: 'joke', say: ins ? '...Значит, раньше я была толстой?' : 'Это вопрос или намёк?' }] }; } },

  { make: () => ({ q: 'У меня ужасный день...', opts: [
    { l: 'Расскажи, я слушаю', rel: 6, tone: 'care', say: 'Спасибо... Ты один меня понимаешь.' },
    { l: 'Да ладно, у всех так', rel: -5, tone: 'cold', say: 'Вот спасибо за поддержку.' },
    { l: 'Еду к тебе с шоколадкой', cost: 15, rel: 7, tone: 'care', say: 'Ты лучший! Жду!' },
    { l: 'Может, ты сама виновата?', rel: -10, tone: 'cold', say: 'Серьёзно?! Не звони мне сегодня.' }] }) },

  { make: g => ({ q: 'А кто тебе там всё время пишет?', opts: [
    { l: 'Смотри сама, мне нечего скрывать', rel: 4, tone: 'calm', say: 'Ладно... прости, что накрутила себя.' },
    { l: 'Не твоё дело', rel: -8, tone: 'cold', say: 'Ах вот как?!' },
    { l: 'Ревнуешь? Это мило', rel: g.stats.char >= 8 ? 3 : -4, tone: 'flirt', say: g.stats.char >= 8 ? 'Хи-хи, немножко~' : 'Я не шучу вообще-то.' }] }) },

  { when: g => !g.known.type, make: g => {
    const type = `${BODY[g.likes.body]} парни, в стиле «${MSTYLE[g.likes.style]}»`; const c = compat();
    return { q: 'Слушай... а ты знаешь, какие парни мне вообще нравятся?', opts: [
      { l: 'Расскажи, мне интересно', rel: 3, tone: 'care', learn: 'type', say: `Мне нравятся ${type}.` },
      { l: 'Такие, как я, конечно 😎', rel: c > 0.6 ? 4 : -2, tone: 'joke', learn: 'type', say: c > 0.6 ? 'Хах, вообще-то да!' : `Ну-у... вообще мне нравятся ${type}.` },
      { l: 'Мне всё равно', rel: -3, tone: 'cold', say: 'Эх. Ну ладно.' }] };
  } },

  // работа парня и её запросы
  { when: g => g.stage >= 1, make: g => {
    const ok = S.job.lvl >= g.demand, job = JOBS[S.job.lvl].n.toLowerCase();
    return { q: ok ? `Как дела на работе? Я так горжусь, что ты ${job}!` : `Слушай... а ты долго ещё собираешься быть «${job}»?`, opts: ok ? [
      { l: 'Всё отлично. Скоро повышение!', rel: 4, tone: 'calm', learn: 'demand', say: 'Вот это мой мужчина 😍' },
      { l: 'Устаю, но ради нас стараюсь', rel: 5, tone: 'romance', learn: 'demand', say: 'Ты у меня самый лучший.' },
      { l: 'Не хочу о работе', rel: -1, tone: 'cold', say: 'Ладно-ладно.' }] : [
      { l: 'Я учусь и иду к повышению', rel: 2, tone: 'calm', learn: 'demand', say: `Хорошо. Просто я всё-таки жду, что мой парень будет хотя бы «${JOBS[g.demand].n.toLowerCase()}».` },
      { l: 'А что не так с моей работой?', rel: -4, tone: 'cold', learn: 'demand', say: `Да всё так... Просто я думала, ты будешь хотя бы «${JOBS[g.demand].n.toLowerCase()}».` },
      { l: 'Деньги — не главное, главное — любовь', rel: g.demand >= 3 ? -5 : 2, tone: 'romance', learn: 'demand', say: g.demand >= 3 ? 'Любовью за квартиру не заплатишь.' : 'Ну... в чём-то ты прав 💕' }] };
  } },

  { when: g => g.stage >= 1 && !g.dream.done, make: g => {
    const d = DREAMS.find(x => x.id === g.dream.id);
    return { q: `Знаешь, я правда мечтаю: ${d.name.toLowerCase()}...`, opts: [
      { l: 'Я помогу тебе это осуществить!', rel: 6, tone: 'romance', say: 'Правда? Ты самый лучший!' },
      { l: 'Звучит дорого', rel: -3, tone: 'cold', say: 'Ну да... мечтать не вредно.' },
      { l: 'Это нереально', rel: -8, tone: 'cold', say: 'Спасибо, что веришь в меня.' }] };
  } },

  { make: g => {
    const fi = rnd(0, g.friends.length - 1), f = g.friends[fi];
    return { q: `${f.name} (${f.role.toLowerCase()}) опять попала в какую-то драму...`, opts: [
      { l: `Бедная ${f.name}. Может, ей помочь?`, rel: 4, tone: 'care', fr: [fi, 6], say: 'Ты такой заботливый. Я ей передам!' },
      { l: 'Твои друзья вечно в драмах', rel: -5, tone: 'cold', fr: [fi, -12], say: `Не говори так про ${f.name}! Я ей всё расскажу.` },
      { l: 'Угу.', rel: -1, tone: 'cold', say: 'Ты меня вообще слушаешь?' }] };
  } },
];

/** Разговоры под её настроение — здесь особенно важно попасть в тон */
const MOOD_TOPICS: Record<MoodId, (g: Girl) => Dialog> = {
  happy: () => ({ q: 'Ааа, у меня такое хорошее настроение! Давай что-нибудь придумаем!', opts: [
    { l: 'Поехали кататься по ночному городу!', rel: 5, tone: 'romance', say: 'Да-а! Идеально!' },
    { l: 'Давай устроим битву подушками 😄', rel: 4, tone: 'joke', say: 'Ты труп! 😂' },
    { l: 'Я что-то устал, давай просто посидим', rel: -2, tone: 'calm', say: 'Эх... ну ладно.' }] }),
  playful: () => ({ q: 'Спорим, я тебя обыграю в «камень-ножницы-бумага»? На желание 😜', opts: [
    { l: 'Готовься проиграть 😏', rel: 5, tone: 'flirt', say: 'Ой, смотри, как бы самому не пришлось исполнять 😈' },
    { l: 'Давай! Но если я выиграю — ты готовишь ужин', rel: 4, tone: 'joke', say: 'Договорились! Ха, бумага!' },
    { l: 'Мы что, дети?', rel: -5, tone: 'cold', say: 'Скука ты ходячая.' }] }),
  romantic: () => ({ q: 'Посмотри, какие звёзды... Скажи что-нибудь приятное?', opts: [
    { l: 'Самая красивая звезда сейчас сидит рядом со мной', rel: 6, tone: 'romance', say: 'Ты невозможный... 🥰' },
    { l: 'Вон та похожа на ковш!', rel: -1, tone: 'joke', say: 'Ага... ковш. Романтика.' },
    { l: '*молча обнять её*', rel: 4, tone: 'calm', say: '*прижимается крепче*' }] }),
  tired: () => ({ q: 'Я так вымоталась... Может, просто полежим и ничего не будем делать?', opts: [
    { l: 'Конечно. Иди сюда, сделаю тебе массаж', rel: 6, tone: 'care', say: 'М-м-м... ты волшебник' },
    { l: 'Давай лучше в клуб, взбодришься!', rel: -5, tone: 'joke', say: 'Ты сейчас серьёзно?..' },
    { l: 'Давай. Включу наш сериал', rel: 4, tone: 'calm', say: 'Идеальный вечер 💕' }] }),
  sad: () => ({ q: '*тихо сидит и смотрит в одну точку*', opts: [
    { l: 'Эй... что случилось? Я рядом', rel: 6, tone: 'care', say: 'Просто... всё навалилось. Спасибо, что ты есть.' },
    { l: 'Чего кислая такая? Улыбнись!', rel: -5, tone: 'joke', say: 'Не хочу я улыбаться.' },
    { l: '*принести ей чай и плед*', rel: 5, tone: 'calm', say: '*слабо улыбается* Спасибо...' }] }),
  angry: () => ({ q: 'Даже не начинай. Я сейчас на всех злая.', opts: [
    { l: 'Понял. Я рядом, если что', rel: 4, tone: 'calm', say: '...Спасибо. Чуть позже поговорим.' },
    { l: 'Что случилось? Расскажи, кого побить', rel: 3, tone: 'care', say: 'Хах... ладно, слушай.' },
    { l: 'Опять ПМС?', rel: -10, tone: 'joke', say: 'ВОН.' },
    { l: 'Не срывайся на мне', rel: -5, tone: 'cold', say: 'А ты не нарывайся.' }] }),
};

export function makeDialog(g: Girl): Dialog {
  // разговор по душам, если ты знаешь её секрет
  if (g.known.secret && !g.secretUsed && Math.random() < .5) {
    const s = SECRETS.find(x => x.id === g.secret);
    return { q: 'Ты сегодня какая-то задумчивая...', opts: [
      { l: s.talk, rel: 12, tone: 'care', secret: true, say: s.ok },
      { l: 'Ладно, не буду лезть', rel: 1, tone: 'calm', say: 'Спасибо... Может, потом расскажу.' }] };
  }
  if (Math.random() < 0.3) return MOOD_TOPICS[g.mood](g);
  return pick(TOPICS.filter(t => !t.when || t.when(g))).make(g);
}
