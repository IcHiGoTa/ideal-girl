// Лёгкие спокойные иллюстрации к важным моментам. Всё рисуется SVG — без картинок.
let sid = 0;

/** Пара: она (с длинными волосами) и он. x — центр, s — масштаб. */
function couple(x: number, y: number, s = 1, her = '#ff8fb5', him = '#5a7fd0', hair = '#3b2417') {
  const p = (dx: number, dy: number) => `${x + dx * s} ${y + dy * s}`;
  return `<g>
    <path d="M${p(-30, 0)} Q${p(-30, -38)} ${p(-18, -40)} L${p(-6, -40)} Q${p(4, -38)} ${p(4, 0)}Z" fill="${her}"/>
    <path d="M${p(-25, -44)} Q${p(-26, -70)} ${p(-12, -70)} Q${p(2, -70)} ${p(1, -44)} L${p(2, -26)} L${p(-27, -26)}Z" fill="${hair}"/>
    <circle cx="${x - 12 * s}" cy="${y - 54 * s}" r="${11 * s}" fill="#f6d6c2"/>
    <path d="M${p(6, 0)} Q${p(6, -42)} ${p(20, -44)} L${p(32, -44)} Q${p(44, -42)} ${p(44, 0)}Z" fill="${him}"/>
    <circle cx="${x + 26 * s}" cy="${y - 58 * s}" r="${12 * s}" fill="#efc9ab"/>
    <path d="M${p(14, -62)} Q${p(26, -76)} ${p(38, -62)} Q${p(26, -68)} ${p(14, -62)}Z" fill="#2a1c12"/>
    <path d="M${p(0, -30)} Q${p(6, -26)} ${p(10, -30)}" stroke="#f6d6c2" stroke-width="${4 * s}" fill="none" stroke-linecap="round"/>
  </g>`;
}
const heart = (x: number, y: number, s: number, c = '#ff6fae', o = 1) =>
  `<path d="M${x} ${y + 6 * s} C${x - 12 * s} ${y - 4 * s} ${x - 6 * s} ${y - 14 * s} ${x} ${y - 6 * s} C${x + 6 * s} ${y - 14 * s} ${x + 12 * s} ${y - 4 * s} ${x} ${y + 6 * s}Z" fill="${c}" opacity="${o}"/>`;
const stars = (n: number, h = 90) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 73) % 360}" cy="${(i * 37) % h + 6}" r="${(i % 3) * 0.5 + 0.8}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`).join('');

function frame(c1: string, c2: string, body: string) {
  const id = 'sc' + (++sid);
  return `<div class="scene"><svg viewBox="0 0 360 170" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
    <clipPath id="c${id}"><rect width="360" height="170" rx="18"/></clipPath></defs>
    <g clip-path="url(#c${id})"><rect width="360" height="170" fill="url(#${id})"/>${body}</g></svg></div>`;
}

const SCENES: Record<string, () => string> = {
  meet: () => frame('#ffcf9e', '#ff8fb5', `<circle cx="280" cy="70" r="30" fill="#fff3c4" opacity=".85"/>
    <path d="M0 140 Q90 120 180 138 T360 132 V170 H0Z" fill="#7bb07a"/><rect x="30" y="80" width="8" height="60" fill="#6b4a3a"/><circle cx="34" cy="74" r="26" fill="#5f9a62"/>
    <rect x="120" y="128" width="120" height="6" rx="3" fill="#6b4a3a"/><rect x="128" y="134" width="5" height="14" fill="#6b4a3a"/><rect x="228" y="134" width="5" height="14" fill="#6b4a3a"/>
    ${couple(178, 132, 0.9)}${heart(180, 40, 1.2, '#fff', .8)}`),
  date: () => frame('#4a2a3a', '#7a4256', `<rect x="20" y="18" width="130" height="80" rx="8" fill="#2a1a2a"/>${Array.from({ length: 14 }, (_, i) => `<circle cx="${32 + (i * 23) % 110}" cy="${30 + (i * 17) % 60}" r="2" fill="#ffd27a" opacity=".8"/>`).join('')}
    <rect x="120" y="120" width="160" height="10" rx="4" fill="#d9b48a"/><rect x="195" y="130" width="10" height="40" fill="#a3825e"/>
    <path d="M160 104 h22 v14 q-11 8 -22 0z" fill="#fff"/><path d="M222 104 h22 v14 q-11 8 -22 0z" fill="#fff"/>
    <path d="M170 98 q-4 -8 2 -14 M232 98 q4 -8 -2 -14" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/>${heart(202, 70, 1.4)}`),
  cinema: () => frame('#14102a', '#2a1f45', `<rect x="40" y="16" width="280" height="80" rx="6" fill="#cfe3ff" opacity=".9"/>
    <path d="M180 170 L40 96 L320 96Z" fill="#cfe3ff" opacity=".08"/>
    <circle cx="150" cy="138" r="16" fill="#0c0918"/><circle cx="196" cy="134" r="17" fill="#0c0918"/><path d="M136 150 Q136 128 150 126 L162 126 L162 170 L136 170Z" fill="#0c0918"/>
    <path d="M180 170 V126 Q196 120 212 126 V170Z" fill="#0c0918"/><path d="M250 136 l22 0 l-4 30 l-14 0z" fill="#e24b4b"/>${[0, 1, 2, 3].map(i => `<circle cx="${254 + i * 5}" cy="134" r="4" fill="#fff6d8"/>`).join('')}`),
  friends: () => frame('#3a2450', '#5a3a6a', `${Array.from({ length: 9 }, (_, i) => `<circle cx="${20 + i * 40}" cy="${20 + (i % 2) * 8}" r="4" fill="${['#ffd166', '#ff6fae', '#7cc4ff'][i % 3]}"/>`).join('')}
    <path d="M0 18 Q180 40 360 18" stroke="#ffffff55" fill="none"/>${couple(180, 160, 1)}
    ${[60, 100, 260, 300].map((x, i) => `<circle cx="${x}" cy="${100 + (i % 2) * 6}" r="14" fill="#f2cdb0"/><path d="M${x - 20} 170 Q${x - 20} 118 ${x} 116 Q${x + 20} 118 ${x + 20} 170Z" fill="${['#7cc4ff', '#ffd166', '#5fd39a', '#c08bff'][i]}"/>`).join('')}`),
  parents: () => frame('#5a3a2a', '#8a5a3a', `<rect x="60" y="112" width="240" height="12" rx="4" fill="#f3e6d3"/>
    ${[90, 150, 210, 270].map((x, i) => `<circle cx="${x}" cy="${84}" r="13" fill="${i === 3 ? '#d9b49a' : '#f2cdb0'}"/><path d="M${x - 18} 112 Q${x - 18} 98 ${x} 97 Q${x + 18} 98 ${x + 18} 112Z" fill="${['#ff8fb5', '#5a7fd0', '#a0826d', '#6d7a8a'][i]}"/>`).join('')}
    ${[160, 200].map(x => `<rect x="${x}" y="92" width="5" height="20" fill="#fff"/><path d="M${x + 2.5} 84 q-4 4 0 8 q4 -4 0 -8z" fill="#ffd166"/>`).join('')}
    <circle cx="180" cy="40" r="22" fill="#ffd166" opacity=".25"/>`),
  trip: () => frame('#8fd3ff', '#ffe4b8', `<circle cx="80" cy="50" r="24" fill="#fff3c4"/><path d="M0 100 Q90 92 180 100 T360 98 V130 H0Z" fill="#3fa3d9"/>
    <path d="M0 112 Q60 106 120 112 T240 112 T360 112" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/><path d="M0 128 Q180 118 360 130 V170 H0Z" fill="#f3d9a8"/>
    ${couple(230, 160, 0.9)}<path d="M300 130 L304 90 M304 90 q-16 -4 -24 6 M304 90 q14 -8 24 0 M304 90 q-2 -14 8 -20" stroke="#4a8a4a" stroke-width="4" fill="none"/>`),
  cook: () => frame('#ffe9d6', '#f5c6a5', `<rect x="0" y="118" width="360" height="52" fill="#c98f6a"/><rect x="140" y="92" width="80" height="30" rx="6" fill="#555"/>
    <rect x="216" y="100" width="40" height="6" rx="3" fill="#333"/>${heart(180, 70, 1.3, '#fff', .9)}<path d="M160 88 q-6 -10 2 -18 M200 88 q6 -10 -2 -18" stroke="#fff" stroke-width="3" fill="none"/>
    ${[50, 70, 90].map(x => `<circle cx="${x}" cy="${130 + (x % 20)}" r="3" fill="#fff" opacity=".7"/>`).join('')}`),
  home: () => frame('#1d1a3a', '#3a2f5a', `${stars(30)}<circle cx="300" cy="36" r="16" fill="#fff3c4"/>
    <path d="M100 170 V96 L180 50 L260 96 V170Z" fill="#6b4a5a"/><path d="M90 100 L180 44 L270 100" stroke="#8a5a6a" stroke-width="8" fill="none"/>
    <rect x="150" y="104" width="60" height="44" rx="4" fill="#ffd27a"/>${couple(182, 148, 0.55, '#ff6fae', '#4a6fc0', '#2a1a12')}`),
  rain: () => frame('#5a6a80', '#8a9ab0', `${Array.from({ length: 40 }, (_, i) => `<path d="M${(i * 41) % 360} ${(i * 23) % 150} l-4 12" stroke="#dfe8f5" stroke-width="1.5" opacity=".6"/>`).join('')}
    <path d="M120 70 Q180 20 240 70Z" fill="#ff6fae"/><path d="M180 70 V100" stroke="#333" stroke-width="3"/>${couple(170, 168, 0.9)}`),
  future: () => frame('#0f1230', '#2a2050', `${stars(50, 110)}<path d="M40 30 l60 30" stroke="#fff" stroke-width="2" opacity=".7"/>
    <path d="M0 150 Q180 130 360 150 V170 H0Z" fill="#1a3a2a"/><rect x="110" y="140" width="140" height="10" rx="4" fill="#c25a7a"/>${couple(180, 146, 0.8)}`),
  ring: () => frame('#3a1a2a', '#5a2a3a', `<rect x="130" y="92" width="100" height="56" rx="8" fill="#7a2240"/><path d="M130 92 Q180 40 230 92Z" fill="#8a2a4a"/>
    <ellipse cx="180" cy="100" rx="22" ry="12" fill="none" stroke="#ffd166" stroke-width="5"/><path d="M180 80 l8 -10 l-8 -8 l-8 8z" fill="#cfefff"/>
    ${[[150, 60], [214, 56], [196, 40], [160, 40]].map(([x, y]) => `<path d="M${x} ${y} l2 6 l6 2 l-6 2 l-2 6 l-2 -6 l-6 -2 l6 -2z" fill="#fff"/>`).join('')}`),
  proposal: () => frame('#ff9e8a', '#7a4a8a', `<circle cx="180" cy="120" r="50" fill="#ffd28a" opacity=".6"/><path d="M0 150 H360 V170 H0Z" fill="#3a2a4a"/>
    <circle cx="150" cy="78" r="12" fill="#f6d6c2"/><path d="M134 80 Q132 60 150 58 Q168 60 166 80 L168 96 L132 96Z" fill="#3b2417"/><path d="M134 150 Q134 92 150 90 Q166 92 166 150Z" fill="#ff8fb5"/>
    <circle cx="214" cy="104" r="12" fill="#efc9ab"/><path d="M200 150 L202 116 Q214 112 226 116 L232 132 L248 136 L248 150Z" fill="#5a7fd0"/><circle cx="188" cy="118" r="4" fill="none" stroke="#ffd166" stroke-width="2"/>
    ${heart(180, 40, 1.2, '#fff', .85)}${heart(120, 30, .7, '#fff', .6)}${heart(246, 50, .8, '#fff', .6)}`),
  wedding: () => frame('#fff0f6', '#ffd6e6', `<path d="M100 170 V80 Q180 0 260 80 V170" stroke="#f3a5c5" stroke-width="10" fill="none"/>
    ${Array.from({ length: 14 }, (_, i) => `<circle cx="${100 + (i < 7 ? 0 : 160) + (i % 2 ? 6 : -6)}" cy="${160 - (i % 7) * 12}" r="6" fill="${['#ff8fb5', '#fff', '#ffd166'][i % 3]}"/>`).join('')}
    ${couple(180, 168, 1, '#ffffff', '#2c3a55')}${Array.from({ length: 12 }, (_, i) => `<ellipse cx="${(i * 47) % 360}" cy="${(i * 29) % 120}" rx="3" ry="2" fill="#ff8fb5" opacity=".7"/>`).join('')}`),
  dream: () => frame('#0f1640', '#4a2a6a', `${stars(60, 150)}<path d="M60 30 l120 60" stroke="#fff" stroke-width="3" opacity=".8" stroke-linecap="round"/><circle cx="180" cy="90" r="5" fill="#fff"/>
    <path d="M0 160 Q180 140 360 160 V170 H0Z" fill="#1a1a3a"/>${couple(260, 160, 0.6, '#ff8fb5', '#5a7fd0', '#2a1a12')}`),
  bday: () => frame('#ffe0ef', '#ffc2dd', `${Array.from({ length: 30 }, (_, i) => `<rect x="${(i * 37) % 360}" y="${(i * 19) % 90}" width="4" height="8" fill="${['#ff6fae', '#7cc4ff', '#ffd166', '#5fd39a'][i % 4]}" transform="rotate(${i * 25} ${(i * 37) % 360} ${(i * 19) % 90})"/>`).join('')}
    <rect x="120" y="100" width="120" height="50" rx="8" fill="#fff"/><rect x="120" y="100" width="120" height="14" rx="6" fill="#ff8fb5"/>
    ${[145, 165, 185, 205].map(x => `<rect x="${x}" y="80" width="5" height="20" fill="#7cc4ff"/><path d="M${x + 2.5} 70 q-5 5 0 10 q5 -5 0 -10z" fill="#ffd166"/>`).join('')}`),
  hospital: () => frame('#dff0ff', '#bfd9f0', `<rect x="40" y="30" width="60" height="60" rx="8" fill="#fff"/><path d="M62 40 h16 v14 h14 v16 h-14 v14 h-16 v-14 h-14 v-16 h14z" fill="#e24b4b"/>
    <rect x="140" y="36" width="180" height="70" rx="8" fill="#1d2a3a"/><path d="M150 72 h40 l8 -20 l10 40 l10 -30 l8 10 h84" stroke="#5fd39a" stroke-width="3" fill="none"/>
    <rect x="60" y="120" width="240" height="20" rx="6" fill="#fff"/><circle cx="90" cy="114" r="12" fill="#f6d6c2"/>`),
  silence: () => frame('#3a3a4a', '#5a5a6a', `<rect x="140" y="20" width="80" height="140" rx="12" fill="#1a1a22"/><rect x="146" y="32" width="68" height="112" rx="4" fill="#2a2a36"/>
    <rect x="154" y="50" width="44" height="14" rx="7" fill="#4a4a5a"/><text x="168" y="61" fill="#aaa" font-size="12">...</text>
    <circle cx="80" cy="80" r="30" fill="none" stroke="#aaa" stroke-width="3"/><path d="M80 80 V60 M80 80 L94 88" stroke="#aaa" stroke-width="3"/><text x="250" y="90" fill="#ccc" font-size="30">?</text>`),
  broken: () => frame('#2a1a2a', '#4a2a3a', `<path d="M180 140 C130 110 130 60 170 60 L184 84 L172 100 L186 120 Z" fill="#c2405a"/>
    <path d="M190 140 C240 110 240 60 200 60 L192 82 L204 98 L190 120 Z" fill="#c2405a" transform="translate(6 4) rotate(6 200 100)"/>
    ${Array.from({ length: 20 }, (_, i) => `<path d="M${(i * 41) % 360} ${(i * 23) % 150} l-3 10" stroke="#9ab" stroke-width="1.2" opacity=".5"/>`).join('')}`),
  father: () => frame('#4a3a3a', '#6a5050', `<rect x="130" y="40" width="100" height="130" rx="4" fill="#7a5a4a"/><circle cx="210" cy="110" r="4" fill="#ffd166"/>
    <circle cx="180" cy="74" r="16" fill="#d9b49a"/><path d="M164 70 h32" stroke="#555" stroke-width="3"/><path d="M152 170 Q152 96 180 94 Q208 96 208 170Z" fill="#3a4a5a"/>
    <path d="M168 66 l8 3 M192 66 l-8 3" stroke="#333" stroke-width="2.5"/>${couple(300, 168, 0.6)}`),
};

export const scene = (id: string) => (SCENES[id] ? SCENES[id]() : '');

/** Какая картинка у задания этапа */
export const TASK_SCENE: Record<string, string> = {
  chat: 'meet', firstdate: 'date', smallgift: 'bday', cinema: 'cinema', hobby: 'meet', friends: 'friends',
  parents: 'parents', trip: 'trip', cook: 'cook', movein: 'home', fight: 'rain', future: 'future',
  ring: 'ring', proposal: 'proposal', wedding: 'wedding',
};
export const STAGE_SCENE = ['meet', 'date', 'home', 'future', 'ring', 'wedding'];
