// Яндэрэ (экстрим): ревность копится от флирта с подругами, игнора и грубости.
// На 100% — плохой финал.
import { S, G, log } from '../core/state';
import { clamp } from '../core/util';
import { toast, modal } from '../ui/modal';
import { finish } from './meta';

export const isYan = () => S && S.diff === 'extreme' && !!S.girl;

/** Добавить ревности. reason — за что (в журнал). */
export function jealous(n: number, reason: string) {
  if (!isYan() || S.phase !== 'game') return;
  const g = G(); g.obsess = clamp(g.obsess + n, 0, 100);
  log(`💢 ${g.name} ревнует (${reason}): ревность ${g.obsess}%`, 'b');
  if (g.obsess >= 100) return yandereEnd(`Последней каплей стало: ${reason}.`);
  if (g.obsess >= 70) toast(`💢 Ревность ${g.obsess}%! Ещё чуть-чуть — и будет беда`);
}
export function calm(n: number) { if (isYan()) { const g = G(); g.obsess = clamp(g.obsess - n, 0, 100); } }

/** Плохой финал яндэрэ */
export function yandereEnd(why: string) {
  if (S.phase !== 'game') return;
  const g = G();
  log(`🔪 ${why}`, 'b');
  finish('yandere');   // финал фиксируется сразу — перезагрузкой не отменить
  setTimeout(() => modal(`<div class="res">🔪</div><h3 class="center">${g.name} улыбается...</h3>
    <p class="center">${why}<br><br>«Ты ведь понимаешь, что я не могу тебя отпустить? Мы будем вместе. Всегда».<br><br>
    Она протягивает тебе чашку чая. У него странный привкус...</p>
    <button class="btn big" onclick="closeModal()">...</button>`), 150);
}
