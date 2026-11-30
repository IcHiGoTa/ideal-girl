// Друзья девушки: информация, секреты, влияние на отношения
import { S, G, UI, save, log } from '../core/state';
import { clamp, pick, rnd, shuffle } from '../core/util';
import { spend, addRel, learn, compatMod, myStat, grow } from '../core/logic';
import { ETHNIC } from '../data/appearance';
import { FROLES, MALE, PERS } from '../data/profile';
import { modal } from '../ui/modal';
import { renderGame } from '../ui/game';
import { breakup } from './lifecycle';
import { friendText } from './phone';
import { revealCheat } from './life';
import { isYan, jealous } from './yandere';
import type { Girl, Friend } from '../types';

export function makeFriends(g: Girl): Friend[] {
  const roles = shuffle(FROLES).slice(0, 3);
  if (!roles.includes('Лучшая подруга')) roles[0] = 'Лучшая подруга';
  const used = new Set([g.name]);
  return roles.map(role => {
    const pool = role === 'Друг детства' ? MALE : ETHNIC[g.app.ethnic].names.concat(ETHNIC.slavic.names);
    let name: string; do { name = pick(pool); } while (used.has(name)); used.add(name);
    const pers = role === 'Лучшая подруга' ? pick(['chatty', 'kind', 'skeptic']) : pick(Object.keys(PERS));
    return { name, role, pers, att: PERS[pers].att + rnd(-5, 5) };
  });
}

/** Открыть вкладку друзей */
export function openFriends() { UI.tab = 'friends'; renderGame(); }

export const FRIEND_GIFT = 40;

export function friendAct(i: number, k: 'chat' | 'ask' | 'gift' | 'secret') {
  const g = G(), f = g.friends[i], P = PERS[f.pers];
  if (k === 'gift' && S.money < FRIEND_GIFT) return;
  if (!spend('friend')) return;
  // яндэрэ ревнует к подругам (к другу детства — меньше)
  if (isYan()) {
    const male = f.role === 'Друг детства', n = { chat: 12, gift: 25, ask: 6, secret: 10 }[k];
    jealous(male ? Math.round(n / 3) : n, k === 'gift' ? `угощал ${f.name}` : `${k === 'chat' ? 'болтал' : 'шептался'} с ${f.name}`);
    if (S.phase !== 'game') return;
  }
  let res = '';
  if (k === 'chat') {
    if (Math.random() * 100 < clamp(45 + g.stats.social + compatMod() * 2 + myStat('charm') * 2, 10, 95)) { const d = rnd(6, 12); f.att = clamp(f.att + d, 0, 100); res = `Вы отлично поболтали. ${f.name}: +${d}`; grow('charm', 0.2); if (Math.random() < .3) friendText(f, 'gossip'); }
    else { f.att = clamp(f.att - 3, 0, 100); res = `Разговор не клеился. ${f.name}: −3`; }
  }
  if (k === 'gift') { S.money -= FRIEND_GIFT; f.att = clamp(f.att + 15, 0, 100); res = `Ты угостил ${f.name} кофе с десертом. +15`; if (Math.random() < .5) friendText(f, 'thanks'); }
  if (k === 'ask') {
    // если она изменила — хорошая знакомая может проговориться
    if (g.cheat.happened && !g.cheat.revealed && f.att >= 55 && f.pers !== 'envious' && Math.random() < 0.5) {
      log(`👥 ${f.name} отвела глаза и замялась...`, 'b'); save(); renderGame();
      return revealCheat(f.name);
    }
    const unknown = ['music', 'food', 'movie', 'color', 'type', 'demand', 'wants', 'bday'].filter(x => !g.known[x]);
    if (!unknown.length) res = `«Да ты уже знаешь о ней больше, чем я!» — смеётся ${f.name}.`;
    else if (Math.random() * 100 < clamp(f.att + P.info + 10, 5, 95)) res = `${f.name} рассказала кое-что интересное.` + learn(pick(unknown), `От ${f.name}`);
    else { f.att = clamp(f.att - 4, 0, 100); res = `«А тебе зачем? Ты что, шпион?» — ${f.name} насторожилась. −4`; }
  }
  if (k === 'secret') {
    if (Math.random() * 100 < clamp(f.att - 20 + P.info, 5, 90)) res = `${f.name} понизила голос: «Только я тебе ничего не говорила...»` + learn('secret', `Секрет от ${f.name}`);
    else {
      f.att = clamp(f.att - 10, 0, 100); res = `«Я не буду сдавать подругу!» ${f.name}: −10`;
      if (Math.random() < .4) {
        addRel(-8);
        res += `<br>Хуже того — ${f.name} рассказала ${g.name}, что ты выпытывал её секреты. Отношения −8%`;
        log(`${f.name} рассказала ${g.name} о твоих расспросах: −8%`, 'b');
      }
    }
  }
  log(`👥 ${f.name}: ${res.replace(/<[^>]+>/g, ' ')}`, 'n');
  save();
  if (g.rel <= 0) return breakup(false);
  renderGame();
  modal(`<h3>👥 ${f.name}</h3><div>${res}</div><button class="btn big" onclick="closeModal()">Ок</button>`);
}

/** Ежедневное влияние друзей на отношения */
export function friendsDaily() {
  const g = G();
  g.friends.forEach(f => {
    if (f.att >= 70 && Math.random() < .2) { const r = addRel(3); log(`👥 ${f.name} хвалила тебя при ${g.name}: +${r}%`, 'g'); }
    if (f.att <= 20 && Math.random() < .25) { addRel(f.pers === 'envious' ? -6 : -3); log(`👥 ${f.name} настраивает ${g.name} против тебя`, 'b'); }
  });
}
