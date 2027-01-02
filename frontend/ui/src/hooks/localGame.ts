import { useContext, useState } from 'react'
import { Game, isSquare, type PromotionPiece } from 'shared'
import { MoveResponse, WSClientContext } from "../context/WSClientContext"

/**
 * Holds one game from the shared chess rules (../../shared) and exposes
 * what the UI needs. Everything about the rules comes from `Game`
 *
 * Temporary: moves are played locally. Later, moves will come from the
 * server (online) or the bot, but the UI can keep using the same thing.
 */
export function useLocalGame() {
  const [game, setGame] = useState(new Game())
  const [color, setColor] = useState<"white" | "black">("white")
  const [, forceUpdate] = useState(false)
  const WSClient = useContext(WSClientContext)

  function tryMove(from: string, to: string, promotion?: PromotionPiece): false {
    if (color[0] !== game.turn()) return false

    // Game.makeMove throws on a malformed square, so check first
    if (!isSquare(from) || !isSquare(to)) return false

    // Take the move straight from the legal moves - promotions (which need a piece letter) are filled in correctly
    const candidates = game.legalMoves(from).filter((m) => m.to === to)
    if (candidates.length === 0) return false

    // Promotion: use the piece the player chose (default queen if none given)
    const move = promotion
      ? candidates.find((m) => m.promotion === promotion)
      : candidates.find((m) => m.promotion === 'q') ?? candidates[0]
    if (!move) return false
    
    WSClient.move(move)

    return false
  }

  function applyMove(data: MoveResponse) {
    if (!data.ok)
      return

    game.makeMove(data.move)
    forceUpdate(v => !v)
  }

  return {
    game,
    setGame,
    color,
    setColor,
    tryMove,
    applyMove
  }
}