import type { Position } from "./position";
import { isSquareAttacked, pseudoLegalMoves, type BoardMove } from "./moves";
import { makeMove } from "./makemove";
import type { Color } from "./types";

// Ali je kralj strani, ki je na potezi, napaden (šah).
export function inCheck(position: Position): boolean {

    return kingAttacked(position, position.turn);
}

// Polje kralja barve color ali -1, če ga ni.
function findKing(position: Position, color: Color): number {
    for (let i = 0; i < 64; i++) {
        const piece = position.board[i];

        if (piece !== null && piece.type === "k" && piece.color === color) {
            return i;
        }
    }
    return -1;
}

// Ali je kralj barve color napaden. Brez kralja vrne false.
export function kingAttacked(position: Position, color: Color): boolean {
    const king = findKing(position, color);

    return king !== -1 && isSquareAttacked(position, king, color === "w" ? "b" : "w");
}

// Vse legalne poteze strani, ki je na potezi: psevdo-legalne poteze, po katerih lastni kralj ni napaden.
export function legalMoves(position: Position): BoardMove[] {

    const allMoves: BoardMove[] = pseudoLegalMoves(position);
    const enemy: Color = position.turn === "w" ? "b" : "w";

    // Kralja poiščemo enkrat. Premakne se le, če je poteza poteza kralja.
    const king = findKing(position, position.turn);

    if (king === -1) {
        return allMoves;
    }

    const legal: BoardMove[] = [];

    for (const move of allMoves) {

        const next = makeMove(position, move);
        const kingSquare = move.from === king ? move.to : king;

        if (!isSquareAttacked(next, kingSquare, enemy)) {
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
