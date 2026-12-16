import Board from '../components/Board'
import { useMockGame } from '../mocks/useMockGame'

export default function GamePage() {
  const { fen, tryMove } = useMockGame()

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <Board fen={fen} onMove={tryMove} />
    </div>
  )
}