import type { Position } from "./position";
import { isSquareAttacked, pseudoLegalMoves, type BoardMove } from "./moves";
import { makeMove } from "./makemove";
import type { Color } from "./types";

// Ali je kralj strani, ki je na potezi, napaden (šah).
export function inCheck(position: Position): boolean {

    return kingAttacked(position, position.turn);
}

// Ali je kralj barve color napaden.
function kingAttacked(position: Position, color: Color): boolean {
    for (let i = 0; i < 64; i++) {
        const piece = position.board[i];

        if (piece !== null && piece.type === "k" && piece.color === color) {
            return isSquareAttacked(position, i, color === "w" ? "b" : "w");
        }
    }
    return false;
}

// Vse legalne poteze strani, ki je na potezi: psevdo-legalne poteze, po katerih lastni kralj ni napaden.
export function legalMoves(position: Position): BoardMove[] {

    const allMoves: BoardMove[] = pseudoLegalMoves(position);
    const legal: BoardMove[] = [];

    for (const move of allMoves) {

        const next = makeMove(position, move);

        if (!kingAttacked(next, position.turn)) {
            legal.push(move);
        }
    }
    return legal;
}

// Mat: strani na potezi je šah in nima legalne poteze.
export function isCheckmate(position: Position): boolean {

    return inCheck(position) && legalMoves(position).length === 0;
}

// Pat: strani na potezi ni šah, a nima legalne poteze.
export function isStalemate(position: Position): boolean {

    return !inCheck(position) && legalMoves(position).length === 0;
}
