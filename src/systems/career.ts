// Работа парня: смены, учёба, повышение
import { S, save, log, bump } from '../core/state';
import { clamp, rnd } from '../core/util';
import { spend, after, gainXp, grow } from '../core/logic';
import { JOBS, studyPrice } from '../data/career';
import { modal } from '../ui/modal';
import { bossText } from './phone';

export function actWork() {
  if (!spend('work')) return;
  const j = S.job, job = JOBS[j.lvl];
  const pay = Math.round(job.pay * (0.9 + Math.random() * 0.2) * (j.perf >= 80 ? 1.15 : 1));
  S.money += pay; j.lastWork = S.day; bump('earned', pay); bump('shifts');
  j.perf = clamp(j.perf + 12, 0, 100);
  j.xp += j.perf >= 80 ? 2 : 1;
  log(`💼 Смена «${job.n}»: +${pay}$${j.perf >= 80 ? ' (с премией)' : ''}`);
  tryPromote();
  after();
}

export function actStudy() {
  const p = studyPrice(S.job.lvl);
  if (S.money < p || S.job.lvl >= JOBS.length - 1 || !spend('study')) return;
  S.money -= p; S.job.xp += 2; gainXp(1); grow('mind', 0.5);
  log(`📚 Курсы повышения квалификации: −${p}$, опыт работы +2`);
  tryPromote();
  after();
}

function tryPromote() {
  const j = S.job, job = JOBS[j.lvl];
  if (j.lvl >= JOBS.length - 1 || j.xp < job.need) return;
  if (j.perf < 50) { if (rnd(0, 2) === 0) bossText('Опыта тебе хватает, но с дисциплиной беда. Подтянись — и поговорим о повышении.'); return; }
  j.lvl++; j.xp = 0; j.perf = 60;
  const nj = JOBS[j.lvl];
  log(`📈 Повышение! Теперь ты «${nj.n}» (${nj.pay}$ за смену)`, 'g');
  bossText(`Поздравляю! С сегодняшнего дня ты — ${nj.n.toLowerCase()}. Не подведи.`);
  save();
  setTimeout(() => modal(`<div class="res">${nj.ic}</div><h3 class="center">Повышение!</h3><p class="center">Теперь ты <b>${nj.n}</b>.<br>Зарплата: ${nj.pay}$ за смену.</p><button class="btn big" onclick="closeModal()">Ура!</button>`), 60);
}
