/**
 * TEMPORARY: lets us move pieces on the board while the real game logic
 * (rules, bot, server) is still being built by other subteams.
 * We'll delete this file once the real game state is connected.
 */

import { useState } from 'react'
import { Chess } from 'chess.js'

export function useMockGame() {
  const [game] = useState(() => new Chess())
  const [fen, setFen] = useState(() => game.fen())

  function tryMove(from: string, to: string): boolean {
    try {
      game.move({ from, to, promotion: 'q' }) // always queen, testing
      setFen(game.fen())
      return true
    } catch {
      return false // illegal move
    }
  }

  return { fen, tryMove }
}