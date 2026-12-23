import { useContext, useEffect, useState } from "react"
import Board from '../../components/Board'
import { useLocalGame } from '../../hooks/localGame'
import { JoinResponse, WSClientContext } from "../../context/WSClientContext"
import { Game } from "shared"
import { useParams } from "react-router-dom"
import InviteCard from "../Invite/InviteCard"

export default function GamePage() {
  const { roomId } = useParams()
  const { game, setGame, color, setColor, tryMove, applyMove } = useLocalGame()
  const [error, setError] = useState<string | null>(null)
  const WSClient = useContext(WSClientContext)

  useEffect(() => {
    if (!roomId)
      return

    const unsubscribers: (() => void)[] = [
      WSClient.on("join", (data: JoinResponse) => {
        if (!data.ok)
          return setError(data.error!)

        sessionStorage.setItem("roomId", roomId)
        setGame(new Game(data.game!.fen, data.game!.keys))
        setColor(data.color!)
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

  return (
    <div className="min-h-screen flex flex-row items-center justify-center gap-20 bg-slate-200 p-5">
      <div className="flex flex-col items-center justify-center gap-5">
        <p className="text-lg text-red-500">{error ?? "Error placeholder"}</p>
        <div className="flex flex-col items-center justify-center gap-5 bg-slate-100 p-4 rounded-sm">
          <Board fen={game.fen()} onMove={tryMove} orientation={color} interactive={game.result() === null} />
          {/* TEMPORARY debug line, to check the shared rules are connected. */}
          <p className="text-sm text-slate-500">
            {game.result()
              ? `Game over: ${game.result()!.reason}, winner: ${game.result()!.winner ?? 'none'}`
              : `${game.turn() === 'w' ? 'White' : 'Black'} to move${game.isCheck() ? ' (check)' : ''}`}
          </p>
        </div>
      </div>
      <InviteCard />
    </div>
  )
}