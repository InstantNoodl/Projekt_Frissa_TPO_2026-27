// Small presentational pieces of the game screen (no game logic in here).
// Clocks, captured pieces, move history and the resign/draw buttons are
// placeholders until the server supports them.

type Color = "white" | "black"

export function PlayerPanel({
  who,
  color,
  active,
}: {
  who: "opponent" | "me"
  color: Color
  /** true while it is this player's turn */
  active: boolean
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
      {/* TODO: captured pieces */}
      <div className="player-captured">Captured pieces</div>
    </section>
  )
}

export function MoveHistory() {
  return (
    <section className="panel game-history">
      <h2 className="panel-title">Move history</h2>
      {/* TODO: list of moves */}
      <p className="panel-empty">Moves will appear here</p>
    </section>
  )
}

export function GameActions() {
  return (
    <div className="game-actions">
      {/* TODO: enable when the server supports resigning and draw offers */}
      <button className="game-btn" disabled title="Not available yet">
        Resign
      </button>
      <button className="game-btn" disabled title="Not available yet">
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
