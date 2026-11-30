// Экраны: меню, создание девушки, расставание, финал, достижения
import { S, SETUP, G, load, loadMeta } from '../core/state';
import { matchInfo, dream } from '../core/logic';
import { finalScore } from '../systems/meta';
import { AGENCY_PRICE } from '../data/config';
import { STATS, APPEAR, AGES } from '../data/appearance';
import { FACTS } from '../data/profile';
import { ACH, ENDINGS, RARITY, RARITY_ORDER } from '../data/meta';
import { JOBS, RANKS, rankOf } from '../data/career';
import { avatar } from './avatar';
import { closeModal, clearQueue, modal } from './modal';
import { DIFF, DIFF_ORDER } from '../data/difficulty';
import { scene } from './scenes';

const app = () => document.getElementById('app');

export function screenMenu() {
  clearQueue(); closeModal();
  const has = load(), m = loadMeta();
  app().innerHTML = `<div class="menu">
    <h1>💘 Идеальная девушка</h1>
    <p class="sub">Найди её. Добейся её. Дойди до свадьбы.</p>
    <div class="modes">
      <div class="mode active" onclick="startCareer()"><b>💼 Карьера</b><span>Собери девушку по своим предпочтениям, узнай её получше, подстройся под её вкус и дойди до финала.</span></div>
      ${['Кудэрэ', 'Дандэрэ'].map(x => `<div class="mode locked"><b>🔒 ${x}</b><span>Особый режим — скоро</span></div>`).join('')}
    </div>
    <div class="row" style="justify-content:center">
      ${has && has.phase !== 'win' ? `<button class="btn" onclick="continueGame()">▶ Продолжить (день ${has.day})</button>` : ''}
      <button class="btn ghost" onclick="screenAch()">🏆 Достижения ${Object.keys(m.ach).filter(id => ACH.some(a => a.id === id)).length}/${ACH.length} и рекорды</button>
      <button class="btn ghost" onclick="openSettings()">⚙️ Настройки</button>
    </div>
  </div>`;
}

export function openSettings() {
  const m = loadMeta();
  modal(`<h3>⚙️ Настройки</h3>
    <div class="opts">
      <button class="opt" onclick="toggleSound();openSettings()"><span>🔔 Звуки (сообщения, успех, достижения)</span><small>${m.sound !== false ? 'вкл' : 'выкл'}</small></button>
      <button class="opt" onclick="toggleMusic();openSettings()"><span>🎵 Фоновая музыка</span><small>${m.music !== false ? 'вкл' : 'выкл'}</small></button>
      <button class="opt" onclick="tutReset();openSettings()"><span>🎓 Показать обучение заново</span><small>${m.tutOff ? 'выключено' : Object.keys(m.tut).length + ' подсказок пройдено'}</small></button>
    </div>
    <h3>💾 Сохранение</h3>
    <p><small>Игра хранится в браузере этого устройства. Чтобы перенести её на телефон (или обратно), скопируй код и отправь его себе в мессенджер.</small></p>
    <div class="row"><button class="btn" onclick="exportCode()">📋 Скопировать код</button><button class="btn ghost" onclick="importCode()">⌨️ Ввести код</button></div>
    <div class="row" style="margin-top:8px"><button class="btn ghost sm" onclick="exportSave()">💾 Скачать файлом</button><button class="btn ghost sm" onclick="importSave()">📂 Загрузить файл</button></div>
    <button class="btn ghost big" onclick="closeModal()">Закрыть</button>`);
}

export function screenAch() {
  const m = loadMeta();
  app().innerHTML = `<div class="menu" style="max-width:900px">
    <div class="row" style="justify-content:space-between"><h2>🏆 Достижения ${Object.keys(m.ach).length}/${ACH.length}</h2><button class="btn ghost sm" onclick="${S && S.phase === 'game' ? 'route()' : 'screenMenu()'}">Назад</button></div>
    ${RARITY_ORDER.map(r => {
      const list = ACH.filter(a => a.r === r), got = list.filter(a => m.ach[a.id]).length, R = RARITY[r];
      return `<h3 class="rar-h" style="color:${R.c}">${R.n} <small>${got}/${list.length}</small></h3>
        <div class="achs">${list.map(a => {
          const on = !!m.ach[a.id], hidden = a.secret && !on;
          return `<div class="ach ${on ? 'on' : ''}" style="--rc:${R.c}">
            <div class="ic">${on ? a.ic : hidden ? '❓' : '🔒'}</div>
            <div><b>${hidden ? 'Секретное достижение' : a.t}</b><small>${hidden ? 'Условие откроется, когда получишь' : a.d}</small></div></div>`;
        }).join('')}</div>`;
    }).join('')}
    <h2 style="margin-top:28px">📜 Рейтинг финалов</h2>
    ${m.records.length ? `<table class="rec"><tr><th>#</th><th>Девушка</th><th>Финал</th><th>Дней</th><th>Очки</th></tr>
      ${m.records.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}${r.diff ? ` <small class="diff-${r.diff}">${DIFF[r.diff].ic}</small>` : ''}</td><td>${ENDINGS[r.ending]?.ic || ''} ${ENDINGS[r.ending]?.t || r.ending}</td><td>${r.days}</td><td><b>${r.score}</b></td></tr>`).join('')}</table>`
      : '<p class="sub">Пока ни одного финала. Дойди до свадьбы — и попадёшь сюда.</p>'}
  </div>`;
}

function prefRow(k: string, name: string, opts: Record<string, string>) {
  return `<div class="pref"><div class="lbl">${name}</div><div class="chips">
    <span class="chip ${SETUP.prefs[k] === 'any' ? 'on' : ''}" onclick="setPref('${k}','any')">Не важно</span>
    ${Object.entries(opts).map(([v, n]) => `<span class="chip ${SETUP.prefs[k] === v ? 'on' : ''}" onclick="setPref('${k}','${v}')">${n}</span>`).join('')}
  </div></div>`;
}

const PREVIEW_AGE: Record<string, number> = { a18: 19, a22: 23, a26: 28, a31: 33 };

function previewApp() {
  const def = { ethnic: 'slavic', hair: 'brunette', length: 'long', glasses: 'no', figure: 'slim', chest: 'medium', style: 'classic' };
  const a: any = {}; for (const k in APPEAR) a[k] = SETUP.prefs[k] === 'any' ? def[k] : SETUP.prefs[k];
  return a;
}

/** Создание девушки — по шагам, чтобы не листать одну длинную страницу */
let setupStep = 0;
export function setupGo(n: number) { setupStep = Math.max(0, Math.min(2, n)); screenSetup(); scrollTo({ top: 0 }); }

export function screenSetup() {
  const st = SETUP, D = DIFF[st.diff];
  const steps = ['👗 Внешность', `${D.ic} Характер`, `📊 Очки${st.left ? ` · ${st.left}` : ' ✔'}`];
  const body = [
    `<div class="panel"><h3>Какую девушку ты ищешь</h3>
      ${prefRow('age', 'Возраст', Object.fromEntries(Object.entries(AGES).map(([k, v]) => [k, v.n])))}
      ${Object.entries(APPEAR).map(([k, a]) => prefRow(k, a.name, a.opts)).join('')}
      <small>Эти предпочтения остаются с тобой на всю игру: по ним считается, насколько девушка «идеальна».</small></div>`,
    `<div class="panel"><h3>Сложность — её характер</h3>
      <div class="diffs">${DIFF_ORDER.map(k => { const X = DIFF[k]; return `<div class="diffc ${st.diff === k ? 'on' : ''}" onclick="setDiff('${k}')">
        <b class="diff-${k}">${X.ic} ${X.n}</b><span>${X.sub}</span><small>${X.d}</small></div>`; }).join('')}</div></div>`,
    `<div class="panel"><h3>Характеристики <span class="pill">Осталось: ${st.left}</span></h3>
      ${STATS.map(s => `<div class="alloc"><div><b>${s.icon} ${s.name}</b><small>${s.desc}</small></div>
        <div class="ctr"><button onclick="alloc('${s.id}',-1)">−</button><span>${st.stats[s.id]}</span><button onclick="alloc('${s.id}',1)">+</button></div></div>`).join('')}</div>`,
  ][setupStep];
  app().innerHTML = `<div class="setup">
    <div class="row" style="justify-content:space-between">
      <h2>${st.agency ? `💼 Брачное агентство (${AGENCY_PRICE}$)` : '💘 Создай свой идеал'}</h2>
      <button class="btn ghost sm" onclick="${S ? 'route()' : 'screenMenu()'}">Назад</button>
    </div>
    <nav class="tabs steps">${steps.map((n, i) => `<button class="tab ${setupStep === i ? 'on' : ''}" onclick="setupGo(${i})">${i + 1}. ${n}</button>`).join('')}</nav>
    <div class="cols setup-cols">
      ${body}
      <div class="panel setup-side">
        <div class="preview">${avatar(previewApp(), 60, 130, 'happy', PREVIEW_AGE[st.prefs.age] || 23)}</div>
        <p class="center"><small>${D.ic} ${D.n} · ${D.sub}</small></p>
        ${setupStep < 2 ? `<button class="btn big" onclick="setupGo(${setupStep + 1})">Дальше → ${steps[setupStep + 1].replace(/ · \d+$| ✔$/, '')}</button>`
          : `<button class="btn big" ${st.left > 0 ? 'disabled' : ''} onclick="finishSetup()">${st.left > 0 ? `Распредели ещё ${st.left} очк.` : 'Найти её 💘'}</button>`}
        ${setupStep > 0 ? `<button class="btn ghost big" style="margin-top:8px" onclick="setupGo(${setupStep - 1})">← Назад</button>` : ''}
      </div>
    </div></div>`;
}
export function screenNewGirl() {
  clearQueue(); closeModal();
  const b = S.lastBreak || { name: '', days: 0, voluntary: false, stage: '' };
  app().innerHTML = `<div class="menu">
    <div class="res">💔</div>
    <h2>${b.voluntary ? `Вы с ${b.name} расстались` : `${b.name} ушла от тебя`}</h2>
    <p class="sub">Вместе: ${b.days} дн. · Этап: ${b.stage} · Расставаний всего: ${S.breakups}<br>
      Твой ранг: ${RANKS[rankOf(S.xp)].ic} ${RANKS[rankOf(S.xp)].n} · Работа: ${JOBS[S.job.lvl].n} · ${S.money}$</p>
    <div class="modes">
      <div class="mode active" style="grid-column:auto" onclick="freeGirl()"><b>🎲 Случайное знакомство</b><span>Бесплатно. Случайный типаж, возраст, внешность и характер.</span></div>
      <div class="mode active" style="grid-column:auto;${S.money < AGENCY_PRICE ? 'opacity:.4;pointer-events:none' : ''}" onclick="openAgency()"><b>💼 Брачное агентство — ${AGENCY_PRICE}$</b><span>Снова 10 очков и гарантированная внешность по твоим предпочтениям. У тебя ${S.money}$.</span></div>
    </div>
    <div class="row" style="justify-content:center">
      ${S.breakups >= 2 ? '<button class="btn ghost" onclick="stayAlone()">🍺 Хватит с меня. Остаться холостяком</button>' : ''}
      <button class="btn ghost" onclick="resetAll()">Начать всё с нуля</button>
    </div>
  </div>`;
}

export function screenEnding() {
  clearQueue(); closeModal();
  const id = S.ending || 'happy', e = ENDINGS[id];
  if (id === 'single') {
    app().innerHTML = `<div class="menu"><div class="res" style="font-size:80px">${e.ic}</div><h1>${e.t}</h1>
      <p class="sub">${e.d(null)}</p><div class="panel epi">${e.epi(null)}</div>
      <p class="sub">Дней в игре: ${S.day} · Девушек: ${S.girls} · Расставаний: ${S.breakups}</p>
      <div class="row" style="justify-content:center"><button class="btn" onclick="resetToMenu()">В главное меню</button><button class="btn ghost" onclick="screenAch()">🏆 Достижения</button></div></div>`;
    return;
  }
  const g = G();
  if (id === 'yandere') {
    app().innerHTML = `<div class="menu">${avatar(g.app, 169, 180, 'romantic', g.age)}<h1>${e.ic} ${e.t}</h1>
      <p class="sub">${e.d(g)}</p><div class="panel epi">${e.epi(g)}</div>
      <p class="sub">Плохой финал · вместе ${S.day - g.since + 1} дн. · ревность дошла до 100%</p>
      ${storySummary()}
      <div class="row" style="justify-content:center"><button class="btn" onclick="resetToMenu()">В главное меню</button><button class="btn ghost" onclick="screenAch()">🏆 Достижения</button></div></div>`;
    return;
  }
  const f = finalScore(), D = DIFF[S.diff || 'normal'];
  app().innerHTML = `<div class="menu">
    ${scene(id === 'elope' ? 'future' : id === 'free' ? 'home' : 'wedding')}
    ${avatar(g.app, 169, 160, 'romantic', g.age)}
    <h1>${e.ic} ${e.t}</h1>
    <p class="sub">${e.d(g)}</p>
    <div class="score">${f.total}/100</div>
    <p class="sub">${D.ic} Сложность «${D.n}» ×${f.mult} → <b>${f.rating}</b> очков в рейтинге</p>
    <div class="panel epi">${e.epi(g)}</div>
    ${storySummary()}
    <div class="panel" style="text-align:left;margin:20px 0"><h3>🧮 Как считались очки</h3>
      <p>👗 Совпадение с идеалом: <b>${Math.round(f.m * 100)}%</b> (×25) · ${matchInfo().ok}/${matchInfo().tot}</p>
      <p>📊 Развитие её характеристик: <b>${Math.round(f.avg * 100)}%</b> (×20)</p>
      <p>💖 Отношения: <b>${g.rel}%</b> из 169 (×25)</p>
      <p>🌟 Мечта «${dream().name}»: <b>${g.dream.done ? 'исполнена' : 'не исполнена'}</b> (+10)</p>
      <p>⚡ Скорость: ${f.days} дн. отношений (+${f.speed}) · 😇 Плохих ответов: ${S.cnt.bad || 0} (+${f.clean})</p>
      <p>📝 Ты узнал о ней: ${Object.keys(g.known).length}/${Object.keys(FACTS).length} фактов</p>
      <p>💼 ${JOBS[S.job.lvl].n} · ${RANKS[rankOf(S.xp)].ic} ${RANKS[rankOf(S.xp)].n} · Девушек: ${S.girls} · Расставаний: ${S.breakups}</p>
    </div>
    <div class="row" style="justify-content:center"><button class="btn" onclick="resetToMenu()">В главное меню</button><button class="btn ghost" onclick="screenAch()">🏆 Достижения и рейтинг</button></div>
  </div>`;
}

/** Сводка в финале: цифры вашей истории, лучший и худший день по дневнику */
function storySummary() {
  const g = G(), c = S.cnt, m = loadMeta();
  const days = S.day - g.since + 1;
  const tile = (ic: string, v: string | number, n: string) => `<div class="sum-t"><b>${ic} ${v}</b><small>${n}</small></div>`;
  const pages = (S.diary || []).filter(e => e.d >= g.since);
  const best = pages.reduce((a, e) => (!a || e.delta > a.delta ? e : a), null as (typeof pages)[number] | null);
  const worst = pages.reduce((a, e) => (!a || e.delta < a.delta ? e : a), null as (typeof pages)[number] | null);
  const day = (e: (typeof pages)[number], ic: string, n: string) => `<div class="sum-day"><b>${ic} ${n} — день ${e.d}</b> <span class="delta ${e.delta >= 0 ? 'p' : 'm'}">${e.delta > 0 ? '+' : ''}${e.delta}%</span><p>${e.text}</p></div>`;
  return `<div class="panel" style="text-align:left;margin:20px 0"><h3>📊 Ваша история</h3>
    <div class="sum">
      ${tile('📅', days, 'дней вместе')}
      ${tile('🌹', c.dates || 0, 'свиданий')}
      ${tile('🎁', c.gifts || 0, 'подарков')}
      ${tile('💸', (c.spentHer || 0) + '$', 'потрачено на неё')}
      ${tile('💼', (c.earned || 0) + '$', `заработано за ${c.shifts || 0} смен`)}
      ${tile('💬', c.replies || 0, 'ответов в телефоне')}
      ${tile('😠', c.ignored || 0, 'раз не ответил вовремя')}
      ${tile('😬', c.bad || 0, 'неудачных ответов')}
      ${tile('🎭', (S.arcsSeen || []).length, 'сюжетных событий')}
      ${tile('🏆', Object.keys(m.ach).length, 'достижений всего')}
    </div>
    ${best && best.delta > 0 ? day(best, '🌟', 'Лучший день') : ''}
    ${worst && worst.delta < 0 ? day(worst, '⛈', 'Худший день') : ''}
  </div>`;
}