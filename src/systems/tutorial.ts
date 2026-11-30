// Обучение: короткие подсказки при первом знакомстве с каждой системой.
// Показываются по одной, не мешают играть, запоминаются навсегда (в мета-сохранении).
import { loadMeta, saveMeta } from '../core/state';

interface Tip { t: string; d: string; sel?: string }

const TIPS: Record<string, Tip> = {
  welcome: { t: '👋 Добро пожаловать!', d: 'Здесь она: настроение, отношения и этап. Дальше — вкладки с действиями и телефон (на смартфоне — кнопка 📱 внизу). Цель — пройти все этапы и дойти до финала.', sel: '.girlcard' },
  energy: { t: '⚡ Энергия и время', d: 'Каждое действие тратит энергию и игровые часы. Энергия восстанавливается по 1 в реальный час (максимум 10). Когда время к полуночи — жми «🌙 Лечь спать».', sel: '.hud' },
  tasks: { t: '📋 Задания этапа', d: 'Выполни все задания этапа и набери нужный % отношений, чтобы перейти дальше. Шансы скрыты — выбирай по тому, что знаешь о ней (варианты со ★ — точное попадание).', sel: '.tasks' },
  mood: { t: '😊 Её настроение', d: 'Каждый день у неё новое настроение. Грустной нужна забота, игривой — шутки. Попадёшь в настроение — ответ сработает сильнее.', sel: '.mood' },
  tabs: { t: '🗂 Вкладки', d: '«Ты» — работа, опыт, внешность и твои характеристики. «Друзья» — её подруги, у них можно узнать секреты. «Дневник» — записи о каждом дне.', sel: '.tabs' },
  phone: { t: '📱 Она написала!', d: 'Отвечай вовремя — таймер идёт по реальным часам. Не ответишь — обидится, и с каждым разом всё сильнее. Ночью (0–8) она спит.', sel: '.phone, .ph-fab' },
  me: { t: '🧍 Это ты', d: 'Твои внешность, обаяние и ум (из 10). Если не дотягиваешь до её ожиданий — дальше дружбы не пойдёт. Работа нужна, чтобы её обеспечивать.' },
  friends: { t: '👥 Её друзья', d: 'Подружись с ними — расскажут о ней всё, даже секреты. Но завистница может настроить её против тебя.' },
  diary: { t: '📔 Дневник', d: 'Каждую ночь здесь появляется запись: как прошёл день, что ты чувствуешь и что между вами случилось.' },
  date: { t: '🌹 Свидание', d: 'Выбери место, образ и тему. Учитывай её вкусы и настроение: уставшую не тащи на аттракционы.' },
  friendzone: { t: '🧊 Френдзона', d: 'Ей чего-то в тебе не хватает — отношения упёрлись в потолок дружбы. Открой вкладку «Ты»: там видно, чего она ждёт, и как это прокачать.' },
  bday: { t: '🎂 День рождения', d: 'Поздравь её сегодня — кнопка во вкладке «Она». Лучший подарок — тот, что связан с её любимыми вещами (★). Забудешь — будет больно.' },
  tsundere: { t: '😤 Цундэрэ', d: 'Она грубит и отталкивает, но это маска. Будь терпелив: она легко обижается и медленно оттаивает. Ждёт от тебя многого.' },
  yandere: { t: '🔪 Яндэрэ', d: 'Она любит тебя до безумия. Следи за шкалой ревности 💢: флирт с её подругами, игнор и грубость её поднимают. На 100% — плохой финал. Расстаться не получится.', sel: '.obsess' },
};
/** Цепочка подсказок при первом запуске */
const CHAIN: Record<string, string> = { welcome: 'energy', energy: 'tasks', tasks: 'mood', mood: 'tabs' };

const queue: string[] = [];
let showing: string | null = null, scheduled = false;

const seen = (id: string) => { const m = loadMeta(); return m.tutOff || !!m.tut[id]; };

export function tip(id: string) {
  if (!TIPS[id] || seen(id) || showing === id || queue.includes(id)) return;
  queue.push(id);
  if (!showing && !scheduled) { scheduled = true; setTimeout(() => { scheduled = false; if (!showing) next(); }, 400); }
}

function next() {
  document.getElementById('tip')?.remove();
  document.querySelectorAll('.tut-hl').forEach(e => e.classList.remove('tut-hl'));
  showing = null;
  let id: string;
  while ((id = queue.shift()) && seen(id)) { /* пропускаем уже виденные */ }
  if (!id) return;
  showing = id;
  const T = TIPS[id], el = document.createElement('div');
  el.id = 'tip'; el.className = 'tip';
  el.innerHTML = `<b>${T.t}</b><p>${T.d}</p><div class="row"><button class="btn sm" onclick="tipOk()">Понятно</button><button class="btn ghost sm" onclick="tipOff()">Пропустить обучение</button></div>`;
  document.body.appendChild(el);
  if (T.sel) visible(T.sel)?.classList.add('tut-hl');
}

export function tipOk() {
  if (!showing) return;
  const m = loadMeta(); m.tut[showing] = 1; saveMeta(m);
  const nx = CHAIN[showing];
  if (nx) queue.unshift(nx);
  next();
}
export function tipOff() { const m = loadMeta(); m.tutOff = true; saveMeta(m); queue.length = 0; next(); }
export function tutReset() { const m = loadMeta(); m.tut = {}; m.tutOff = false; saveMeta(m); }
/** После перерисовки экрана — вернуть подсветку */
export function tipRehighlight() { if (showing && TIPS[showing].sel) visible(TIPS[showing].sel)?.classList.add('tut-hl'); }
/** Первый видимый элемент: на телефоне телефон спрятан за кнопкой 📱 */
const visible = (sel: string) => [...document.querySelectorAll(sel)].find(e => e.getClientRects().length > 0);
