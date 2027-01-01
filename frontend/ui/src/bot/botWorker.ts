/**
 * Web Worker za računalniškega nasprotnika (A3.3).
 *
 * Teče v ločeni niti, zato uporabniški vmesnik med razmišljanjem ne zamrzne.
 * Prejme pozicijo (FEN) in težavnost, vrne izbrano potezo.
 */
import { findBestMove, indexToSquare, legalMoves, parseFen, type Move } from 'shared'
import { DIFFICULTIES, type Difficulty } from './difficulty'

export interface BotRequest {
  fen: string
  difficulty: Difficulty
}

export interface BotResponse {
  move: Move | null // null, če ni legalnih potez
}

self.onmessage = (event: MessageEvent<BotRequest>) => {
  const { fen, difficulty } = event.data
  const settings = DIFFICULTIES[difficulty]
  const position = parseFen(fen)

  // Lahka stopnja občasno namenoma odigra naključno potezo.
  let best
  if (Math.random() < settings.randomChance) {
    const moves = legalMoves(position)
    best = moves[Math.floor(Math.random() * moves.length)]
  } else {
    best = findBestMove(position, settings).bestMove
  }

  // Iskalnik uporablja indekse 0–63, razred Game pa zapis polj ("e2").
  const move: Move | null = best
    ? { from: indexToSquare(best.from), to: indexToSquare(best.to), promotion: best.promotion }
    : null

  self.postMessage({ move } satisfies BotResponse)
}
