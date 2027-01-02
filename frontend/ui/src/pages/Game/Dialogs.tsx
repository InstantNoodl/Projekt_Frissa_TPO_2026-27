import { useEffect, useId, type ReactNode } from "react"

/** Shared look for all pop-ups on the game screen (covers the whole page). */
function Dialog({
  title,
  children,
  actions,
  onClose,
}: {
  title: string
  children?: ReactNode
  actions: ReactNode
  /** called on Escape; leave out for dialogs that must be answered */
  onClose?: () => void
}) {
  const titleId = useId()

  useEffect(() => {
    if (!onClose) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <h2 className="dialog-title" id={titleId}>{title}</h2>
        {children && <p className="dialog-text">{children}</p>}
        <div className="dialog-actions">{actions}</div>
      </div>
    </div>
  )
}

/** "Are you sure?" pop-up. Focus starts on Cancel, the safe choice. */
export function ConfirmDialog({
  title,
  text,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: {
  title: string
  text?: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}) {
  return (
    <Dialog
      title={title}
      onClose={onCancel}
      actions={
        <>
          <button className="game-btn" autoFocus onClick={onCancel}>{cancelLabel}</button>
          <button className="game-btn" onClick={onConfirm}>{confirmLabel}</button>
        </>
      }
    >
      {text}
    </Dialog>
  )
}

/** Shown when the game ends: who won, and why. */
export function GameOverDialog({
  headline,
  detail,
  onSeeBoard,
  onHome,
}: {
  headline: string
  detail: string
  onSeeBoard: () => void
  onHome: () => void
}) {
  return (
    <Dialog
      title={headline}
      actions={
        <>
          <button className="game-btn" autoFocus onClick={onSeeBoard}>See the board</button>
          <button className="game-btn" onClick={onHome}>Back home</button>
        </>
      }
    >
      {detail}
    </Dialog>
  )
}
