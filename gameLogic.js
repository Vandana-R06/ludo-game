import {
  COLORS, HOME_BASE, MAIN_PATH, HOME_COLS,
  ENTRY_IDX, HOME_ENTRY_IDX, SAFE_CELLS, COLOR_NAMES,
} from './constants';

// ── Helpers ─────────────────────────────────────────────────────

export function cellKey(r, c) {
  return `${r},${c}`;
}

/** Return the [row, col] of a token on the board, or null if finished. */
export function getTokenCell(token) {
  if (token.finished) return null;
  if (token.pos === 'home')  return [token.row, token.col];
  if (token.pos === 'main')  return MAIN_PATH[token.stepIdx];
  if (token.pos === 'lane')  return HOME_COLS[token.color][token.stepIdx];
  return null;
}

/** Initialise all 16 tokens at their home bases. */
export function initTokens() {
  const tokens = {};
  COLORS.forEach(color => {
    tokens[color] = HOME_BASE[color].map(([r, c], i) => ({
      id: i,
      color,
      pos: 'home',   // 'home' | 'main' | 'lane' | 'done'
      stepIdx: -1,
      row: r,
      col: c,
      finished: false,
    }));
  });
  return tokens;
}

/** True if this token can legally move with the given dice value. */
export function canMove(token, dice) {
  if (token.finished) return false;

  if (token.pos === 'home') return dice === 6;

  if (token.pos === 'main') {
    // Steps remaining on main path before home entry + full lane length
    const homeEntry    = HOME_ENTRY_IDX[token.color];
    const mainRemain   = homeEntry - token.stepIdx;          // ≥0
    const laneLen      = HOME_COLS[token.color].length;       // 5
    const totalRemain  = mainRemain + laneLen;
    return dice <= totalRemain;
  }

  if (token.pos === 'lane') {
    const laneLen = HOME_COLS[token.color].length;
    return token.stepIdx + dice <= laneLen;
  }

  return false;
}

/**
 * Compute the updated token after moving `dice` steps.
 * Returns { updated, extraTurn, capturedColor, capturedTokenId }.
 * Does NOT mutate state – caller applies the returned value.
 */
export function computeMove(token, dice, allTokens) {
  const t = { ...token };
  let extraTurn = false;
  let capturedColor = null;
  let capturedTokenId = null;

  // ── Enter the board ──────────────────────────────────────────
  if (t.pos === 'home') {
    t.pos     = 'main';
    t.stepIdx = ENTRY_IDX[t.color];
    // No further movement on the "enter" action (dice = 6, one step only onto entry)
  }

  // ── Move along main path ─────────────────────────────────────
  else if (t.pos === 'main') {
    const homeEntryIdx = HOME_ENTRY_IDX[t.color];
    const newStep      = t.stepIdx + dice;

    if (t.stepIdx <= homeEntryIdx && newStep > homeEntryIdx) {
      // Token crosses into its home lane
      const overshoot = newStep - homeEntryIdx - 1;
      t.pos     = 'lane';
      t.stepIdx = overshoot;
    } else {
      t.stepIdx = newStep % MAIN_PATH.length;
    }
  }

  // ── Move along home lane ─────────────────────────────────────
  else if (t.pos === 'lane') {
    t.stepIdx += dice;
  }

  // ── Finishing ────────────────────────────────────────────────
  if (t.pos === 'lane' && t.stepIdx >= HOME_COLS[t.color].length) {
    t.finished = true;
    t.pos      = 'done';
  }

  // ── Capture check (only on main path, non-safe cells) ────────
  if (t.pos === 'main' && !t.finished) {
    const [tr, tc] = MAIN_PATH[t.stepIdx];
    const key      = cellKey(tr, tc);

    if (!SAFE_CELLS.has(key)) {
      outerLoop:
      for (const color of COLORS) {
        if (color === t.color) continue;
        for (const ot of allTokens[color]) {
          if (ot.pos === 'main') {
            const [or, oc] = MAIN_PATH[ot.stepIdx];
            if (or === tr && oc === tc) {
              extraTurn        = true;
              capturedColor    = color;
              capturedTokenId  = ot.id;
              break outerLoop;
            }
          }
        }
      }
    }
  }

  return { updated: t, extraTurn, capturedColor, capturedTokenId };
}

/** Build a map of cellKey → [{color, id}] for rendering tokens on the board. */
export function buildCellMap(tokens) {
  const map = {};
  const add = (key, color, id) => {
    if (!map[key]) map[key] = [];
    map[key].push({ color, id });
  };

  COLORS.forEach(color => {
    tokens[color].forEach(tk => {
      if (tk.pos === 'home') {
        add(cellKey(tk.row, tk.col), color, tk.id);
      } else if (tk.pos === 'main') {
        const [r, c] = MAIN_PATH[tk.stepIdx];
        add(cellKey(r, c), color, tk.id);
      } else if (tk.pos === 'lane') {
        const lane = HOME_COLS[color];
        if (lane[tk.stepIdx]) {
          const [r, c] = lane[tk.stepIdx];
          add(cellKey(r, c), color, tk.id);
        }
      }
    });
  });

  return map;
}
