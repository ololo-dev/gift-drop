// Drawing: the well, the gifts with their ribbons, the shadow of the falling
// gift, the garland of lights and the snow.

import { COLS, EMPTY, ROWS, cellsOf } from './board.js';
import { giftOfKind } from './gifts.js';

export const CELL = 30;

function wrapCell(ctx, px, py, size, gift, alpha = 1) {
  const pad = 1.5;
  const s = size - pad * 2;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(px + pad, py + pad);
  ctx.fillStyle = gift.color;
  ctx.beginPath();
  ctx.roundRect(0, 0, s, s, 6);
  ctx.fill();
  // the ribbon, crossed
  ctx.fillStyle = gift.ribbon;
  ctx.fillRect(s / 2 - 3, 0, 6, s);
  ctx.fillRect(0, s / 2 - 3, s, 6);
  // a little shine and a shaded edge
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.roundRect(3, 3, s - 6, 5, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(0.75, 0.75, s - 1.5, s - 1.5, 6);
  ctx.stroke();
  ctx.restore();
}

export function drawWell(ctx, game) {
  const w = COLS * CELL;
  const h = ROWS * CELL;
  ctx.clearRect(0, 0, w, h);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#0b1d3a');
  sky.addColorStop(1, '#14315c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 1; x < COLS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * CELL + 0.5, 0);
    ctx.lineTo(x * CELL + 0.5, h);
    ctx.stroke();
  }
  for (let y = 1; y < ROWS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * CELL + 0.5);
    ctx.lineTo(w, y * CELL + 0.5);
    ctx.stroke();
  }
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const kind = game.board[y][x];
      if (kind !== EMPTY) wrapCell(ctx, x * CELL, y * CELL, CELL, giftOfKind(kind));
    }
  }
}

export function drawPiece(ctx, piece, alpha = 1) {
  const gift = giftOfKind(piece.kind);
  for (const [x, y] of cellsOf(piece)) {
    if (y >= 0) wrapCell(ctx, x * CELL, y * CELL, CELL, gift, alpha);
  }
}

export function drawNext(ctx, gift) {
  const size = 26;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const xs = gift.cells.map(([x]) => x);
  const ys = gift.cells.map(([, y]) => y);
  const w = (Math.max(...xs) - Math.min(...xs) + 1) * size;
  const h = (Math.max(...ys) - Math.min(...ys) + 1) * size;
  const ox = (ctx.canvas.width - w) / 2 - Math.min(...xs) * size;
  const oy = (ctx.canvas.height - h) / 2 - Math.min(...ys) * size;
  for (const [x, y] of gift.cells) wrapCell(ctx, ox + x * size, oy + y * size, size, gift);
}

// The garland: a string of bulbs around an element, twinkling in turn.
export function hangGarland(host, count = 44) {
  const colors = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff7eb6'];
  for (let i = 0; i < count; i++) {
    const bulb = document.createElement('i');
    bulb.className = 'bulb';
    const t = i / count;
    const along = t * 4;
    const side = Math.floor(along);
    const part = along - side;
    const sag = Math.sin(part * Math.PI) * 1.6;
    let left;
    let top;
    if (side === 0) [left, top] = [part * 100, sag];
    else if (side === 1) [left, top] = [100 - sag, part * 100];
    else if (side === 2) [left, top] = [100 - part * 100, 100 - sag];
    else [left, top] = [sag, 100 - part * 100];
    bulb.style.left = `${left}%`;
    bulb.style.top = `${top}%`;
    bulb.style.setProperty('--glow', colors[i % colors.length]);
    bulb.style.animationDelay = `${(i % 5) * 0.28}s`;
    host.append(bulb);
  }
}

// Snow over the whole page.
export function startSnow(canvas, flakes = 140) {
  const ctx = canvas.getContext('2d');
  let w = 0;
  let h = 0;
  const resize = () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);
  const snow = Array.from({ length: flakes }, (_, i) => ({
    x: ((i * 7919) % 1000) / 1000,
    y: ((i * 104729) % 1000) / 1000,
    r: 1 + ((i * 31) % 30) / 10,
    speed: 0.02 + ((i * 17) % 40) / 1000,
    sway: ((i * 13) % 628) / 100,
  }));
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const flake of snow) {
      flake.y += flake.speed * dt * (0.6 + flake.r / 3);
      flake.sway += dt;
      if (flake.y > 1.02) flake.y = -0.02;
      const x = flake.x * w + Math.sin(flake.sway) * 14;
      ctx.globalAlpha = 0.35 + flake.r / 6;
      ctx.beginPath();
      ctx.arc(x, flake.y * h, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
