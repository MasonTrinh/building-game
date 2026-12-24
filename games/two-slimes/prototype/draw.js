// Draws one frame. `view` holds the animated positions, `state` holds the rules state.
import {getPartner, isGateOpen, PLAYERS} from './rules.js';

export const TILE = 48;
const COLORS = {a: ['#f07a4f', '#b8431f'], b: ['#35a7bb', '#12616f']};
const INK = '#33263f';

export function drawFrame(ctx, level, state, view, time) {
  const {width, height} = level;
  ctx.save();
  ctx.clearRect(0, 0, width * TILE, height * TILE);
  ctx.translate(Math.sin(time * 90) * view.shake, Math.cos(time * 70) * view.shake);
  drawBack(ctx, width, height);
  level.tiles.forEach((row, y) => row.forEach((tile, x) => drawTile(ctx, level, state, tile, x, y)));
  for (const crate of view.crates) drawCrate(ctx, crate.x, crate.y);
  for (const item of view.items) drawItem(ctx, item.kind, (item.x + .5) * TILE, (item.y + 1) * TILE, 1);
  for (const p of PLAYERS) if (state.inside !== p) drawBody(ctx, state, view, p, time);
  for (const c of view.chips) { ctx.globalAlpha = Math.max(0, c.life); ctx.fillStyle = '#8a6d86'; ctx.fillRect(c.x * TILE, c.y * TILE, 8, 8); }
  ctx.restore();
}

function drawBack(ctx, width, height) {
  ctx.fillStyle = '#cfe3d6';
  ctx.fillRect(-9, -9, width * TILE + 18, height * TILE + 18);
  ctx.fillStyle = '#bfd8ca';
  for (let i = 0; i < width; i += 3) { ctx.beginPath(); ctx.ellipse((i + 1) * TILE, height * TILE * .72, 34, 150 + (i * 37) % 90, 0, 0, 7); ctx.fill(); }
}

function drawTile(ctx, level, state, tile, x, y) {
  const X = x * TILE, Y = y * TILE, isOpen = t => t !== undefined && !'#I%'.includes(t);
  if (tile === '#' || tile === 'I') {
    ctx.fillStyle = tile === '#' ? '#4a3a57' : '#9fcfe3';
    ctx.fillRect(X, Y, TILE + .5, TILE + .5);
    if (tile === '#') {
      ctx.fillStyle = '#58466a';
      ctx.fillRect(X + (x * 17 + y * 7) % 26 + 4, Y + (x * 11 + y * 19) % 24 + 12, 12, 6);
      if (isOpen(level.tiles[y - 1]?.[x])) { ctx.fillStyle = '#7fae5b'; ctx.fillRect(X, Y, TILE + .5, 8); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(X + 6 + i * 12, Y + 8, 5, 0, Math.PI); ctx.fill(); } }
    } else {
      ctx.strokeStyle = '#e9f8ff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + 10, Y + 24); ctx.lineTo(X + 24, Y + 10); ctx.moveTo(X + 22, Y + 34); ctx.lineTo(X + 34, Y + 22); ctx.stroke();
    }
  }
  if (tile === '%' && !state.broken.some(b => b.x === x && b.y === y)) {
    ctx.fillStyle = '#8a6d86'; ctx.fillRect(X, Y, TILE + .5, TILE);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X + 8, Y); ctx.lineTo(X + 20, Y + 18); ctx.lineTo(X + 12, Y + 30); ctx.lineTo(X + 24, Y + 48); ctx.moveTo(X + 20, Y + 18); ctx.lineTo(X + 40, Y + 26); ctx.stroke();
  }
  if (tile === 'P') { ctx.fillStyle = '#b8892f'; ctx.fillRect(X + 5, Y + TILE - 8, TILE - 10, 8); }
  if (tile === 'G' && !isGateOpen(level, state)) { ctx.fillStyle = '#b8892f'; for (let i = 0; i < 3; i++) ctx.fillRect(X + 6 + i * 14, Y, 8, TILE); }
  if (tile === 'X') {
    ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.roundRect(X + 5, Y + 4, TILE - 10, TILE - 4, [18, 18, 0, 0]); ctx.fill();
    ctx.strokeStyle = '#b8892f'; ctx.lineWidth = 4; ctx.stroke();
  }
}

function drawCrate(ctx, x, y) {
  const X = x * TILE, Y = y * TILE;
  ctx.fillStyle = '#a58a5c'; ctx.strokeStyle = '#5f4a29'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(X + 2, Y + 2, TILE - 4, TILE - 3, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(X + 10, Y + 16); ctx.lineTo(X + 26, Y + 12); ctx.moveTo(X + 20, Y + 34); ctx.lineTo(X + 38, Y + 30); ctx.stroke();
}

// x is the middle, y is the ground line.
export function drawItem(ctx, kind, x, y, scale) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.lineJoin = 'round';
  if (kind === 'stone') {
    ctx.fillStyle = '#8c8894'; path(ctx, [[-16, 0], [-18, -12], [-8, -23], [8, -22], [17, -11], [15, 0]]);
    ctx.fillStyle = '#b4b0bb'; ctx.fillRect(-7, -18, 9, 4);
  }
  if (kind === 'mushroom') {
    ctx.fillStyle = '#fff6e6'; ctx.beginPath(); ctx.roundRect(-6, -15, 12, 15, 4); ctx.fill(); ctx.stroke();
    drawCap(ctx, 0, -12, 18);
  }
  if (kind === 'snail') {
    ctx.fillStyle = '#e9c98a'; ctx.beginPath(); ctx.roundRect(-18, -9, 36, 9, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -8); ctx.lineTo(18, -18); ctx.stroke();
    drawShell(ctx, -3, -15, 12);
  }
  ctx.restore();
}

function drawBody(ctx, state, view, player, time) {
  const v = view[player], inner = state.inside, isMerged = Boolean(inner) && inner !== player, me = state[player];
  const size = (isMerged ? 1.42 : 1) * (1 + v.gulp * .25), breathe = Math.sin(time * 3 + (player === 'b' ? 2 : 0)) * .03;
  const w = 19 * size * (1 + v.squash + breathe), h = 33 * size * (1 - v.squash - breathe), x = (v.x + .5) * TILE, y = (v.y + 1) * TILE;
  const [light, dark] = COLORS[player];
  ctx.save(); ctx.translate(x, y);
  if (me.item === 'snail') drawShell(ctx, -me.dir * w * .75, -h * .55, 13 * size);
  ctx.globalAlpha = isMerged ? .78 : .92; ctx.fillStyle = light; ctx.strokeStyle = dark; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 1.25, -h * .75, -w * .6, -h, 0, -h); ctx.bezierCurveTo(w * .6, -h, w * 1.25, -h * .75, w, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.globalAlpha = 1;
  if (isMerged) drawInner(ctx, state, inner, time);
  else if (me.item) drawItem(ctx, me.item, 0, -3, .62);
  if (me.item === 'mushroom') drawCap(ctx, 0, -h + 3, 15 * size);
  if (me.item === 'stone') { ctx.fillStyle = '#8c8894'; ctx.strokeStyle = INK; ctx.lineWidth = 2; path(ctx, [[-12 * size, -h + 5], [-6 * size, -h - 6], [7 * size, -h - 5], [12 * size, -h + 5]]); }
  drawEyes(ctx, me.dir * 5 * size, -h * (isMerged ? .86 : .7), size, time, player);
  ctx.restore();
}

function drawInner(ctx, state, inner, time) {
  const [light, dark] = COLORS[inner], item = state[inner].item, sway = Math.sin(time * 4) * 1.5;
  ctx.fillStyle = light; ctx.strokeStyle = dark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(sway, -15, 18, 14, 0, 0, 7); ctx.fill(); ctx.stroke();
  drawEyes(ctx, sway + state[getPartner(inner)].dir * 2, -23, .62, time + 1, inner);
  if (item) drawItem(ctx, item, sway, -2, .56);
}

function drawEyes(ctx, x, y, size, time, player) {
  const isBlinking = (time + (player === 'b' ? 1.3 : 0)) % 3.7 < .12;
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x + side * 6 * size, y, 4.6 * size, isBlinking ? 1 : 5.4 * size, 0, 0, 7); ctx.fill();
    if (!isBlinking) { ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + side * 6 * size + Math.sign(x) * 1.4, y, 2.4 * size, 0, 7); ctx.fill(); }
  }
}

function drawCap(ctx, x, y, r) {
  ctx.fillStyle = '#d9445a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff6e6'; for (const [dx, dy, s] of [[-.45, -.35, .18], [.1, -.62, .2], [.55, -.25, .15]]) { ctx.beginPath(); ctx.arc(x + dx * r, y + dy * r, s * r, 0, 7); ctx.fill(); }
}

function drawShell(ctx, x, y, r) {
  ctx.fillStyle = '#c98b3c'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2; ctx.beginPath(); for (let t = 0; t < 9; t += .3) ctx.lineTo(x + Math.cos(t) * r * t / 11, y + Math.sin(t) * r * t / 11); ctx.stroke();
}

function path(ctx, points) {
  ctx.beginPath(); points.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.closePath(); ctx.fill(); ctx.stroke();
}
