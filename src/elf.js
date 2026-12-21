// The elf plays by itself: the attract mode behind `?demo=1`. For every way
// the falling gift can be turned and every column it fits, the elf drops it
// on a copy of the board and keeps the tidiest result.

import { COLS, EMPTY, ROWS, clearRows, collides, lock } from './board.js';
import { turned } from './gifts.js';

function dropped(board, piece) {
  let at = piece;
  for (;;) {
    const lower = { ...at, y: at.y + 1 };
    if (collides(board, lower)) return at;
    at = lower;
  }
}

// Lower is tidier: tall stacks, holes under gifts and bumpy tops cost,
// cleared rows pay.
function untidiness(board, cleared) {
  const heights = [];
  let holes = 0;
  for (let x = 0; x < COLS; x++) {
    let top = ROWS;
    for (let y = 0; y < ROWS; y++) {
      if (board[y][x] !== EMPTY) {
        top = y;
        break;
      }
    }
    heights.push(ROWS - top);
    for (let y = top + 1; y < ROWS; y++) {
      if (board[y][x] === EMPTY) holes++;
    }
  }
  let bumps = 0;
  for (let x = 1; x < COLS; x++) bumps += Math.abs(heights[x] - heights[x - 1]);
  const total = heights.reduce((sum, h) => sum + h, 0);
  return total * 0.51 + holes * 3.6 + bumps * 0.18 - cleared * 7.6;
}

// The best place for the falling gift: how many quarter turns, and which x.
export function bestMove(game) {
  let best = null;
  let cells = game.piece.cells;
  for (let turns = 0; turns < 4; turns++) {
    for (let x = -2; x < COLS; x++) {
      const start = { ...game.piece, cells, x, y: 0 };
      if (collides(game.board, start)) continue;
      const landed = dropped(game.board, start);
      const { board, cleared } = clearRows(lock(game.board, landed));
      const cost = untidiness(board, cleared);
      if (!best || cost < best.cost) best = { turns, x, cost };
    }
    cells = turned(cells, game.piece.size);
  }
  return best;
}
