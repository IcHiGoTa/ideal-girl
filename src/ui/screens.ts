// Экраны: меню, создание девушки, расставание, финал, достижения
import { S, SETUP, G, load, loadMeta } from '../core/state';
import { matchInfo, dream } from '../core/logic';
import { finalScore } from '../systems/meta';
import { AGENCY_PRICE } from '../data/config';
import { STATS, APPEAR, AGES } from '../data/appearance';
import { FACTS } from '../data/profile';
import { ACH, ENDINGS } from '../data/meta';
import { JOBS, RANKS, rankOf } from '../data/career';
import { avatar } from './avatar';
import { closeModal, clearQueue } from './modal';

const app = () => document.getElementById('app');

export function screenMenu() {
  clearQueue(); closeModal();
  const has = load(), m = loadMeta();
  app().innerHTML = `<div class="menu">
    <h1>💘 Идеальная девушка</h1>
    <p class="sub">Найди её. Добейся её. Дойди до свадьбы.</p>
    <div class="modes">
      <div class="mode active" onclick="startCareer()"><b>💼 Карьера</b><span>Собери девушку по своим предпочтениям, узнай её получше, подстройся под её вкус и дойди до финала.</span></div>
      ${['Цундэрэ', 'Яндэрэ', 'Кудэрэ', 'Дандэрэ'].map(x => `<div class="mode locked"><b>🔒 ${x}</b><span>Скоро</span></div>`).join('')}
    </div>
    <div class="row" style="justify-content:center">
      ${has && has.phase !== 'win' ? `<button class="btn" onclick="continueGame()">▶ Продолжить (день ${has.day})</button>` : ''}
      <button class="btn ghost" onclick="screenAch()">🏆 Достижения ${Object.keys(m.ach).length}/${ACH.length} и рекорды</button>
    </div>
  </div>`;
}

export function screenAch() {
  const m = loadMeta();
  app().innerHTML = `<div class="menu" style="max-width:900px">
    <div class="row" style="justify-content:space-between"><h2>🏆 Достижения ${Object.keys(m.ach).length}/${ACH.length}</h2><button class="btn ghost sm" onclick="${S && S.phase === 'game' ? 'route()' : 'screenMenu()'}">Назад</button></div>
    <div class="achs">${ACH.map(a => `<div class="ach ${m.ach[a.id] ? 'on' : ''}"><div class="ic">${m.ach[a.id] ? a.ic : '🔒'}</div><div><b>${a.t}</b><small>${a.d}</small></div></div>`).join('')}</div>
    <h2 style="margin-top:28px">📜 Рейтинг финалов</h2>
    ${m.records.length ? `<table class="rec"><tr><th>#</th><th>Девушка</th><th>Финал</th><th>Дней</th><th>Очки</th></tr>
      ${m.records.map((r, i) => `<tr><td>${i + 1}</td><td>${r.name}</td><td>${ENDINGS[r.ending]?.ic || ''} ${ENDINGS[r.ending]?.t || r.ending}</td><td>${r.days}</td><td><b>${r.score}</b></td></tr>`).join('')}</table>`
      : '<p class="sub">Пока ни одного финала. Дойди до свадьбы — и попадёшь сюда.</p>'}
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
  const g = G(), f = finalScore();
  app().innerHTML = `<div class="menu">
    ${avatar(g.app, 169, 180, 'romantic')}
    <h1>${e.ic} ${e.t}</h1>
    <p class="sub">${e.d(g)}</p>
    <div class="score">${f.total}/100</div>
    <div class="panel epi">${e.epi(g)}</div>
    <div class="panel" style="text-align:left;margin:20px 0">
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
