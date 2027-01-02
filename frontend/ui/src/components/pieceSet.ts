import { defaultPieces } from "react-chessboard"

/**
 * The ONE place that decides what the pieces look like.
 * Right now it is react-chessboard's built-in set. When our own sprites are
 * drawn, replace this object (and pass it to <Chessboard options={{ pieces }} />)
 * and the captured-pieces rows change with it.
 */
export const pieceSet = defaultPieces
