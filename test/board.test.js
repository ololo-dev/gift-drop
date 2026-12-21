import assert from 'node:assert/strict';
import { test } from 'node:test';

import { COLS, EMPTY, ROWS, clearRows, collides, createBoard, lock } from '../src/board.js';

const box = (x, y) => ({ kind: 1, size: 2, cells: [[0, 0], [1, 0], [0, 1], [1, 1]], x, y });

function fillRow(board, y, kind = 1) {
  for (let x = 0; x < COLS; x++) board[y][x] = kind;
}

test('a new board is 18 rows of 10 empty cells', () => {
  const board = createBoard();
  assert.equal(board.length, ROWS);
  assert.equal(ROWS, 18);
  for (const row of board) {
    assert.equal(row.length, 10);
    assert.ok(row.every((cell) => cell === EMPTY));
  }
});

test('a gift collides with the walls and the floor', () => {
  const board = createBoard();
  assert.equal(collides(board, box(0, 0)), false);
  assert.equal(collides(board, box(-1, 0)), true);
  assert.equal(collides(board, box(COLS - 1, 0)), true);
  assert.equal(collides(board, box(4, ROWS - 2)), false);
  assert.equal(collides(board, box(4, ROWS - 1)), true);
});

test('a gift collides with the gifts that have landed', () => {
  const board = createBoard();
  board[10][5] = 3;
  assert.equal(collides(board, box(4, 9)), true);
  assert.equal(collides(board, box(4, 7)), false);
});

test('a gift may hang above the top edge', () => {
  assert.equal(collides(createBoard(), box(4, -1)), false);
});

test('a landed gift is written into a new board', () => {
  const board = createBoard();
  const next = lock(board, { ...box(3, 16), kind: 6 });
  assert.deepEqual(
    [next[16][3], next[16][4], next[17][3], next[17][4]],
    [6, 6, 6, 6],
  );
  assert.equal(board[16][3], EMPTY, 'the board passed in is left as it was');
});

test('a completed row disappears', () => {
  const board = createBoard();
  // a row of different gifts, as in a real game
  for (let x = 0; x < COLS; x++) board[ROWS - 1][x] = (x % 7) + 1;
  board[ROWS - 2][0] = 4;

  const result = clearRows(board);

  assert.equal(result.cleared, 1);
  assert.equal(result.board.length, ROWS);
  assert.equal(result.board[ROWS - 1][0], 4, 'what was above the row is now at the bottom');
  assert.ok(
    result.board[ROWS - 1].slice(1).every((cell) => cell === EMPTY),
    'the completed row is gone',
  );
});

test('rows above a cleared row fall down', () => {
  const board = createBoard();
  fillRow(board, ROWS - 2);
  board[ROWS - 3][7] = 1;
  board[ROWS - 1][2] = 1;

  const result = clearRows(board);

  assert.equal(result.cleared, 1);
  assert.equal(result.board[ROWS - 2][7], 1);
  assert.equal(result.board[ROWS - 1][2], 1, 'rows below stay where they were');
  assert.ok(result.board[0].every((cell) => cell === EMPTY), 'an empty row comes in at the top');
});

test('a row with a gap stays', () => {
  const board = createBoard();
  fillRow(board, ROWS - 1);
  board[ROWS - 1][6] = EMPTY;

  const result = clearRows(board);

  assert.equal(result.cleared, 0);
  assert.deepEqual(result.board, board);
});
