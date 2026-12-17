import Board from '../../components/Board'
import { useLocalGame } from '../../hooks/localGame'

export default function GamePage() {
  const { fen, turn, isCheck, result, tryMove } = useLocalGame()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-100 p-4">
      <Board fen={fen} onMove={tryMove} interactive={result === null} />

      {/* TEMPORARY debug line, to check the shared rules are connected. */}
      <p className="text-sm text-slate-500">
        {result
          ? `Game over: ${result.reason}, winner: ${result.winner ?? 'none'}`
          : `${turn === 'w' ? 'White' : 'Black'} to move${isCheck ? ' (check)' : ''}`}
      </p>
    </div>
  )
}