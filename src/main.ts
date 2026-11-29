import './styles.css';
import { closeModal } from './ui/modal';
import { screenMenu, screenSetup } from './ui/screens';
import * as lifecycle from './systems/lifecycle';
import * as actions from './systems/actions';
import * as dialog from './systems/dialog';
import * as selfcare from './systems/selfcare';
import * as friends from './systems/friends';
import * as tasks from './systems/tasks';
import * as day from './systems/day';

// Обработчики из onclick="..." в разметке должны быть глобальными
Object.assign(window, {
  closeModal, screenMenu, screenSetup,
  ...lifecycle, ...actions, ...dialog, ...selfcare, ...friends, ...tasks, ...day,
});

// Отладка в dev-режиме: window.__game.state.S — текущее сохранение
if (import.meta.env.DEV) {
  Promise.all([import('./core/state'), import('./core/logic'), import('./data/tasks'), import('./data/events'), import('./data/profile')])
    .then(([state, logic, tasksData, events, profile]) => { (window as any).__game = { state, logic, tasksData, events, profile }; });
}

setInterval(day.tick, 1000);
screenMenu();
