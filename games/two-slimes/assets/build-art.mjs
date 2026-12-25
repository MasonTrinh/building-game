// Draws the cover and the world map as SVG: node games/two-slimes/assets/build-art.mjs
import {writeFileSync} from 'node:fs';

const INK = '#2c2a3a', FONT = 'font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"';
for (const [name, draw] of Object.entries({cover, map})) writeFileSync(new URL(`./${name}.svg`, import.meta.url), draw() + '\n');

function cover() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice"><defs>
  <linearGradient id="sky" x2="0" y2="1"><stop stop-color="#3b3468"/><stop offset="1" stop-color="#f0b48f"/></linearGradient>
  <linearGradient id="fall" x2="0" y2="1"><stop stop-color="#dff4f6"/><stop offset="1" stop-color="#79bccb"/></linearGradient>
  <linearGradient id="cloak" x2="1" y2="1"><stop stop-color="#7a55a0"/><stop offset="1" stop-color="#2d1d45"/></linearGradient>
  ${jelly('cam', '#ffc27a', '#f0761c', '#a8390c')}${jelly('lam', '#a5ecf5', '#24a5c4', '#0b5574')}${jelly('glass', '#f3fbff', '#a9c3d0', '#6f8d9e')}
  <radialGradient id="glow"><stop stop-color="#fff6d8"/><stop offset=".35" stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="800" fill="url(#sky)"/>
  <path d="M0 170Q180 90 330 150T640 130V640H0ZM960 130Q1130 80 1290 150T1600 120V640H960Z" fill="#5b4a66"/><path d="M0 330Q160 260 300 330T600 300V640H0ZM1000 300Q1160 250 1300 330T1600 290V640H1000Z" fill="#48394f"/>
  <rect x="640" y="60" width="320" height="580" fill="url(#fall)"/><g stroke="#fff" stroke-width="9" opacity=".55" stroke-linecap="round"><path d="M690 90V600M752 60V560M815 90V620M880 60V540M925 110V600"/></g>
  <path d="M0 610Q400 560 800 610T1600 600V800H0Z" fill="#5e6b4a"/><path d="M0 690Q420 640 800 690T1600 680V800H0Z" fill="#475339"/>
  <circle cx="800" cy="430" r="250" fill="url(#glow)"/>
  <path d="M800 235C730 235 712 300 716 350C704 460 660 560 640 650H960C940 560 896 460 884 350C888 300 870 235 800 235Z" fill="url(#cloak)"/>
  <ellipse cx="800" cy="318" rx="52" ry="62" fill="#1c1230"/><ellipse cx="782" cy="318" rx="8" ry="11" fill="#ffe9a8"/><ellipse cx="818" cy="318" rx="8" ry="11" fill="#ffe9a8"/>
  <path d="M905 640L895 250" stroke="#4d3020" stroke-width="13" stroke-linecap="round"/><circle cx="894" cy="238" r="20" fill="#e0a63a"/>
  ${slime(300, 650, 1.05, 'glass', true)}${slime(1310, 645, .9, 'glass', true)}
  ${slime(500, 720, 1.75, 'cam')}${slime(1105, 722, 1.6, 'lam')}</svg>`;
}

function map() {
  const place = (x, y, name, sub, side = 1) => `<g ${FONT} text-anchor="${side > 0 ? 'start' : 'end'}"><text x="${x + side * 72}" y="${y - 2}" font-size="27" font-weight="700" fill="${INK}">${name}</text><text x="${x + side * 72}" y="${y + 26}" font-size="20" fill="#5b5568">${sub}</text></g>`;
  const house = (x, y, roof) => `<path d="M${x - 17} ${y}v-20h34v20Z" fill="#f7ead0" stroke="${INK}" stroke-width="3"/><path d="M${x - 29} ${y - 18}Q${x} ${y - 58} ${x + 29} ${y - 18}Z" fill="${roof}" stroke="${INK}" stroke-width="3"/>`;
  const tree = (x, y) => `<path d="M${x} ${y}v-22" stroke="#6b442b" stroke-width="7"/><ellipse cx="${x}" cy="${y - 36}" rx="24" ry="19" fill="#2f5d52" stroke="${INK}" stroke-width="3"/>`;
  const stone = (x, y, s) => `<rect x="${x - 20 * s}" y="${y - 12 * s}" width="${40 * s}" height="${24 * s}" rx="9" fill="#a39aa8" stroke="${INK}" stroke-width="3"/>`;
  const number = (x, y, n) => `<circle cx="${x}" cy="${y}" r="19" fill="${INK}"/><text x="${x}" y="${y + 7}" ${FONT} font-size="20" font-weight="700" fill="#fff" text-anchor="middle">${n}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1120"><rect width="1200" height="1120" fill="#efe4c8"/>
  <path d="M0 0H1200V170Q980 110 800 170T420 150T0 190Z" fill="#dccfae"/><g fill="#cbbd9c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M90 170L170 60 250 170ZM210 170L275 85 340 170ZM960 165L1040 50 1120 165Z"/></g>
  <path d="M610 60C560 170 700 230 640 330S470 450 560 560 760 660 680 770 520 880 600 1000" fill="none" stroke="#4b8fa5" stroke-width="46" stroke-linecap="round"/><path d="M610 60C560 170 700 230 640 330S470 450 560 560 760 660 680 770 520 880 600 1000" fill="none" stroke="#8fd0de" stroke-width="34" stroke-linecap="round"/>
  <path d="M520 205C450 270 760 300 760 390S400 470 380 560 800 600 850 700 480 800 420 890 560 985 660 1010" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="3 15" stroke-linecap="round"/>
  ${house(500, 190, '#d0643f')}${house(450, 215, '#d0643f')}${house(552, 225, '#d0643f')}${number(400, 180, 1)}${place(415, 200, 'Brimwell', 'Không thiếu gì cả', -1)}
  ${number(735, 295, 2)}${place(700, 300, 'Softwater River', 'Nơi học hút và trả')}
  ${stone(330, 520, 1)}${stone(390, 480, .8)}${stone(300, 465, .7)}${stone(365, 560, .9)}${number(170, 410, 3)}${place(135, 415, 'Driftstone Gorge', 'Mất sức nặng')}
  ${tree(830, 640)}${tree(880, 660)}${tree(860, 610)}${tree(925, 630)}${number(970, 700, 4)}${place(930, 700, 'Lantern Wood', 'Mất ánh sáng')}
  <path d="M392 905v-46h64v46Z" fill="#f7ead0" stroke="${INK}" stroke-width="3"/><path d="M380 862L424 822 468 862Z" fill="#8a6bb0" stroke="${INK}" stroke-width="3"/><path d="M424 872v22M413 883h22" stroke="${INK}" stroke-width="5"/>${number(335, 870, 5)}${place(350, 885, 'Hushed Clinic', 'Mất tiếng', -1)}
  ${house(680, 1020, '#7f97a8')}${house(735, 1045, '#7f97a8')}${house(630, 1050, '#7f97a8')}${number(800, 1010, 6)}${place(765, 1015, 'Lastwater &amp; Stillfall', 'Mất mọi thứ')}
  </svg>`;
}

function slime(x, y, s, id, isSick) {
  const eye = side => isSick ? `<path d="M${side * 24 - 9}-62h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` : `<ellipse cx="${side * 24}" cy="-66" rx="13" ry="16" fill="#fff"/><circle cx="${side * 22}" cy="-64" r="8" fill="${INK}"/><circle cx="${side * 22 + 3}" cy="-68" r="2.6" fill="#fff"/>`;
  return `<g transform="translate(${x},${y}) scale(${s})"><ellipse rx="92" ry="14" fill="#1d1a2a" opacity=".3"/><path d="M-88-6C-92-46-62-62-48-88-36-114 36-114 48-88 62-62 92-46 88-6 84 8-84 8-88-6Z" fill="url(#${id})"/><path d="M-40-90Q-22-104-2-104" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".75"/>${eye(-1)}${eye(1)}</g>`;
}

function jelly(id, light, middle, dark) { return `<radialGradient id="${id}" cx=".38" cy=".25" r=".85"><stop stop-color="${light}"/><stop offset=".45" stop-color="${middle}"/><stop offset="1" stop-color="${dark}"/></radialGradient>`; }
