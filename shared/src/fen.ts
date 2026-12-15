import { indexToSquare, squareToIndex, type CastlingRights, type Position } from "./position";
import { Color, isSquare, Piece, PieceType } from "./types";

// Začetna pozicija v zapisu FEN.
export const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

// Prebere FEN in vrne pozicijo.
export function parseFen(fen: string): Position {

    const parts = fen.split(" ");
    if (parts.length !== 6) {
        throw new Error(`Neveljaven FEN: pričakovanih 6 delov, dobljenih ${parts.length}`);
    }

    const [boardPart, turnPart, castlingPart, epPart, halfPart, fullPart] = parts;

    const rows = boardPart.split("/");
    if (rows.length !== 8) {
        throw new Error(`Neveljaven FEN: pričakovanih 8 vrstic, dobljenih ${rows.length}`);
    }

    const board: (Piece | null)[] = new Array(64).fill(null);

    for (let r = 0; r < 8; r++) {
        const rank = 7 - r;
        let file = 0;

        for (const ch of rows[r]) {

            if (ch >= "1" && ch <= "8") {
                for (let i = 0; i < Number(ch); i++) {
                    file++;
                }
            } else if ("pnbrqkPNBRQK".includes(ch)) {
                const type = ch.toLowerCase() as PieceType;
                let color: Color;

                if ("pnbrqk".includes(ch)) {
                    color = "b";
                } else {
                    color = "w";
                }

                board[rank * 8 + file] = { color: color, type: type };
                file++;

            } else {
                throw new Error(`Neveljaven FEN: neznan znak ${ch}`);
            }
        }

        if (file !== 8) {
            throw new Error(`Neveljaven FEN: ${rank + 1}. vrsta nima 8 polj`);
        }

    }

    if (!(turnPart === "w" || turnPart === "b")) {
        throw new Error(`Neveljaven FEN: na potezi je lahko le w ali b, ne ${turnPart}`);
    }
    const turn: Color = turnPart;

    if (castlingPart === "" || !/^(-|K?Q?k?q?)$/.test(castlingPart)) {
        throw new Error(`Neveljaven FEN: napačne pravice za rokado ${castlingPart}`);
    }
    const castling: CastlingRights = {
        whiteKingside: castlingPart.includes("K"),
        whiteQueenside: castlingPart.includes("Q"),
        blackKingside: castlingPart.includes("k"),
        blackQueenside: castlingPart.includes("q"),
    };

    if (epPart !== "-" && !isSquare(epPart)) {
        throw new Error(`Neveljaven FEN: napačno polje en passant ${epPart}`);
    }
    const enPassant = epPart === "-" ? null : squareToIndex(epPart);

    if (!/^\d+$/.test(halfPart) || !/^\d+$/.test(fullPart)) {
        throw new Error("Neveljaven FEN: števca morata biti nenegativni celi števili");
    }

    const halfmoveClock = Number(halfPart);
    const fullmoveNumber = Number(fullPart);

    return { board, turn, castling, enPassant, halfmoveClock, fullmoveNumber };

}

// Iz pozicije naredi FEN.
export function toFen(position: Position): string {

    let fen = "";
    for (let rank = 7; rank >= 0; rank--) {
        let null_counter = 0;

        for (let file = 0; file <= 7; file++) {
            const idx = 8 * rank + file;
            const piece = position.board[idx];

            if (piece === null) {
                null_counter++;
            } else {
                if (null_counter > 0) {
                    fen += null_counter;
                }
                null_counter = 0;
                if (piece.color === "w") {
                    fen += piece.type.toUpperCase();
                } else {
                    fen += piece.type;
                }
            }
        }
        if (null_counter > 0) {
            fen += null_counter;
        }
        if (rank > 0) {
            fen += "/";
        }
    }

    let castling = "";

    if (position.castling.whiteKingside) {
        castling += "K";
    }
    if (position.castling.whiteQueenside) {
        castling += "Q";
    }
    if (position.castling.blackKingside) {
        castling += "k";
    }
    if (position.castling.blackQueenside) {
        castling += "q";
    }

    if (castling === "") {
        castling = "-";
    }

    let enPa = "";
    if (position.enPassant === null) {
        enPa = "-";
    } else {
        enPa = indexToSquare(position.enPassant);
    }

    return `${fen} ${position.turn} ${castling} ${enPa} ${position.halfmoveClock} ${position.fullmoveNumber}`;
}
