import { COLS, ROWS } from './board.js';
import { bestMove } from './elf.js';
import { createGame, hardDrop, landingOf, move, rotate, step, stepDelay } from './game.js';
import { seededRandom } from './gifts.js';
import { CELL, drawNext, drawPiece, drawWell, hangGarland, startSnow } from './render.js';

const params = new URLSearchParams(location.search);
const demo = params.has('demo');
const seed = Number(params.get('seed')) || 0;

const well = document.querySelector('#well');
well.width = COLS * CELL;
well.height = ROWS * CELL;
const ctx = well.getContext('2d');
const nextCtx = document.querySelector('#next').getContext('2d');
const scoreEl = document.querySelector('#score');
const rowsEl = document.querySelector('#rows');
const levelEl = document.querySelector('#level');
const overlay = document.querySelector('#overlay');
const overlayTitle = document.querySelector('#overlay-title');
const overlayHint = document.querySelector('#overlay-hint');

hangGarland(document.querySelector('#garland'));
startSnow(document.querySelector('#snow'));

let game;
let paused = false;
let sinceStep = 0;
let sinceElf = 0;
let plan = null;

function newGame() {
  game = createGame({ random: seed ? seededRandom(seed) : Math.random });
  paused = false;
  sinceStep = 0;
  plan = null;
  overlay.hidden = true;
}

function show(title, hint) {
  overlayTitle.textContent = title;
  overlayHint.textContent = hint;
  overlay.hidden = false;
}

function draw() {
  drawWell(ctx, game);
  if (!game.over) {
    drawPiece(ctx, landingOf(game), 0.22);
    drawPiece(ctx, game.piece);
  }
  drawNext(nextCtx, game.next);
  scoreEl.textContent = String(game.score);
  rowsEl.textContent = String(game.rows);
  levelEl.textContent = String(game.level);
}

// The elf makes one move at a time, so the demo reads like a player.
function elfMove() {
  if (!plan) plan = bestMove(game) ?? { turns: 0, x: game.piece.x };
  if (plan.turns > 0) {
    rotate(game);
    plan.turns--;
  } else if (game.piece.x < plan.x) {
    if (!move(game, 1)) plan.x = game.piece.x;
  } else if (game.piece.x > plan.x) {
    if (!move(game, -1)) plan.x = game.piece.x;
  } else {
    hardDrop(game);
    plan = null;
  }
}

let last = performance.now();
function frame(now) {
  const dt = now - last;
  last = now;
  if (!paused && !game.over) {
    sinceStep += dt;
    if (demo) {
      sinceElf += dt;
      if (sinceElf > 110) {
        sinceElf = 0;
        elfMove();
      }
    }
    if (sinceStep > stepDelay(game.level)) {
      sinceStep = 0;
      if (!step(game)) plan = null;
    }
    if (game.over) show('The sleigh is full!', 'Press Enter to play again');
  }
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && game.over) {
    newGame();
    return;
  }
  if (event.key === 'p' || event.key === 'P') {
    if (game.over) return;
    paused = !paused;
    if (paused) show('Paused', 'Press P to go on');
    else overlay.hidden = true;
    return;
  }
  if (paused || game.over || demo) return;
  if (event.key === 'ArrowLeft') move(game, -1);
  else if (event.key === 'ArrowRight') move(game, 1);
  else if (event.key === 'ArrowUp') rotate(game);
  else if (event.key === 'ArrowDown') {
    step(game);
    sinceStep = 0;
  } else if (event.key === ' ') hardDrop(game);
  else return;
  event.preventDefault();
});

newGame();
// For anyone looking from outside: the live game.
window.giftDrop = { get game() { return game; } };
requestAnimationFrame(frame);
