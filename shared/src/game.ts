import type { Color, GameResult, Move, Piece, Square } from "./types";
import { indexToSquare, squareToIndex, type Position } from "./position";
import { parseFen, START_FEN, toFen } from "./fen";
import { makeMove } from "./makemove";
import { inCheck, isCheckmate, isStalemate, legalMoves } from "./legal";
import { isFiftyMoveRule, isInsufficientMaterial, isThreefoldRepetition, positionKey } from "./draws";
import type { BoardMove } from "./moves";

// Igra: hrani trenutno pozicijo in ključe vseh pozicij.
// Navzven uporablja polja kot nize ("e4"), znotraj indekse 0–63.
export class Game {
    private position: Position;
    private keys: string[];

    // Brez argumenta: začetna pozicija. Neveljaven FEN vrže napako.
    constructor(fen: string = START_FEN) {
        this.position = parseFen(fen);
        this.keys = [positionKey(this.position)];
    }

    // Trenutna pozicija v zapisu FEN.
    fen(): string {
        return toFen(this.position);
    }

    // Kdo je na potezi.
    turn(): Color {
        return this.position.turn;
    }

    // Šahovnica 8 × 8; board()[0] je 8. vrsta (a8 … h8). Vrne kopijo, torej jo lahko spreminjaš.
    board(): (Piece | null)[][] {

        const board: (Piece | null)[][] = [];

        for (let row = 0; row < 8; row++) {
            const line: (Piece | null)[] = [];
            for (let col = 0; col < 8; col++) {
                line.push(this.position.board[(7 - row) * 8 + col]);
            }
            board.push(line);
        }
        return board;
    }

    // Vse legalne poteze ali samo tiste s polja from. Po koncu igre ni potez. Neveljavno polje vrže napako.
    legalMoves(from?: Square): Move[] {

        // Igra je končana, ni več potez
        if (this.result() !== null) {
            return [];
        }

        const fromIdx = from === undefined ? undefined : squareToIndex(from);

        const moves: Move[] = [];
        const legalMovs: BoardMove[] = legalMoves(this.position);

        for (const m of legalMovs) {
            if (fromIdx !== undefined && m.from !== fromIdx) {
                continue;
            }
            const move: Move = { from: indexToSquare(m.from), to: indexToSquare(m.to) };
            if (m.promotion !== undefined) {
                move.promotion = m.promotion;
            }
            moves.push(move);
        }

        return moves;
    }

    // Odigra potezo, če je legalna, in vrne true. Sicer vrne false. Napačno oblikovano polje vrže napako.
    makeMove(move: Move): boolean {

        // Igra je končana -> false
        if (this.result() !== null) {
            return false;
        }

        const moveFrom = squareToIndex(move.from);
        const moveTo = squareToIndex(move.to);

        const moves = legalMoves(this.position);

        for (const candidateMove of moves) {
            if (candidateMove.from === moveFrom && candidateMove.to === moveTo && candidateMove.promotion === move.promotion) {

                this.position = makeMove(this.position, candidateMove);
                this.keys.push(positionKey(this.position));
                return true;
            }
        }

        return false;
    }

    // Šah za stran na potezi.
    isCheck(): boolean {
        return inCheck(this.position);
    }

    // Mat za stran na potezi.
    isCheckmate(): boolean {
        return isCheckmate(this.position);
    }

    // Ali je pat.
    isStalemate(): boolean {
        return isStalemate(this.position);
    }

    // Remi: pat, pravilo 50 potez, trikratna ponovitev ali premalo materiala.
    isDraw(): boolean {
        if (this.isCheckmate()) {
            return false;
        }

        return isStalemate(this.position)
            || isFiftyMoveRule(this.position)
            || isThreefoldRepetition(this.keys)
            || isInsufficientMaterial(this.position);
    }

    // Rezultat ali null, dokler igra teče.
    // Predaje (resign) in odhoda nasprotnika (opponent-left) tu ni, to določi strežnik.
    result(): GameResult | null {

        if (isCheckmate(this.position)) {
            const oppColor = this.position.turn === "w" ? "b" : "w";
            return { winner: oppColor, reason: "checkmate" };
        }
        if (isStalemate(this.position)) {
            return { winner: null, reason: "stalemate" };
        }
        if (isFiftyMoveRule(this.position)) {
            return { winner: null, reason: "fifty-move" };
        }
        if (isThreefoldRepetition(this.keys)) {
            return { winner: null, reason: "repetition" };
        }
        if (isInsufficientMaterial(this.position)) {
            return { winner: null, reason: "insufficient-material" };
        }

        return null;
    }
}
