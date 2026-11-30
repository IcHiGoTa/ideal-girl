// Главный экран игры: карточка девушки, вкладки и телефон
import { S, G, UI, loadMeta } from '../core/state';
import { cap } from '../core/util';
import { matchInfo, inAge, compat, factVal, dream, changeChance, friendsAvail, canDo, whyNot, costTag, rank } from '../core/logic';
import { MAX_ENERGY, MAX_REL, CHANGE_COST, type CostKey } from '../data/config';
import { STATS, STATNAME, APPEAR, ETHNIC, AGES } from '../data/appearance';
import { FACTS, BODY, MSTYLE, PERS, bodyIdx } from '../data/profile';
import { tier, TIERS } from '../data/relationship';
import { STAGES, TASKS } from '../data/tasks';
import { SPECIALS } from '../data/events';
import { MOODS } from '../data/moods';
import { JOBS, RANKS, studyPrice } from '../data/career';
import { ACH } from '../data/meta';
import { avatar } from './avatar';
import { tick, clock, dayPart } from '../systems/day';
import { bestOpt, fmtMin } from '../systems/phone';
import { hms } from '../core/util';
import { giftPrice } from '../systems/actions';
import { SELF_PRICE, WARDROBE_PRICE, lookDraft, lookCost } from '../systems/selfcare';
import { FRIEND_GIFT } from '../systems/friends';
import { audioBtns } from '../systems/audio';
import { tip, tipRehighlight } from '../systems/tutorial';
import { isYan } from '../systems/yandere';
import { isBday } from '../systems/birthday';
import { guyAvatar, beardNow } from './guy';
import { GUY_HAIR, GUY_HAIRC, BEARD, HAIRCUT_PRICE, DYE_PRICE, tasteOf, styleTaste } from '../data/guy';
import { arcBanner, arcBlocks, arcBlockWhy } from '../systems/arcs';
import { diff, myStat, unmetWants } from '../core/logic';
import { MYSTAT, REL_FRIEND, WEAR } from '../data/career';
import type { MyStat } from '../types';

const DEV = import.meta.env.DEV || location.hash === '#dev';

/** Кнопка действия: блокируется, если не хватает энергии/времени/денег */
function act(fn: string, ic: string, title: string, sub: string, k: CostKey | null, dis = false, why = '') {
  const block = (k && !canDo(k)) || dis;
  const reason = k && !canDo(k) ? whyNot(k) : why;
  return `<button class="act" ${block ? 'disabled' : ''} onclick="${fn}"><div class="ic">${ic}</div><b>${title}</b><small>${block && reason ? reason : sub}</small></button>`;
}

export function renderGame() {
  const g = G(), st = STAGES[g.stage], t = tier(g.rel), md = MOODS[g.mood];
  const unread = S.phone.chats.reduce((a, c) => a + c.unread, 0);
  document.title = unread ? `(${unread}) 💬 Идеальная девушка` : 'Идеальная девушка';
  document.getElementById('app').innerHTML = `
  <header>
    <div class="logo">💘 Идеальная девушка</div>
    <div class="hud">
      <span>📅 День ${S.day}</span>
      <span title="Игровое время">${dayPart()} · ${clock()}</span>
      <span>💰 ${S.money}$</span>${S.debt > 0 ? `<span title="Кредит: списывается по 200$ в день">💳 −${S.debt}$</span>` : ''}
      <span title="Энергия: +1 каждый реальный час">⚡ ${S.energy}/${MAX_ENERGY}</span>
      <span title="Очки прокачки: улучшать её характеристики или просить изменить внешность">⭐ ${S.points}</span>
      <span title="Твой ранг опыта">${RANKS[rank()].ic} ${RANKS[rank()].n}</span>
    </div>
    <div class="row">
      ${audioBtns()}
      <button class="btn sm ${S.hour >= 22 ? '' : 'ghost'}" onclick="sleep()">🌙 Лечь спать</button>
      <button class="btn ghost sm" onclick="toMenu()">Меню</button>
    </div>
  </header>
  <main id="game" class="game3">
    <aside class="panel girlcard">
      <div class="gc-head">
        <div class="center gc-ava">${avatar(g.app, g.rel, 170, g.mood, g.age)}</div>
        <div class="gc-info">
          <div class="name center">${g.name}, ${g.age}</div>
          <div class="center"><small>${ETHNIC[g.app.ethnic].n} · ${APPEAR.style.opts[g.app.style]} · вместе ${S.day - g.since + 1} дн.</small></div>
          <div class="center" style="margin-top:6px"><span class="pill diff-${S.diff}" title="${diff().d}">${diff().ic} ${diff().n} · ${diff().sub}</span></div>
        </div>
      </div>
      <div class="mood" title="${md.d}">${md.ic} <b>${md.n}</b><small>${md.d}</small></div>
      <div class="relrow" style="margin-top:10px"><b>💖 Отношения</b><span>${g.rel}% · ${TIERS[t]}</span></div>
      <div class="bar"><i style="width:${g.rel / MAX_REL * 100}%"></i></div>
      ${unmetWants().length && g.rel >= REL_FRIEND - 10 ? `<div class="fz" title="Пока ты не дотягиваешь до её ожиданий, отношения не поднимутся выше ${REL_FRIEND}%">🧊 Френдзона до ${REL_FRIEND}% — ${g.known.wants ? 'подтяни: ' + unmetWants().map(([k, v]) => `${MYSTAT[k].ic} ${myStat(k)}/${v}`).join(', ') : 'ей чего-то в тебе не хватает'}</div>` : ''}
      ${isYan() ? `<div class="relrow obsess" style="margin-top:8px" title="Ревность. Флирт с подругами, игнор и грубость её поднимают, внимание — успокаивает. На 100% — плохой финал."><b>💢 Ревность</b><span>${g.obsess}%</span></div><div class="bar red"><i style="width:${g.obsess}%"></i></div>` : ''}
      <button class="gc-toggle" onclick="toggleCard()">${UI.cardOpen ? 'Свернуть ▴' : 'Подробнее: её слова, терпение, этап ▾'}</button>
      <div class="gc-more ${UI.cardOpen ? 'open' : ''}">
      <div class="bubble">«${S.quote}»</div>
      <div class="relrow" style="margin-top:8px" title="Сколько реальных минут она ждёт ответа на сообщение. Каждый игнор уменьшает терпение и увеличивает обиду. 3 ответа вовремя подряд прощают один игнор."><span>📱 Терпение: <b>${fmtMin(g.patience)}</b></span><small>${g.ignores ? `игноров: ${g.ignores}` : 'без игноров'}</small></div>
      <div class="relrow" style="margin-top:6px"><span>Этап: <b>${st.name}</b></span><small>${g.stage + 1}/6</small></div>
      <div class="stages">${STAGES.map((s, i) => `<div class="${i < g.stage ? 'done' : i === g.stage ? 'cur' : ''}" title="${s.name}"></div>`).join('')}</div>
      <div class="timer"><span>⚡ ${S.energy}/${MAX_ENERGY} · <span id="timer"></span></span>${DEV ? '<button class="btn sm ghost" onclick="skipWait()">⏩ dev</button>' : ''}</div>
      </div>
    </aside>

    <section class="center-col">
      <nav class="tabs">
        ${tabBtn('girl', '💖 Она')}${tabBtn('me', '🧍 Ты')}${tabBtn('friends', `👥 Друзья`)}${tabBtn('diary', `📔 Дневник`)}
      </nav>
      ${UI.tab === 'girl' ? tabGirl() : UI.tab === 'me' ? tabMe() : UI.tab === 'friends' ? tabFriends() : tabDiary()}
    </section>

    <aside class="phone ${UI.phoneOpen ? 'open' : ''}">${phone(unread)}</aside>
  </main>
  ${phoneFab(unread)}`;
  scrollChat();
  tipRehighlight();
  tick();
}

const tabBtn = (id: typeof UI.tab, label: string) => `<button class="tab ${UI.tab === id ? 'on' : ''}" onclick="setTab('${id}')">${label}</button>`;
export function setTab(id: typeof UI.tab) { UI.tab = id; renderGame(); if (id !== 'girl') tip(id); }

/* ---------- Вкладка «Она» ---------- */
function tabGirl() {
  const g = G(), st = STAGES[g.stage], mi = matchInfo(), d = dream();
  const taskBtn = (id: string) => {
    const tk = TASKS[id], done = g.done[id], lockR = tk.minRel && g.rel < tk.minRel, lockQ = tk.req && !g.done[tk.req], lockE = !canDo('task');
    const sub = done ? 'Выполнено' : lockQ ? 'Сначала: ' + TASKS[tk.req].title : lockR ? `🔒 Нужно ${tk.minRel}% отношений`
      : lockE ? whyNot('task') : `${STATNAME[tk.stat]} · ${costTag('task')}`;
    return `<button class="task ${done ? 'done' : ''}" ${done || lockR || lockQ || lockE ? 'disabled' : ''} onclick="openTask('${id}')">
      <b>${done ? '✅ ' : ''}${tk.title}</b><small>${sub}</small></button>`;
  };
  const pf = (label: string, f: string) =>
    `<span>${label}</span>${g.known[f] ? `<span>${cap(factVal(f))}</span>` : '<span class="unk">??? — узнай у неё или друзей</span>'}`;
  const known = Object.keys(g.known).length, total = Object.keys(FACTS).length;
  const [cur, nav] = subTabs('girl', [['main', '📋 Главное'], ['profile', `📝 Анкета ${known}/${total}`], ['looks', `👗 Внешность${S.points ? ` ⭐${S.points}` : ''}`]]);
  return `
    ${arcBanner()}
    ${isBday() ? `<section class="panel bday"><div class="row" style="justify-content:space-between">
      <div><h3>🎂 Сегодня день рождения ${g.name}!</h3><small>Поздравь её до конца дня — иначе будет обида. Лучший подарок связан с её любимыми вещами (★).</small></div>
      <button class="btn" onclick="openBday()">Поздравить</button></div></section>` : ''}
    ${nav}
    ${cur === 'main' ? `<section class="panel">
      <div class="row" style="justify-content:space-between"><h3>Этап: ${st.name}</h3>
        <span class="pill">${g.stage < 5 ? `Для перехода: все задания + ${st.need}% отношений` : 'Финал!'}</span></div>
      <div class="tasks">${st.tasks.map(taskBtn).join('')}</div>
    </section>

    ${S.special ? `<section class="panel special"><div class="row" style="justify-content:space-between">
      <div><h3>⭐ Особое задание: ${SPECIALS[S.special.i].t}</h3><small>${SPECIALS[S.special.i].d} · Осталось дней: ${S.special.left} · Награда: +2 ⭐</small></div>
      <button class="btn" ${canDo('special') ? '' : 'disabled'} onclick="openSpecial()">Выполнить</button></div></section>` : ''}

    <section class="panel"><h3>Действия</h3>
      <div class="actions">
        ${act('actTalk()', '💬', 'Поговорить', `${costTag('talk')} · ответ под её настроение`, 'talk', arcBlocks(), arcBlocks() ? arcBlockWhy() : '')}
        ${act('actDate()', '🌹', 'Свидание', `${costTag('date')} · место, образ, тема`, 'date', arcBlocks(), arcBlocks() ? arcBlockWhy() : '')}
        ${act('actGift()', '🎁', 'Подарок', `${giftPrice()}$ · ${costTag('gift')}`, 'gift', S.money < giftPrice(), 'не хватает денег')}
        ${act('actWork()', '💼', 'Работать', `+${JOBS[S.job.lvl].pay}$ · ${costTag('work')}`, 'work')}
        ${g.stage >= 1 && !g.dream.done ? act('openDream()', '💭', 'Помочь с мечтой', `${d.steps[g.dream.step].t} · ${costTag('dream')}`, 'dream') : ''}
        ${act('openChange()', '🪄', 'Изменение', `${CHANGE_COST} ⭐ · причёска, очки...`, null, S.points < CHANGE_COST, `нужно ${CHANGE_COST} ⭐`)}
      </div>
    </section>` : ''}

    ${cur === 'profile' ? `
      <section class="panel">
        <div class="sect" style="margin-top:0"><h4>Анкета · известно ${known}/${total}</h4>
          <div class="prof">
            <span>Возраст</span><span>${g.age} лет</span>
            <span>Типаж</span><span>${ETHNIC[g.app.ethnic].n}</span>
            <span>Хобби</span><span>${cap(g.hobby)}</span>
            ${pf('Музыка', 'music')}${pf('Еда', 'food')}${pf('Кино', 'movie')}${pf('Цвет', 'color')}
            ${pf('Ей нравятся', 'type')}${pf('Ждёт от тебя', 'wants')}${pf('Запросы', 'demand')}${pf('День рождения', 'bday')}${pf('Секрет', 'secret')}
          </div></div>
        <div class="sect"><h4>Мечта</h4>
          ${g.stage < 1 ? '<small>💭 Она пока не рассказала о своей мечте. Узнаешь на этапе «Свидания».</small>'
            : `<div>💭 <b>${d.name}</b> ${g.dream.done ? '— 🌟 исполнена!' : `— шаг ${g.dream.step}/3`}</div>`}
        </div>
        <div class="sect"><button class="btn danger sm" onclick="askBreakup()">Предложить расстаться</button></div>
      </section>` : ''}
    ${cur === 'looks' ? `
      <section class="panel">
        <div class="sect" style="margin-top:0"><h4>Внешность · идеал ${mi.ok}/${mi.tot}</h4><div class="tags">
          ${S.prefs.age && S.prefs.age !== 'any' ? `<span class="tag ${inAge(g, S.prefs.age) ? 'ok' : 'no'}" title="Хочешь: ${AGES[S.prefs.age].n}">${g.age} лет</span>` : ''}
          ${Object.keys(APPEAR).map(k => {
            const p = S.prefs[k], cls = p === 'any' ? '' : g.app[k] === p ? 'ok' : 'no';
            return `<span class="tag ${cls}" title="${APPEAR[k].name}${p !== 'any' ? ' · хочешь: ' + APPEAR[k].opts[p] : ''}">${APPEAR[k].opts[g.app[k]]}</span>`;
          }).join('')}
        </div></div>
        <div class="sect"><h4>Характеристики ${S.points ? `<span class="pill">⭐ ${S.points} очк.</span>` : ''}</h4>
          ${STATS.map(s => `<div class="stat"><span>${s.icon} ${s.name}</span><b>${g.stats[s.id]}/30</b>
            ${S.points && g.stats[s.id] < 30 ? `<button class="plus" onclick="statUp('${s.id}')">+</button>` : '<span></span>'}
            <div class="bar s"><i style="width:${g.stats[s.id] / 30 * 100}%"></i></div></div>`).join('')}
          <small>Очки ⭐ дают за особые задания и важные шаги. Ими можно развивать её характеристики или просить изменить внешность (действие «🪄 Изменение»).</small>
        </div>
      </section>` : ''}`;
}

/** Маленькие вкладки внутри раздела. Возвращает [текущая, разметка] */
function subTabs(tab: string, list: [string, string][]): [string, string] {
  const cur = list.some(([id]) => id === UI.sub?.[tab]) ? UI.sub[tab] : list[0][0];
  return [cur, `<nav class="subtabs">${list.map(([id, l]) => `<button class="stab ${cur === id ? 'on' : ''}" onclick="setSub('${tab}','${id}')">${l}</button>`).join('')}</nav>`];
}
export function toggleCard() { UI.cardOpen = !UI.cardOpen; renderGame(); }
export function setSub(tab: string, id: string) {
  UI.sub = { ...UI.sub, [tab]: id }; renderGame();
  // если пролистал вниз — вернуть к вкладкам, чтобы новое было видно сверху
  const nav = document.querySelector('.tabs') as HTMLElement;
  if (nav && scrollY > nav.offsetTop) scrollTo({ top: nav.offsetTop - 4 });
}

/* ---------- Вкладка «Ты» ---------- */
function tabMe() {
  const g = G(), m = S.me, j = S.job, job = JOBS[j.lvl], next = JOBS[j.lvl + 1], c = Math.round(compat() * 100);
  const r = rank(), nr = RANKS[r + 1], meta = loadMeta();
  const okJob = j.lvl >= g.demand;
  const sp = studyPrice(j.lvl);
  const wantRow = (k: MyStat) => {
    const v = myStat(k), w = g.wants?.[k], known = g.known.wants, s = MYSTAT[k];
    const need = w && known ? `<small class="${v >= w ? 'pos' : 'neg'}">она ждёт ${w}+ ${v >= w ? '✔' : '✘'}</small>` : w ? '<small class="unk">её ожидание: ???</small>' : known ? '<small>ей не важно</small>' : '';
    return `<div class="relrow"><span>${s.ic} ${s.n} <b>${v}/10</b></span>${need}</div><div class="bar s"><i style="width:${v * 10}%"></i></div><small>${s.how}</small>`;
  };
  const nextWear = WEAR[m.wear];
  const [cur, nav] = subTabs('me', [['stats', '🧍 Ты'], ['look', '💈 Образ'], ['work', `${job.ic} Работа и опыт`]]);
  return `${nav}
    ${cur === 'stats' ? `<section class="panel me-card">
      <div class="me-ava">${guyAvatar(m, 130, S.day)}</div>
      <div class="me-stats">
        <h3>🧍 Твои характеристики</h3>
        ${(['look', 'charm', 'mind'] as MyStat[]).map(wantRow).join('')}
        ${unmetWants().length ? `<p class="fz">🧊 Пока ты не дотягиваешь до её ожиданий, отношения не поднимутся выше ${REL_FRIEND}%.${g.known.wants ? '' : ' Узнай, чего она ждёт, — у неё или у подруг.'}</p>` : g.known.wants ? '<p class="pos">✔ Ты полностью в её вкусе.</p>' : ''}
        <div class="actions" style="margin-top:10px">
          ${act("selfAct('read')", '📖', 'Читать книги', `ум +0.5 · ${costTag('read')}`, 'read')}
          ${act("selfAct('party')", '🎤', 'Тусовка, стендап', `${SELF_PRICE.party}$ · обаяние +0.6 · ${costTag('party')}`, 'party', S.money < SELF_PRICE.party, 'не хватает денег')}
          ${nextWear?.price ? act('wearUp()', '🛍️', `Гардероб: «${WEAR[m.wear + 1].n}»`, `${nextWear.price}$ · внешность +1 · ${costTag('shop')}`, 'shop', S.money < nextWear.price, 'не хватает денег') : ''}
        </div>
      </div>
    </section>` : ''}
    ${cur === 'look' ? lookPanel() + careBlock() : ''}
    ${cur === 'work' ? `<div class="two">
      <section class="panel"><h3>${job.ic} Работа</h3>
        <div class="relrow"><span>Должность</span><b>${job.n}</b></div>
        <div class="relrow"><span>Зарплата за смену</span><b>${job.pay}$</b></div>
        <div class="relrow" style="margin-top:8px"><span>Начальство тобой довольно</span><span>${j.perf}%</span></div><div class="bar g"><i style="width:${j.perf}%"></i></div>
        ${next ? `<div class="relrow" style="margin-top:8px"><span>До повышения: «${next.n}»</span><span>${j.xp}/${job.need}</span></div><div class="bar e"><i style="width:${Math.min(100, j.xp / job.need * 100)}%"></i></div>`
          : '<p>💎 Выше только небо.</p>'}
        <small>Повышают, когда хватает опыта и начальство довольно хотя бы на 50%. Пропустил день — довольство падает, а на нуле могут понизить.</small>
        <div class="actions" style="margin-top:10px">
          ${act('actWork()', '💼', 'Смена', `+${job.pay}$ · ${costTag('work')}`, 'work')}
          ${next ? act('actStudy()', '📚', 'Курсы', `${sp}$ · опыт +2 · ${costTag('study')}`, 'study', S.money < sp, 'не хватает денег') : ''}
        </div>
        <div class="sect"><h4>Что она думает о твоей работе</h4>
          ${g.known.demand ? (okJob ? `<span style="color:var(--green)">✔ Её устраивает. Она ${factVal('demand')}.</span>`
            : `<span style="color:var(--red)">✘ Ей мало: она ${factVal('demand')}. Пока не дорастёшь — она будет недовольна, а всё для неё дороже.</span>`)
            : '<small>??? Узнай её запросы в разговоре или у друзей.</small>'}
        </div>
      </section>

      <section class="panel"><h3>${RANKS[r].ic} Опыт в отношениях</h3>
        <div class="relrow"><span>Ранг</span><b>${RANKS[r].n}</b></div>
        ${nr ? `<div class="relrow"><span>До «${nr.n}»</span><span>${S.xp}/${nr.xp}</span></div><div class="bar s"><i style="width:${(S.xp - RANKS[r].xp) / (nr.xp - RANKS[r].xp) * 100}%"></i></div>` : '<p>👑 Высший ранг!</p>'}
        <small>Опыт копится за удачные ответы, задания, свидания и даже расставания. Он остаётся с тобой и для следующих девушек.</small>
        <div class="ranks">${RANKS.map((x, i) => `<div class="${i <= r ? 'on' : ''}">${x.ic} <b>${x.n}</b> <small>${x.perk}</small></div>`).join('')}</div>
      </section>
    </div>

    <section class="panel row" style="justify-content:space-between">
      <span>🏆 Достижения: <b>${Object.keys(meta.ach).length}/${ACH.length}</b> · 💬 Ответов в телефоне: ${S.cnt.replies || 0} · 😬 Плохих ответов: ${S.cnt.bad || 0}</span>
      <button class="btn ghost sm" onclick="screenAch()">Все достижения и рейтинг</button>
    </section>` : ''}`;
}

/** Уход за собой и гардероб (подвкладка «Образ») */
function careBlock() {
  const g = G(), m = S.me, c = Math.round(compat() * 100);
  return `
    <section class="panel"><h3>🪞 Уход за собой</h3>
      <div class="two" style="gap:20px">
        <div>
          <div class="relrow"><span>Телосложение: <b>${BODY[bodyIdx(m.fit)]}</b></span><span>${m.fit}/100</span></div><div class="bar e"><i style="width:${m.fit}%"></i></div>
          <div class="relrow" style="margin-top:8px"><span>Ухоженность</span><span>${m.groom}%</span></div><div class="bar g"><i style="width:${m.groom}%"></i></div>
          <p style="margin:10px 0 4px">Стиль: <b>${MSTYLE[m.style]}</b></p>
          <div class="relrow"><span>Совместимость с её вкусом</span><b>${g.known.type ? c + '%' : '?'}</b></div>
          <small>${g.known.type ? `Ей нравятся ${BODY[g.likes.body]}, стиль «${MSTYLE[g.likes.style]}». Совместимость влияет на все шансы и рост отношений.` : 'Узнай, какие парни ей нравятся, чтобы подстроиться.'} Ухоженность падает на 4% в день.</small>
        </div>
        <div>
          <div class="actions">
            ${act("selfAct('gym')", '🏋️', 'Спортзал', `${SELF_PRICE.gym}$ · мышцы +7 · ${costTag('gym')}`, 'gym', S.money < SELF_PRICE.gym || m.fit >= 100)}
            ${act("selfAct('cardio')", '🏃', 'Бег и диета', `стройнее −7 · ${costTag('cardio')}`, 'cardio', m.fit <= 0)}
            ${act("selfAct('barber')", '💈', 'Барбершоп', `${SELF_PRICE.barber}$ · +35% · ${costTag('barber')}`, 'barber', S.money < SELF_PRICE.barber)}
            ${act("selfAct('skin')", '🧴', 'Уход и парфюм', `${SELF_PRICE.skin}$ · +15% · ${costTag('skin')}`, 'skin', S.money < SELF_PRICE.skin)}
          </div>
          <p style="margin-top:10px"><small>👕 Стиль одежды меняется во вкладке «💈 Образ» — там можно примерить.</small></p>
        </div>
      </div>
    </section>`;
}

/** Образ: причёска, цвет волос, борода, одежда — с примеркой */
function lookPanel() {
  const m = S.me, now = beardNow(m, S.day), d = lookDraft(), c = lookCost(d);
  const growing = m.beard !== now ? ` · растёт, ещё ${Math.max(1, BEARD[m.beard].days - (S.day - m.beardFrom))} дн.` : '';
  // примерка: стрелка «было» → «станет»; бороду показываем уже отросшей
  const preview = { ...m, hair: d.hair, hairC: d.hairC, beard: d.beard, style: d.style, beardFrom: c.beard ? -999 : m.beardFrom };
  const changed = c.hair || c.color || c.beard || c.style;
  const can = !c.why, rich = S.money >= c.money;
  const mark = (cur: string, mine: string, k: string) => `${cur === k ? 'on' : ''} ${mine === k && cur !== k ? 'was' : ''}`;
  // её вкус виден, когда узнал, какие парни ей нравятся
  const G0 = G(), mark2 = (v: number) => !G0.known.type ? '' : v > 0 ? ' ★' : v < 0 ? ' 👎' : '';
  const star = (k: string) => mark2(tasteOf(G0.likes.style, k)), sstar = (k: string) => mark2(styleTaste(G0.likes.style, k));
  const parts = [c.hair && `стрижка ${HAIRCUT_PRICE}$`, c.color && `покраска ${DYE_PRICE}$`, c.style && `одежда «${MSTYLE[d.style]}» ${WARDROBE_PRICE}$`, c.beard && (d.beard === 'none' ? 'побриться' : `борода — отрастёт за ${BEARD[d.beard].days} дн.`)].filter(Boolean);
  return `<section class="panel"><h3>💈 Образ</h3>
    <div class="look">
      <div class="look-prev">
        ${changed ? `<div class="look-cmp"><div>${guyAvatar(m, 90, S.day)}<small>сейчас</small></div><span>→</span><div>${guyAvatar(preview, 90, S.day)}<small>примерка</small></div></div>`
          : `<div class="look-cmp"><div>${guyAvatar(m, 90, S.day)}<small>сейчас</small></div></div>`}
        ${changed ? `<p>${parts.join(' · ')}${c.keys.length ? ` · ${c.energy}⚡ · ${c.hours}ч` : ''}</p>
          <div class="row">
            <button class="btn sm" ${can && rich ? '' : 'disabled'} onclick="applyLook()">✔ Подтвердить${c.money ? ` · ${c.money}$` : ''}</button>
            <button class="btn sm ghost" onclick="resetLook()">✖ Отмена</button>
          </div>
          ${!rich ? '<small class="neg">не хватает денег</small>' : !can ? `<small class="neg">${c.why}</small>` : ''}`
          : '<small>Выбирай причёску, цвет, бороду и одежду — это бесплатная примерка. Платишь, только когда подтвердишь.</small>'}
      </div>
      <div class="look-opts">
        <div class="lbl">Причёска — ${HAIRCUT_PRICE}$</div>
        <div class="chips">${Object.entries(GUY_HAIR).map(([k, n]) => `<span class="chip ${mark(d.hair, m.hair, k)}" onclick="tryLook('hair','${k}')">${n}${star(k)}</span>`).join('')}</div>
        <div class="lbl" style="margin-top:10px">Цвет волос — ${DYE_PRICE}$</div>
        <div class="chips">${Object.entries(GUY_HAIRC).map(([k, v]) => `<span class="chip ${mark(d.hairC, m.hairC, k)}" onclick="tryLook('hairC','${k}')"><i class="dot" style="background:${v.c}"></i>${v.n}${star(k)}</span>`).join('')}</div>
        <div class="lbl" style="margin-top:10px">Борода и усы — бесплатно, но отрастают не сразу: ${BEARD[m.beard].n.toLowerCase()}${growing}</div>
        <div class="chips">${Object.entries(BEARD).map(([k, v]) => `<span class="chip ${mark(d.beard, m.beard, k)}" onclick="tryLook('beard','${k}')">${v.n}${star(k)}${v.days > 1 ? ` · ${v.days} дн.` : ''}</span>`).join('')}</div>
        <div class="lbl" style="margin-top:10px">Стиль одежды — ${WARDROBE_PRICE}$, ${costTag('wardrobe')}</div>
        <div class="chips">${Object.entries(MSTYLE).map(([k, n]) => `<span class="chip ${mark(d.style, m.style, k)}" onclick="tryLook('style','${k}')">${n}${sstar(k)}</span>`).join('')}</div>
        <small>Стрижка и покраска вместе — один поход в барбершоп. ${G0.known.type ? '★ — в её вкусе, 👎 — ей не понравится.' : 'Узнай, какие парни ей нравятся, — и увидишь, что ей по вкусу.'} Она заметит перемены и напишет.</small>
      </div>
    </div>
  </section>`;
}

/* ---------- Вкладка «Друзья» ---------- */
function tabFriends() {
  const g = G(), canF = canDo('friend');
  return `<section class="panel"><h3>👥 Друзья ${g.name}</h3>
    <small>С ними можно поболтать, расспросить о ней и даже узнать секреты. Если что-то случится — они могут написать тебе в телефон. Каждое действие: ${costTag('friend')}${canF ? '' : ' · сейчас ' + whyNot('friend')}</small>
    ${g.stage < 1 ? '<p><small>Пока ты знаком только с её лучшей подругой. Остальные — после этапа «Знакомство».</small></p>' : ''}
    <div class="friends">${g.friends.map((f, i) => {
      if (!friendsAvail().includes(f)) return `<div class="fcard locked"><b>???</b><small>${f.role} · откроется на этапе «Свидания»</small></div>`;
      return `<div class="fcard">
        <div class="row" style="justify-content:space-between"><b>${f.name}</b><small>${f.role} · ${PERS[f.pers].n}</small></div>
        <small>${PERS[f.pers].d}</small>
        <div class="relrow"><span>Отношение к тебе</span><span>${f.att}/100</span></div><div class="bar g"><i style="width:${f.att}%"></i></div>
        <div class="row" style="margin-top:10px">
          <button class="btn sm ghost" ${canF ? '' : 'disabled'} onclick="friendAct(${i},'chat')">💬 Поболтать</button>
          <button class="btn sm ghost" ${canF ? '' : 'disabled'} onclick="friendAct(${i},'ask')">❓ Расспросить о ней</button>
          <button class="btn sm ghost" ${canF && S.money >= FRIEND_GIFT ? '' : 'disabled'} onclick="friendAct(${i},'gift')">🎁 Угостить (${FRIEND_GIFT}$)</button>
          <button class="btn sm" ${canF && f.att >= 60 && !g.known.secret ? '' : 'disabled'} onclick="friendAct(${i},'secret')" title="Нужно отношение 60+">🤫 Узнать секрет</button>
        </div></div>`;
    }).join('')}</div></section>`;
}

/* ---------- Вкладка «Дневник» ---------- */
function tabDiary() {
  const g = G(), today = S.log.filter(l => l.d === S.day), delta = g.rel - S.dayStartRel;
  return `<section class="panel diary-today"><h3>📔 День ${S.day} — сегодня <small>(запись появится, когда ляжешь спать)</small></h3>
      <div class="relrow"><span>За сегодня отношения: <b class="${delta > 0 ? 'pos' : delta < 0 ? 'neg' : ''}">${delta > 0 ? '+' : ''}${delta}%</b></span><span>Её настроение: ${MOODS[g.mood].ic} ${MOODS[g.mood].n}</span></div>
      <div class="log">${today.length ? today.map(l => `<div class="${l.cls}">${l.text}</div>`).join('') : '<div class="n">Пока ничего не произошло.</div>'}</div>
    </section>
    ${S.diary.length ? S.diary.map(e => `<section class="panel entry">
      <div class="row" style="justify-content:space-between"><h3>${e.me} День ${e.d}</h3>
        <span><span class="${e.delta > 0 ? 'pos' : e.delta < 0 ? 'neg' : ''}">${e.delta > 0 ? '+' : ''}${e.delta}%</span> · 💖 ${e.rel}% · она: ${MOODS[e.mood].ic}</span></div>
      <p class="hand">${e.text}</p>
      ${e.ev.length ? `<ul>${e.ev.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
    </section>`).join('') : '<section class="panel"><small>Здесь будут записи о каждом прожитом дне: как прошёл день, что ты чувствовал, что случилось между вами.</small></section>'}`;
}

/* ---------- Телефон ---------- */
/** На узком экране телефон прячется за плавающей кнопкой и открывается поверх всего */
export function togglePhone(open: boolean) { UI.phoneOpen = open; renderGame(); }
function phoneFab(unread: number) {
  const waits = S.phone.chats.some(c => c.wait);
  return `<button class="ph-fab ${waits ? 'wait' : ''}" onclick="togglePhone(true)" aria-label="Телефон">📱${unread ? `<span class="ph-badge">${unread}</span>` : waits ? '<span class="ph-badge wait">⏳</span>' : ''}</button>`;
}
function phone(unread: number) {
  const top = `<div class="ph-top"><span>${clock()}</span><span>${unread ? `💬 ${unread}` : ''} 📶 🔋</span><button class="ph-close" onclick="togglePhone(false)" aria-label="Закрыть">✕</button></div>`;
  const c = UI.chat && S.phone.chats.find(x => x.id === UI.chat);
  if (!c) {
    return `<div class="ph">${top}<div class="ph-title">Сообщения</div>
      <div class="ph-list">${S.phone.chats.length ? S.phone.chats.map(x => {
        const last = x.msgs[x.msgs.length - 1];
        return `<div class="ph-item ${x.unread ? 'new' : ''}" onclick="openChat('${x.id}')">
          <div class="ph-ava">${x.icon}</div>
          <div class="ph-txt"><b>${x.name}</b><small>${last ? (last.me ? 'Ты: ' : '') + last.t : ''}</small></div>
          ${x.wait?.late ? '<span class="ph-badge" title="Обиделась">😠</span>' : x.wait ? '<span class="ph-badge wait" title="Ждёт ответа">⏳</span>' : x.unread ? `<span class="ph-badge">${x.unread}</span>` : ''}
        </div>`;
      }).join('') : '<div class="ph-empty">Пока тихо.<br>Она напишет, когда будет о чём 📱</div>'}</div></div>`;
  }
  const hint = c.wait && c.id === 'her' ? bestOpt(c.wait.opts) : -1;
  const her = c.id === 'her', w = c.wait;
  const status = !w ? '' : !her || !w.until ? 'Ответить:'
    : w.late ? '<span class="neg">😠 Она уже обиделась. Ответить можно, но хорошие слова теперь весят вдвое меньше.</span>'
      : `<span id="phcd" class="wait-cd">⏳ Ответь в течение ${hms(w.until - Date.now())}</span>`;
  return `<div class="ph">${top}
    <div class="ph-head"><button class="ph-back" onclick="closeChat()">‹</button><div class="ph-ava sm">${c.icon}</div><b>${c.name}</b>
      ${her ? `<small class="ph-pat" title="Сколько реальных минут она ждёт ответа">терпение: ${fmtMin(G().patience)}</small>` : ''}</div>
    <div class="ph-msgs" id="phmsgs">${c.msgs.map(m => `<div class="bub ${m.me ? 'me' : ''}">${m.t}<small>д.${m.d} ${String(m.h % 24).padStart(2, '0')}:00</small></div>`).join('')}</div>
    ${w ? `<div class="ph-reply"><small>${status}</small>
      ${w.opts.map((o, i) => `<button class="ph-opt" onclick="reply('${c.id}',${i})">${i === hint ? '💡 ' : ''}${o.l}</button>`).join('')}</div>` : ''}
  </div>`;
}

/** После отрисовки прокрутить чат вниз */
function scrollChat() { const el = document.getElementById('phmsgs'); if (el) el.scrollTop = el.scrollHeight; }
