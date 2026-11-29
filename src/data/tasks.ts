import type { Task, Girl } from '../types';
import { pick, shuffle } from '../core/util';
import { MOVIES, COLORS } from './profile';

export const STAGES = [
  { name: 'Знакомство',   need: 35,  tasks: ['chat', 'firstdate', 'smallgift'] },
  { name: 'Свидания',     need: 55,  tasks: ['cinema', 'hobby', 'friends'] },
  { name: 'Отношения',    need: 80,  tasks: ['parents', 'trip', 'cook'] },
  { name: 'Всё серьёзно', need: 105, tasks: ['movein', 'fight', 'future'] },
  { name: 'Помолвка',     need: 130, tasks: ['ring', 'proposal'] },
  { name: 'Свадьба',      need: 999, tasks: ['wedding'] },
];

const isStyle = (g: Girl, ...s: string[]) => s.includes(g.app.style);

export const TASKS: Record<string, Task> = {
  chat: { title: 'Первая переписка', stat: 'intel', text: g => `Ты нашёл страничку ${g.name}. Нужно написать так, чтобы она ответила.`,
    opts: g => [{ l: 'Скинуть смешной мем', mod: 0 }, { l: `Спросить про её хобби (${g.hobby})`, mod: 12 }, { l: '«Привет, как дела?»', mod: -12 }],
    win: { rel: 8, pts: 1 }, lose: { rel: -4 }, ok: 'Она ответила смайликом и вопросом. Диалог пошёл!', bad: 'Прочитано. Без ответа...' },
  firstdate: { title: 'Первое свидание', stat: 'look', text: g => `${g.name} согласилась встретиться. Куда пойдёте?`,
    opts: g => [{ l: 'Прогулка по парку', mod: 0 }, { l: 'Уютное кафе', cost: 40, mod: 8 },
      g.known.food ? { l: `Ресторан: ${g.food} ★`, cost: 120, mod: 24 } : { l: 'Ресторан наугад', cost: 120, mod: 8, learn: 'food' }],
    win: { rel: 10, pts: 1 }, lose: { rel: -5 }, ok: 'Вы проговорили несколько часов и не заметили, как стемнело.', bad: 'Неловкие паузы, она весь вечер смотрела в телефон.' },
  smallgift: { title: 'Первый подарок', stat: 'char', text: g => `Небольшой знак внимания для ${g.name}.`,
    opts: g => { const c = g.known.color ? g.color : pick(COLORS); return [{ l: 'Шоколадка', cost: 15, mod: 0 }, { l: 'Букет цветов', cost: 35, mod: 6 },
      { l: g.known.color ? `Шарф её любимого цвета (${c}) ★` : `Шарф, цвет наугад: ${c}`, cost: 60, mod: c === g.color ? 22 : 2, learn: 'color' }]; },
    win: { rel: 8, pts: 1 }, lose: { rel: -3 }, ok: 'Она улыбнулась и выложила подарок в сторис.', bad: '«Спасибо...» — сказала она без особого энтузиазма.' },

  cinema: { title: 'Поход в кино', stat: 'intel', text: () => 'Какой фильм выберешь?',
    opts: g => {
      const list = shuffle(MOVIES.filter(m => m !== g.movie)).slice(0, 2);
      if (g.known.movie || Math.random() < .5) list.push(g.movie);
      else list.push(shuffle(MOVIES.filter(m => m !== g.movie && !list.includes(m)))[0]);
      return shuffle(list).map(m => ({ l: `Жанр: ${m}${g.known.movie && m === g.movie ? ' ★' : ''}`, cost: 25, mod: m === g.movie ? 22 : (isStyle(g, 'goth', 'punk') && m === 'ужастики' ? 6 : -4), learn: 'movie' }));
    },
    win: { rel: 9, pts: 1 }, lose: { rel: -4 }, ok: 'Она держала тебя за руку весь фильм.', bad: 'Ей было скучно, и она это не скрывала.' },
  hobby: { title: 'Совместить хобби', stat: 'intel', text: g => `Хобби ${g.name} — ${g.hobby}. Пора найти что-то общее.`,
    opts: [{ l: 'Попробовать её хобби', mod: 10 }, { l: 'Затащить её в своё', mod: -8 }, { l: 'Найти новое общее дело', cost: 60, mod: 5 }],
    win: { rel: 10, pts: 2 }, lose: { rel: -5 }, ok: 'Теперь у вас есть общее занятие, и она в восторге.', bad: 'Кажется, вы слишком разные...' },
  friends: { title: 'Вечер с её друзьями', stat: 'social', text: g => `Друзья ${g.name} хотят на тебя посмотреть.`,
    opts: [{ l: 'Быть душой компании', mod: g => g.stats.social >= 10 ? 12 : 0 }, { l: 'Тихо слушать и улыбаться', mod: 0 }, { l: 'Угостить всех', cost: 100, mod: 15 }],
    win: { rel: 8, pts: 2, friends: 10 }, lose: { rel: -6, friends: -8 }, ok: 'Друзья одобрили. «Держись за него», — сказали они.', bad: 'Друзья шептались, а потом она весь вечер была задумчивой.' },

  parents: { title: 'Знакомство с родителями', stat: 'social', minRel: 50, text: g => `Ужин у родителей ${g.name}. Её папа строгий.`,
    opts: [{ l: 'Принести торт', cost: 20, mod: 5 }, { l: 'Подарки маме и папе', cost: 120, mod: 15 }, { l: 'Прийти с пустыми руками', mod: -15 }],
    win: { rel: 14, pts: 2 }, lose: { rel: -8 }, ok: 'Папа пожал руку, мама дала с собой пирожков.', bad: 'Папа весь ужин смотрел на тебя как на врага.' },
  trip: { title: 'Поездка на выходные', stat: 'look', text: () => 'Куда поедете вдвоём?',
    opts: g => [{ l: 'На дачу', cost: 30, mod: 0 }, { l: 'В другой город', cost: 250, mod: 12 }, { l: 'На море', cost: 600, mod: 22 },
      ...(g.known.music ? [{ l: `Фестиваль, где играют ${g.music} ★`, cost: 350, mod: 28 }] : [])],
    win: { rel: 14, pts: 2 }, lose: { rel: -6 }, ok: 'Лучшие выходные. Сотня общих фото.', bad: 'Дождь, поломка и ссора в дороге.' },
  cook: { title: 'Ужин своими руками', stat: 'skill', text: () => 'Вы решили приготовить ужин вместе.',
    opts: g => [{ l: 'Готовить строго по рецепту', cost: 15, mod: 5 }, { l: 'Импровизировать', cost: 15, mod: -5 },
      ...(g.known.food ? [{ l: `Приготовить её любимое: ${g.food} ★`, cost: 40, mod: 20 }] : []), { l: 'Заказать доставку и выдать за своё', cost: 40, mod: -15 }],
    win: { rel: 10, pts: 2 }, lose: { rel: -5 }, ok: 'Вкусно, весело, вся кухня в муке.', bad: 'Пожарная сигнализация оценила ваш ужин.' },

  movein: { title: 'Съехаться', stat: 'skill', minRel: 80, text: () => 'Пора жить вместе. Где?',
    opts: [{ l: 'У неё', mod: 0 }, { l: 'У тебя', mod: 3 }, { l: 'Снять новую квартиру вместе', cost: 400, mod: 15 }],
    win: { rel: 14, pts: 2 }, lose: { rel: -8 }, ok: 'Теперь у вас общий дом и общая зубная паста.', bad: 'Быт оказался сложнее, чем казалось...' },
  fight: { title: 'Первая серьёзная ссора', stat: 'char', text: () => 'Мелочь переросла в крупную ссору. Как поступишь?',
    opts: [{ l: 'Признать свою часть вины', mod: 12 }, { l: 'Доказать, что прав', mod: -12 }, { l: 'Молча обнять', mod: 6 }],
    win: { rel: 12, pts: 2 }, lose: { rel: -10 }, ok: 'Вы помирились и стали только ближе.', bad: 'Она хлопнула дверью и ушла ночевать к подруге.' },
  future: { title: 'Разговор о будущем', stat: 'intel', text: () => 'Вечер, плед, чай. Самое время поговорить о будущем.',
    opts: [{ l: 'Рассказать о своих мечтах', mod: 5 }, { l: 'Спросить о её мечте', mod: g => g.dream.done ? 25 : g.dream.step > 0 ? 12 : 0 }, { l: 'Отшутиться', mod: -15 }],
    win: { rel: 12, pts: 2 }, lose: { rel: -6 }, ok: 'Вы поняли, что хотите одного и того же.', bad: 'Она поняла, что ты не готов к серьёзному.' },

  ring: { title: 'Выбрать кольцо', stat: 'look', minRel: 100, text: () => 'Нужно кольцо. Она ничего не должна заподозрить.',
    opts: [{ l: 'Простое', cost: 200, mod: 0 }, { l: 'Изящное', cost: 800, mod: 12 }, { l: 'Роскошное', cost: 2000, mod: 25 }],
    win: { rel: 6, pts: 1 }, lose: { rel: -3 }, ok: 'Кольцо идеальное. Она ничего не подозревает.', bad: 'Она случайно нашла чек... сюрприз испорчен.' },
  proposal: { title: 'Сделать предложение', stat: 'char', minRel: 115, req: 'ring', text: g => `Момент истины. Как сделаешь предложение ${g.name}?`,
    opts: g => [{ l: 'Дома за ужином', mod: 0 },
      { l: 'На крыше на закате' + (g.secret === 'heights' && g.known.secret ? ' ⚠ она боится высоты' : ''), cost: 150, mod: g.secret === 'heights' ? -30 : 10 },
      { l: g.dream.done ? 'В месте, связанном с её мечтой' : 'Под живую музыку', cost: 300, mod: g.dream.done ? 22 : 12 }],
    win: { rel: 20, pts: 3 }, lose: { rel: -12 }, ok: 'Она расплакалась и сказала «ДА!» 💍', bad: '«Мне нужно подумать...» Кажется, ей рано.' },

  wedding: { title: 'Свадьба', stat: 'social', minRel: 140, text: () => 'Главный день. Какую свадьбу устроите?',
    opts: [{ l: 'Скромная роспись', cost: 1000, mod: 0 }, { l: 'Классическая свадьба', cost: 3000, mod: 10 }, { l: 'Шикарная свадьба', cost: 7000, mod: 20 },
      { l: '🏃 Сбежать и тайно расписаться вдвоём', cost: 200, end: 'elope' }, { l: '🏠 Жить вместе без штампа', end: 'free' }],
    win: { rel: 15, pts: 0 }, lose: { rel: -20 }, ok: '', bad: 'Накануне она сказала «я не уверена» и уехала к маме...' },
};
