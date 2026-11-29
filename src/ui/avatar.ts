// Портрет девушки по пояс: SVG собирается из её внешности
import type { Appearance, MoodId } from '../types';
import { ETHNIC, HAIRC, STYLEC } from '../data/appearance';
import { tier } from '../data/relationship';

let uid = 0;

export function avatar(a: Appearance, rel = 60, size = 150, mood?: MoodId): string {
  const E = ETHNIC[a.ethnic] || ETHNIC.slavic;
  const hc = HAIRC[a.hair] || '#3b2417', [c1, c2] = STYLEC[a.style] || STYLEC.classic, skin = E.skin, skinSh = E.sh;
  const IRIS: Record<string, string> = { blonde: '#3f7fbf', brunette: '#6b3f22', red: '#3f8f5a', brown: '#7a4a2a', black: '#3a2a4a', pink: '#c24f8f', silver: '#5a7fa8' };
  const darkEyes = ['asian', 'latina', 'african', 'eastern'].includes(a.ethnic) && !['pink', 'silver'].includes(a.hair);
  const iris = darkEyes ? '#4a2e1e' : (IRIS[a.hair] || '#5b3a2a');
  const ey = a.ethnic === 'asian' ? 0.72 : 1;           // форма глаз
  const t = tier(rel);
  const id = 'av' + (++uid);

  /* --- пропорции фигуры --- */
  const F = ({ slim: { S: 46, W: 25, H: 35 }, sport: { S: 52, W: 29, H: 38 }, curvy: { S: 50, W: 30, H: 50 } } as const)[a.figure] || { S: 48, W: 27, H: 38 };
  const C = ({ small: { r: 11, o: .55 }, medium: { r: 17, o: .85 }, big: { r: 24, o: 1 } } as const)[a.chest] || { r: 17, o: .85 };
  const r = C.r, by = 206 + r * 0.25, bx = 11 + r * 0.62;
  const B = Math.max(F.S - 8, bx + r * 0.95);
  const U = F.W + 4 + r * 0.1;
  const X = (d: number) => 100 + d;
  const torso = `M${X(-F.S)} 176 Q${X(-F.S - 3)} 190 ${X(-B)} ${by - r * 0.4} Q${X(-B - 2)} ${by + r * 0.6} ${X(-U)} ${by + r + 6}
    Q${X(-F.W - 1)} 248 ${X(-F.W)} 258 Q${X(-F.H + 2)} 274 ${X(-F.H)} 292 L${X(F.H)} 292 Q${X(F.H - 2)} 274 ${X(F.W)} 258
    Q${X(F.W + 1)} 248 ${X(U)} ${by + r + 6} Q${X(B + 2)} ${by + r * 0.6} ${X(B)} ${by - r * 0.4} Q${X(F.S + 3)} 190 ${X(F.S)} 176
    Q${X(F.S - 8)} 166 112 164 L88 164 Q${X(-F.S + 8)} 166 ${X(-F.S)} 176Z`;
  const armPath = (sg: number) => `M${X(sg * (F.S - 6))} 170 Q${X(sg * (F.S + 12))} 180 ${X(sg * (F.S + 10))} 222 L${X(sg * (F.H + 14))} 292 L${X(sg * (F.H - 2))} 292 L${X(sg * (F.W + 2))} 236 Q${X(sg * (B - 4))} 200 ${X(sg * (F.S - 6))} 186Z`;
  const arm = (sg: number) => `<path d="${armPath(sg)}" fill="${c2}"/><path d="${armPath(sg)}" fill="rgba(0,0,0,.28)"/>`;
  const bust = [-1, 1].map(sg => {
    const cx = X(sg * bx);
    return `
    <ellipse cx="${cx}" cy="${by + r * 0.55}" rx="${r * 0.95}" ry="${r * 0.55}" fill="rgba(0,0,0,${.28 * C.o})" clip-path="url(#tc${id})"/>
    <ellipse cx="${cx}" cy="${by}" rx="${r}" ry="${r * 0.9}" fill="${c2}"/>
    <ellipse cx="${cx}" cy="${by}" rx="${r}" ry="${r * 0.9}" fill="url(#vol${id})" opacity="${C.o}"/>
    <path d="M${cx - r * 0.55 * sg} ${by - r * 0.6} Q${cx + r * 0.1 * sg} ${by - r * 0.85} ${cx + r * 0.7 * sg} ${by - r * 0.35}" stroke="rgba(255,255,255,${.2 * C.o})" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <path d="M${cx - r * 0.95} ${by + r * 0.1} Q${cx} ${by + r * 1.15} ${cx + r * 0.95} ${by + r * 0.1}" stroke="rgba(0,0,0,${.35 * C.o})" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  }).join('');
  const crease = r > 12 ? `<path d="M100 ${by - r * 0.55} Q99 ${by} 100 ${by + r * 0.45}" stroke="rgba(0,0,0,.3)" stroke-width="1.8" fill="none" stroke-linecap="round"/>` : '';
  const waistFold = `<path d="M${X(-F.W + 3)} 258 Q100 262 ${X(F.W - 3)} 258" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none"/>`;
  const neckline = `<path d="M88 164 Q100 182 112 164Z" fill="${skin}"/>`;

  /* --- волосы сзади --- */
  const top = 'M54 96 Q48 34 100 32 Q152 34 146 96';
  const back = a.length === 'short'
    ? `<path d="${top} Q150 126 136 136 L64 136 Q50 126 54 96Z" fill="${hc}"/>`
    : a.length === 'medium'
      ? `<path d="${top} Q154 150 146 182 Q132 188 120 178 L80 178 Q68 188 54 182 Q46 150 54 96Z" fill="${hc}"/>`
      : `<path d="${top} Q160 180 156 284 L44 284 Q40 180 54 96Z" fill="${hc}"/>`;

  /* --- голова и лицо --- */
  const head = `<rect x="91" y="128" width="18" height="42" rx="6" fill="${skin}"/>
    <path d="M91 150 Q100 158 109 150 L109 140 L91 140Z" fill="${skinSh}"/>
    <path d="M64 92 Q64 52 100 50 Q136 52 136 92 Q136 120 118 136 Q100 148 82 136 Q64 120 64 92Z" fill="${skin}"/>`;
  const eye = (x: number, flip: boolean) => `<g>
      <ellipse cx="${x}" cy="100" rx="${8 + (1 - ey) * 3}" ry="${10 * ey}" fill="#fff"/>
      <ellipse cx="${x}" cy="101" rx="6.5" ry="${8.5 * ey}" fill="${iris}"/>
      <ellipse cx="${x}" cy="102" rx="3.5" ry="${4.5 * ey}" fill="#1d1420"/>
      <circle cx="${x - 2.5}" cy="${100 - 3 * ey}" r="2.2" fill="#fff"/><circle cx="${x + 2.5}" cy="${101 + 4 * ey}" r="1.1" fill="#fff"/>
      <path d="M${x - 9 - (1 - ey) * 3} ${100 - 7 * ey} Q${x} ${100 - 14 * ey} ${x + 9 + (1 - ey) * 3} ${100 - 8 * ey}" stroke="#2a1b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M${flip ? x - 9 : x + 9} ${100 - 7 * ey} l${flip ? -3 : 3} -2" stroke="#2a1b2e" stroke-width="2" stroke-linecap="round"/>
    </g>`;
  // брови и рот зависят от отношений, а настроение может их перебить
  const bs = `stroke="${hc}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"`;
  const brows = mood === 'angry' ? `<path d="M76 80 L92 85" ${bs}/><path d="M108 85 L124 80" ${bs}/>`
    : mood === 'sad' ? `<path d="M76 84 L92 79" ${bs}/><path d="M108 79 L124 84" ${bs}/>`
      : mood === 'tired' ? `<path d="M76 83 Q84 82 92 83" ${bs}/><path d="M108 83 Q116 82 124 83" ${bs}/>`
        : `<path d="M76 82 Q84 79 92 82" ${bs}/><path d="M108 82 Q116 79 124 82" ${bs}/>`;
  const lip = a.style === 'goth' ? '#5a1030' : a.style === 'jirai' ? '#e0537e' : '#c95c6b';
  const ls = `stroke="${lip}" stroke-width="2.6" fill="none" stroke-linecap="round"`;
  const smile = `<path d="M93 124 Q100 131 107 124" ${ls}/>`, flat = `<path d="M94 126 L106 126" ${ls}/>`, frown = `<path d="M93 128 Q100 122 107 128" ${ls}/>`;
  const mouth = mood === 'angry' || mood === 'sad' ? frown
    : mood === 'tired' ? flat
      : mood === 'playful' ? `<path d="M92 123 Q100 133 108 123 Z" fill="#7a2a3a" stroke="${lip}" stroke-width="2"/>`
        : (mood === 'happy' || mood === 'romantic') && t >= 1 ? smile
          : t >= 2 ? smile : t === 1 ? flat : frown;
  const bl = 0.12 + t * 0.08 + (mood === 'romantic' ? 0.25 : 0) + (mood === 'angry' ? 0.15 : 0);
  const blush = `<ellipse cx="78" cy="116" rx="7" ry="3.5" fill="#ff7a9a" opacity="${bl}"/><ellipse cx="122" cy="116" rx="7" ry="3.5" fill="#ff7a9a" opacity="${bl}"/>`;
  const makeup = a.style === 'jirai' ? `<ellipse cx="84" cy="112" rx="8" ry="3" fill="#ff8fb5" opacity=".55"/><ellipse cx="116" cy="112" rx="8" ry="3" fill="#ff8fb5" opacity=".55"/>`
    : a.style === 'goth' ? `<path d="M74 92 Q84 84 94 92" stroke="#2a102a" stroke-width="4" fill="none" opacity=".7"/><path d="M106 92 Q116 84 126 92" stroke="#2a102a" stroke-width="4" fill="none" opacity=".7"/>` : '';
  const glasses = a.glasses === 'yes' ? `<g stroke="#2b2b2b" stroke-width="2.2" fill="rgba(255,255,255,.12)"><rect x="71" y="89" width="26" height="22" rx="8"/><rect x="103" y="89" width="26" height="22" rx="8"/><path d="M97 98 Q100 95 103 98" fill="none"/><path d="M71 96 L64 94 M129 96 L136 94" fill="none"/></g>` : '';

  /* --- волосы спереди --- */
  const bangs = `<path d="M60 96 Q56 44 100 40 Q144 44 140 96 L134 78 Q130 70 124 66 L120 82 Q114 70 108 64 L102 80 Q98 68 92 64 L86 80 Q80 70 76 66 Q68 74 66 80Z" fill="${hc}"/>`;
  const sides = a.length === 'short'
    ? `<path d="M60 82 Q56 112 64 126 L70 122 Q66 104 68 84Z" fill="${hc}"/><path d="M140 82 Q144 112 136 126 L130 122 Q134 104 132 84Z" fill="${hc}"/>`
    : a.length === 'medium'
      ? `<path d="M60 80 Q52 130 60 172 Q68 174 72 166 Q66 128 70 84Z" fill="${hc}"/><path d="M140 80 Q148 130 140 172 Q132 174 128 166 Q134 128 130 84Z" fill="${hc}"/>`
      : `<path d="M60 80 Q50 140 52 196 Q60 200 64 190 Q66 140 70 84Z" fill="${hc}"/><path d="M140 80 Q150 140 148 196 Q140 200 136 190 Q134 140 130 84Z" fill="${hc}"/>`;
  const shine = `<path d="M72 56 Q90 46 112 50" stroke="rgba(255,255,255,.35)" stroke-width="4" fill="none" stroke-linecap="round"/>`;

  /* --- аксессуары стиля --- */
  let behind = '', over = '', cloth = '';
  if (a.style === 'kawaii') {
    behind += `<path d="M62 62 L58 22 L90 46Z" fill="${hc}"/><path d="M138 62 L142 22 L110 46Z" fill="${hc}"/><path d="M66 54 L64 32 L82 46Z" fill="#ff9ccb"/><path d="M134 54 L136 32 L118 46Z" fill="#ff9ccb"/>`;
    cloth += `<path d="M92 170 l-8 -5 v10z M108 170 l8 -5 v10z" fill="#fff"/><circle cx="100" cy="170" r="3" fill="#fff"/>`;
  }
  if (a.style === 'jirai') {
    over += `<g fill="#ff7eb6"><path d="M58 70 l-13 -9 v18z M58 70 l13 -9 v18z"/><circle cx="58" cy="70" r="4"/><path d="M142 70 l-13 -9 v18z M142 70 l13 -9 v18z"/><circle cx="142" cy="70" r="4"/></g><rect x="88" y="150" width="24" height="5" rx="2" fill="#ff7eb6"/>`;
    cloth += `<path d="M86 166 L100 176 L114 166" stroke="#fff" stroke-width="3" fill="none"/>`;
  }
  if (a.style === 'sport') {
    over += `<path d="M58 66 Q100 50 142 66 L142 74 Q100 58 58 74Z" fill="#fff"/>`;
    cloth += `<path d="M${X(-F.S + 2)} 178 L${X(-F.W)} 258 M${X(F.S - 2)} 178 L${X(F.W)} 258" stroke="#fff" stroke-width="3" opacity=".75"/>`;
  }
  if (a.style === 'punk') over += `<path d="M84 44 Q90 60 86 80" stroke="#e0263a" stroke-width="7" fill="none"/><circle cx="64" cy="112" r="3" fill="#ccc"/><circle cx="136" cy="112" r="3" fill="#ccc"/><rect x="88" y="150" width="24" height="5" fill="#111"/><circle cx="94" cy="152" r="1.5" fill="#ccc"/><circle cx="106" cy="152" r="1.5" fill="#ccc"/>`;
  if (a.style === 'classic') {
    over += `<rect x="120" y="58" width="18" height="5" rx="2" fill="#f2c94c" transform="rotate(-25 129 60)"/>`;
    cloth += `<path d="M92 170 Q100 180 108 170" stroke="#f5e6b8" stroke-width="1.5" fill="none"/><circle cx="100" cy="178" r="2.5" fill="#f5e6b8"/>`;
  }
  if (a.style === 'business') cloth += `<path d="M86 164 L100 184 L114 164 L108 162 L100 174 L92 162Z" fill="#fff"/><path d="M100 184 L${X(-F.W + 4)} 262 M100 184 L${X(F.W - 4)} 262" stroke="rgba(0,0,0,.35)" stroke-width="2"/>`;
  if (a.style === 'goth') {
    over += `<rect x="88" y="148" width="24" height="5" fill="#111"/><circle cx="100" cy="156" r="3" fill="#a3203d"/>`;
    cloth += `<path d="M88 164 Q100 182 112 164" stroke="#a3203d" stroke-width="1.5" fill="none"/>`;
  }

  return `<svg width="${size}" height="${size * 1.46}" viewBox="0 0 200 292">
    <defs>
      <clipPath id="cl${id}"><rect width="200" height="292" rx="24"/></clipPath>
      <clipPath id="tc${id}"><path d="${torso}"/></clipPath>
      <radialGradient id="vol${id}" cx="42%" cy="32%" r="70%">
        <stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/>
        <stop offset=".8" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".35"/>
      </radialGradient>
    </defs>
    <g clip-path="url(#cl${id})">
      <rect width="200" height="292" fill="${c1}"/>
      ${behind}${back}${arm(-1)}${arm(1)}
      <path d="${torso}" fill="${c2}"/>${waistFold}${neckline}${cloth}${bust}${crease}
      ${head}${makeup}${brows}${eye(84, true)}${eye(116, false)}${blush}${mouth}
      ${sides}${bangs}${shine}${glasses}${over}
    </g>
  </svg>`;
}
