import React, { useState, useRef, useCallback } from 'react';
import Board from './components/Board';
import PlayerPanel from './components/PlayerPanel';
import ControlPanel from './components/ControlPanel';
import WinnerBanner from './components/WinnerBanner';
import {
  COLORS, COLOR_NAMES, HOME_BASE,
} from './constants';
import {
  initTokens, canMove, computeMove, buildCellMap,
} from './gameLogic';
import './App.css';

export default function App() {
  // ── State ──────────────────────────────────────────────────────
  const [tokens,        setTokens]        = useState(initTokens);
  const [currentPlayer, setCurrentPlayer] = useState(0);   // index 0-3
  const [diceValue,     setDiceValue]     = useState(null);
  const [rolling,       setRolling]       = useState(false);
  const [rolled,        setRolled]        = useState(false);
  const [statusMsg,     setStatusMsg]     = useState('Roll the dice to start!');
  const [winner,        setWinner]        = useState(null);
  const [movableIds,    setMovableIds]    = useState([]);

  const statusTimeout = useRef(null);
  const currentColor  = COLORS[currentPlayer];

  // ── Helpers ────────────────────────────────────────────────────

  /** Show a timed status message (clears after `ms` milliseconds). */
  const showMsg = useCallback((msg, ms = 2500) => {
    if (statusTimeout.current) clearTimeout(statusTimeout.current);
    setStatusMsg(msg);
    if (ms > 0) {
      statusTimeout.current = setTimeout(() => setStatusMsg(''), ms);
    }
  }, []);

  /** IDs of tokens that can legally be moved for `color` with `dice`. */
  const getMovableIds = useCallback((tkns, dice, color) =>
    tkns[color].filter(t => !t.finished && canMove(t, dice)).map(t => t.id),
  []);

  /** Advance to the next player (wraps around). */
  const nextPlayer = useCallback(() => {
    setCurrentPlayer(p => (p + 1) % 4);
    setRolled(false);
    setDiceValue(null);
    setMovableIds([]);
  }, []);

  // ── Roll dice ──────────────────────────────────────────────────
  const handleRoll = useCallback(() => {
    if (rolling || rolled || winner) return;

    setRolling(true);

    // Animate random faces
    let count = 0;
    const interval = setInterval(() => {
      setDiceValue(Math.ceil(Math.random() * 6));
      count++;
      if (count > 9) {
        clearInterval(interval);
        const final = Math.ceil(Math.random() * 6);
        setDiceValue(final);
        setRolling(false);
        setRolled(true);

        // Check if any token can actually move
        const ids = getMovableIds(tokens, final, currentColor);
        if (ids.length === 0) {
          showMsg('No moves available – skipping turn…');
          setTimeout(nextPlayer, 1300);
        } else {
          setMovableIds(ids);
          showMsg(
            final === 6
              ? '🎉 Six! Enter a new token or move one.'
              : 'Choose a token to move',
            0   // keep until a token is moved
          );
        }
      }
    }, 55);
  }, [rolling, rolled, winner, tokens, currentColor, getMovableIds, nextPlayer, showMsg]);

  // ── Token click ────────────────────────────────────────────────
  const handleTokenClick = useCallback((tokenId, tokenColor) => {
    // Guard: must be current player's token, rolled, and movable
    if (tokenColor !== currentColor)     return;
    if (!rolled || rolling)              return;
    if (!movableIds.includes(tokenId))   return;

    const token = tokens[currentColor].find(t => t.id === tokenId);
    if (!token) return;

    // Compute the move result (pure – no side effects)
    const { updated, extraTurn, capturedColor, capturedTokenId } =
      computeMove(token, diceValue, tokens);

    // Apply the moved token
    let nextTokens = {
      ...tokens,
      [currentColor]: tokens[currentColor].map(t => t.id === tokenId ? updated : t),
    };

    // Apply capture – send the captured token back to its home base
    if (capturedColor !== null) {
      nextTokens = {
        ...nextTokens,
        [capturedColor]: nextTokens[capturedColor].map(t => {
          if (t.id !== capturedTokenId) return t;
          const [hr, hc] = HOME_BASE[capturedColor][t.id];
          return { ...t, pos: 'home', stepIdx: -1, row: hr, col: hc };
        }),
      };
      showMsg(`💥 ${COLOR_NAMES[currentColor]} captured ${COLOR_NAMES[capturedColor]}! Extra turn.`);
    }

    setTokens(nextTokens);

    // ── Win check ──────────────────────────────────────────────
    const allHome = nextTokens[currentColor].every(t => t.finished);
    if (allHome) {
      setWinner(currentColor);
      setRolled(false);
      setMovableIds([]);
      return;
    }

    // ── Extra turn (capture OR rolled 6) ──────────────────────
    if (extraTurn || diceValue === 6) {
      if (!capturedColor) showMsg('🎲 Six! Roll again.');
      setRolled(false);
      setDiceValue(null);
      setMovableIds([]);
      // currentPlayer stays the same
      return;
    }

    // ── Normal: next player ────────────────────────────────────
    setRolled(false);
    setDiceValue(null);
    setMovableIds([]);
    setTimeout(() => setCurrentPlayer(p => (p + 1) % 4), 200);
  }, [
    currentColor, rolled, rolling, movableIds,
    tokens, diceValue, showMsg,
  ]);

  // ── Restart ────────────────────────────────────────────────────
  const handleRestart = useCallback(() => {
    setTokens(initTokens());
    setCurrentPlayer(0);
    setDiceValue(null);
    setRolling(false);
    setRolled(false);
    setWinner(null);
    setMovableIds([]);
    showMsg('Roll the dice to start!', 0);
  }, [showMsg]);

  // ── Derived state ─────────────────────────────────────────────
  const cellMap = buildCellMap(tokens);

  // ── Render ────────────────────────────────────────────────────
  return (
    <div className="app">
      <h1 className="app__title">LUDO <span className="app__title-star">★</span></h1>

      <PlayerPanel tokens={tokens} currentPlayer={currentPlayer} />

      {/* Board wrapper maintains a square aspect ratio */}
      <div className="app__board-outer">
        <Board
          cellMap={cellMap}
          currentColor={currentColor}
          movableIds={movableIds}
          rolled={rolled}
          onTokenClick={handleTokenClick}
        />
      </div>

      {!winner && (
        <ControlPanel
          currentColor={currentColor}
          diceValue={diceValue}
          rolling={rolling}
          rolled={rolled}
          statusMsg={statusMsg}
          onRoll={handleRoll}
          onRestart={handleRestart}
        />
      )}

      {winner && (
        <WinnerBanner color={winner} onRestart={handleRestart} />
      )}
    </div>
  );
}
