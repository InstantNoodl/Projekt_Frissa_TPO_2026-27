/**
 * Ocenjevalna funkcija (aktivnost A3.2).
 *
 * Iskalni algoritem (search.ts) jo uporablja, da pozicijo spremeni v število.
 * Ocena je sestavljena iz dveh delov:
 *   1. material: katere figure ima posamezna stran,
 *   2. položaj: na katerih poljih te figure stojijo.
 *
 * Enota je stotinka kmeta (100 = en kmet).
 * Vrednosti in tabele so povzete po "Simplified Evaluation Function"
 * (Tomasz Michniewski, Chess Programming Wiki).
 */
import type { Position } from "./position";
import type { Color, PieceType } from "./types";

/** Materialne vrednosti figur. Kralja ni mogoče vzeti, zato je vreden 0. */
const PIECE_VALUES: Record<PieceType, number> = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 0,
};

/*
 * TABELE VREDNOSTI POLJ
 *
 * Vsako število pove, koliko je figura na tem polju boljša (+) ali slabša (-).
 * Tabele so zapisane tako, kot šahovnico vidi beli:
 * zgornja vrstica je 8. vrsta, spodnja 1. vrsta, levi stolpec je linija a.
 * Za črnega tabelo prezrcalimo (glej tableIndex).
 */

// Kmet: nagrajujemo napredovanje in zasedanje sredine.
const PAWN_TABLE = [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
];

// Konj: močan v sredini, šibek na robu in v kotih.
const KNIGHT_TABLE = [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
];

// Lovec: dobre so dolge diagonale, slabi robovi.
const BISHOP_TABLE = [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
];

// Trdnjava: dobra na 7. vrsti in na sredinskih linijah.
const ROOK_TABLE = [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
];

// Dama: rahlo nagrajujemo sredino, da ne obtiči na robu.
const QUEEN_TABLE = [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
];

// Kralj v sredini igre: naj se skrije (po rokadi) za lastne kmete.
const KING_MIDDLEGAME_TABLE = [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
];

// Kralj v končnici: naj bo aktiven in v sredini.
const KING_ENDGAME_TABLE = [
    -50,-40,-30,-20,-20,-30,-40,-50,
    -30,-20,-10,  0,  0,-10,-20,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 30, 40, 40, 30,-10,-30,
    -30,-10, 20, 30, 30, 20,-10,-30,
    -30,-30,  0,  0,  0,  0,-30,-30,
    -50,-30,-30,-30,-30,-30,-30,-50,
];

/** Tabele za vse figure razen kralja, ki ima dve (glej zgoraj). */
const PIECE_TABLES = {
    p: PAWN_TABLE,
    n: KNIGHT_TABLE,
    b: BISHOP_TABLE,
    r: ROOK_TABLE,
    q: QUEEN_TABLE,
};

/**
 * Pretvori indeks polja na šahovnici v indeks v tabeli.
 *
 * Na šahovnici je indeks 0 = a1, v tabelah pa je prvi element a8.
 * Za belega zato obrnemo vrste (square ^ 56). Za črnega obračanje
 * ni potrebno, ker s tem tabelo ravno prezrcalimo na njegovo stran.
 */
function tableIndex(square: number, color: Color): number {
    return color === "w" ? square ^ 56 : square;
}

/**
 * Ali smo v končnici?
 *
 * Končnica je, ko nobena stran nima dame, ali pa ima vsaka stran z damo
 * poleg nje največ enega lovca ali konja (in nobene trdnjave).
 * Kmetov pri tem ne štejemo.
 */
function isEndgame(position: Position): boolean {
    const queens = { w: 0, b: 0 };
    const rooks = { w: 0, b: 0 };
    const minors = { w: 0, b: 0 };

    for (const piece of position.board) {
        if (piece === null) {
            continue;
        }
        if (piece.type === "q") {
            queens[piece.color]++;
        } else if (piece.type === "r") {
            rooks[piece.color]++;
        } else if (piece.type === "n" || piece.type === "b") {
            minors[piece.color]++;
        }
    }

    return (["w", "b"] as const).every(
        (color) => queens[color] === 0 || (rooks[color] === 0 && minors[color] <= 1)
    );
}

/**
 * Samo materialna razlika, brez položaja figur.
 *
 * @param position Trenutna pozicija.
 * @param perspective Barva, s katere vidika ocenjujemo.
 * @returns Pozitivno, če ima izbrana barva več materiala.
 */
export function evaluateMaterial(position: Position, perspective: Color): number {
    let score = 0;

    for (const piece of position.board) {
        if (piece !== null) {
            const value = PIECE_VALUES[piece.type];
            score += piece.color === perspective ? value : -value;
        }
    }

    return score;
}

/**
 * Celotna ocena pozicije: material + položaj figur.
 * To funkcijo uporablja iskalni algoritem.
 *
 * @param position Trenutna pozicija (funkcija je ne spreminja).
 * @param perspective Barva, s katere vidika ocenjujemo.
 * @returns Pozitivno, če je pozicija ugodna za izbrano barvo.
 */
export function evaluatePosition(position: Position, perspective: Color): number {
    const kingTable = isEndgame(position) ? KING_ENDGAME_TABLE : KING_MIDDLEGAME_TABLE;
    let score = 0;

    for (let square = 0; square < 64; square++) {
        const piece = position.board[square];

        if (piece === null) {
            continue;
        }

        const table = piece.type === "k" ? kingTable : PIECE_TABLES[piece.type];
        const value = PIECE_VALUES[piece.type] + table[tableIndex(square, piece.color)];

        // Lastne figure oceno povečajo, nasprotnikove jo zmanjšajo.
        score += piece.color === perspective ? value : -value;
    }

    return score;
}
