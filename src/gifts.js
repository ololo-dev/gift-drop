// The gifts that fall. Each one is a set of cells inside a square box of
// `size` cells; turning a gift turns it inside that box.

export const GIFTS = [
  { kind: 1, name: 'box', size: 2, color: '#e63946', ribbon: '#ffd166', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { kind: 2, name: 'ribbon', size: 4, color: '#2a9d8f', ribbon: '#f1faee', cells: [[0, 1], [1, 1], [2, 1], [3, 1]] },
  { kind: 3, name: 'candy', size: 3, color: '#f4f1de', ribbon: '#e63946', cells: [[0, 1], [1, 1], [2, 1]] },
  { kind: 4, name: 'sock', size: 3, color: '#3a86ff', ribbon: '#ffbe0b', cells: [[0, 0], [0, 1], [1, 1], [2, 1]] },
  { kind: 5, name: 'mitten', size: 3, color: '#8338ec', ribbon: '#ffd6ff', cells: [[2, 0], [0, 1], [1, 1], [2, 1]] },
  { kind: 6, name: 'tree', size: 3, color: '#2dc653', ribbon: '#ffd166', cells: [[1, 0], [0, 1], [1, 1], [2, 1]] },
  { kind: 7, name: 'bell', size: 2, color: '#ff9f1c', ribbon: '#fff3b0', cells: [[0, 0], [0, 1], [1, 1]] },
];

export function giftOfKind(kind) {
  return GIFTS.find((gift) => gift.kind === kind);
}

// A quarter turn clockwise inside the gift's box.
export function turned(cells, size) {
  return cells.map(([x, y]) => [size - 1 - y, x]);
}

// A small seeded generator, so a game can be replayed gift for gift.
export function seededRandom(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomGift(random = Math.random) {
  return GIFTS[Math.floor(random() * GIFTS.length)];
}
