// Small presentational pieces of the game screen (no game logic in here).
// Clocks, captured pieces, move history and the resign/draw buttons are
// placeholders until the server supports them.

import { useEffect, useRef } from "react"
import type { PieceType } from "shared"
import PieceIcon from "../../components/PieceIcon"

type Color = "white" | "black"

export function PlayerPanel({
  who,
  color,
  active,
  captured,
  advantage,
}: {
  who: "opponent" | "me"
  color: Color
  /** true while it is this player's turn */
  active: boolean
  /** pieces this player has captured (shown in the opponent's colour) */
  captured: PieceType[]
  /** material this player is ahead by (0 = not ahead) */
  advantage: number
}) {
  const name = who === "me" ? "You" : "Opponent"

  return (
    <section className={`player player--${who}`} aria-label={`${name} (${color})`}>
      <div className={`player-clock${active ? " player-clock--active" : ""}`}>
        <span className="player-name">
          {name} · {color}
        </span>
        {/* TODO: real clock, once the server sends time */}
        <span className="player-time">--:--</span>
      </div>
      <div className="player-captured" aria-label="Captured pieces">
        {captured.map((type, i) => (
          <PieceIcon key={i} color={color === "white" ? "b" : "w"} type={type} size={22} />
        ))}
        {advantage > 0 && <span className="player-advantage">+{advantage}</span>}
      </div>
    </section>
  )
}

export function MoveHistory({ moves }: { moves: string[] }) {
  const listRef = useRef<HTMLOListElement>(null)

  // keep the newest move in view
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [moves.length])

  // two moves (white, black) per row, like Lichess
  const rows = []
  for (let i = 0; i < moves.length; i += 2)
    rows.push({ number: i / 2 + 1, white: i, black: i + 1 })

  const move = (i: number) => (
    <span className={`move${i === moves.length - 1 ? " move--last" : ""}`}>{moves[i] ?? ""}</span>
  )

  return (
    <section className="panel game-history">
      <h2 className="panel-title">Move history</h2>
      {rows.length === 0 ? (
        <p className="panel-empty">No moves yet</p>
      ) : (
        <ol className="move-list" ref={listRef}>
          {rows.map((r) => (
            <li key={r.number} className="move-row">
              <span className="move-number">{r.number}.</span>
              {move(r.white)}
              {move(r.black)}
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

export function GameActions({ onResign, onDraw }: { onResign?: () => void; onDraw?: () => void }) {
  // a button is disabled while there is no handler (backend not ready yet)
  return (
    <div className="game-actions">
      <button className="game-btn" disabled={!onResign} title={onResign ? undefined : "Not available yet"} onClick={onResign}>
        Resign
      </button>
      <button className="game-btn" disabled={!onDraw} title={onDraw ? undefined : "Not available yet"} onClick={onDraw}>
        Draw
      </button>
    </div>
  )
}

/** A centred card for states like "joining" or "room not found". */
export function MessageCard({
  title,
  text,
  actionLabel,
  onAction,
}: {
  title: string
  text?: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="game-message">
      <section className="game-message-card">
        <h1 className="game-message-title">{title}</h1>
        {text && <p className="game-message-text">{text}</p>}
        {actionLabel && (
          <button className="game-btn" onClick={onAction}>
            {actionLabel}
          </button>
        )}
      </section>
    </div>
  )
}
