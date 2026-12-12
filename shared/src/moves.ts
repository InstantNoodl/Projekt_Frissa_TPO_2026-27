import type { PromotionPiece } from "./types";
import type { Position } from "./position";

// Poteza znotraj modula: polja kot indeksi 0–63.
export interface BoardMove {
    from: number;
    to: number;
    promotion?: PromotionPiece;
}

// [df, dr]: sprememba stolpca, sprememba vrste.
const KNIGHT_OFFSETS: [number, number][] = [
    [1, 2], [2, 1], [-1, 2], [-2, 1],
    [1, -2], [2, -1], [-1, -2], [-2, -1],
];

const KING_OFFSETS: [number, number][] = [
    [1, 0], [1, 1], [1, -1], [-1, 0],
    [-1, 1], [-1, -1], [0, 1], [0, -1],
];

const BISHOP_OFFSETS: [number, number][] = [
    [1, 1], [1, -1], [-1, 1], [-1, -1],
];

const ROOK_OFFSETS: [number, number][] = [
    [1, 0], [-1, 0], [0, 1], [0, -1],
];

const QUEEN_OFFSETS: [number, number][] = [...BISHOP_OFFSETS, ...ROOK_OFFSETS];

// Psevdo-legalne poteze figure, ki naredi en korak za vsak [df, dr] iz offsets (konj, kralj).
function stepMoves(position: Position, from: number, offsets: [number, number][]): BoardMove[] {

    const rank = Math.floor(from / 8);
    const file = from % 8;

    const piece = position.board[from];
    if (piece === null) {
        return [];
    }
    const ownColor = piece.color;

    const moves: BoardMove[] = [];

    for (const [df, dr] of offsets) {
        const newFile = file + df;
        const newRank = rank + dr;

        if (newFile < 0 || newFile > 7 || newRank < 0 || newRank > 7) {
            continue;
        }

        const newIdx = newRank * 8 + newFile;

        const target = position.board[newIdx];

        if (target === null || target.color !== ownColor) {
            moves.push({ from: from, to: newIdx });
        }

    }

    return moves;
}

// Psevdo-legalne poteze konja na polju from (šah se še ne upošteva).
export function knightMoves(position: Position, from: number): BoardMove[] {
    return stepMoves(position, from, KNIGHT_OFFSETS);
}

// Psevdo-legalne poteze kralja na polju from, brez rokade.
export function kingMoves(position: Position, from: number): BoardMove[] {
    return stepMoves(position, from, KING_OFFSETS);
}

// Lovec, trdnjava, dama
function slideMoves(position: Position, from: number, directions: [number, number][]): BoardMove[] {

    const rank = Math.floor(from / 8);
    const file = from % 8;

    const piece = position.board[from];
    if (piece === null) {
        return [];
    }
    const ownColor = piece.color;

    const moves: BoardMove[] = [];

    for (const [df, dr] of directions) {

        let newFile = file + df;
        let newRank = rank + dr;

        while (true) {

            if (newFile < 0 || newFile > 7 || newRank < 0 || newRank > 7) {
                break;
            }

            const newIdx = newRank * 8 + newFile;
            const target = position.board[newIdx];

            if (target === null) {
                moves.push({ from: from, to: newIdx });
            } else if (target.color !== ownColor) {
                moves.push({ from: from, to: newIdx });
                break;
            } else {
                break;
            }

            newFile += df;
            newRank += dr;
        }
    }

    return moves;
}

// Psevdo-legalne poteze lovca na polju from.
export function bishopMoves(position: Position, from: number): BoardMove[] {
    return slideMoves(position, from, BISHOP_OFFSETS);
}

// Psevdo-legalne poteze trdnjave na polju from.
export function rookMoves(position: Position, from: number): BoardMove[] {
    return slideMoves(position, from, ROOK_OFFSETS);
}

// Psevdo-legalne poteze dame na polju from.
export function queenMoves(position: Position, from: number): BoardMove[] {
    return slideMoves(position, from, QUEEN_OFFSETS);
}
