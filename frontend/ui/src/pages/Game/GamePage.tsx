import { useContext, useEffect, useMemo, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Game, isSquare, type GameResult, type PromotionPiece } from "shared"
import Board from "../../components/Board"
import { useLocalGame } from "../../hooks/localGame"
import { JoinResponse, WSClientContext } from "../../context/WSClientContext"
import { buildHistory } from "../../utils/history"
import { capturedPieces } from "../../utils/captured"
import PromotionDialog from "./PromotionDialog"
import { ConfirmDialog, GameOverDialog } from "./Dialogs"
import { RESIGN_DRAW_READY } from "./features"
import { useLeaveGuard } from "../../hooks/useLeaveGuard"
import { GameActions, MessageCard, MoveHistory, PlayerPanel } from "./GamePanels"
import "./GamePage.css"

// The key makes React start from a clean state whenever the room changes.
export default function GamePage() {
  const { roomId } = useParams()
  return <GameView key={roomId} roomId={roomId} />
}

const DRAW_REASONS: Record<string, string> = {
  stalemate: "stalemate",
  "fifty-move": "the fifty-move rule",
  repetition: "repetition",
  "insufficient-material": "insufficient material",
}

function describeResult(result: GameResult, myColor: "white" | "black"): { headline: string; detail: string } {
  if (result.winner === null)
    return { headline: "It's a draw", detail: `By ${DRAW_REASONS[result.reason] ?? result.reason}` }

  const won = result.winner === myColor[0]
  const detail =
    result.reason === "checkmate" ? "By checkmate"
    : result.reason === "resign" ? (won ? "Your opponent resigned" : "You resigned")
    : result.reason === "opponent-left" ? "Your opponent left the game"
    : `By ${result.reason}`

  return { headline: won ? "You win!" : "You lose.", detail }
}

function GameView({ roomId }: { roomId?: string }) {
  const navigate = useNavigate()
  const WSClient = useContext(WSClientContext)
  const { game, setGame, color, setColor, tryMove, applyMove } = useLocalGame()

  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState(false)
  // set while the player is choosing what to promote a pawn to
  const [resultDismissed, setResultDismissed] = useState(false) // "See the board" was clicked
  const [confirm, setConfirm] = useState<"resign" | "draw" | null>(null)
  const [promotion, setPromotion] = useState<{ from: string; to: string } | null>(null)

  useEffect(() => {
    if (!roomId)
      return

    const unsubscribers: (() => void)[] = [
      WSClient.on("join", (data: JoinResponse) => {
        if (!data.ok)
          return setError(data.error ?? "Could not join the room")

        sessionStorage.setItem("roomId", roomId)
        setGame(new Game(data.game!.fen, data.game!.keys))
        setColor(data.color!)
        setJoined(true)
      })
    ]

    WSClient.joinRoom(roomId)

    return () => unsubscribers.forEach(fn => fn())
  }, [roomId])

  // ask before leaving while the game is still running
  const leave = useLeaveGuard(joined && game.result() === null)

  // the list of moves, rebuilt from the game whenever the position changes
  const fen = game.fen()
  // `game` is a mutable object, so `fen` is what tells us the position changed
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const moves = useMemo(() => buildHistory(game.toJSON().keys), [game, fen])

  useEffect(() => {
    const unsubscribers: (() => void)[] = [
      WSClient.on("move", applyMove)
    ]

    return () => unsubscribers.forEach(fn => fn())
  }, [game])

  if (error)
    return (
      <MessageCard
        title="Can't join this game"
        text={error}
        actionLabel="Back to home"
        onAction={() => navigate("/")}
      />
    )

  if (!joined)
    return <MessageCard title="Joining the room…" />

  const result = game.result()
  const myTurn = game.turn() === color[0]
  const opponentColor = color === "white" ? "black" : "white"

  // Called when a piece is dropped on the board.
  // A pawn reaching the last row needs the player's choice first, so we
  // open the dialog instead of sending the move.
  function handleMove(from: string, to: string): boolean {
    if (isSquare(from) && isSquare(to)) {
      const isPromotion = game.legalMoves(from).some((m) => m.to === to && m.promotion)
      if (isPromotion) {
        setPromotion({ from, to })
        return false
      }
    }
    return tryMove(from, to)
  }

  function choosePromotion(piece: PromotionPiece) {
    if (promotion) tryMove(promotion.from, promotion.to, piece)
    setPromotion(null)
  }

  const { byWhite, byBlack, balance } = capturedPieces(game)
  const myCaptured = color === "white" ? byWhite : byBlack
  const opponentCaptured = color === "white" ? byBlack : byWhite
  const myLead = color === "white" ? balance : -balance

  const outcome = result ? describeResult(result, color) : null
  const status = outcome
    ? `${outcome.headline} ${outcome.detail}`
    : `${myTurn ? "Your move" : "Opponent's move"}${game.isCheck() ? " – check!" : ""}`

  return (
    <main className="game">
      <div className="game-header">
        <p className={`game-status${result ? " game-status--over" : ""}`} aria-live="polite">
          {status}
        </p>
        {result && (
          <button className="game-btn game-btn--inline" onClick={() => navigate("/")}>
            Back to home
          </button>
        )}
      </div>

      <div className="game-grid">
        <section className="game-board">
          <Board
            fen={game.fen()}
            onMove={handleMove}
            orientation={color}
            interactive={result === null && myTurn && !promotion}
          />
          {promotion && myTurn && !result && (
            <PromotionDialog
              color={color === "white" ? "w" : "b"}
              onSelect={choosePromotion}
              onCancel={() => setPromotion(null)}
            />
          )}
        </section>

        <PlayerPanel who="opponent" color={opponentColor} active={!result && !myTurn}
          captured={opponentCaptured} advantage={Math.max(0, -myLead)} />
        <PlayerPanel who="me" color={color} active={!result && myTurn}
          captured={myCaptured} advantage={Math.max(0, myLead)} />
        <MoveHistory moves={moves} />
        <GameActions
          onResign={RESIGN_DRAW_READY && !result ? () => setConfirm("resign") : undefined}
          onDraw={RESIGN_DRAW_READY && !result ? () => setConfirm("draw") : undefined}
        />
      </div>

      {outcome && !resultDismissed && (
        <GameOverDialog
          headline={outcome.headline}
          detail={outcome.detail}
          onSeeBoard={() => setResultDismissed(true)}
          onHome={() => navigate("/")}
        />
      )}

      {confirm === "resign" && (
        <ConfirmDialog
          title="Resign the game?"
          text="Your opponent will win."
          confirmLabel="Resign"
          onCancel={() => setConfirm(null)}
          onConfirm={() => setConfirm(null) /* TODO: send "resign" to the server */}
        />
      )}

      {confirm === "draw" && (
        <ConfirmDialog
          title="Offer a draw?"
          text="Your opponent can accept or decline."
          confirmLabel="Offer draw"
          onCancel={() => setConfirm(null)}
          onConfirm={() => setConfirm(null) /* TODO: send "draw_offer" to the server */}
        />
      )}

      {leave.target && (
        <ConfirmDialog
          title="Leave the game?"
          text="The game is still in progress."
          confirmLabel="Leave game"
          cancelLabel="Stay"
          onCancel={leave.stay}
          onConfirm={leave.leave}
        />
      )}
    </main>
  )
}
