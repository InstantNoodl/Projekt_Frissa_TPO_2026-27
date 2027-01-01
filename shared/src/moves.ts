import type { Color, PromotionPiece, PieceType } from "./types";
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

const PROMOTIONS: PromotionPiece[] = ["q", "r", "b", "n"];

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

// Psevdo-legalne poteze kmeta na polju from: korak, dvojni korak, jemanje, en passant, promocija.
export function pawnMoves(position: Position, from: number): BoardMove[] {

    const rank = Math.floor(from / 8);
    const file = from % 8;

    const piece = position.board[from];
    if (piece === null) {
        return [];
    }
    const ownColor = piece.color;

    const dir = ownColor === "w" ? 1 : -1;
    const startingRank = ownColor === "w" ? 1 : 6;
    const finalRank = ownColor === "w" ? 7 : 0;

    const moves: BoardMove[] = [];

    // promocija ali navadna poteza
    const add = (to: number) => {

        if (Math.floor(to / 8) === finalRank) {

            for (const p of PROMOTIONS) {
                moves.push({ from, to, promotion: p });
            }

        } else {
            moves.push({ from, to });
        }
    };

    const newRank = rank + dir;

    const singleIdx = newRank * 8 + file;
    const singleTarget = position.board[singleIdx];

    // korak in dvojni korak
    if (singleTarget === null) {
        add(singleIdx);

        if (rank === startingRank) {

            const doubleIdx = (newRank + dir) * 8 + file;

            if (position.board[doubleIdx] === null) {
                add(doubleIdx);
            }
        }
    }

    // običajno jemanje + en passant
    for (const df of [-1, 1]) {

        const newFile = file + df;

        if (newFile >= 0 && newFile <= 7) {

            const takeIdx = newRank * 8 + newFile;
            const takeTarget = position.board[takeIdx];

            if (takeTarget !== null && takeTarget.color !== ownColor) {
                add(takeIdx);
            } else if (takeTarget === null && takeIdx === position.enPassant) {
                add(takeIdx);
            }
        }
    }

    return moves;
}

function attackedByStep(position: Position, square: number, byColor: Color, offsets: [number, number][], type: PieceType): boolean {

    const rank = Math.floor(square / 8);
    const file = square % 8;

    for (const [df, dr] of offsets) {

        const newRank = rank + dr;
        const newFile = file + df;

        if (newRank >= 0 && newRank <= 7 && newFile >= 0 && newFile <= 7) {
            const newIdx = newRank * 8 + newFile;
            const piece = position.board[newIdx];

            if (piece !== null && piece.color === byColor && piece.type === type) {
                return true;
            }
        }
    }
    return false;
}

function attackedBySlide(position: Position, square: number, byColor: Color, directions: [number, number][], type: PieceType): boolean {

    const rank = Math.floor(square / 8);
    const file = square % 8;

    for (const [df, dr] of directions) {

        let newRank = rank + dr;
        let newFile = file + df;

        while (true) {

            if (newRank >= 0 && newRank <= 7 && newFile >= 0 && newFile <= 7) {

                const newIdx = newRank * 8 + newFile;
                const piece = position.board[newIdx];

                if (piece !== null) {
                    // Dama napada po vrstah, stolpcih in diagonalah, zato šteje pri obeh.
                    if (piece.color === byColor && (piece.type === type || piece.type === "q")) {
                        return true;
                    }
                    break;
                }
            } else {
                break;
            }
            newRank += dr;
            newFile += df;
        }
    }
    return false;
}

// Ali polje square napada katera od figur barve byColor (ne glede na to, kaj stoji na njem).
export function isSquareAttacked(position: Position, square: number, byColor: Color): boolean {

    if (attackedByStep(position, square, byColor, KNIGHT_OFFSETS, "n")) {
        return true;
    }
    if (attackedByStep(position, square, byColor, KING_OFFSETS, "k")) {
        return true;
    }
    // Trdnjava ali dama po vrstah in stolpcih, lovec ali dama po diagonalah.
    if (attackedBySlide(position, square, byColor, ROOK_OFFSETS, "r")) {
        return true;
    }
    if (attackedBySlide(position, square, byColor, BISHOP_OFFSETS, "b")) {
        return true;
    }

    const dir = byColor === "w" ? -1 : 1;

    const pawnOffsets: [number, number][] = [[1, dir], [-1, dir],];

    if (attackedByStep(position, square, byColor, pawnOffsets, "p")) {
        return true;
    }


    return false;
}

// Rokade strani, ki je na potezi, kot poteze kralja: e1-g1, e1-c1 (beli), e8-g8, e8-c8 (črni).
export function castlingMoves(position: Position): BoardMove[] {

    const moves: BoardMove[] = [];

    if (position.turn === "w" && !isSquareAttacked(position, 4, "b")) {
        if (position.castling.whiteKingside) {
            if (position.board[5] === null && position.board[6] === null) {
                if (!isSquareAttacked(position, 5, "b") && !isSquareAttacked(position, 6, "b")) {
                    moves.push({ from: 4, to: 6 });
                }
            }
        }
        if (position.castling.whiteQueenside) {
            if (position.board[1] === null && position.board[2] === null && position.board[3] === null) {
                if (!isSquareAttacked(position, 2, "b") && !isSquareAttacked(position, 3, "b")) {
                    moves.push({ from: 4, to: 2 });
                }
            }
        }
    }

    if (position.turn === "b" && !isSquareAttacked(position, 60, "w")) {
        if (position.castling.blackKingside) {
            if (position.board[62] === null && position.board[61] === null) {
                if (!isSquareAttacked(position, 62, "w") && !isSquareAttacked(position, 61, "w")) {
                    moves.push({ from: 60, to: 62 });
                }
            }
        }
        if (position.castling.blackQueenside) {
            if (position.board[59] === null && position.board[58] === null && position.board[57] === null) {
                if (!isSquareAttacked(position, 59, "w") && !isSquareAttacked(position, 58, "w")) {
                    moves.push({ from: 60, to: 58 });
                }
            }
        }
    }
    return moves;
}

// Vse psevdo-legalne poteze strani, ki je na potezi.
export function pseudoLegalMoves(position: Position): BoardMove[] {

    const moves: BoardMove[] = [];
    for (let idx = 0; idx <= 63; idx++) {

        const piece = position.board[idx];

        if (piece !== null && piece.color === position.turn) {
            switch (piece.type) {
                case "r":
                    moves.push(...rookMoves(position, idx));
                    break;
                case "n":
                    moves.push(...knightMoves(position, idx));
                    break;
                case "b":
                    moves.push(...bishopMoves(position, idx));
                    break;
                case "k":
                    moves.push(...kingMoves(position, idx));
                    break;
                case "q":
                    moves.push(...queenMoves(position, idx));
                    break;
                case "p":
                    moves.push(...pawnMoves(position, idx));
                    break;
            }
        }
    }

    moves.push(...castlingMoves(position));
    return moves;
}
