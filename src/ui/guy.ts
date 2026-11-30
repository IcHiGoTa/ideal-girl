// Портрет парня: телосложение плавно зависит от формы, плюс стиль, причёска, цвет, борода и гардероб
import type { Me } from '../types';
import { GUY_HAIRC, BEARD } from '../data/guy';

/** Цвета одежды по стилю: [основной, второй, фон] */
const CL: Record<string, [string, string, string]> = {
  casual: ['#4a7bd0', '#2f5aa8', '#dfe8f5'], classic: ['#f4f4f4', '#2c3a55', '#e8e2d8'], street: ['#3a3a42', '#d94b4b', '#e4dfe8'],
  sport: ['#e8e8e8', '#1f8a5a', '#dff2e8'], alt: ['#1d1a22', '#8a1f2f', '#d8d2dc'],
};
let gid = 0;

/** Какая борода видна сейчас (пока растёт — щетина) */
export function beardNow(me: Me, day: number) {
  const b = BEARD[me.beard] ? me.beard : 'none';
  if (b === 'none' || b === 'stubble') return b;
  const grown = day - (me.beardFrom ?? 0);
  return grown >= BEARD[b].days ? b : grown >= 1 ? 'stubble' : 'none';
}

export function guyAvatar(me: Me, size = 130, day = 99): string {
  const f = me.fit / 100, [c1, c2, bg] = CL[me.style] || CL.casual;
  // телосложение плавно: от худого (0) до мускулистого (100)
  const S = 36 + f * 32, W = 26 + f * 12, neck = 13 + f * 11, arm = 9 + f * 16;
  const skin = '#efc9ab', sh = '#d9a988';
  const hc = (GUY_HAIRC[me.hairC] || GUY_HAIRC.dark).c;
  const hair = me.hair || 'short', beard = beardNow(me, day), messy = me.groom < 30;
  const X = (d: number) => 100 + d, id = 'g' + (++gid);

  const torso = `M${X(-S)} 186 Q${X(-S - 4)} 230 ${X(-W)} 292 L${X(W)} 292 Q${X(S + 4)} 230 ${X(S)} 186 Q${X(S - 8)} 168 112 166 L88 166 Q${X(-S + 8)} 168 ${X(-S)} 186Z`;
  const arms = [-1, 1].map(sg => `<path d="M${X(sg * (S - 2))} 180 Q${X(sg * (S + arm))} 200 ${X(sg * (S + arm - 4))} 292 L${X(sg * (S - 6))} 292 Q${X(sg * (S - 4))} 230 ${X(sg * (S - 12))} 196Z" fill="${me.style === 'sport' ? skin : c1}" stroke="rgba(0,0,0,.22)" stroke-width="1.5"/>`).join('');

  let cloth = '';
  if (me.style === 'classic') cloth = `<path d="M${X(-S)} 186 Q${X(-S - 4)} 230 ${X(-W)} 292 L92 292 L100 200 L88 166 Q${X(-S + 8)} 168 ${X(-S)} 186Z" fill="${c2}"/><path d="M${X(S)} 186 Q${X(S + 4)} 230 ${X(W)} 292 L108 292 L100 200 L112 166 Q${X(S - 8)} 168 ${X(S)} 186Z" fill="${c2}"/><path d="M97 172 L103 172 L104 230 L100 238 L96 230Z" fill="#a3203d"/>`;
  if (me.style === 'street') cloth = `<path d="M84 166 Q100 186 116 166 Q122 176 112 184 Q100 192 88 184 Q78 176 84 166Z" fill="${c1}" stroke="rgba(0,0,0,.25)"/><path d="M94 186 L94 214 M106 186 L106 214" stroke="#ddd" stroke-width="2"/><rect x="86" y="236" width="28" height="18" rx="4" fill="rgba(255,255,255,.12)"/>`;
  if (me.style === 'sport') cloth = `<path d="M${X(-S + 10)} 176 L${X(-W + 4)} 292 M${X(S - 10)} 176 L${X(W - 4)} 292" stroke="${c2}" stroke-width="4"/>`;
  if (me.style === 'alt') cloth = `<path d="M86 172 Q100 196 114 172" stroke="#c0c0c8" stroke-width="2" fill="none" stroke-dasharray="3 2"/><path d="M90 214 l10 -12 l10 12 l-10 12z" fill="${c2}"/>`;
  if (me.style === 'casual') cloth = `<path d="M88 166 Q100 180 112 166" stroke="${c2}" stroke-width="3" fill="none"/>`;
  const muscle = f >= 0.5 ? `<path d="M${X(-S + 12)} 206 Q${X(-14)} 220 98 212 M${X(S - 12)} 206 Q${X(14)} 220 102 212" stroke="rgba(0,0,0,${0.15 + (f - 0.5) * 0.4})" stroke-width="2.4" fill="none"/>${f >= 0.75 ? `<path d="M100 218 L100 256 M88 236 Q100 240 112 236 M90 250 Q100 253 110 250" stroke="rgba(0,0,0,.22)" stroke-width="2" fill="none"/>` : ''}` : '';
  const wear = (me.wear >= 1 ? `<rect x="${X(S + arm - 10)}" y="270" width="10" height="7" rx="2" fill="${me.wear >= 2 ? '#e8c15a' : '#888'}"/>` : '')
    + (me.wear >= 2 ? `<path d="M90 168 Q100 180 110 168" stroke="#e8c15a" stroke-width="1.6" fill="none"/>` : '');

  // волосы сзади (только длинные)
  const back = hair === 'long' ? `<path d="M62 92 Q58 40 100 38 Q142 40 138 92 L144 170 Q130 178 120 166 L80 166 Q70 178 56 170Z" fill="${hc}"/>` : '';

  const head = `<rect x="${100 - neck / 2}" y="132" width="${neck}" height="40" rx="6" fill="${skin}"/>
    <path d="M${100 - neck / 2} 154 Q100 162 ${100 + neck / 2} 154 L${100 + neck / 2} 146 L${100 - neck / 2} 146Z" fill="${sh}"/>
    <path d="M66 92 Q66 54 100 52 Q134 54 134 92 Q134 122 120 138 Q100 152 80 138 Q66 122 66 92Z" fill="${skin}"/>
    <ellipse cx="65" cy="100" rx="5" ry="9" fill="${skin}"/><ellipse cx="135" cy="100" rx="5" ry="9" fill="${skin}"/>`;
  const eyes = [84, 116].map(x => `<ellipse cx="${x}" cy="100" rx="5" ry="5.5" fill="#fff"/><circle cx="${x}" cy="101" r="3.6" fill="#4a3324"/><circle cx="${x - 1}" cy="99.5" r="1.1" fill="#fff"/>`).join('')
    + `<path d="M76 88 Q84 84 92 88 M108 88 Q116 84 124 88" stroke="${hair === 'bald' ? '#3a2618' : hc}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  const face = `<path d="M100 104 L102 116 Q100 119 97 117" stroke="${sh}" stroke-width="1.8" fill="none" stroke-linecap="round"/>
    <path d="M91 126 Q100 ${me.groom >= 45 ? 132 : 128} 109 126" stroke="#a45a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;

  // борода и усы
  const jaw = 'M70 108 Q72 136 100 148 Q128 136 130 108 Q126 128 112 132 Q100 136 88 132 Q74 128 70 108Z';
  const beards: Record<string, string> = {
    none: messy ? `<path d="${jaw}" fill="${hc}" opacity=".22"/>` : '',
    stubble: `<path d="${jaw}" fill="${hc}" opacity=".35"/><path d="M90 121 Q100 118 110 121" stroke="${hc}" stroke-width="3" opacity=".35" fill="none"/>`,
    mustache: `<path d="M88 123 Q94 117 100 120 Q106 117 112 123 Q106 121 100 123 Q94 121 88 123Z" fill="${hc}"/>`,
    goatee: `<path d="M88 123 Q94 117 100 120 Q106 117 112 123 Q106 121 100 123 Q94 121 88 123Z" fill="${hc}"/><path d="M93 132 Q100 148 107 132 Q100 136 93 132Z" fill="${hc}"/>`,
    full: `<path d="M68 104 Q68 140 100 152 Q132 140 132 104 Q128 126 114 130 Q108 124 100 125 Q92 124 86 130 Q72 126 68 104Z" fill="${hc}"/><path d="M88 123 Q94 117 100 120 Q106 117 112 123 Q106 121 100 123 Q94 121 88 123Z" fill="${hc}"/>`,
  };

  // причёски
  const tops: Record<string, string> = {
    short: me.groom >= 55
      ? `<path d="M64 92 Q60 46 100 42 Q142 44 136 92 L132 74 Q126 60 108 58 Q90 66 72 70 L68 90Z" fill="${hc}"/>`
      : messy ? `<path d="M62 94 Q56 44 100 40 Q146 44 138 94 L134 72 L126 82 L120 62 L110 76 L100 58 L92 76 L82 62 L76 80 L68 70Z" fill="${hc}"/>`
        : `<path d="M64 92 Q60 46 100 42 Q140 46 136 92 L132 72 Q100 60 68 72Z" fill="${hc}"/>`,
    undercut: `<path d="M66 92 Q64 70 70 66 L70 92Z M134 92 Q136 70 130 66 L130 92Z" fill="${hc}" opacity=".35"/><path d="M68 70 Q66 36 104 34 Q140 36 134 66 Q120 54 100 56 Q80 58 68 70Z" fill="${hc}"/>`,
    long: `<path d="M62 96 Q56 42 100 40 Q144 42 138 96 Q134 66 118 60 Q100 70 82 62 Q66 70 62 96Z" fill="${hc}"/>`,
    curly: Array.from({ length: 11 }, (_, i) => { const an = Math.PI * (1.05 + i * 0.09); return `<circle cx="${100 + Math.cos(an) * 34}" cy="${82 + Math.sin(an) * 40}" r="${9 + (i % 2) * 2}" fill="${hc}"/>`; }).join('') + `<path d="M68 80 Q70 50 100 46 Q130 50 132 80 Q118 64 100 66 Q82 64 68 80Z" fill="${hc}"/>`,
    buzz: `<path d="M66 90 Q64 50 100 48 Q136 50 134 90 Q130 64 100 62 Q70 64 66 90Z" fill="${hc}" opacity=".55"/>`,
    bald: `<path d="M80 62 Q96 54 114 60" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>`,
  };

  return `<svg width="${size}" height="${size * 1.46}" viewBox="0 0 200 292">
    <defs><clipPath id="${id}"><rect width="200" height="292" rx="24"/></clipPath></defs>
    <g clip-path="url(#${id})">
      <rect width="200" height="292" fill="${bg}"/>
      ${back}${arms}<path d="${torso}" fill="${c1}"/>${cloth}${muscle}${wear}
      ${head}${beards[beard] || ''}${eyes}${face}${tops[hair] || tops.short}
    </g></svg>`;
}
