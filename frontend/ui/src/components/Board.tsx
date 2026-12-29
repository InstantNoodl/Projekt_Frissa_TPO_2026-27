import { Chessboard, type ChessboardOptions } from 'react-chessboard'

export type BoardProps = {
  /** Position to display, as a FEN string. */
  fen: string

  /** Which side is at the bottom of the board. */
  orientation?: 'white' | 'black'

  /** When false, pieces cannot be moved (e.g. opponent's turn or game over). */
  interactive?: boolean
  
  /**
   * Called when the player drops a piece on a square.
   * Return true if the move was accepted, false to send the piece back.
   */
  onMove?: (from: string, to: string) => boolean
}

// All board colours live here, so the look is easy to change later.
const LIGHT_SQUARE = 'var(--board-light)'
const DARK_SQUARE = 'var(--board-dark)'

export default function Board({
  fen,
  orientation = 'white',
  interactive = true,
  onMove,
}: BoardProps) {
  const options: ChessboardOptions = {
    position: fen,
    boardOrientation: orientation,
    allowDragging: interactive,
    lightSquareStyle: { backgroundColor: LIGHT_SQUARE },
    darkSquareStyle: { backgroundColor: DARK_SQUARE },
    onPieceDrop: ({ sourceSquare, targetSquare }) => {
      if (!targetSquare || !onMove) return false
      return onMove(sourceSquare, targetSquare)
    },
  }

  return (
    <div className="w-full max-w-[640px]">
      <Chessboard options={options} />
    </div>
  )
}