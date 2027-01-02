// Igra proti računalniku (A3.3): zaslon z nastavitvami in nato partija.
// Vse teče v brskalniku (client side), strežnik ni potreben.
import { useEffect, useState } from 'react'
import { Game, isSquare, type Color } from 'shared'
import Board from '../../components/Board'
import type { BotRequest, BotResponse } from '../../bot/botWorker'
import { DIFFICULTIES, type Difficulty } from '../../bot/difficulty'
import './BotPage.css'

type ColorChoice = Color | 'random'

const COLOR_LABELS: Record<ColorChoice, string> = { w: 'White', b: 'Black', random: 'Random' }

export default function BotPage() {
  // Nastavitve
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [colorChoice, setColorChoice] = useState<ColorChoice>('w')

  // Partija: game === null pomeni, da smo še na zaslonu z nastavitvami.
  const [game, setGame] = useState<Game | null>(null)
  const [playerColor, setPlayerColor] = useState<Color>('w')
  // Game se spreminja "na mestu", zato FEN hranimo posebej, da React osveži prikaz.
  const [fen, setFen] = useState('')
  const [error, setError] = useState<string | null>(null)

  function start() {
    const color = colorChoice === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : colorChoice
    const newGame = new Game()
    setPlayerColor(color)
    setGame(newGame)
    setFen(newGame.fen())
    setError(null)
  }

  // Ko je na potezi računalnik, zaženemo Web Worker.
  useEffect(() => {
    if (!game || game.result() !== null || game.turn() === playerColor) return

    const worker = new Worker(new URL('../../bot/botWorker.ts', import.meta.url), { type: 'module' })
    let timer: number | undefined

    worker.onmessage = (event: MessageEvent<BotResponse>) => {
      const { move } = event.data
      // Kratek zamik, da igralec vidi svojo potezo, preden odgovori računalnik.
      timer = window.setTimeout(() => {
        if (move && game.makeMove(move)) setFen(game.fen())
      }, 300)
    }
    worker.onerror = () => setError('The computer failed to move. Start a new game.')
    worker.postMessage({ fen: game.fen(), difficulty } satisfies BotRequest)

    // Ob novi igri ali odhodu s strani prekinemo razmišljanje.
    return () => {
      worker.terminate()
      window.clearTimeout(timer)
    }
  }, [game, fen, playerColor, difficulty])

  // Poteza igralca. Vrne true, če je bila odigrana.
  function tryMove(from: string, to: string): boolean {
    if (!game || game.turn() !== playerColor) return false
    if (!isSquare(from) || !isSquare(to)) return false

    const candidates = game.legalMoves(from).filter((m) => m.to === to)
    if (candidates.length === 0) return false

    // Pri promociji za zdaj vedno izberemo damo.
    const move = candidates.find((m) => m.promotion === 'q') ?? candidates[0]
    if (!game.makeMove(move)) return false

    setFen(game.fen())
    return true
  }

  if (!game) {
    return (
      <main className="bot">
        <h1>Play against the computer</h1>

        <fieldset>
          <legend>Difficulty</legend>
          {(Object.keys(DIFFICULTIES) as Difficulty[]).map((level) => (
            <button key={level} aria-pressed={difficulty === level} onClick={() => setDifficulty(level)}>
              {DIFFICULTIES[level].label}
            </button>
          ))}
        </fieldset>

        <fieldset>
          <legend>Your color</legend>
          {(Object.keys(COLOR_LABELS) as ColorChoice[]).map((choice) => (
            <button key={choice} aria-pressed={colorChoice === choice} onClick={() => setColorChoice(choice)}>
              {COLOR_LABELS[choice]}
            </button>
          ))}
        </fieldset>

        <button className="bot-primary" onClick={start}>Start game</button>
      </main>
    )
  }

  const result = game.result()
  let status: string
  if (result) {
    const outcome = result.winner === null ? 'Draw' : result.winner === playerColor ? 'You win' : 'Computer wins'
    status = `${outcome} (${result.reason})`
  } else {
    const turn = game.turn() === playerColor ? 'Your move' : 'Computer is thinking…'
    status = game.isCheck() ? `${turn} (check)` : turn
  }

  return (
    <main className="bot">
      <p role="status">{error ?? status}</p>
      <div className="bot-board">
        <Board
          fen={fen}
          orientation={playerColor === 'w' ? 'white' : 'black'}
          interactive={!result && game.turn() === playerColor}
          onMove={tryMove}
        />
      </div>
      <button onClick={() => setGame(null)}>New game</button>
    </main>
  )
}
