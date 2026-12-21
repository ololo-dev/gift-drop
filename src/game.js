// The rules of Gift Drop, with no drawing in them: a game is a plain object
// and every move returns nothing but changes that object.

import { COLS, clearRows, collides, createBoard, lock } from './board.js';
import { randomGift, turned } from './gifts.js';

export const POINTS_PER_ROW = 100;
export const ROWS_PER_LEVEL = 5;

function pieceFrom(gift) {
  return {
    kind: gift.kind,
    size: gift.size,
    cells: gift.cells.map(([x, y]) => [x, y]),
    x: Math.floor((COLS - gift.size) / 2),
    y: 0,
  };
}

export function createGame({ random = Math.random } = {}) {
  const game = {
    board: createBoard(),
    piece: null,
    next: randomGift(random),
    score: 0,
    rows: 0,
    level: 1,
    over: false,
    random,
  };
  spawn(game);
  return game;
}

// Bring the next gift in at the top. The game is over when it has no room.
export function spawn(game) {
  game.piece = pieceFrom(game.next);
  game.next = randomGift(game.random);
  if (collides(game.board, game.piece)) game.over = true;
}

function tryPlace(game, piece) {
  if (collides(game.board, piece)) return false;
  game.piece = piece;
  return true;
}

export function move(game, dx) {
  if (game.over) return false;
  return tryPlace(game, { ...game.piece, x: game.piece.x + dx });
}

// Turn the gift; next to a wall it may shift one cell to fit.
export function rotate(game) {
  if (game.over) return false;
  const cells = turned(game.piece.cells, game.piece.size);
  for (const shift of [0, -1, 1]) {
    if (tryPlace(game, { ...game.piece, cells, x: game.piece.x + shift })) return true;
  }
  return false;
}

// One step down. A gift that cannot go further lands: it joins the board,
// completed rows are cleared and scored, and the next gift comes in.
export function step(game) {
  if (game.over) return false;
  if (tryPlace(game, { ...game.piece, y: game.piece.y + 1 })) return true;
  land(game);
  return false;
}

export function hardDrop(game) {
  if (game.over) return;
  while (tryPlace(game, { ...game.piece, y: game.piece.y + 1 }));
  land(game);
}

function land(game) {
  const { board, cleared } = clearRows(lock(game.board, game.piece));
  game.board = board;
  game.rows += cleared;
  game.score += cleared * POINTS_PER_ROW;
  game.level = 1 + Math.floor(game.rows / ROWS_PER_LEVEL);
  spawn(game);
}

// Milliseconds between steps: the gifts fall faster on every level.
export function stepDelay(level) {
  return Math.max(120, 800 - (level - 1) * 70);
}

// Where the gift would land if dropped now — drawn as its shadow.
export function landingOf(game) {
  let piece = game.piece;
  for (;;) {
    const lower = { ...piece, y: piece.y + 1 };
    if (collides(game.board, lower)) return piece;
    piece = lower;
  }
}
