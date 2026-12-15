import { describe, expect, it } from "vitest";
import {
    isFiftyMoveRule,
    isInsufficientMaterial,
    isThreefoldRepetition,
    makeMove,
    parseFen,
    positionKey,
    squareToIndex,
    START_FEN,
    type BoardMove,
    type PromotionPiece,
    type Square,
} from "../src/index";

// Iz zapisa UCI naredi potezo: "e2e4" -> { from: 12, to: 28 }, "e7e8q" -> s promocijo.
function mv(uci: string): BoardMove {
    const move: BoardMove = {
        from: squareToIndex(uci.slice(0, 2) as Square),
        to: squareToIndex(uci.slice(2, 4) as Square),
    };
    if (uci.length === 5) {
        move.promotion = uci[4] as PromotionPiece;
    }
    return move;
}

// Iz pozicije fen odigra poteze in vrne ključe vseh pozicij, vključno z začetno.
function keysAfter(fen: string, ...moves: string[]): string[] {
    let position = parseFen(fen);
    const keys = [positionKey(position)];
    for (const m of moves) {
        position = makeMove(position, mv(m));
        keys.push(positionKey(position));
    }
    return keys;
}

const key = (fen: string) => positionKey(parseFen(fen));
const insufficient = (fen: string) => isInsufficientMaterial(parseFen(fen));

describe("isFiftyMoveRule", () => {
    it("začetna pozicija: ne", () => {
        expect(isFiftyMoveRule(parseFen(START_FEN))).toBe(false);
    });

    it("99 polpotez še ne, 100 polpotez (50 potez vsake strani) da", () => {
        expect(isFiftyMoveRule(parseFen("4k3/8/8/8/8/8/8/R3K3 w - - 99 80"))).toBe(false);
        expect(isFiftyMoveRule(parseFen("4k3/8/8/8/8/8/8/R3K3 w - - 100 80"))).toBe(true);
    });
});

describe("isInsufficientMaterial", () => {
    it("začetna pozicija: ne", () => {
        expect(insufficient(START_FEN)).toBe(false);
    });

    it("sama kralja", () => {
        expect(insufficient("4k3/8/8/8/8/8/8/4K3 w - - 0 1")).toBe(true);
    });

    it("kralj in lovec ali kralj in skakač proti kralju", () => {
        expect(insufficient("4k3/8/8/8/8/8/8/2B1K3 w - - 0 1")).toBe(true);
        expect(insufficient("4k3/8/8/8/8/8/8/1N2K3 w - - 0 1")).toBe(true);
        expect(insufficient("1n2k3/8/8/8/8/8/8/4K3 w - - 0 1")).toBe(true);
    });

    it("lovca na poljih iste barve: da; na različnih: ne", () => {
        // c1 in f8 sta temni polji, c8 je svetlo
        expect(insufficient("4kb2/8/8/8/8/8/8/2B1K3 w - - 0 1")).toBe(true);
        expect(insufficient("2b1k3/8/8/8/8/8/8/2B1K3 w - - 0 1")).toBe(false);
    });

    it("dva skakača ali skakač proti skakaču: ne (mat je mogoč)", () => {
        expect(insufficient("4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1")).toBe(false);
        expect(insufficient("1n2k3/8/8/8/8/8/8/1N2K3 w - - 0 1")).toBe(false);
    });

    it("kmet, trdnjava ali dama: ne", () => {
        expect(insufficient("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1")).toBe(false);
        expect(insufficient("4k3/8/8/8/8/8/8/R3K3 w - - 0 1")).toBe(false);
        expect(insufficient("4k3/8/8/8/8/8/8/3QK3 w - - 0 1")).toBe(false);
    });
});

describe("positionKey", () => {
    it("ne upošteva števcev", () => {
        expect(key("4k3/8/8/8/8/8/8/R3K3 w - - 0 1")).toBe(key("4k3/8/8/8/8/8/8/R3K3 w - - 7 30"));
    });

    it("upošteva, kdo je na potezi, in pravice do rokade", () => {
        expect(key("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")).not.toBe(key("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1"));
        expect(key("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")).not.toBe(key("r3k2r/8/8/8/8/8/8/R3K2R w Qkq - 0 1"));
    });

    it("upošteva en passant polje, če ga je mogoče izkoristiti", () => {
        // beli kmet e5 lahko vzame na d6
        expect(key("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2")).not.toBe(key("4k3/8/8/3pP3/8/8/8/4K3 w - - 0 2"));
    });

    it("ne upošteva en passant polja, ki ga ni mogoče izkoristiti", () => {
        // ob črnem kmetu d5 ni belega kmeta
        expect(key("4k3/8/8/3p4/8/8/8/4K3 w - d6 0 2")).toBe(key("4k3/8/8/3p4/8/8/8/4K3 w - - 0 2"));
    });

    it("en passant na robu: kmet na drugi strani šahovnice ne šteje", () => {
        // a3: vzeti bi lahko le črni kmet na b4; kmet na h3 je na drugem robu
        expect(key("4k3/8/8/8/P7/7p/8/4K3 b - a3 0 1")).toBe(key("4k3/8/8/8/P7/7p/8/4K3 b - - 0 1"));
    });
});

describe("isThreefoldRepetition", () => {
    it("prazna zgodovina: ne", () => {
        expect(isThreefoldRepetition([])).toBe(false);
    });

    it("skakača gresta ven in nazaj: dvakrat še ne, trikrat da", () => {
        const moves = ["g1f3", "g8f6", "f3g1", "f6g8"];
        expect(isThreefoldRepetition(keysAfter(START_FEN, ...moves))).toBe(false);
        expect(isThreefoldRepetition(keysAfter(START_FEN, ...moves, ...moves))).toBe(true);
    });

    it("en passant polje po e2e4 ne loči sicer enakih pozicij", () => {
        // pozicija po 1. e4 (črni na potezi) se ponovi po 3. Sg1 in po 5. Sg1
        const dance = ["g8f6", "g1f3", "f6g8", "f3g1"];
        expect(isThreefoldRepetition(keysAfter(START_FEN, "e2e4", ...dance))).toBe(false);
        expect(isThreefoldRepetition(keysAfter(START_FEN, "e2e4", ...dance, ...dance))).toBe(true);
    });

    it("izgubljene pravice do rokade pomenijo drugačno pozicijo", () => {
        // po prvem krogu sta trdnjavi spet na h1 in h8, a brez pravic K in k
        const moves = ["h1g1", "h8g8", "g1h1", "g8h8"];
        expect(isThreefoldRepetition(keysAfter("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1", ...moves, ...moves))).toBe(false);
    });
});
