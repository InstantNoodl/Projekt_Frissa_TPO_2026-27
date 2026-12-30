import { useContext, useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { Game, type GameResult } from "shared"
import Board from "../../components/Board"
import { useLocalGame } from "../../hooks/localGame"
import { JoinResponse, WSClientContext } from "../../context/WSClientContext"
import { capturedPieces } from "../../utils/captured"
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

function describeResult(result: GameResult, myColor: "white" | "black"): string {
  if (result.winner === null)
    return `Draw by ${DRAW_REASONS[result.reason] ?? result.reason}`

  const how = result.reason === "checkmate" ? "Checkmate. " : ""
  return `${how}${result.winner === myColor[0] ? "You win!" : "You lose."}`
}

function GameView({ roomId }: { roomId?: string }) {
  const navigate = useNavigate()
  const WSClient = useContext(WSClientContext)
  const { game, setGame, color, setColor, tryMove, applyMove } = useLocalGame()

  const [error, setError] = useState<string | null>(null)
  const [joined, setJoined] = useState(false)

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

  const { byWhite, byBlack, balance } = capturedPieces(game)
  const myCaptured = color === "white" ? byWhite : byBlack
  const opponentCaptured = color === "white" ? byBlack : byWhite
  const myLead = color === "white" ? balance : -balance

  const status = result
    ? describeResult(result, color)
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
            onMove={tryMove}
            orientation={color}
            interactive={result === null && myTurn}
          />
        </section>

        <PlayerPanel who="opponent" color={opponentColor} active={!result && !myTurn}
          captured={opponentCaptured} advantage={Math.max(0, -myLead)} />
        <PlayerPanel who="me" color={color} active={!result && myTurn}
          captured={myCaptured} advantage={Math.max(0, myLead)} />
        <MoveHistory />
        <GameActions />
      </div>
    </main>
  )
}
