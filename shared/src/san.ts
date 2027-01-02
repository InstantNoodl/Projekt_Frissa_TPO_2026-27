import type { Piece, PieceType } from "./types";
import { indexToSquare, type Position } from "./position";
import { makeMove } from "./makemove";
import { inCheck, legalMoves } from "./legal";
import type { BoardMove } from "./moves";

// Črke figur v zapisu SAN (kmet nima črke).
const PIECE_LETTERS: Record<Exclude<PieceType, "p">, string> = { n: "N", b: "B", r: "R", q: "Q", k: "K" };

// Poteza v standardnem algebrskem zapisu (SAN), npr. "e4", "Nf3", "exd5", "O-O", "e8=Q#".
// Poteza mora biti legalna v poziciji position (npr. iz legalMoves).
export function toSan(position: Position, move: BoardMove): string {
    const piece = position.board[move.from];

    if (piece === null) {
        throw new Error(`Na polju ${indexToSquare(move.from)} ni figure`);
    }

    return moveText(position, move, piece) + checkSuffix(makeMove(position, move));
}

// Zapis poteze brez oznake šaha ali mata.
function moveText(position: Position, move: BoardMove, piece: Piece): string {
    const from = indexToSquare(move.from);
    const to = indexToSquare(move.to);

    // Rokada: kralj se premakne za dve polji.
    if (piece.type === "k" && Math.abs(move.to - move.from) === 2) {
        return move.to > move.from ? "O-O" : "O-O-O";
    }

    // Kmet: jemlje le diagonalno (tudi en passant), zato je jemanje vsaka sprememba stolpca.
    if (piece.type === "p") {
        const text = from[0] !== to[0] ? `${from[0]}x${to}` : to;
        return move.promotion === undefined ? text : `${text}=${move.promotion.toUpperCase()}`;
    }

    const capture = position.board[move.to] !== null ? "x" : "";

    return PIECE_LETTERS[piece.type] + disambiguation(position, move, piece.type) + capture + to;
}

// Če lahko na isto polje pride še ena enaka figura, dodamo stolpec, vrsto ali oboje (npr. "Nbd2").
function disambiguation(position: Position, move: BoardMove, type: PieceType): string {
    const others = legalMoves(position).filter(
        (m) => m.to === move.to && m.from !== move.from && position.board[m.from]?.type === type
    );

    if (others.length === 0) {
        return "";
    }

    const from = indexToSquare(move.from);
    const sameFile = others.some((m) => m.from % 8 === move.from % 8);
    const sameRank = others.some((m) => Math.floor(m.from / 8) === Math.floor(move.from / 8));

    if (!sameFile) {
        return from[0];
    }
    if (!sameRank) {
        return from[1];
    }
    return from;
}

// "+" za šah, "#" za mat, sicer nič.
function checkSuffix(next: Position): string {
    if (!inCheck(next)) {
        return "";
    }
    return legalMoves(next).length === 0 ? "#" : "+";
}
