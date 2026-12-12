import { isSquare, type Color, type Piece, type Square } from "./types";

export interface CastlingRights {
    whiteKingside: boolean;
    whiteQueenside: boolean;
    blackKingside: boolean;
    blackQueenside: boolean;
}

// Celotna pozicija: vse, kar je zapisano v FEN.
export interface Position {
    board: (Piece | null)[];    // 64 polj: indeks 0 = a1, 7 = h1, 8 = a2, 63 = h8
    turn: Color;                // kdo je na potezi
    castling: CastlingRights;
    enPassant: number | null;   // indeks polja, kamor lahko kmet vzame en passant
    halfmoveClock: number;      // poteze od zadnjega jemanja ali poteze kmeta (pravilo 50 potez)
    fullmoveNumber: number;     // številka poteze, začne se z 1
}

// "e4" -> 28
export function squareToIndex(square: Square): number {
    if (isSquare(square)) {
        let pos = "abcdefgh".indexOf(square.charAt(0));
        pos += (Number(square.charAt(1)) - 1) * 8;
        return pos;
    }
    throw new Error(`Neveljavno polje: ${square}`);
}

// 28 -> "e4"
export function indexToSquare(index: number): Square {
    if (Number.isInteger(index) && index >= 0 && index <= 63) {
        const col = "abcdefgh"[index % 8];
        const row = 1 + Math.floor(index / 8);

        return (col + row) as Square;
    }
    throw new Error(`Neveljaven indeks: ${index}`);
}
