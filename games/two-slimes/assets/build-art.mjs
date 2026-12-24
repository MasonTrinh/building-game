// Draws every picture of two-slimes as SVG: node games/two-slimes/assets/build-art.mjs
import {writeFileSync} from 'node:fs';

const INK = '#33263f', CAM = ['#f07a4f', '#b8431f'], LAM = ['#35a7bb', '#12616f'];
const W = 1200, H = 560;

const SCENES = {cover, 'how-it-works': howItWorks, 'scene-garden': garden, 'scene-pond': pond, 'scene-cave': cave, 'scene-hill': hill, 'scene-belly': belly, 'scene-ending': ending};
for (const [name, draw] of Object.entries(SCENES)) writeFileSync(new URL(`./${name}.svg`, import.meta.url), draw() + '\n');

function cover() {
  return svg('#cfe3d6', [
    hills('#b9d5c5', 430), hills('#9fc4ae', 500, 90), sun(960, 130, 64, '#fff3b8'),
    ground(0, 470, W), plant(110, 470, 1.5), plant(1090, 470, 1.2),
    mushroom(270, 470, 1.9), stone(930, 470, 1.9), snail(1010, 470, 1.1),
    slime(600, 474, 5.6, CAM, {see: .8, top: 'mushroom', inside: slime(0, -2, .56, LAM, {top: 'shell', dir: -1})})
  ]);
}

function howItWorks() {
  const panel = (i, title, body) => `<g transform="translate(${20 + i * 392},20)"><rect width="376" height="520" rx="16" fill="#e4efe6"/><rect y="400" width="376" height="16" fill="#7fae5b"/><path d="M0 414H376V504a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16Z" fill="#4a3a57"/>${body}${text(188, 456, title, 25, '#fff', 700)}</g>`;
  return svg('#f4efe2', [
    panel(0, '1. Nuốt vật', slime(120, 402, 2.6, CAM, {mouth: true}) + mushroom(222, 402, 1.5) + arrow(230, 340, 190, 340) + slime(290, 200, 2, CAM, {top: 'mushroom', holds: mushroom(0, -3, .75)}) + text(290, 240, 'nhảy cao hơn', 19)),
    panel(1, '2. Nuốt bạn', slime(120, 402, 2.7, CAM, {top: 'mushroom', mouth: true}) + slime(268, 402, 2, LAM, {top: 'shell', dir: -1}) + arrow(222, 300, 160, 300)),
    panel(2, '3. Con trong bắn chiêu', `<rect x="334" y="70" width="42" height="330" fill="#4a3a57"/>` + trail(70, 240, 245, 240) + slime(286, 272, 2.7, CAM, {see: .75, top: 'mushroom', inside: slime(0, -2, .56, LAM, {top: 'shell'})}) + text(150, 335, 'Cam chọn chỗ đứng', 19) + text(150, 363, 'Lam chọn hướng bắn', 19))
  ]);
}

function garden() {
  const floor = (y, broken) => `<rect y="${y}" width="${W}" height="34" fill="#4a3a57"/><rect y="${y}" width="${W}" height="9" fill="#7fae5b"/>` + (broken ? `<rect x="520" y="${y - 3}" width="170" height="42" fill="#cfe3d6"/>` + chips(605, y + 10) : cracked(520, y, 170));
  return svg('#cfe3d6', [
    hills('#bfd8ca', 520), floor(170, true), floor(320, true), floor(470, false),
    plant(90, 170, .9), plant(1040, 320, 1), mushroom(220, 320, 1.2), stone(980, 170, 1.2), plant(300, 470, .8),
    speed(605, 120, 330), slime(605, 462, 3.1, CAM, {see: .75, top: 'stone', inside: slime(0, -2, .56, LAM, {top: 'mushroom'})}),
    label(770, 400, 'Lam nảy lên, Cam đè xuống', 'Mỗi cú dập xuyên một tầng sàn')
  ]);
}

function pond() {
  return svg('#1d3448', [
    ...[[90, 70], [300, 40], [520, 90], [1010, 60], [1130, 130]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#dff1ff"/>`),
    `<circle cx="600" cy="300" r="245" fill="#f7dc7a" opacity=".16"/><circle cx="600" cy="300" r="165" fill="#f7dc7a" opacity=".22"/>`,
    `<rect y="380" width="${W}" height="180" fill="#16506a"/><path d="M0 380q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#5fb0c4" stroke-width="5"/>`,
    lily(210, 384, false), lily(400, 384, true), lily(800, 384, true), lily(1010, 384, false),
    slime(600, 402, 3.5, CAM, {see: .72, top: 'puffer', inside: slime(0, -2, .56, LAM, {top: 'light', dir: -1})}),
    label(60, 460, 'Sen chỉ nở khi có đèn', 'Cam chèo, Lam giữ cho đom đóm đừng tắt', '#fff')
  ]);
}

function cave() {
  const half = (x, body) => `<svg x="${x}" width="596" height="${H}" viewBox="0 0 596 ${H}">${body}</svg>`;
  const rock = 'M0 0H596V70L520 130 460 90 380 160 300 100 200 150 120 95 0 140Z', floor = 'M0 560V450L110 430 190 470H290V560ZM400 560V470L500 440 596 460V560Z';
  const pair = slime(250, 125, 2.4, CAM, {see: .75, top: 'shell', inside: slime(0, -2, .56, LAM, {top: 'bat'})});
  const flip = `<g transform="translate(0,270) scale(1,-1)">${pair}</g>`;
  return svg('#f4efe2', [
    half(0, `<rect width="596" height="${H}" fill="#17121f"/>${flip}<path d="M0 450L110 430 190 470H290" fill="none" stroke="#2c2338" stroke-width="4"/>${text(298, 330, 'Cam thấy: tối om', 27, '#fff', 700)}`),
    half(604, `<rect width="596" height="${H}" fill="#2a2140"/><path d="${rock}${floor}" fill="#51407a" stroke="#b9a4f0" stroke-width="4"/>${[70, 130, 190, 250].map((r, i) => `<circle cx="250" cy="185" r="${r}" fill="none" stroke="#b9a4f0" stroke-width="3" opacity="${.8 - i * .17}"/>`).join('')}${flip}<path d="M345 370V440M329 422L345 440 361 422" fill="none" stroke="#ffd36b" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${text(298, 330, 'Lam thấy: hố ở bên phải', 27, '#fff', 700)}`)
  ]);
}

function hill() {
  return svg('#f3cfa8', [
    sun(1010, 120, 58, '#fff3d6'), hills('#e6b48b', 470), wind(330, 120), wind(720, 80), wind(520, 230),
    `<path d="M0 560V360H380V560Z" fill="#4a3a57"/><rect y="360" width="380" height="14" fill="#b7a04a"/><path d="M860 560V320H1200V560Z" fill="#4a3a57"/><rect x="860" y="320" width="340" height="14" fill="#b7a04a"/>`,
    `<path d="M345 300Q600 40 830 250" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>`,
    slime(285, 362, 3.2, CAM, {top: 'chili', mouth: true, angry: true}), slime(640, 185, 2.5, LAM, {top: 'seed', angry: true, tilt: 18}),
    label(420, 440, 'Giận nhau: nuốt vào là phun ra', 'Cú phun lại thành cách qua vực')
  ]);
}

function belly() {
  const tilt = -14;
  return svg('#e3d7ee', [
    `<path d="M0 560V520L1200 220V560Z" fill="#4a3a57"/><path d="M0 520L1200 220" stroke="#7fae5b" stroke-width="16"/>`,
    `<g transform="translate(600,374) rotate(${tilt})">${slime(0, 0, 9, CAM, {see: .55, eyesUp: true})}
      <g transform="translate(0,-22)"><rect x="-120" y="-150" width="240" height="150" rx="26" fill="#fff6ea" stroke="${CAM[1]}" stroke-width="4"/>
      <rect x="-120" y="-24" width="240" height="24" rx="12" fill="#d9825f"/><rect x="-96" y="-70" width="74" height="11" rx="5" fill="#d9825f"/>
      <g transform="translate(74,-24)"><rect x="-15" y="-10" width="30" height="10" rx="3" fill="${INK}"/><path d="M0-8L-15-46" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="-16" cy="-50" r="8" fill="#d9445a"/></g>
      ${slime(8, -23, 1.35, LAM)}<circle cx="-59" cy="-81" r="11" fill="#8c8894" stroke="${INK}" stroke-width="3"/></g></g>`,
    label(40, 60, 'Bụng Cam là phòng của Lam', 'Cam leo dốc thì phòng nghiêng'),
    label(800, 440, 'Lam gạt cần', 'Cam ở ngoài phồng to ra', '#fff')
  ]);
}

function ending() {
  const half = (x, bg, body, title, sub) => `<g transform="translate(${x},0)"><rect width="596" height="${H}" fill="${bg}"/><rect y="400" width="596" height="14" fill="#7fae5b"/><rect y="412" width="596" height="148" fill="#4a3a57"/>${body}${text(298, 466, title, 28, '#fff', 700)}${text(298, 504, sub, 21, '#fff')}</g>`;
  return svg('#f4efe2', [
    half(0, '#f6dfa6', sun(298, 190, 150, '#fff3cf') + slime(298, 402, 5, ['#94908a', '#5b5953'], {}), 'Cùng giữ nút', 'Trọn vẹn như xưa, không còn Cam và Lam'),
    half(604, '#bfe0de', plant(70, 400, 1.2) + slime(205, 402, 3.2, CAM) + slime(395, 402, 3.2, LAM, {dir: -1}), 'Cùng buông nút', 'Vẫn là hai đứa, cần thì lại nuốt nhau')
  ]);
}

function slime(x, y, s, [light, dark], {see = .95, top, holds = '', inside = '', dir = 1, mouth, angry, tilt = 0, eyesUp} = {}) {
  const eyeY = inside || eyesUp ? -28 : -23, shell = top === 'shell' ? `<g transform="translate(${-dir * 15},-17)">${shellShape(10)}</g>` : '';
  const tops = {
    mushroom: `<path d="M-15-31a15 15 0 0 1 30 0Z" fill="#d9445a" stroke="${INK}" stroke-width="2"/><circle cx="-7" cy="-36" r="2.6" fill="#fff6e6"/><circle cx="3" cy="-41" r="2.8" fill="#fff6e6"/><circle cx="9" cy="-35" r="2" fill="#fff6e6"/>`,
    stone: `<path d="M-13-31L-7-42 7-41 13-31Z" fill="#8c8894" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`,
    puffer: [-2.6, -2.1, -1.57, -1.05, -.54].map(a => `<path d="M${n(Math.cos(a) * 19)} ${n(Math.sin(a) * 17 - 16)}L${n(Math.cos(a) * 28)} ${n(Math.sin(a) * 26 - 16)}" stroke="${dark}" stroke-width="3" stroke-linecap="round"/>`).join(''),
    light: `<circle cy="-41" r="9" fill="#ffe27a" opacity=".5"/><circle cy="-41" r="4.5" fill="#fff3a6"/><path d="M0-33V-38" stroke="${INK}" stroke-width="1.6"/>`,
    bat: `<path d="M-11-29L-14-43-3-33ZM11-29L14-43 3-33Z" fill="#6a5590" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    chili: `<path d="M-5-32Q-3-46 9-47 6-38 5-32Z" fill="#d62f2f" stroke="${INK}" stroke-width="2"/><path d="M8-46l5-4" stroke="#4f8a3a" stroke-width="3" stroke-linecap="round"/>`,
    seed: `<path d="M0-31V-47M0-47L-10-56M0-47L0-60M0-47L10-56" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/>`
  };
  const eye = side => `<ellipse cx="${side * 6 + dir * 3}" cy="${eyeY}" rx="4.6" ry="5.4" fill="#fff"/><circle cx="${side * 6 + dir * 4.6}" cy="${eyeY}" r="2.4" fill="${INK}"/>`;
  return `<g transform="translate(${x},${y}) scale(${s}) rotate(${tilt})">${shell}<path d="M-19 0C-24-25-12-33 0-33S24-25 19 0Z" fill="${light}" fill-opacity="${see}" stroke="${dark}" stroke-width="${n(s < 1 ? 2.4 : 3 / Math.sqrt(s))}"/>${holds}${inside}${tops[top] || ''}${eye(-1)}${eye(1)}${angry ? `<path d="M${dir * 3 - 11}${eyeY - 8}l8 4M${dir * 3 + 11} ${eyeY - 8}l-8 4" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>` : ''}${mouth ? `<ellipse cx="${dir * 8}" cy="-10" rx="7" ry="6" fill="${INK}"/>` : ''}</g>`;
}

function mushroom(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-6" y="-16" width="12" height="16" rx="4" fill="#fff6e6" stroke="${INK}" stroke-width="2.4"/><path d="M-18-13a18 18 0 0 1 36 0Z" fill="#d9445a" stroke="${INK}" stroke-width="2.4"/><circle cx="-8" cy="-19" r="3.2" fill="#fff6e6"/><circle cx="3" cy="-25" r="3.4" fill="#fff6e6"/><circle cx="10" cy="-18" r="2.6" fill="#fff6e6"/></g>`; }
function stone(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><path d="M-16 0L-18-12-8-23 8-22 17-11 15 0Z" fill="#8c8894" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-7" y="-18" width="9" height="4" fill="#b4b0bb"/></g>`; }
function snail(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})"><rect x="-18" y="-9" width="38" height="9" rx="5" fill="#e9c98a" stroke="${INK}" stroke-width="2.4"/><path d="M15-8L19-20" stroke="${INK}" stroke-width="2.4"/><g transform="translate(-3,-15)">${shellShape(12)}</g></g>`; }
function shellShape(r) { let d = ''; for (let t = 0; t < 9; t += .4) d += `${t ? 'L' : 'M'}${n(Math.cos(t) * r * t / 11)} ${n(Math.sin(t) * r * t / 11)}`; return `<circle r="${r}" fill="#c98b3c" stroke="${INK}" stroke-width="2"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.6"/>`; }
function plant(x, y, s) { return `<g transform="translate(${x},${y}) scale(${s})" fill="#5d9152"><path d="M0 0Q-8-50-48-66-34-20 0 0ZM0 0Q8-62 46-84 40-28 0 0ZM0 0Q-14-70 0-108 14-70 0 0Z"/></g>`; }
function lily(x, y, isOpen) { return `<g transform="translate(${x},${y})"><ellipse rx="76" ry="13" fill="${isOpen ? '#6fae5f' : '#2d5a4c'}"/>${isOpen ? [-34, -12, 12, 34].map(a => `<ellipse cy="-26" rx="10" ry="28" transform="rotate(${a})" fill="#f5b8cf" stroke="#b8567e" stroke-width="2"/>`).join('') : '<path d="M-12-4Q0-52 12-4Z" fill="#41506e"/>'}</g>`; }
function hills(fill, y, shift = 0) { return `<g fill="${fill}">${[0, 260, 520, 780, 1040].map((x, i) => `<ellipse cx="${x + 80 + shift}" cy="${y}" rx="190" ry="${120 + (i * 47) % 90}"/>`).join('')}</g>`; }
function sun(x, y, r, fill) { return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`; }
function ground(x, y, w) { return `<rect x="${x}" y="${y}" width="${w}" height="${H - y}" fill="#4a3a57"/><rect x="${x}" y="${y}" width="${w}" height="14" fill="#7fae5b"/>`; }
function cracked(x, y, w) { return `<rect x="${x}" y="${y}" width="${w}" height="34" fill="#8a6d86"/><path d="M${x + 20} ${y}l22 14-10 20M${x + 80} ${y}l-14 16 20 18M${x + 130} ${y}l12 18-14 16" fill="none" stroke="${INK}" stroke-width="4"/>`; }
function chips(x, y) { return [[-95, -30, 12], [98, -34, 40], [-80, 34, 70], [92, 30, 20], [-62, -58, 50], [72, -60, 8]].map(([dx, dy, a]) => `<rect x="-9" y="-7" width="18" height="14" fill="#8a6d86" transform="translate(${x + dx},${y + dy}) rotate(${a})"/>`).join(''); }
function speed(x, from, to) { return `<g stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85">${[-44, 0, 44].map((d, i) => `<path d="M${x + d} ${from + i % 2 * -46}V${to - Math.abs(d)}"/>`).join('')}</g>`; }
function trail(x1, y1, x2, y2) { return `<g stroke="#fff" stroke-width="7" stroke-linecap="round">${[-34, 0, 34].map((d, i) => `<path d="M${x1 + (i === 1 ? 0 : 40)} ${y1 + d}H${x2 - 20}"/>`).join('')}</g>`; }
function wind(x, y) { return `<path d="M${x} ${y}h150q34 0 34-22t-24-20" fill="none" stroke="#fff6e6" stroke-width="6" stroke-linecap="round"/>`; }
function arrow(x1, y1, x2, y2) { const d = Math.sign(x2 - x1); return `<path d="M${x1} ${y1}H${x2}M${x2 + -d * 14} ${y2 - 12}L${x2} ${y2}l${-d * 14} 12" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`; }
function label(x, y, title, sub, fill = INK) { return `<g>${text(x, y, title, 27, fill, 700, 'start')}${text(x, y + 34, sub, 21, fill, 400, 'start')}</g>`; }
function text(x, y, value, size, fill = INK, weight = 400, anchor = 'middle') { return `<text x="${x}" y="${y}" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${value}</text>`; }
function svg(background, parts) { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${background}"/>${parts.join('')}</svg>`; }
function n(value) { return Number(value.toFixed(1)); }
