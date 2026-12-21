import assert from 'node:assert/strict';
import { test } from 'node:test';

import { GIFTS, giftOfKind, randomGift, seededRandom, turned } from '../src/gifts.js';

const sorted = (cells) => cells.map(([x, y]) => `${x},${y}`).sort();

test('there are seven gifts, each of its own kind', () => {
  assert.equal(GIFTS.length, 7);
  assert.deepEqual(GIFTS.map((gift) => gift.kind), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(giftOfKind(6).name, 'tree');
});

test('every gift fits inside its box', () => {
  for (const gift of GIFTS) {
    for (const [x, y] of gift.cells) {
      assert.ok(x >= 0 && x < gift.size && y >= 0 && y < gift.size, `${gift.name} sticks out`);
    }
  }
});

test('four quarter turns bring a gift back', () => {
  for (const gift of GIFTS) {
    let cells = gift.cells;
    for (let i = 0; i < 4; i++) cells = turned(cells, gift.size);
    assert.deepEqual(sorted(cells), sorted(gift.cells), gift.name);
  }
});

test('the same seed gives the same gifts', () => {
  const first = seededRandom(2027);
  const second = seededRandom(2027);
  const a = Array.from({ length: 20 }, () => randomGift(first).name);
  const b = Array.from({ length: 20 }, () => randomGift(second).name);
  assert.deepEqual(a, b);
  assert.ok(new Set(a).size > 1, 'and not one gift over and over');
});
