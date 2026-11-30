// Достижения, рейтинг и концовки
import { S, G, save, log, loadMeta, saveMeta } from '../core/state';
import { matchInfo, rank, myStat } from '../core/logic';
import { ACH, ENDINGS, RARITY } from '../data/meta';
import { FACTS, bodyIdx } from '../data/profile';
import { RANKS } from '../data/career';
import { MAX_REL } from '../data/config';
import { DIFF } from '../data/difficulty';
import { sfx } from './audio';
import { toast, closeModal, clearQueue } from '../ui/modal';
import { screenEnding } from '../ui/screens';

export function unlock(id: string) {
  const m = loadMeta(); if (m.ach[id]) return;
  m.ach[id] = Date.now(); saveMeta(m);
  const a = ACH.find(x => x.id === id);
  if (a) {
    const R = RARITY[a.r]; sfx('ach');
    toast(`<span style="color:${R.c}">🏆 ${R.n} достижение</span><br>${a.ic} <b>${a.t}</b>`);
    if (S) log(`🏆 ${R.n} достижение «${a.t}»`, 'g');
  }
}

/** Проверка достижений, которые зависят от текущего состояния */
export function checkAch() {
  if (!S) return;
  const g = S.girl;
  if (g) {
    if (g.rel >= MAX_REL) unlock('max_rel');
    if (Object.keys(FACTS).every(f => g.known[f])) unlock('all_facts');
    if (g.dream.done) unlock('dream');
    if (g.stage >= 1 && g.friends.every(f => f.att >= 80)) unlock('friends');
    if (g.rel > 0 && g.rel <= 5) unlock('zero');
  }
  if (new Date().getHours() < 5) unlock('night');
  if (myStat('mind') >= 10) unlock('reader');
  if (myStat('charm') >= 10) unlock('charmer');
  if (myStat('look') >= 10) unlock('model');
  if ((S.cnt.ignored || 0) >= 5) unlock('ignorer');
  if (S.job.lvl >= 5) unlock('boss');
  if (S.job.lvl >= 6) unlock('owner');
  if (S.money >= 5000) unlock('rich');
  if (bodyIdx(S.me.fit) === 3) unlock('gym');
  if (rank() >= RANKS.length - 1) unlock('rank_max');
  if ((S.cnt.replies || 0) >= 30) unlock('phone');
  if (S.breakups >= 3) unlock('heartbreak');
}

/** Очки за финал */
export function finalScore() {
  const g = G(), m = matchInfo().pct, avg = Object.values(g.stats).reduce((a, b) => a + b, 0) / 150;
  const days = S.day - g.since + 1;
  const speed = Math.max(0, 10 - Math.floor(days / 4));          // быстрее — лучше
  const clean = Math.max(0, 10 - (S.cnt.bad || 0));               // меньше плохих ответов — лучше
  const total = Math.round(m * 25 + avg * 20 + (g.rel / 169) * 25 + (g.dream.done ? 10 : 0) + speed + clean);
  const mult = DIFF[S.diff || 'normal'].score;
  return { m, avg, days, speed, clean, total, mult, rating: Math.round(total * mult) };
}

/** Какая концовка у свадьбы */
export function weddingEnding(): string {
  const g = G(), f = finalScore();
  if (g.cheat.happened && !g.cheat.revealed) return 'secret';
  if (g.demand >= 3 && S.job.lvl >= 5 && g.rel < 155 && f.total < 75) return 'money';
  return f.total >= 85 ? 'perfect' : f.total >= 65 ? 'happy' : f.total >= 45 ? 'family' : 'habit';
}

/** Завершить карьеру с концовкой */
export function finish(ending: string) {
  S.phase = 'win'; S.ending = ending;
  const m = loadMeta();
  if (ending === 'single') {
    m.records.push({ name: '—', ending, score: 0, days: S.day, at: Date.now(), diff: S.diff });
  } else if (ending === 'yandere') {
    unlock('yandere_end');
    m.records.push({ name: G().name, ending, score: 0, days: S.day - G().since + 1, at: Date.now(), diff: S.diff });
  } else {
    const g = G(), f = finalScore();
    unlock('wed');
    if (ending === 'elope') unlock('elope');
    if (ending === 'free') unlock('free');
    if (f.days <= 15) unlock('wed_fast');
    if (!(S.cnt.bad || 0)) unlock('perfect');
    if (ending === 'perfect' && !(S.cnt.ignored || 0)) unlock('saint');
    const mi = matchInfo(); if (mi.tot >= 3 && mi.ok === mi.tot) unlock('ideal');
    if (S.diff === 'hard') unlock('diff_hard');
    if (S.diff === 'extreme') unlock('diff_extreme');
    m.records.push({ name: g.name, ending, score: f.rating, days: f.days, at: Date.now(), diff: S.diff });
    log(`${ENDINGS[ending].ic} Финал: ${ENDINGS[ending].t}`, 'g');
  }
  const fresh = loadMeta(); fresh.records = m.records.sort((a, b) => b.score - a.score).slice(0, 20); saveMeta(fresh);
  save(); clearQueue(); closeModal(); screenEnding();
}

export function stayAlone() {
  if (!confirm('Закончить карьеру холостяком?')) return;
  unlock('single'); finish('single');
}
