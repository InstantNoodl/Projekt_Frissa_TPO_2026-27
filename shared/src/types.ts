// osnovni tipi

export type Color = "w" | "b";
export type PieceType = "p" | "r" | "n" | "b" | "q" | "k";
export type PromotionPiece = "q" | "r" | "n" | "b";
export type FileLetter = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h";
export type RankDigit = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8";

// polje na šahovnici
export type Square = `${FileLetter}${RankDigit}`;

export interface Piece {
    color: Color;
    type: PieceType;
}

export interface Move {
    from: Square;
    to: Square;
    promotion?: PromotionPiece; // samo pri promociji, takrat obvezno
}

// Odigrana poteza in njen zapis SAN, npr. { move: { from: "g1", to: "f3" }, san: "Nf3" }.
export interface HistoryEntry {
    move: Move;
    san: string;
}

export type EndReason =
    | "checkmate"
    | "stalemate"
    | "fifty-move"
    | "repetition"
    | "insufficient-material"
    | "resign"
    | "opponent-left";

export interface GameResult {
    winner: Color | null; // null -> draw
    reason: EndReason;
}

// ali je vrednost veljavno polje
export function isSquare(value: unknown): value is Square {
    return typeof value === "string" && /^[a-h][1-8]$/.test(value);
}
