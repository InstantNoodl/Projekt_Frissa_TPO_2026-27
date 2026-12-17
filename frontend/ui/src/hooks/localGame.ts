import { useState } from 'react'
import { Game, isSquare } from 'shared'

/**
 * Holds one game from the shared chess rules (../../shared) and exposes
 * what the UI needs. Everything about the rules comes from `Game`
 *
 * Temporary: moves are played locally. Later, moves will come from the
 * server (online) or the bot, but the UI can keep using the same thing.
 */
export function useLocalGame() {
  const [game] = useState(() => new Game())
  const [fen, setFen] = useState(() => game.fen())

  function tryMove(from: string, to: string): boolean {
    // Game.makeMove throws on a malformed square, so check first
    if (!isSquare(from) || !isSquare(to)) return false

    // Take the move straight from the legal moves - promotions (which need a piece letter) are filled in correctly
    const candidates = game.legalMoves(from).filter((m) => m.to === to)
    if (candidates.length === 0) return false

    // Promotion - for now: always queen
    const move = candidates.find((m) => m.promotion === 'q') ?? candidates[0]
    if (!game.makeMove(move)) return false

    setFen(game.fen())
    return true
  }

  return {
    fen,
    turn: game.turn(),
    isCheck: game.isCheck(),
    result: game.result(),
    tryMove,
  }
}