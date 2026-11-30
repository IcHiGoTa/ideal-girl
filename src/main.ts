import './styles.css';
import { closeModal } from './ui/modal';
import { screenMenu, screenSetup, screenAch } from './ui/screens';
import { setTab, togglePhone, setSub, toggleCard } from './ui/game';
import * as lifecycle from './systems/lifecycle';
import * as actions from './systems/actions';
import * as dialog from './systems/dialog';
import * as selfcare from './systems/selfcare';
import * as friends from './systems/friends';
import * as tasks from './systems/tasks';
import * as day from './systems/day';
import * as career from './systems/career';
import * as date from './systems/date';
import * as phone from './systems/phone';
import * as life from './systems/life';
import * as meta from './systems/meta';
import * as birthday from './systems/birthday';
import * as tutorial from './systems/tutorial';
import * as saveio from './systems/saveio';
import * as audio from './systems/audio';
import * as arcs from './systems/arcs';
import { openSettings, setupGo } from './ui/screens';

// Обработчики из onclick="..." в разметке должны быть глобальными
Object.assign(window, {
  closeModal, screenMenu, screenSetup, screenAch, setTab, togglePhone, setSub, toggleCard, openSettings, setupGo,
  ...lifecycle, ...actions, ...dialog, ...selfcare, ...friends, ...tasks, ...day,
  ...career, ...date, ...phone, ...life, ...meta, ...birthday, ...tutorial, ...saveio, ...audio, ...arcs,
});
audio.unlockAudio();

// Отладка в dev-режиме: window.__game.state.S — текущее сохранение
if (import.meta.env.DEV) {
  Promise.all([import('./core/state'), import('./core/logic'), import('./data/tasks'), import('./data/events'), import('./data/profile')])
    .then(([state, logic, tasksData, events, profile]) => { (window as any).__game = { state, logic, tasksData, events, profile, day, phone, life, career, meta }; });
}

// Режим приложения: офлайн-кэш (только в собранной версии, чтобы не мешать dev-серверу)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').then(() => {
    // сразу кладём в кэш файлы игры, загруженные до service worker'а, — тогда офлайн работает с первого запуска
    const own = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin));
    caches.open('ideal-girl-v1').then(c => c.addAll([location.href.split('#')[0], ...own])).catch(() => { /* не страшно */ });
  }).catch(() => { /* без офлайна тоже играется */ }));
}

setInterval(day.tick, 1000);
screenMenu();
