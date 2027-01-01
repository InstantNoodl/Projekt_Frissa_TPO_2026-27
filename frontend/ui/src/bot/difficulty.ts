// Tri težavnosti računalniškega nasprotnika (A3.3).
export type Difficulty = 'easy' | 'medium' | 'hard'

export interface DifficultySettings {
  label: string
  maxDepth: number // največja globina iskanja v polpotezah
  timeLimitMs: number // največji čas razmišljanja
  randomChance: number // verjetnost naključne poteze (0 = nikoli)
}

export const DIFFICULTIES: Record<Difficulty, DifficultySettings> = {
  easy: { label: 'Easy', maxDepth: 1, timeLimitMs: 300, randomChance: 0.35 },
  // Globina 3 v običajnih pozicijah traja približno desetinko sekunde, v ostrih do ene sekunde.
  medium: { label: 'Medium', maxDepth: 3, timeLimitMs: 1000, randomChance: 0 },
  // Pri "hard" globino v praksi določi čas (iterativno poglabljanje).
  hard: { label: 'Hard', maxDepth: 20, timeLimitMs: 3000, randomChance: 0 },
}
