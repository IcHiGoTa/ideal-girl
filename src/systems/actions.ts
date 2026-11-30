// Простые действия: подарок, прокачка
import { S, G, save, log, bump } from '../core/state';
import { rnd } from '../core/util';
import { spend, after, chance, addRel, price, gainXp } from '../core/logic';
import { renderGame } from '../ui/game';
import type { StatId } from '../types';

export const giftPrice = () => price(40);

export function actGift() {
  const p = giftPrice();
  if (S.money < p || !spend('gift')) return;
  S.money -= p; S.interacted = true; bump('gifts'); bump('spentHer', p);
  if (Math.random() * 100 < chance('char', 15)) { const r = addRel(rnd(2, 5)); gainXp(1); log(`🎁 Подарок понравился: +${r}%`, 'g'); }
  else { addRel(-1); log('🎁 Подарок не впечатлил: −1%', 'b'); }
  after();
}

export function statUp(id: StatId) {
  const g = G(); if (S.points < 1 || g.stats[id] >= 30) return;
  g.stats[id]++; S.points--; save(); renderGame();
}
