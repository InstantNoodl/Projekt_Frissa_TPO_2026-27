import { indexToSquare, type Position } from "./position";
import type { BoardMove } from "./moves";

// Odigra potezo in vrne novo pozicijo; vhodne pozicije ne spremeni.
// Poteza mora biti psevdo-legalna (npr. iz pseudoLegalMoves): makeMove je ne preverja.
export function makeMove(position: Position, move: BoardMove): Position {


    // vhodna pozicija mora ostati nespremenjena, ...position je shallow copy, zato
    // board in castling kopiramo posebej 
    const next: Position = {
        ...position,
        board: [...position.board],
        castling: { ...position.castling },
    };

    const piece = position.board[move.from];

    if (piece === null) {
        throw new Error(`Na polju ${indexToSquare(move.from)} ni figure`);
    }

    const isCapture = position.board[move.to] !== null;

    next.board[move.to] = piece;
    next.board[move.from] = null;

    const currentTurn = position.turn;

    next.turn = currentTurn === "w" ? "b" : "w";

    // Števec za pravilo 50 potez: ponastavita ga le poteza kmeta in jemanje.
    if (isCapture || piece.type === "p") {
        next.halfmoveClock = 0;
    } else {
        next.halfmoveClock++;
    }

    if (currentTurn === "b") {
        next.fullmoveNumber++;
    }

    next.enPassant = null;
    if (piece.type === "p" && Math.abs(move.to - move.from) === 16) {
        next.enPassant = position.turn === "w" ? move.from + 8 : move.from - 8;
    }

    // En passant: vzeti kmet ne stoji na ciljnem polju, ampak eno polje za njim.
    if (piece.type === "p" && move.to === position.enPassant) {
        const dir = position.turn === "w" ? 1 : -1;
        next.board[move.to - dir * 8] = null;
    }

    // Promocija: na ciljno polje postavimo novo figuro.
    if (move.promotion !== undefined) {
        next.board[move.to] = { color: piece.color, type: move.promotion };
    }

    // Poteza kralja, ta izgubi obe pravici do rokade, pri rokadi premaknemo še trdnjavo.
    if (piece.type === "k") {

        if (position.turn === "w") {
            next.castling.whiteKingside = false;
            next.castling.whiteQueenside = false;
        } else {
            next.castling.blackKingside = false;
            next.castling.blackQueenside = false;
        }

        if (Math.abs(move.to - move.from) === 2) {
            if (move.from < move.to) {
                next.board[move.from + 1] = { color: piece.color, type: "r" };
                next.board[move.to + 1] = null;
            } else {
                next.board[move.from - 1] = { color: piece.color, type: "r" };
                next.board[move.to - 2] = null;
            }
        }
    }

    // Preverjanje za premik ali capture trdnjave
    if (move.to === 0 || move.from === 0) {
        next.castling.whiteQueenside = false;
    }
    if (move.to === 7 || move.from === 7) {
        next.castling.whiteKingside = false;
    } 
    if (move.to === 56 || move.from === 56) {
        next.castling.blackQueenside = false;
    }
    if (move.to === 63 || move.from === 63) {
        next.castling.blackKingside = false;
    }

    return next;
}
