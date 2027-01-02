import type { Color, GameResult, HistoryEntry, Move, Piece, Square } from "./types";
import { indexToSquare, squareToIndex, type Position } from "./position";
import { parseFen, START_FEN, toFen } from "./fen";
import { makeMove } from "./makemove";
import { inCheck, isCheckmate, isStalemate, legalMoves } from "./legal";
import { isFiftyMoveRule, isInsufficientMaterial, isThreefoldRepetition, positionKey } from "./draws";
import type { BoardMove } from "./moves";
import { toSan } from "./san";

// Notranja poteza (indeksi 0–63) v zunanjo obliko ("e2", "e4").
function toMove(m: BoardMove): Move {
    const move: Move = { from: indexToSquare(m.from), to: indexToSquare(m.to) };
    if (m.promotion !== undefined) {
        move.promotion = m.promotion;
    }
    return move;
}

// Kopija vnosa zgodovine, da ga klicatelj ne more spremeniti v igri.
function copyEntry(entry: HistoryEntry): HistoryEntry {
    return { move: { ...entry.move }, san: entry.san };
}

// Igra: hrani trenutno pozicijo, ključe vseh pozicij in odigrane poteze.
// Navzven uporablja polja kot nize ("e4"), znotraj indekse 0–63.
export class Game {
    private position: Position;
    private keys: string[];
    private played: HistoryEntry[];

    // Brez argumenta: začetna pozicija. Neveljaven FEN vrže napako.
    // keys in history sta za nadaljevanje igre iz toJSON() (npr. po osvežitvi strani).
    constructor(fen: string = START_FEN, keys?: string[], history?: HistoryEntry[]) {
        this.position = parseFen(fen);
        this.keys = keys ?? [positionKey(this.position)];
        this.played = history?.map(copyEntry) ?? [];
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
        const fromIdx = from === undefined ? undefined : squareToIndex(from);

        // Igra je končana, ni več potez
        if (this.result() !== null) {
            return [];
        }

        const moves: Move[] = [];
        const legalMovs: BoardMove[] = legalMoves(this.position);

        for (const m of legalMovs) {
            if (fromIdx !== undefined && m.from !== fromIdx) {
                continue;
            }
            moves.push(toMove(m));
        }

        return moves;
    }

    // Odigra potezo, če je legalna, in vrne true. Sicer vrne false. Po koncu igre vrne false.
    // Napačno oblikovano polje vrže napako.
    makeMove(move: Move): boolean {
        const moveFrom = squareToIndex(move.from);
        const moveTo = squareToIndex(move.to);

        // Igra je končana -> false
        if (this.result() !== null) {
            return false;
        }

        const moves = legalMoves(this.position);

        for (const candidateMove of moves) {
            if (candidateMove.from === moveFrom && candidateMove.to === moveTo && candidateMove.promotion === move.promotion) {

                // Zapis SAN potrebuje pozicijo pred potezo.
                const san = toSan(this.position, candidateMove);

                this.position = makeMove(this.position, candidateMove);
                this.keys.push(positionKey(this.position));
                this.played.push({ move: toMove(candidateMove), san });
                return true;
            }
        }

        return false;
    }

    // Odigrane poteze od začetka, najstarejša prva. Vrne kopijo.
    history(): HistoryEntry[] {
        return this.played.map(copyEntry);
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
        const result = this.result();
        return result !== null && result.winner === null;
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

    // Za pošiljanje igre (npr. strežnik ob ponovni vključitvi): new Game(fen, keys, history) jo obnovi.
    toJSON() {
        return {
            fen: this.fen(),
            keys: this.keys,
            history: this.played
        }
    }
}
