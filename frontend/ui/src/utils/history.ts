import { Game, type Move, type PieceType, type Square } from "shared"

const FILES = "abcdefgh"
const LETTER: Record<PieceType, string> = { k: "K", q: "Q", r: "R", b: "B", n: "N", p: "" }

function pieceAt(game: Game, square: Square) {
  return game.board()[8 - Number(square[1])][FILES.indexOf(square[0])]
}

/** Standard algebraic notation (e4, Nbd2, exd5, O-O, e8=Q+, Qxf7#) for one move. */
function toSan(before: Game, move: Move): string {
  const piece = pieceAt(before, move.from)
  if (!piece) return "?"

  const jump = Math.abs(FILES.indexOf(move.from[0]) - FILES.indexOf(move.to[0]))
  let text: string

  if (piece.type === "k" && jump === 2) {
    text = move.to[0] === "g" ? "O-O" : "O-O-O"
  } else {
    // a pawn moving sideways must be capturing (this also covers en passant)
    const capture = pieceAt(before, move.to) !== null || (piece.type === "p" && move.from[0] !== move.to[0])

    if (piece.type === "p") {
      text = (capture ? move.from[0] + "x" : "") + move.to
    } else {
      // two identical pieces can reach the square: say which one moved
      const rivals = before
        .legalMoves()
        .filter((m) => m.to === move.to && m.from !== move.from && pieceAt(before, m.from)?.type === piece.type)
      let who = ""
      if (rivals.length > 0) {
        if (!rivals.some((m) => m.from[0] === move.from[0])) who = move.from[0]
        else if (!rivals.some((m) => m.from[1] === move.from[1])) who = move.from[1]
        else who = move.from
      }
      text = LETTER[piece.type] + who + (capture ? "x" : "") + move.to
    }

    if (move.promotion) text += "=" + move.promotion.toUpperCase()
  }

  return text
}

// Each (position, next position) pair always gives the same move text, so
// we only ever work out the newest move; older ones come from this cache.
const cache = new Map<string, string>()

function sanBetween(from: string, to: string): string {
  const id = from + "|" + to
  const cached = cache.get(id)
  if (cached) return cached

  const fen = `${from} 0 1` // keys hold only the first 4 FEN fields
  const before = new Game(fen)
  let text = "?"

  for (const move of before.legalMoves()) {
    const after = new Game(fen)
    after.makeMove(move)
    if (after.toJSON().keys.at(-1) === to) {
      text = toSan(before, move) + (after.isCheckmate() ? "#" : after.isCheck() ? "+" : "")
      break
    }
  }

  cache.set(id, text)
  return text
}

/**
 * Rebuilds the list of moves ("e4", "Nf3", ...) from Game.keys, which holds
 * the position after every move since the start of the game.
 */
export function buildHistory(keys: string[]): string[] {
  const moves: string[] = []
  for (let i = 0; i + 1 < keys.length; i++) moves.push(sanBetween(keys[i], keys[i + 1]))
  return moves
}
