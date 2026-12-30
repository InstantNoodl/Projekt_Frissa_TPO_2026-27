import type { Color, PieceType } from "shared"
import { pieceSet } from "./pieceSet"

/** A single piece picture, e.g. <PieceIcon color="w" type="p" size={20} /> */
export default function PieceIcon({ color, type, size = 20 }: { color: Color; type: PieceType; size?: number }) {
  const render = pieceSet[`${color}${type.toUpperCase()}`]
  return (
    <span className="piece-icon" style={{ width: size, height: size }}>
      {render()}
    </span>
  )
}
