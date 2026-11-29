// Главный экран игры
import { S, G } from '../core/state';
import { cap } from '../core/util';
import { matchInfo, inAge, compat, factVal, dream, changeChance, friendsAvail } from '../core/logic';
import { MAX_ENERGY, TASKS_PER_DAY, MAX_REL } from '../data/config';
import { STATS, STATNAME, APPEAR, ETHNIC, AGES } from '../data/appearance';
import { FACTS, BODY, MSTYLE, PERS, bodyIdx } from '../data/profile';
import { tier, TIERS } from '../data/relationship';
import { STAGES, TASKS } from '../data/tasks';
import { SPECIALS } from '../data/events';
import { avatar } from './avatar';
import { tick } from '../systems/day';

const DEV = import.meta.env.DEV || location.hash === '#dev';

export function renderGame() {
  const g = G(), st = STAGES[g.stage], t = tier(g.rel), mi = matchInfo(), d = dream(), noE = S.energy <= 0, m = S.me;
  const taskLimit = S.tasksToday >= TASKS_PER_DAY;

  const taskBtn = (id: string) => {
    const tk = TASKS[id], done = g.done[id], lockR = tk.minRel && g.rel < tk.minRel, lockQ = tk.req && !g.done[tk.req];
    const sub = done ? 'Выполнено' : lockQ ? 'Сначала: ' + TASKS[tk.req].title : lockR ? `🔒 Нужно ${tk.minRel}% отношений`
      : taskLimit ? `⏳ Лимит ${TASKS_PER_DAY} задания в день` : STATNAME[tk.stat];
    return `<button class="task ${done ? 'done' : ''}" ${done || lockR || lockQ || noE || taskLimit ? 'disabled' : ''} onclick="openTask('${id}')">
      <b>${done ? '✅ ' : ''}${tk.title}</b><small>${sub}</small></button>`;
  };
  const pf = (label: string, f: string) =>
    `<span>${label}</span>${g.known[f] ? `<span>${cap(factVal(f))}</span>` : '<span class="unk">??? — узнай у неё или друзей</span>'}`;
  const c = Math.round(compat() * 100);

  document.getElementById('app').innerHTML = `
  <header>
    <div class="logo">💘 Идеальная девушка</div>
    <div class="hud">
      <span>📅 День ${S.day}</span><span>💰 ${S.money}$</span>
      <span title="Энергия">⚡ ${S.energy}/${MAX_ENERGY}</span>
      <span title="Очки прокачки">⭐ ${S.points}</span><span title="Очки изменения">🪄 ${S.tokens}</span>
    </div>
    <button class="btn ghost sm" onclick="toMenu()">Меню</button>
  </header>
  <main>
    <section class="panel girl">
      <div class="top">${avatar(g.app, g.rel, 120)}
        <div><div class="name">${g.name}, ${g.age}</div><small>${ETHNIC[g.app.ethnic].n} · ${APPEAR.style.opts[g.app.style]}</small><br><small>Вместе ${S.day - g.since + 1} дн.</small></div></div>
      <div class="bubble">«${S.quote}»</div>
      <div class="relrow"><b>💖 Отношения</b><span>${g.rel}% · ${TIERS[t]}</span></div>
      <div class="bar"><i style="width:${g.rel / MAX_REL * 100}%"></i></div>

      <div class="sect"><h4>Анкета · известно ${Object.keys(g.known).length}/${Object.keys(FACTS).length}</h4>
        <div class="prof">
          <span>Возраст</span><span>${g.age} лет</span>
          <span>Типаж</span><span>${ETHNIC[g.app.ethnic].n}</span>
          <span>Хобби</span><span>${cap(g.hobby)}</span>
          ${pf('Музыка', 'music')}${pf('Еда', 'food')}${pf('Кино', 'movie')}${pf('Цвет', 'color')}
          ${pf('Ей нравятся', 'type')}${pf('Секрет', 'secret')}
        </div></div>

      <div class="sect"><h4>Внешность · идеал ${mi.ok}/${mi.tot}</h4><div class="tags">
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
      </div>
      <div class="sect"><h4>Мечта</h4>
        ${g.stage < 1 ? '<small>💭 Она пока не рассказала о своей мечте. Узнаешь на этапе «Свидания».</small>'
          : `<div>💭 <b>${d.name}</b> ${g.dream.done ? '— 🌟 исполнена!' : `— шаг ${g.dream.step}/3`}</div>`}
      </div>
      <div class="sect"><button class="btn danger sm" onclick="askBreakup()">Предложить расстаться</button></div>
    </section>

    <div class="col">
      <section class="panel">
        <div class="row" style="justify-content:space-between"><h3>Этап: ${st.name}</h3>
          <span class="pill">${g.stage < 5 ? `Для перехода: все задания + ${st.need}% отношений` : 'Финал!'}</span></div>
        <div class="stages">${STAGES.map((s, i) => `<div class="${i < g.stage ? 'done' : i === g.stage ? 'cur' : ''}" title="${s.name}"></div>`).join('')}</div>
        <div class="tasks">${st.tasks.map(taskBtn).join('')}</div>
      </section>

      ${S.special ? `<section class="panel special"><div class="row" style="justify-content:space-between">
        <div><h3>⭐ Особое задание: ${SPECIALS[S.special.i].t}</h3><small>${SPECIALS[S.special.i].d} · Осталось дней: ${S.special.left} · Награда: 🪄</small></div>
        <button class="btn" ${noE ? 'disabled' : ''} onclick="openSpecial()">Выполнить</button></div></section>` : ''}

      <section class="panel"><h3>Действия <small>(тратят ⚡)</small></h3>
        <div class="actions">
          <button class="act" ${noE ? 'disabled' : ''} onclick="actTalk()"><div class="ic">💬</div><b>Поговорить</b><small>диалог с выбором ответа</small></button>
          <button class="act" ${noE || S.money < 50 ? 'disabled' : ''} onclick="actDate()"><div class="ic">🌹</div><b>Свидание</b><small>50$ · ${STATNAME.look}</small></button>
          <button class="act" ${noE || S.money < 40 ? 'disabled' : ''} onclick="actGift()"><div class="ic">🎁</div><b>Подарок</b><small>40$ · ${STATNAME.char}</small></button>
          <button class="act" ${noE ? 'disabled' : ''} onclick="actWork()"><div class="ic">💼</div><b>Работать</b><small>+${100 + g.stage * 25}–${130 + g.stage * 25}$</small></button>
          <button class="act" onclick="openSelf()"><div class="ic">🪞</div><b>Уход за собой</b><small>спортзал, стиль, барбер</small></button>
          <button class="act" onclick="openFriends()"><div class="ic">👥</div><b>Её друзья</b><small>инфа и секреты</small></button>
          ${g.stage >= 1 && !g.dream.done ? `<button class="act" ${noE ? 'disabled' : ''} onclick="openDream()"><div class="ic">💭</div><b>Помочь с мечтой</b><small>${d.steps[g.dream.step].t}</small></button>` : ''}
          <button class="act" ${S.tokens < 1 ? 'disabled' : ''} onclick="openChange()"><div class="ic">🪄</div><b>Изменение</b><small>шанс ${changeChance()}% · без ⚡</small></button>
        </div>
        <div class="timer"><span id="timer"></span>${DEV ? '<button class="btn sm ghost" onclick="skipWait()">⏩ Пропустить ожидание (dev)</button>' : ''}</div>
      </section>

      <div class="two">
        <section class="panel"><h3>🧍 Ты</h3>
          <div class="relrow"><span>Телосложение: <b>${BODY[bodyIdx(m.fit)]}</b></span><span>${m.fit}/100</span></div><div class="bar e"><i style="width:${m.fit}%"></i></div>
          <div class="relrow" style="margin-top:8px"><span>Ухоженность</span><span>${m.groom}%</span></div><div class="bar g"><i style="width:${m.groom}%"></i></div>
          <p style="margin:10px 0 4px">Стиль: <b>${MSTYLE[m.style]}</b></p>
          <div class="relrow"><span>Совместимость с её вкусом</span><b>${g.known.type ? c + '%' : '?'}</b></div>
          <small>${g.known.type ? `Ей нравятся ${BODY[g.likes.body]}, стиль «${MSTYLE[g.likes.style]}». Совместимость влияет на все шансы и рост отношений.` : 'Узнай, какие парни ей нравятся, чтобы подстроиться.'}</small>
        </section>
        <section class="panel"><h3>👥 Её друзья</h3>
          ${g.friends.map(f => {
            const av = friendsAvail().includes(f);
            return `<div class="friend"><span><b>${av ? f.name : '???'}</b><br><small>${f.role}${av ? ' · ' + PERS[f.pers].n : ''}</small></span>
            ${av ? `<div class="bar g"><i style="width:${f.att}%"></i></div>` : '<small>после 1 этапа</small>'}</div>`;
          }).join('')}
        </section>
      </div>

      <section class="panel"><h3>Журнал</h3>
        <div class="log">${S.log.map(l => `<div class="${l.cls}">День ${l.d}: ${l.text}</div>`).join('')}</div>
      </section>
    </div>
  </main>`;
  tick();
}
