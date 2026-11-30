// Портрет девушки по пояс: SVG собирается из её внешности, типажа, возраста и настроения
import type { Appearance, MoodId } from '../types';
import { ETHNIC, HAIRC, STYLEC, ageGroup } from '../data/appearance';
import { tier } from '../data/relationship';

let uid = 0;

/** Как возраст меняет лицо: размер глаз, округлость лица, длина подбородка, цвет губ */
const AGE = [
  { es: 1.14, cw: 2,  jawY: -3, chin: -5, jx: 3,  lip: '#e58b93', blush: .14 },   // 18–21: большие глаза, круглое лицо
  { es: 1,    cw: 0,  jawY: 0,  chin: 0,  jx: 0,  lip: '#c95c6b', blush: 0 },     // 22–25
  { es: .94,  cw: -1, jawY: 2,  chin: 3,  jx: -1, lip: '#b8485f', blush: -.04 },  // 26–30: черты взрослее
  { es: .88,  cw: -2, jawY: 4,  chin: 6,  jx: -3, lip: '#a3354d', blush: -.08 },  // 31+: вытянутое лицо, скулы, линии
];
const IRIS: Record<string, string> = { blonde: '#3f7fbf', brunette: '#6b3f22', red: '#3f8f5a', brown: '#7a4a2a', black: '#3a2a4a', pink: '#c24f8f', silver: '#5a7fa8' };
const BROWC: Record<string, string> = { blonde: '#a3804a', silver: '#8a909c', pink: '#c0608f' };

export function avatar(a: Appearance, rel = 60, size = 150, mood?: MoodId, age = 23): string {
  const E = ETHNIC[a.ethnic] || ETHNIC.slavic, f = E.f, ag = ageGroup(age), A = AGE[ag];
  const hc = HAIRC[a.hair] || '#3b2417', [c1, c2] = STYLEC[a.style] || STYLEC.classic, skin = E.skin, skinSh = E.sh;
  const fancyHair = ['pink', 'silver'].includes(a.hair);
  const darkEyes = ['asian', 'latina', 'african', 'eastern'].includes(a.ethnic);
  const iris = fancyHair ? IRIS[a.hair] : f.iris || (darkEyes ? '#4a2e1e' : IRIS[a.hair] || '#5b3a2a');
  const t = tier(rel);
  const id = 'av' + (++uid);
  const dark = a.ethnic === 'african';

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

  /* --- кудри: круги вдоль линии --- */
  const curls = (pts: [number, number][], rr: number) => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${rr + (i % 2) * 1.5}" fill="${hc}"/>`).join('');
  const col = (x: number, y0: number, y1: number, step: number, dx = 3) => { const p: [number, number][] = []; for (let y = y0, i = 0; y <= y1; y += step, i++) p.push([x + (i % 2 ? dx : -dx), y]); return p; };

  /* --- волосы сзади --- */
  const top = 'M54 96 Q48 34 100 32 Q152 34 146 96';
  let back: string;
  if (f.hair === 'curly') {
    const H = a.length === 'short' ? 128 : a.length === 'medium' ? 180 : 250;
    const arc: [number, number][] = []; for (let k = 0; k <= 10; k++) { const an = Math.PI * (1 + k / 10); arc.push([100 + Math.cos(an) * 56, 86 + Math.sin(an) * 54]); }
    back = `<path d="M44 90 Q40 32 100 30 Q160 32 156 90 L156 ${H} L44 ${H}Z" fill="${hc}"/>` + curls(arc, 10)
      + curls(col(44, 90, H, 13), 9) + curls(col(156, 90, H, 13), 9) + curls(Array.from({ length: 8 }, (_, k) => [52 + k * 14, H] as [number, number]), 8);
  } else back = a.length === 'short'
    ? `<path d="${top} Q150 126 136 136 L64 136 Q50 126 54 96Z" fill="${hc}"/>`
    : a.length === 'medium'
      ? `<path d="${top} Q154 150 146 182 Q132 188 120 178 L80 178 Q68 188 54 182 Q46 150 54 96Z" fill="${hc}"/>`
      : `<path d="${top} Q160 180 156 284 L44 284 Q40 180 54 96Z" fill="${hc}"/>`;

  /* --- голова и лицо: форма зависит от типажа и возраста --- */
  const cw = 36 + f.faceW + A.cw, jx = 18 + f.jaw + A.jx, jawY = 136 + A.jawY, chinY = 148 + A.chin;
  const head = `<rect x="91" y="128" width="18" height="42" rx="6" fill="${skin}"/>
    <path d="M91 150 Q100 158 109 150 L109 140 L91 140Z" fill="${skinSh}"/>
    <path d="M${100 - cw} 92 Q${100 - cw} 52 100 50 Q${100 + cw} 52 ${100 + cw} 92 Q${100 + cw} 120 ${100 + jx} ${jawY} Q100 ${chinY} ${100 - jx} ${jawY} Q${100 - cw} 120 ${100 - cw} 92Z" fill="${skin}"/>`;

  const es = A.es, ew = f.eyeW * es, eh = f.eyeH * es;
  const eye = (x: number, flip: boolean) => {
    const o = flip ? -1 : 1, rx = 8 * ew, ry = 10 * eh;
    const lashY0 = 100 - ry * 0.7, peak = 100 - ry * (f.mono ? 1.15 : 1.45);
    let s = `<ellipse cx="${x}" cy="100" rx="${rx}" ry="${ry}" fill="#fff"/>
      <ellipse cx="${x}" cy="101" rx="${6.5 * es}" ry="${Math.min(8.5 * eh, ry)}" fill="${iris}"/>
      <ellipse cx="${x}" cy="102" rx="${3.5 * es}" ry="${4.5 * eh}" fill="#1d1420"/>
      <circle cx="${x - 2.5 * es}" cy="${100 - 3 * eh}" r="${2.2 * es}" fill="#fff"/><circle cx="${x + 2.5 * es}" cy="${101 + 4 * eh}" r="${1.1 * es}" fill="#fff"/>
      <path d="M${x - rx - 1} ${lashY0} Q${x} ${peak} ${x + rx + 1} ${100 - ry * 0.8}" stroke="#2a1b2e" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    // уголок глаза: у азиатского разреза — приподнятый
    s += `<path d="M${x + o * (rx + 1)} ${100 - ry * 0.75} l${o * (f.mono ? 4 : 3)} ${f.mono ? -3.5 : -2}" stroke="#2a1b2e" stroke-width="2" stroke-linecap="round"/>`;
    if (!f.mono) s += `<path d="M${x - rx * 0.85} ${100 - ry * 1.12} Q${x} ${100 - ry * 1.72} ${x + rx * 0.85} ${100 - ry * 1.18}" stroke="rgba(90,40,50,.35)" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    if (f.liner || ag >= 2) s += `<path d="M${x + o * rx} ${100 - ry * 0.7} l${o * (f.liner ? 8 : 4)} ${f.liner ? -4.5 : -2.5}" stroke="#1a1018" stroke-width="${f.liner ? 2.8 : 2}" stroke-linecap="round"/>`;
    if (f.lashes) s += `<path d="M${x + o * rx * 0.85} ${100 - ry * 0.95} l${o * 3} -3.5 M${x + o * rx * 0.45} ${100 - ry * 1.25} l${o * 2} -3.8 M${x + o * rx * 0.05} ${100 - ry * 1.38} l${o * 1} -3.6" stroke="#1a1018" stroke-width="1.5" stroke-linecap="round"/>`;
    if (ag === 3) s += `<path d="M${x - rx * 0.8} ${100 + ry + 3} Q${x} ${100 + ry + 5.5} ${x + rx * 0.8} ${100 + ry + 3}" stroke="${skinSh}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    return `<g>${s}</g>`;
  };

  // брови: толщина по типажу; изгиб и выражение — по возрасту и настроению
  const bc = BROWC[a.hair] || hc, bw = f.brow, arch = ag >= 2 ? 78 : ag === 0 ? 80 : 79;
  const bs = `stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round" opacity=".9"`;
  const brows = mood === 'angry' ? `<path d="M76 80 L92 85" ${bs}/><path d="M108 85 L124 80" ${bs}/>`
    : mood === 'sad' ? `<path d="M76 84 L92 79" ${bs}/><path d="M108 79 L124 84" ${bs}/>`
      : mood === 'tired' ? `<path d="M76 83 Q84 82 92 83" ${bs}/><path d="M108 83 Q116 82 124 83" ${bs}/>`
        : `<path d="M76 83 Q84 ${arch} 92 82" ${bs}/><path d="M108 82 Q116 ${arch} 124 83" ${bs}/>`;

  // нос
  const nc = `stroke="${dark ? 'rgba(40,18,8,.55)' : 'rgba(120,60,40,.45)'}" stroke-width="1.7" fill="none" stroke-linecap="round"`;
  const nose = {
    small: `<path d="M98.5 114 Q100 115.5 101.5 114" ${nc}/>`,
    straight: `<path d="M101 103 L102 112 Q101 115 98.5 114" ${nc}/>`,
    button: `<path d="M97 113 Q100 116.5 103 113" ${nc}/><circle cx="100" cy="110.5" r="1.7" fill="#fff" opacity=".35"/>`,
    bridge: `<path d="M99 92 Q101.5 104 102.5 112 Q101 115.5 98 114.5" ${nc}/>`,
    wide: `<path d="M95.5 111.5 Q93 115.5 96.5 116.5 M104.5 111.5 Q107 115.5 103.5 116.5 M97.5 117 Q100 118 102.5 117" ${nc}/>`,
  }[f.nose];

  // губы и рот
  const lip = a.style === 'goth' ? '#5a1030' : a.style === 'jirai' ? '#e0537e' : A.lip;
  const ls = `stroke="${lip}" stroke-width="2.6" fill="none" stroke-linecap="round"`;
  const smile = `<path d="M93 124 Q100 131 107 124" ${ls}/>`, flat = `<path d="M94 126 L106 126" ${ls}/>`, frown = `<path d="M93 128 Q100 122 107 128" ${ls}/>`;
  const open = mood === 'playful';
  const mouth = mood === 'angry' || mood === 'sad' ? frown
    : mood === 'tired' ? flat
      : open ? `<path d="M92 123 Q100 133 108 123 Z" fill="#7a2a3a" stroke="${lip}" stroke-width="2"/>`
        : (mood === 'happy' || mood === 'romantic') && t >= 1 ? smile
          : t >= 2 ? smile : t === 1 ? flat : frown;
  const lips = open ? '' : f.lips === 'full'
    ? `<path d="M91.5 124.5 Q96 120 100 122.5 Q104 120 108.5 124.5 Q100 126 91.5 124.5Z" fill="${lip}" opacity=".8"/><path d="M92.5 126 Q100 134 107.5 126 Q100 128.5 92.5 126Z" fill="${lip}" opacity=".75"/>`
    : f.lips === 'normal' && ag >= 1 ? `<path d="M94 126 Q100 130.5 106 126 Q100 127.5 94 126Z" fill="${lip}" opacity="${ag >= 2 ? .6 : .35}"/>` : '';

  const bl = Math.max(0.05, 0.12 + t * 0.08 + A.blush + (mood === 'romantic' ? 0.25 : 0) + (mood === 'angry' ? 0.15 : 0));
  const blush = `<ellipse cx="78" cy="116" rx="7" ry="3.5" fill="#ff7a9a" opacity="${bl}"/><ellipse cx="122" cy="116" rx="7" ry="3.5" fill="#ff7a9a" opacity="${bl}"/>`;

  // скулы, возрастные линии, веснушки
  let marks = '';
  if (f.cheek || ag >= 2) marks += [-1, 1].map(sg => `<path d="M${100 + sg * (cw - 3)} 105 Q${100 + sg * 21} 116 ${100 + sg * 14} 121" stroke="${skinSh}" stroke-width="2.4" fill="none" opacity="${ag >= 2 ? .7 : .45}" stroke-linecap="round"/>`).join('');
  if (ag === 3) marks += `<path d="M89 117 Q86 123 89.5 128" stroke="${skinSh}" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M111 117 Q114 123 110.5 128" stroke="${skinSh}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  if (f.freckles || a.hair === 'red') marks += [[77, 111], [81, 114], [74, 115], [85, 112], [79, 118], [88, 115]].map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="1" fill="#c98a63" opacity=".75"/><circle cx="${200 - x}" cy="${y}" r="1" fill="#c98a63" opacity=".75"/>`).join('');

  const makeup = a.style === 'jirai' ? `<ellipse cx="84" cy="112" rx="8" ry="3" fill="#ff8fb5" opacity=".55"/><ellipse cx="116" cy="112" rx="8" ry="3" fill="#ff8fb5" opacity=".55"/>`
    : a.style === 'goth' ? `<path d="M74 92 Q84 84 94 92" stroke="#2a102a" stroke-width="4" fill="none" opacity=".7"/><path d="M106 92 Q116 84 126 92" stroke="#2a102a" stroke-width="4" fill="none" opacity=".7"/>` : '';
  const glasses = a.glasses === 'yes' ? `<g stroke="#2b2b2b" stroke-width="2.2" fill="rgba(255,255,255,.12)"><rect x="71" y="89" width="26" height="22" rx="8"/><rect x="103" y="89" width="26" height="22" rx="8"/><path d="M97 98 Q100 95 103 98" fill="none"/><path d="M71 96 L64 94 M129 96 L136 94" fill="none"/></g>` : '';

  /* --- волосы спереди: укладка по типажу, у старших — более взрослая --- */
  const style = f.hair === 'default' && ag === 3 ? 'side' : f.hair === 'wavy' ? 'side' : f.hair;
  let bangs: string;
  if (style === 'curly') {
    bangs = `<path d="M60 92 Q56 40 100 36 Q144 40 140 92 Q132 68 100 66 Q68 68 60 92Z" fill="${hc}"/>`
      + curls([[64, 80], [72, 70], [82, 64], [93, 61], [104, 61], [115, 63], [126, 68], [134, 76], [138, 86]], 7);
  } else if (style === 'straight') {
    bangs = `<path d="M57 104 Q50 42 100 38 Q150 42 143 104 L141 77 L59 77Z" fill="${hc}"/>`;           // ровная чёлка
  } else if (style === 'part') {
    bangs = `<path d="M60 100 Q54 44 100 40 Q146 44 140 100 Q137 66 104 56 L100 50 L96 56 Q63 66 60 100Z" fill="${hc}"/>`;   // прямой пробор
  } else if (style === 'side') {
    bangs = `<path d="M60 100 Q54 44 100 40 Q146 44 140 98 Q137 72 122 62 Q98 80 68 76 Q62 86 60 100Z" fill="${hc}"/>`;     // косая чёлка
  } else {
    bangs = `<path d="M60 96 Q56 44 100 40 Q144 44 140 96 L134 78 Q130 70 124 66 L120 82 Q114 70 108 64 L102 80 Q98 68 92 64 L86 80 Q80 70 76 66 Q68 74 66 80Z" fill="${hc}"/>`;
  }
  let sides: string;
  if (f.hair === 'curly') {
    const y1 = a.length === 'short' ? 122 : a.length === 'medium' ? 168 : 196;
    sides = curls(col(60, 86, y1, 11, 2), 7) + curls(col(140, 86, y1, 11, 2), 7);
  } else if (f.hair === 'wavy' && a.length !== 'short') {
    const y1 = a.length === 'medium' ? 172 : 200;
    sides = `<path d="M60 80 Q50 108 60 128 Q70 148 58 ${y1 - 20} Q50 ${y1 - 4} 58 ${y1} Q66 ${y1} 68 ${y1 - 10} Q74 150 66 130 Q58 110 70 84Z" fill="${hc}"/>`
      + `<path d="M140 80 Q150 108 140 128 Q130 148 142 ${y1 - 20} Q150 ${y1 - 4} 142 ${y1} Q134 ${y1} 132 ${y1 - 10} Q126 150 134 130 Q142 110 130 84Z" fill="${hc}"/>`;
  } else sides = a.length === 'short'
    ? `<path d="M60 82 Q56 112 64 126 L70 122 Q66 104 68 84Z" fill="${hc}"/><path d="M140 82 Q144 112 136 126 L130 122 Q134 104 132 84Z" fill="${hc}"/>`
    : a.length === 'medium'
      ? `<path d="M60 80 Q52 130 60 172 Q68 174 72 166 Q66 128 70 84Z" fill="${hc}"/><path d="M140 80 Q148 130 140 172 Q132 174 128 166 Q134 128 130 84Z" fill="${hc}"/>`
      : `<path d="M60 80 Q50 140 52 196 Q60 200 64 190 Q66 140 70 84Z" fill="${hc}"/><path d="M140 80 Q150 140 148 196 Q140 200 136 190 Q134 140 130 84Z" fill="${hc}"/>`;
  const shine = f.hair === 'curly' ? '' : `<path d="M72 56 Q90 46 112 50" stroke="rgba(255,255,255,.35)" stroke-width="4" fill="none" stroke-linecap="round"/>`;

  // серьги
  const ear = f.ear === 'hoops' ? `<circle cx="64" cy="129" r="6.5" fill="none" stroke="#e8c15a" stroke-width="2.2"/><circle cx="136" cy="129" r="6.5" fill="none" stroke="#e8c15a" stroke-width="2.2"/>`
    : f.ear === 'drops' ? [64, 136].map(x => `<circle cx="${x}" cy="123" r="1.8" fill="#e8c15a"/><path d="M${x} 125 v6" stroke="#e8c15a" stroke-width="1.2"/><path d="M${x} 131 l-3 4 l3 4 l3 -4Z" fill="#e8c15a"/>`).join('')
      : ag >= 2 && a.style !== 'punk' ? `<circle cx="64" cy="122" r="2.2" fill="#f2f2f2"/><circle cx="136" cy="122" r="2.2" fill="#f2f2f2"/>` : '';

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
      ${head}${marks}${makeup}${brows}${eye(84, true)}${eye(116, false)}${nose}${blush}${lips}${mouth}
      ${sides}${bangs}${shine}${ear}${glasses}${over}
    </g>
  </svg>`;
}
