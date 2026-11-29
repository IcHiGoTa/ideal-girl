// Экраны: меню, создание девушки, расставание, свадьба
import { S, SETUP, G, load } from '../core/state';
import { matchInfo, dream } from '../core/logic';
import { finalScore } from '../systems/lifecycle';
import { AGENCY_PRICE } from '../data/config';
import { STATS, APPEAR, AGES } from '../data/appearance';
import { FACTS } from '../data/profile';
import { avatar } from './avatar';
import { closeModal } from './modal';

const app = () => document.getElementById('app');

export function screenMenu() {
  closeModal();
  const has = load();
  app().innerHTML = `<div class="menu">
    <h1>💘 Идеальная девушка</h1>
    <p class="sub">Найди её. Добейся её. Дойди до свадьбы.</p>
    <div class="modes">
      <div class="mode active" onclick="startCareer()"><b>💼 Карьера</b><span>Собери девушку по своим предпочтениям, узнай её получше, подстройся под её вкус и дойди до свадьбы.</span></div>
      ${['Цундэрэ', 'Яндэрэ', 'Кудэрэ', 'Дандэрэ'].map(m => `<div class="mode locked"><b>🔒 ${m}</b><span>Скоро</span></div>`).join('')}
    </div>
    ${has && has.phase !== 'win' ? `<button class="btn" onclick="continueGame()">▶ Продолжить (день ${has.day})</button>` : ''}
  </div>`;
}

function prefRow(k: string, name: string, opts: Record<string, string>) {
  return `<div class="pref"><div class="lbl">${name}</div><div class="chips">
    <span class="chip ${SETUP.prefs[k] === 'any' ? 'on' : ''}" onclick="setPref('${k}','any')">Не важно</span>
    ${Object.entries(opts).map(([v, n]) => `<span class="chip ${SETUP.prefs[k] === v ? 'on' : ''}" onclick="setPref('${k}','${v}')">${n}</span>`).join('')}
  </div></div>`;
}

function previewApp() {
  const def = { ethnic: 'slavic', hair: 'brunette', length: 'long', glasses: 'no', figure: 'slim', chest: 'medium', style: 'classic' };
  const a: any = {}; for (const k in APPEAR) a[k] = SETUP.prefs[k] === 'any' ? def[k] : SETUP.prefs[k];
  return a;
}

export function screenSetup() {
  const st = SETUP;
  app().innerHTML = `<div class="setup">
    <div class="row" style="justify-content:space-between">
      <h2>${st.agency ? `💼 Брачное агентство (${AGENCY_PRICE}$)` : '💘 Создай свой идеал'}</h2>
      <button class="btn ghost sm" onclick="${S ? 'route()' : 'screenMenu()'}">Назад</button>
    </div>
    <div class="cols">
      <div class="panel"><h3>Какую девушку ты ищешь</h3>
        ${prefRow('age', 'Возраст', Object.fromEntries(Object.entries(AGES).map(([k, v]) => [k, v.n])))}
        ${Object.entries(APPEAR).map(([k, a]) => prefRow(k, a.name, a.opts)).join('')}
        <small>Эти предпочтения остаются с тобой на всю игру: по ним считается, насколько девушка «идеальна».</small>
      </div>
      <div class="panel"><h3>Характеристики <span class="pill">Осталось: ${st.left}</span></h3>
        ${STATS.map(s => `<div class="alloc"><div><b>${s.icon} ${s.name}</b><small>${s.desc}</small></div>
          <div class="ctr"><button onclick="alloc('${s.id}',-1)">−</button><span>${st.stats[s.id]}</span><button onclick="alloc('${s.id}',1)">+</button></div></div>`).join('')}
        <div class="preview">${avatar(previewApp(), 60, 130)}</div>
        <button class="btn big" ${st.left > 0 ? 'disabled' : ''} onclick="finishSetup()">${st.left > 0 ? 'Распредели все 10 очков' : 'Найти её 💘'}</button>
      </div>
    </div></div>`;
}

export function screenNewGirl() {
  closeModal();
  const b = S.lastBreak || { name: '', days: 0, voluntary: false, stage: '' };
  app().innerHTML = `<div class="menu">
    <div class="res">💔</div>
    <h2>${b.voluntary ? `Вы с ${b.name} расстались` : `${b.name} ушла от тебя`}</h2>
    <p class="sub">Вместе: ${b.days} дн. · Этап: ${b.stage} · Расставаний всего: ${S.breakups}</p>
    <div class="modes">
      <div class="mode active" style="grid-column:auto" onclick="freeGirl()"><b>🎲 Случайное знакомство</b><span>Бесплатно. Случайный типаж, возраст, внешность и характер.</span></div>
      <div class="mode active" style="grid-column:auto;${S.money < AGENCY_PRICE ? 'opacity:.4;pointer-events:none' : ''}" onclick="openAgency()"><b>💼 Брачное агентство — ${AGENCY_PRICE}$</b><span>Снова 10 очков и гарантированная внешность по твоим предпочтениям. У тебя ${S.money}$.</span></div>
    </div>
    <button class="btn ghost" onclick="resetAll()">Начать всё с нуля</button>
  </div>`;
}

export function screenWin() {
  const g = G(), f = finalScore();
  const title = f.total >= 90 ? 'Идеальная пара 💍✨' : f.total >= 70 ? 'Счастливый брак 💞' : f.total >= 50 ? 'Хорошая семья 🏡' : 'Брак по привычке 🙃';
  app().innerHTML = `<div class="menu">
    ${avatar(g.app, 169, 180)}
    <h1>💍 Свадьба с ${g.name}!</h1>
    <div class="score">${f.total}/100</div><h2>${title}</h2>
    <div class="panel" style="text-align:left;margin:20px 0">
      <p>👗 Совпадение с идеалом: <b>${Math.round(f.m * 100)}%</b> (×30) · ${matchInfo().ok}/${matchInfo().tot}</p>
      <p>📊 Развитие характеристик: <b>${Math.round(f.avg * 100)}%</b> (×25)</p>
      <p>💖 Отношения: <b>${g.rel}%</b> из 169 (×30)</p>
      <p>🌟 Мечта «${dream().name}»: <b>${g.dream.done ? 'исполнена' : 'не исполнена'}</b> (+15)</p>
      <p>📝 Ты узнал о ней: ${Object.keys(g.known).length}/${Object.keys(FACTS).length} фактов</p>
      <p>📅 Дней в игре: ${S.day} · Расставаний: ${S.breakups} · Девушек: ${S.girls}</p>
    </div>
    <button class="btn" onclick="resetToMenu()">В главное меню</button>
  </div>`;
}
