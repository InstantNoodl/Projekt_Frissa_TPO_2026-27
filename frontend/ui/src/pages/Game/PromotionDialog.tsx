import { useEffect } from "react"
import type { Color, PromotionPiece } from "shared"
import PieceIcon from "../../components/PieceIcon"

const CHOICES: { piece: PromotionPiece; name: string }[] = [
  { piece: "q", name: "Queen" },
  { piece: "r", name: "Rook" },
  { piece: "b", name: "Bishop" },
  { piece: "n", name: "Knight" },
]

/**
 * Shown on top of the board when a pawn reaches the last row.
 * Purely presentational: it only reports the player's choice (or a cancel).
 */
export default function PromotionDialog({
  color,
  onSelect,
  onCancel,
}: {
  color: Color
  onSelect: (piece: PromotionPiece) => void
  onCancel: () => void
}) {
  // Escape cancels the move (the pawn simply stays where it was)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onCancel])

  return (
    <div className="promotion-backdrop" onClick={onCancel}>
      <div
        className="promotion-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Choose a piece to promote to"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="promotion-title">Promote to</p>
        <div className="promotion-choices">
          {CHOICES.map(({ piece, name }) => (
            <button
              key={piece}
              className="promotion-choice"
              aria-label={name}
              title={name}
              autoFocus={piece === "q"}
              onClick={() => onSelect(piece)}
            >
              <PieceIcon color={color} type={piece} size={56} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
