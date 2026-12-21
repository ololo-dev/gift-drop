// The well the gifts fall into: ROWS rows of COLS cells. A cell holds 0 when
// it is empty and the kind of the gift that landed there otherwise.

export const COLS = 10;
export const ROWS = 18;
export const EMPTY = 0;

export function createBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
}

// The board cells a falling gift covers right now.
export function cellsOf(piece) {
  return piece.cells.map(([x, y]) => [piece.x + x, piece.y + y]);
}

// A gift collides when it leaves the well or overlaps a landed gift. Cells
// above the top edge are allowed: a gift enters from there.
export function collides(board, piece) {
  return cellsOf(piece).some(([x, y]) => {
    if (x < 0 || x >= COLS || y >= ROWS) return true;
    return y >= 0 && board[y][x] !== EMPTY;
  });
}

// Write a landed gift into a copy of the board.
export function lock(board, piece) {
  const next = board.map((row) => row.slice());
  for (const [x, y] of cellsOf(piece)) {
    if (y >= 0) next[y][x] = piece.kind;
  }
  return next;
}

function isFull(row) {
  return row.every((cell) => cell === 1);
}

// Take the completed rows out and let everything above fall. Returns the new
// board and how many rows went.
export function clearRows(board) {
  const kept = board.filter((row) => !isFull(row));
  const cleared = ROWS - kept.length;
  const fresh = Array.from({ length: cleared }, () => Array(COLS).fill(EMPTY));
  return { board: [...fresh, ...kept], cleared };
}
