import assert from 'node:assert/strict';
import { test } from 'node:test';

import { COLS, EMPTY, ROWS, cellsOf } from '../src/board.js';
import { createGame, hardDrop, move, rotate, spawn, step, stepDelay } from '../src/game.js';

// A game where every gift is the same one: 0 is the box, 1 the ribbon.
const gameOf = (index) => createGame({ random: () => (index + 0.5) / 7 });

// Fill whole rows, leaving the two middle columns open for a box.
function fillAroundTheMiddle(game, rows) {
  for (const y of rows) {
    for (let x = 0; x < COLS; x++) game.board[y][x] = x === 4 || x === 5 ? EMPTY : 1;
  }
}

test('a new game has a falling gift, a next gift and no score', () => {
  const game = gameOf(0);
  assert.equal(game.piece.kind, 1);
  assert.equal(game.piece.y, 0);
  assert.equal(game.next.name, 'box');
  assert.deepEqual([game.score, game.rows, game.level, game.over], [0, 0, 1, false]);
});

test('a gift moves left and right until the wall', () => {
  const game = gameOf(0);
  for (let i = 0; i < 20; i++) move(game, -1);
  assert.equal(game.piece.x, 0);
  assert.equal(move(game, -1), false);
  for (let i = 0; i < 20; i++) move(game, 1);
  assert.equal(game.piece.x, COLS - 2);
});

test('a gift turned next to a wall stays inside the well', () => {
  const game = gameOf(1);
  rotate(game);
  for (let i = 0; i < 20; i++) move(game, 1);
  assert.equal(rotate(game), true);
  for (const [x] of cellsOf(game.piece)) assert.ok(x >= 0 && x < COLS);
});

test('a gift steps down and lands on the floor', () => {
  const game = gameOf(0);
  assert.equal(step(game), true);
  assert.equal(game.piece.y, 1);
  hardDrop(game);
  assert.deepEqual(
    [game.board[ROWS - 1][4], game.board[ROWS - 1][5], game.board[ROWS - 2][4], game.board[ROWS - 2][5]],
    [1, 1, 1, 1],
  );
  assert.equal(game.piece.y, 0, 'the next gift is at the top');
});

test('a cleared row is scored', () => {
  const game = gameOf(0);
  fillAroundTheMiddle(game, [ROWS - 1]);

  hardDrop(game);

  assert.equal(game.rows, 1);
  assert.equal(game.score, 150);
});

test('two rows cleared at once are scored together', () => {
  const game = gameOf(0);
  fillAroundTheMiddle(game, [ROWS - 2, ROWS - 1]);

  hardDrop(game);

  assert.equal(game.rows, 2);
  assert.equal(game.score, 200);
  assert.ok(game.board.every((row) => row.every((cell) => cell === EMPTY)));
});

test('every five rows the level goes up and the gifts fall faster', () => {
  const game = gameOf(0);
  for (let i = 0; i < 3; i++) {
    fillAroundTheMiddle(game, [ROWS - 2, ROWS - 1]);
    hardDrop(game);
  }
  assert.equal(game.rows, 6);
  assert.equal(game.level, 2);
  assert.ok(stepDelay(2) < stepDelay(1));
});

test('the game is over when a new gift has no room', () => {
  const game = gameOf(0);
  game.board[0][4] = 2;
  game.board[1][5] = 2;
  spawn(game);
  assert.equal(game.over, true);
  assert.equal(move(game, 1), false);
});
