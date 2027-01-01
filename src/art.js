// Original placeholder illustrations and icons. A real photo replaces an
// illustration when a file with the slot's name is put in public/images/.
import fs from 'node:fs';
import path from 'node:path';
import { esc } from './text.js';

const dir = path.resolve('public/images');
export function imageFor(slot) {
  for (const ext of ['webp', 'jpg', 'jpeg', 'png', 'svg']) {
    if (fs.existsSync(path.join(dir, `${slot}.${ext}`))) return `/images/${slot}.${ext}`;
  }
  return null;
}
export function pic(slot, art, alt = '') {
  const src = imageFor(slot);
  if (src) return `<img src="${src}" alt="${esc(alt)}" loading="lazy" class="ph" data-slot="${slot}">`;
  return `<span class="art" data-slot="${slot}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true"'}>${scenes[art]()}</span>`;
}

const kid = (x, y, s, { shirt = '#f6a92c', hair = '#3a2a25', skin = '#e9b48a', up = false, girl = false } = {}) => `
<g transform="translate(${x} ${y}) scale(${s})">
  ${girl ? `<circle cx="-27" cy="-4" r="11" fill="${hair}"/><circle cx="27" cy="-4" r="11" fill="${hair}"/>` : ''}
  <path d="${up ? 'M-16 42L-40 8M16 42L40 8' : 'M-17 42L-32 70M17 42L32 70'}" stroke="${skin}" stroke-width="10" stroke-linecap="round"/>
  <path d="M-11 82V112M11 82V112" stroke="${skin}" stroke-width="11" stroke-linecap="round"/>
  <path d="M-20 76H20L22 96H3L0 86L-3 96H-22Z" fill="#26407a"/>
  <path d="M-22 36Q0 24 22 36L21 80H-21Z" fill="${shirt}"/>
  <circle r="25" fill="${skin}"/><path d="M-26 -2Q-28 -29 0 -30Q28 -29 26 -2Q14 -17 0 -14Q-14 -17 -26 -2Z" fill="${hair}"/>
  <circle cx="-9" cy="1" r="2.8" fill="#333"/><circle cx="9" cy="1" r="2.8" fill="#333"/>
  <path d="M-8 9Q0 17 8 9" stroke="#a3472f" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  <path d="M-15 113h9M7 113h9" stroke="#333" stroke-width="7" stroke-linecap="round"/>
</g>`;
const cloud = (x, y, s, f = '#fff') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><circle cx="20" cy="20" r="18"/><circle cx="45" cy="12" r="22"/><circle cx="70" cy="21" r="17"/><rect x="5" y="20" width="80" height="18" rx="9"/></g>`;
const block = (x, y, c, t, z = 44) => `<rect x="${x}" y="${y}" width="${z}" height="${z}" rx="6" fill="${c}"/><rect x="${x + 5}" y="${y + 5}" width="${z - 10}" height="${z - 10}" rx="4" fill="#fff" opacity=".85"/><text x="${x + z / 2}" y="${y + z / 2 + 9}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="25" fill="${c}">${t}</text>`;
const svg = (w, h, body) => `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const blob = (fill, body, id) => svg(480, 380, `<defs><clipPath id="${id}"><path d="M60 70C130 10 260 70 340 50S470 90 440 180S480 330 400 350S120 350 70 330S10 260 40 200S10 110 60 70Z"/></clipPath></defs>
<path d="M165 12Q270 62 400 34" stroke="#f4796b" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M225 10Q290 36 365 18" stroke="#35a5e5" stroke-width="6" fill="none" stroke-linecap="round"/>
<g clip-path="url(#${id})"><rect width="480" height="380" fill="${fill}"/>${body}</g>`);
const school = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="50" width="230" height="130" fill="#f8d9a0"/><path d="M-10 52H240L225 30H5Z" fill="#d9573f"/><rect x="82" y="18" width="66" height="162" fill="#fbe6bd"/><path d="M74 20L115 -14L156 20Z" fill="#d9573f"/><circle cx="115" cy="42" r="13" fill="#fff" stroke="#26407a" stroke-width="3"/><path d="M115 35V42H120" stroke="#26407a" stroke-width="2.5" fill="none"/>
${[14, 50, 158, 194].map((a) => `<rect x="${a}" y="70" width="24" height="26" rx="3" fill="#8fd3ee"/><rect x="${a}" y="118" width="24" height="26" rx="3" fill="#8fd3ee"/>`).join('')}<path d="M98 180V132Q115 114 132 132V180Z" fill="#3c7ab5"/></g>`;
const room = (wall, floor, body) => svg(300, 190, `<rect width="300" height="190" fill="${wall}"/><rect y="130" width="300" height="60" fill="${floor}"/>${body}`);

let n = 0;
export const scenes = {
  hero1: () => svg(620, 440, `${cloud(40, 60, 1, '#ffffff55')}${cloud(470, 120, 1.1, '#ffffff55')}
    <g><path d="M310 20C410 20 440 110 400 170L350 235H270L220 170C180 110 210 20 310 20Z" fill="#f58b3c"/><path d="M310 20C350 20 360 130 335 235H285C260 130 270 20 310 20Z" fill="#ffd15c"/><path d="M275 235L285 275M345 235L335 275" stroke="#7a4a2b" stroke-width="4"/></g>
    ${kid(310, 290, 1, { up: true })}<path d="M262 325H358L348 385H272Z" fill="#b9763f"/><path d="M262 325H358M267 345H353M270 364H350" stroke="#8f5729" stroke-width="4"/>
    ${kid(130, 315, 0.95, { girl: true, shirt: '#ee5a52' })}${kid(490, 315, 0.95, { shirt: '#3aa88f', hair: '#1f1a1a', up: true })}`),
  hero2: () => svg(620, 440, `${cloud(60, 40, 1, '#ffffff66')}${school(190, 130, 1.45)}${kid(120, 300, 1, { girl: true })}<path d="M540 120C580 120 600 150 590 180C582 205 540 250 540 250S498 205 490 180C480 150 500 120 540 120Z" fill="#ee3b3b"/><circle cx="540" cy="172" r="20" fill="#fff"/>`),
  hero3: () => svg(620, 440, `${block(120, 330, '#ee5a52', 'A', 70)}${block(200, 330, '#3aa88f', 'B', 70)}${block(160, 255, '#f6a92c', 'C', 70)}${kid(360, 285, 1.1, { up: true, girl: true })}${kid(490, 285, 1.1, { shirt: '#6b8fd6' })}
    <g fill="#ffd15c"><circle cx="430" cy="90" r="36"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="426" y="30" width="8" height="16" rx="4" transform="rotate(${a} 430 90)"/>`).join('')}</g>`),
  kids: () => svg(460, 260, `${cloud(20, 20, 0.7, '#7be3f0')}${cloud(370, 30, 0.7, '#7be3f0')}<path d="M40 222L90 200H400V244H90Z" fill="#fcc419"/><path d="M40 222L62 212V232Z" fill="#333"/><rect x="388" y="200" width="18" height="44" fill="#c9ccd3"/><rect x="406" y="200" width="30" height="44" rx="8" fill="#f58b9b"/>${kid(160, 88, 1, { up: true, girl: true })}${kid(240, 100, 0.9, { girl: true, shirt: '#3aa88f' })}${kid(320, 88, 1, { up: true })}`),
  reading: () => blob('#1477d4', `${cloud(70, 90, 0.9, '#ffffff33')}${kid(240, 165, 1.45, { girl: true })}<path d="M0 290H480V380H0Z" fill="#ffdf9e"/><path d="M130 270Q185 250 240 272Q295 250 350 270V315Q295 297 240 317Q185 297 130 315Z" fill="#fff" stroke="#c6d9ea" stroke-width="3"/><path d="M240 272V317" stroke="#c6d9ea" stroke-width="3"/><circle cx="180" cy="285" r="9" fill="#ee5a52"/><rect x="285" y="276" width="20" height="16" rx="3" fill="#3aa88f"/>`, `b${++n}`),
  building: () => blob('#a9ecf5', `<rect y="290" width="480" height="90" fill="#6b7480"/><path d="M0 335H480" stroke="#fff" stroke-width="4" stroke-dasharray="26 18"/>${school(70, 110, 1)}${kid(365, 195, 1.1, { girl: true })}`, `b${++n}`),
  blocks: () => blob('#58bff0', `<rect y="300" width="480" height="80" fill="#6ab04c"/>${cloud(330, 80, 0.9)}${[[90, 260, 'P'], [90, 215, 'L'], [90, 170, 'A'], [135, 260, 'Y'], [135, 215, '1'], [180, 260, '2']].map(([x, y, t], i) => block(x, y, ['#ee5a52', '#f6a92c', '#3aa88f', '#6b8fd6'][i % 4], t)).join('')}${kid(310, 195, 1.1)}`, `b${++n}`),
  safety: () => svg(420, 380, `<rect width="420" height="380" rx="24" fill="#fff"/><path d="M0 300Q210 180 420 300V356Q420 380 396 380H24Q0 380 0 356Z" fill="#3c9ad1"/><path d="M210 50L300 82V160Q300 230 210 268Q120 230 120 160V82Z" fill="#3aa88f"/><path d="M168 158L200 190L258 124" stroke="#fff" stroke-width="17" fill="none" stroke-linecap="round" stroke-linejoin="round"/>${kid(85, 235, 0.9, { girl: true })}${kid(335, 235, 0.9)}`),
  video: () => svg(480, 290, `<rect width="480" height="290" rx="22" fill="#3b5f8c"/>${cloud(40, 40, 1, '#ffffff22')}${cloud(360, 70, 1, '#ffffff22')}${kid(150, 160, 1.1, { girl: true })}${kid(340, 160, 1.1, { up: true })}<circle cx="240" cy="145" r="36" fill="#ee3b3b"/><path d="M228 126L260 145L228 164Z" fill="#fff"/>`),
  playgroup: () => room('#eef8ff', '#b8dd8d', `<path d="M30 130A70 70 0 0 1 170 130" stroke="#ee5a52" stroke-width="12" fill="none"/><path d="M44 130A56 56 0 0 1 156 130" stroke="#ffd15c" stroke-width="12" fill="none"/><path d="M58 130A42 42 0 0 1 142 130" stroke="#58bff0" stroke-width="12" fill="none"/>${kid(205, 65, 0.85)}${block(60, 130, '#ee5a52', '1', 32)}`),
  nursery: () => room('#fff6e6', '#7cc0e8', `${block(40, 100, '#3aa88f', 'A', 36)}${block(78, 100, '#ee5a52', 'B', 36)}${block(59, 62, '#f6a92c', 'C', 36)}${kid(180, 62, 0.85, { girl: true })}<circle cx="250" cy="125" r="20" fill="#ee5a52"/>`),
  lkg: () => room('#f2f0ff', '#a8d8a0', `${kid(105, 62, 0.85, { girl: true })}${kid(195, 62, 0.85)}<path d="M135 150H165V120H135Z" fill="#f6a92c"/><circle cx="260" cy="40" r="16" fill="#ffd15c"/>`),
  ukg: () => room('#eafaf6', '#f3c98b', `${kid(150, 58, 1, { hair: '#1f1a1a' })}<rect x="40" y="128" width="220" height="14" rx="4" fill="#b9763f"/><rect x="118" y="116" width="62" height="12" rx="3" fill="#fff"/><path d="M50 34v26M50 34l18 -5v24" stroke="#ee5a52" stroke-width="4" fill="none"/>`),
  avroom: () => room('#9ccbe8', '#8c4b4b', `<rect x="85" y="25" width="130" height="72" rx="5" fill="#26407a"/><circle cx="150" cy="61" r="20" fill="#58bff0"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${18 + i * 46}" y="118" width="34" height="34" rx="9" fill="#d9573f"/><rect x="${18 + i * 46}" y="154" width="34" height="34" rx="9" fill="#b9402c"/>`).join('')}`),
  playarea: () => room('#b8f2dc', '#c98b5a', `<path d="M70 150V60H110V150M70 92H110" stroke="#f6a92c" stroke-width="9" fill="none"/><path d="M62 62L90 32L118 62Z" fill="#8e63c7"/><path d="M110 82Q150 90 185 148H215" stroke="#ee5a52" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="245" cy="140" r="20" fill="#58bff0"/>`),
  artroom: () => room('#8ae0ee', '#b98560', `${[50, 185].map((x) => `<path d="M${x} 150L${x + 30} 30L${x + 60} 150" stroke="#8f5729" stroke-width="6" fill="none"/><rect x="${x + 4}" y="48" width="52" height="58" fill="#fff"/>`).join('')}<circle cx="80" cy="72" r="13" fill="#ee5a52"/><path d="M198 94L214 66L232 94Z" fill="#3aa88f"/><ellipse cx="150" cy="158" rx="34" ry="14" fill="#8e63c7"/>`),
  dollroom: () => room('#e3b4ee', '#c792d8', `${[[75, '#b9763f'], [150, '#f58b9b'], [225, '#8f9fb5']].map(([x, c]) => `<g fill="${c}"><circle cx="${x - 15}" cy="70" r="9"/><circle cx="${x + 15}" cy="70" r="9"/><circle cx="${x}" cy="85" r="23"/><ellipse cx="${x}" cy="128" rx="25" ry="28"/></g><circle cx="${x - 8}" cy="82" r="3"/><circle cx="${x + 8}" cy="82" r="3"/><ellipse cx="${x}" cy="93" rx="7" ry="5" fill="#fff"/>`).join('')}`),
  parents: () => room('#dcefee', '#76bfb8', `${kid(110, 50, 0.95, { girl: true })}${kid(190, 60, 0.8)}`),
  partners: () => room('#dfe3ef', '#7191bf', `${kid(150, 52, 1, { shirt: '#c98545' })}<circle cx="215" cy="105" r="18" fill="#ffd15c" stroke="#d49a1c" stroke-width="4"/><text x="215" y="113" font-family="Arial" font-weight="700" font-size="21" text-anchor="middle" fill="#a87412">₹</text>`),
  guests: () => room('#e0f4f6', '#46aadc', `${kid(85, 62, 0.8)}${kid(150, 45, 1.05, { girl: true, shirt: '#8e63c7' })}${kid(215, 62, 0.8, { girl: true })}`),
  person: () => svg(200, 200, `<rect width="200" height="200" fill="#dff3f9"/><circle cx="100" cy="78" r="36" fill="#9cc6da"/><path d="M34 200Q34 128 100 128T166 200Z" fill="#9cc6da"/>`),
  article: () => room('#dff3f9', '#9ad0e6', `<path d="M70 50Q110 34 150 52Q190 34 230 50V142Q190 126 150 144Q110 126 70 142Z" fill="#fff" stroke="#1b6fba" stroke-width="4"/><path d="M150 52V144" stroke="#1b6fba" stroke-width="4"/><path d="M88 72Q110 64 132 74M88 92Q110 84 132 94M168 74Q190 64 212 72M168 94Q190 84 212 92" stroke="#9ad0e6" stroke-width="5" fill="none"/>`),
  // Original "sprout" mascot, used beside the wave dividers
  mascot: () => svg(110, 150, `<path d="M55 30V12" stroke="#4f9a3d" stroke-width="5"/><path d="M55 16Q28 18 24 0Q48 -4 55 16Z" fill="#74bf4b"/><path d="M55 16Q82 18 86 0Q62 -4 55 16Z" fill="#8ed062"/><path d="M34 94L14 76M76 94L96 72" stroke="#f6a92c" stroke-width="9" stroke-linecap="round"/><path d="M43 124V142M67 124V142" stroke="#26407a" stroke-width="10" stroke-linecap="round"/><rect x="32" y="80" width="46" height="50" rx="18" fill="#3c7ab5"/><circle cx="55" cy="58" r="31" fill="#ffe0a8"/><circle cx="44" cy="55" r="4" fill="#333"/><circle cx="66" cy="55" r="4" fill="#333"/><circle cx="36" cy="66" r="5" fill="#f9a78f"/><circle cx="74" cy="66" r="5" fill="#f9a78f"/><path d="M46 68Q55 77 64 68" stroke="#a3472f" stroke-width="3" fill="none" stroke-linecap="round"/>`),
  grass: () => `<svg viewBox="0 0 1440 46" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 46V26${Array.from({ length: 120 }, (_, i) => `L${i * 12 + 6} ${6 + (i * 7) % 16}L${i * 12 + 12} 28`).join('')}V46Z" fill="#4c9a0c"/></svg>`,
};

const P = {
  pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  file: '<path d="M6 3h8l4 4v14H6z"/><path d="M9 11h6M9 15h6M9 7h2"/>',
  people: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M2 20c0-4 2.5-6 6-6s6 2 6 6M13 14.600c5-1.8 9 .4 9 5.4"/>',
  chat: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19z"/><path d="M9 9.500h6M9 13h4"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.500a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  puzzle: '<path d="M4 8h4a2.2 2.2 0 1 1 4 0h4v4a2.2 2.2 0 1 1 0 4v4H4z"/>',
  apple: '<path d="M12 8c-3-2-7-.5-7 4.500S8.5 21 12 20c3.5 1 7-2.5 7-7.500S15 6 12 8z"/><path d="M12 8c0-2 1-4 3-5"/>',
  heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',
  book: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>',
  pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
  screen: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  robot: '<rect x="5" y="8" width="14" height="11" rx="2"/><path d="M12 8V4M2 12v3M22 12v3M9 16h6"/><circle cx="9" cy="12.5" r="1"/><circle cx="15" cy="12.5" r="1"/>',
  leaf: '<path d="M12 21v-9M12 14C6 14 4 10 4 6c5 0 8 2 8 8zM12 12c0-5 3-7 8-7 0 4-2 7-8 7z"/>',
  home: '<path d="M3 11l9-7 9 7M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  star: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.500l6.3-.8z"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16V5"/>',
  tools: '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.600l2.1 2.100M16.3 16.300l2.1 2.100M18.4 5.600l-2.1 2.100M7.7 16.300l-2.1 2.1"/>',
  bulb: '<path d="M9 18h6M10 21h4M8 15a6 6 0 1 1 8 0c-.7.7-1 1.5-1 3H9c0-1.5-.3-2.3-1-3z"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  play: '<path d="M8 5l11 7-11 7z" fill="currentColor"/>',
  facebook: '<path d="M14 21v-8h3l.5-3.500H14V7.500c0-1 .5-1.8 2-1.800h1.700V2.600C14 2 10.5 3 10.5 7v2.500H7.500V13h3v8z" fill="currentColor" stroke="none"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="16.5" cy="7.5" r=".6"/>',
  youtube: '<rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" stroke="none"/><path d="M10 9l5 3-5 3z" fill="#fff" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
};
export const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name]}</svg>`;
