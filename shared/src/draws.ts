import type { Position } from "./position";
import { toFen } from "./fen";

// Pravilo 50 potez: 100 polpotez (50 potez vsake strani) brez poteze kmeta ali jemanja.
export function isFiftyMoveRule(position: Position): boolean {

    return position.halfmoveClock >= 100;
}

// Premalo materiala za mat: sama kralja, kralj z lovcem ali konjem proti kralju,
// ali le lovci, ki so vsi na poljih iste barve.
export function isInsufficientMaterial(position: Position): boolean {

    let lightBishop = 0;
    let darkBishop = 0;
    let knights = 0;

    for (let i = 0; i < 64; i++) {
        const piece = position.board[i];

        if (piece === null || piece.type === "k") {
            continue;
        }

        if (piece.type === "p" || piece.type === "r" || piece.type === "q") {
            return false;
        }

        if (piece.type === "n") {
            knights++;
        } else {
            const rank = Math.floor(i / 8);
            const file = i % 8;

            if ((file + rank) % 2 === 0) {
                darkBishop++;
            } else {
                lightBishop++;
            }
        }
    }

    if (knights + darkBishop + lightBishop <= 1) {
        return true;
    }

    if (knights === 0 && (darkBishop === 0 || lightBishop === 0)) {
        return true;
    }

    return false;
}

// Ključ pozicije za ponavljanje: FEN brez števcev (šahovnica, na potezi, rokade, en passant).
// En passant polje šteje le, če ga lahko kmet strani na potezi res izkoristi.
export function positionKey(position: Position): string {

    const fenParts = toFen(position).split(" ");

    const ep = position.enPassant;

    if (ep !== null) {

        const pawnSquare = position.turn === "w" ? ep - 8 : ep + 8;
        let canCapture = false;

        for (const df of [-1, 1]) {

            const file = (pawnSquare % 8) + df;

            if (file < 0 || file > 7) {
                continue;
            }

            const piece = position.board[pawnSquare + df];

            if (piece !== null && piece.type === "p" && piece.color === position.turn) {
                canCapture = true;
            }
        }

        if (!canCapture) {
            fenParts[3] = "-";
        }
    }

    return fenParts.slice(0, 4).join(" ");
}

// Trikratna ponovitev: ali se zadnji ključ v zgodovini pojavi vsaj trikrat.
export function isThreefoldRepetition(keys: string[]): boolean {

    let count = 0;
    const lastKey = keys[keys.length - 1];

    for (const key of keys) {
        if (key === lastKey) {
            count++;
        }
    }

    return count >= 3;
}
