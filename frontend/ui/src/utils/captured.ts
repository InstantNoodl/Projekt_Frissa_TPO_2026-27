import type { Color, Game, PieceType } from "shared"

type Counted = Exclude<PieceType, "k">

const ORDER: Counted[] = ["q", "r", "b", "n", "p"]            // most valuable first
const START: Record<Counted, number> = { q: 1, r: 2, b: 2, n: 2, p: 8 }
const VALUE: Record<Counted, number> = { q: 9, r: 5, b: 3, n: 3, p: 1 }

export type CapturedInfo = {
  /** pieces each side has captured, e.g. byWhite = black pieces that are gone */
  byWhite: Counted[]
  byBlack: Counted[]
  /** material difference, > 0 means white is ahead */
  balance: number
}

/**
 * Works out captured pieces from the current position only (no move list needed).
 * Limitation: after a promotion the list can be slightly off (a promoted queen
 * makes one pawn look captured). The material balance stays correct.
 */
export function capturedPieces(game: Game): CapturedInfo {
  const count: Record<Color, Record<Counted, number>> = {
    w: { q: 0, r: 0, b: 0, n: 0, p: 0 },
    b: { q: 0, r: 0, b: 0, n: 0, p: 0 },
  }

  for (const row of game.board())
    for (const square of row)
      if (square && square.type !== "k")
        count[square.color][square.type]++

  const missing = (color: Color) =>
    ORDER.flatMap((t) => Array<Counted>(Math.max(0, START[t] - count[color][t])).fill(t))

  const material = (color: Color) =>
    ORDER.reduce((sum, t) => sum + count[color][t] * VALUE[t], 0)

  return {
    byWhite: missing("b"),
    byBlack: missing("w"),
    balance: material("w") - material("b"),
  }
}
