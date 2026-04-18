// ── Player colours ──────────────────────────────────────────────
export const COLORS = ['red', 'green', 'yellow', 'blue'];

export const COLOR_NAMES = {
  red:    'Red',
  green:  'Green',
  yellow: 'Yellow',
  blue:   'Blue',
};

// ── Full 52-step main path (row, col) on the 15×15 grid ─────────
// Goes clockwise starting from Red's entry square
export const MAIN_PATH = [
  // Red arm → top
  [6,1],[6,2],[6,3],[6,4],[6,5],
  [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
  // Top straight
  [0,7],
  // Green arm ↓
  [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  // Right straight
  [7,14],
  // Yellow arm ←
  [8,14],[8,13],[8,12],[8,11],[8,10],[8,9],
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
  // Bottom straight
  [14,7],
  // Blue arm ↑
  [14,6],[13,6],[12,6],[11,6],[10,6],[9,6],
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  // Left straight
  [7,0],
];

// ── Coloured home lanes (path toward centre) ────────────────────
export const HOME_COLS = {
  red:    [[7,1],[7,2],[7,3],[7,4],[7,5]],
  green:  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  yellow: [[7,13],[7,12],[7,11],[7,10],[7,9]],
  blue:   [[13,7],[12,7],[11,7],[10,7],[9,7]],
};

// Index in MAIN_PATH where each colour first steps onto the board
export const ENTRY_IDX = { red: 0, green: 13, yellow: 26, blue: 39 };

// Index in MAIN_PATH just before each colour's home lane entrance
export const HOME_ENTRY_IDX = { red: 50, green: 11, yellow: 37, blue: 24 };

// Starting cell for each of a colour's 4 tokens (home base grid)
export const HOME_BASE = {
  red:    [[1,1],[1,3],[3,1],[3,3]],
  green:  [[1,11],[1,13],[3,11],[3,13]],
  yellow: [[11,11],[11,13],[13,11],[13,13]],
  blue:   [[11,1],[11,3],[13,1],[13,3]],
};

// Cells where a token cannot be captured
export const SAFE_CELLS = new Set([
  '0,6','0,8','6,0','8,0','6,14','8,14','14,6','14,8',
  '2,6','6,2','2,8','8,2','12,6','6,12','12,8','8,12',
  '7,0','0,7','7,14','14,7',
]);

// Dot layout for each dice face (grid positions [row, col] in 3×3)
export const DICE_DOTS = {
  1: [[1,1]],
  2: [[0,0],[2,2]],
  3: [[0,0],[1,1],[2,2]],
  4: [[0,0],[0,2],[2,0],[2,2]],
  5: [[0,0],[0,2],[1,1],[2,0],[2,2]],
  6: [[0,0],[0,2],[1,0],[1,2],[2,0],[2,2]],
};
