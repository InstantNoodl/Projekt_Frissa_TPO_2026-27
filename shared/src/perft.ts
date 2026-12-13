import type { Position } from "./position";
import { legalMoves } from "./legal";
import { makeMove } from "./makemove";

// Perft: število vseh zaporedij legalnih potez dolžine depth.
// Primerjamo ga z znanimi vrednostmi in tako preverimo generator potez in makeMove.
export function perft(position: Position, depth: number): number {

    let num = 0;

    if (depth === 0) {
        return 1;
    }

    const moves = legalMoves(position);

    for (const move of moves) {
        const newPosition = makeMove(position, move);
        num += perft(newPosition, depth - 1);
    }

    return num;

}
