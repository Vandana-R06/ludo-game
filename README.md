# 🎲 Ludo Game — React

A complete 4-player Ludo game built with React 18 and plain CSS.  
No external game libraries. No TypeScript required.

---

## 📁 Folder Structure

```
ludo-game/
├── public/
│   └── index.html          ← HTML shell (Google Fonts loaded here)
├── src/
│   ├── index.js            ← React entry point
│   ├── index.css           ← Global reset + keyframe animations
│   ├── App.jsx             ← Root component — all game state lives here
│   ├── App.css             ← App shell styles
│   ├── constants.js        ← Board paths, colour maps, dice pip data
│   ├── gameLogic.js        ← Pure helper functions (move, capture, cellMap)
│   └── components/
│       ├── Board.jsx       ← 15×15 CSS Grid board renderer
│       ├── Board.css
│       ├── Token.jsx       ← Single circular playing piece
│       ├── Token.css
│       ├── Dice.jsx        ← Clickable dice with pip face
│       ├── Dice.css
│       ├── PlayerPanel.jsx ← Row of 4 player cards
│       ├── PlayerPanel.css
│       ├── ControlPanel.jsx← Dice + turn info + restart button
│       ├── ControlPanel.css
│       ├── WinnerBanner.jsx← Shown when someone wins
│       └── WinnerBanner.css
└── package.json
```

---

## 🚀 How to Run

### Prerequisites
- **Node.js** v16 or later — download from https://nodejs.org
- **npm** (comes with Node) — verify with `node -v` and `npm -v`

### Steps

```bash
# 1. Go into the project folder
cd ludo-game

# 2. Install dependencies (~30 seconds)
npm install

# 3. Start the development server
npm start
```

The game opens automatically at **http://localhost:3000** in your browser.

### Build for production

```bash
npm run build
```

This creates an optimised `/build` folder you can deploy anywhere (Netlify, Vercel, GitHub Pages, etc.).

---

## 🕹️ How to Play

1. **Roll** – Click the dice button on your turn.
2. **Move** – Glowing/pulsing tokens can be moved; click one to move it.
3. **Enter the board** – A token leaves home only on a roll of **6**.
4. **Rolling 6** grants an **extra roll**.
5. **Captures** – Landing on an opponent's token sends it back to their home base and grants an extra turn.
6. **Safe cells** – Marked with ★; tokens there cannot be captured.
7. **Win** – First player to get all 4 tokens into the home lane wins.

---

## 🎨 Design Highlights

| Feature | Detail |
|---|---|
| Board | Pure CSS Grid — no canvas, no SVG |
| Tokens | Radial-gradient "bead" look with pulse animation |
| Dice | Realistic pip layout, shake animation on roll |
| Player cards | Per-colour glow + bounce indicator on active player |
| Colour scheme | Dark navy background (`#1a1a2e`) with vivid player colours |
| Fonts | Fredoka One (title) + Nunito (UI) — loaded from Google Fonts |
| Responsive | Scales down to 320 px screens via `min(96vw, 480px)` |

---

## 🛠️ Tech Stack

| | |
|---|---|
| Framework | React 18 (functional components + hooks) |
| Styling | Plain CSS (one `.css` file per component) |
| Build tool | Create React App (react-scripts 5) |
| Animations | CSS `@keyframes` only — no extra libraries needed |

---

## 📝 Key Files Explained

### `src/constants.js`
Defines the **MAIN_PATH** (52 [row, col] pairs that form the shared track), the 5-step **HOME_COLS** lanes for each colour, entry/exit indices, home base positions, and dice pip data.

### `src/gameLogic.js`
Pure functions — no React state here.  
- `initTokens()` — builds the initial token objects.  
- `canMove(token, dice)` — returns true if a token can legally be moved.  
- `computeMove(token, dice, allTokens)` — returns the updated token, whether a capture occurred, and whether an extra turn is earned.  
- `buildCellMap(tokens)` — maps every occupied cell key to the token(s) on it.

### `src/App.jsx`
Owns all React state:
- `tokens` — object with arrays of 4 token objects per colour.
- `currentPlayer` — index 0–3.
- `diceValue`, `rolling`, `rolled` — dice lifecycle.
- `movableIds` — IDs of tokens the current player can move.
- `winner` — colour string when the game is over.

---

## 🐛 Troubleshooting

| Issue | Fix |
|---|---|
| `npm install` fails | Make sure Node ≥ 16: `node -v` |
| Port 3000 busy | `PORT=3001 npm start` (macOS/Linux) or `set PORT=3001 && npm start` (Windows) |
| Blank screen | Open browser console — usually a missing file path |
| Fonts not loading | Check internet connection (Google Fonts CDN) |
