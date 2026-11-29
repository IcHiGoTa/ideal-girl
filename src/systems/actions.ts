// Простые действия: работа, свидание, подарок, прокачка
import { S, G, save, log } from '../core/state';
import { rnd } from '../core/util';
import { useEnergy, after, chance, addRel } from '../core/logic';
import { renderGame } from '../ui/game';
import type { StatId } from '../types';

export function actWork() {
  if (!useEnergy()) return;
  const pay = 100 + G().stage * 25 + rnd(0, 30); S.money += pay;
  log(`Ты поработал: +${pay}$`); after();
}

export function actDate() {
  const g = G(); if (S.money < 50 || !useEnergy()) return;
  S.money -= 50; S.interacted = true;
  if (Math.random() * 100 < chance('look', 10)) { const r = addRel(rnd(3, 6) + Math.floor(g.stats.look / 8)); log(`Свидание удалось: +${r}%`, 'g'); }
  else { addRel(-3); log('Свидание вышло так себе: −3%', 'b'); }
  after();
}

export function actGift() {
  if (S.money < 40 || !useEnergy()) return;
  S.money -= 40; S.interacted = true;
  if (Math.random() * 100 < chance('char', 15)) { const r = addRel(rnd(2, 5)); log(`Подарок понравился: +${r}%`, 'g'); }
  else { addRel(-1); log('Подарок не впечатлил: −1%', 'b'); }
  after();
}

export function statUp(id: StatId) {
  const g = G(); if (S.points < 1 || g.stats[id] >= 30) return;
  g.stats[id]++; S.points--; save(); renderGame();
}
