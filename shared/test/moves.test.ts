import { describe, expect, it } from "vitest";
import {
    indexToSquare,
    kingMoves,
    knightMoves,
    parseFen,
    squareToIndex,
    START_FEN,
    type BoardMove,
} from "../src/index";

// Iz seznama potez naredi urejen seznam ciljnih polj, npr. ["a3", "c3"].
function targets(moves: BoardMove[]): string[] {
    return moves.map((m) => indexToSquare(m.to)).sort();
}

describe("knightMoves", () => {
    it("na sredini prazne plošče ima 8 potez", () => {
        const pos = parseFen("8/8/8/8/3N4/8/8/8 w - - 0 1");
        const from = squareToIndex("d4");
        const moves = knightMoves(pos, from);
        expect(targets(moves)).toEqual(["b3", "b5", "c2", "c6", "e2", "e6", "f3", "f5"]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("v kotu ima 2 potezi", () => {
        const pos = parseFen("8/8/8/8/8/8/8/N7 w - - 0 1");
        expect(targets(knightMoves(pos, squareToIndex("a1")))).toEqual(["b3", "c2"]);
    });

    it("na robu ne skoči na drugo stran plošče", () => {
        const h4 = parseFen("8/8/8/8/7N/8/8/8 w - - 0 1");
        expect(targets(knightMoves(h4, squareToIndex("h4")))).toEqual(["f3", "f5", "g2", "g6"]);
        const a4 = parseFen("8/8/8/8/N7/8/8/8 w - - 0 1");
        expect(targets(knightMoves(a4, squareToIndex("a4")))).toEqual(["b2", "b6", "c3", "c5"]);
    });

    it("ne skoči na svojo figuro", () => {
        const pos = parseFen(START_FEN);
        expect(targets(knightMoves(pos, squareToIndex("b1")))).toEqual(["a3", "c3"]);
    });

    it("lahko vzame nasprotnikovo figuro", () => {
        // d4: beli skakač, e6: črni kmet (lahko vzame), f5: beli kmet (ne more tja)
        const pos = parseFen("8/8/4p3/5P2/3N4/8/8/8 w - - 0 1");
        expect(targets(knightMoves(pos, squareToIndex("d4")))).toEqual(["b3", "b5", "c2", "c6", "e2", "e6", "f3"]);
    });

    it("deluje tudi za črne figure", () => {
        const pos = parseFen(START_FEN);
        expect(targets(knightMoves(pos, squareToIndex("g8")))).toEqual(["f6", "h6"]);
    });
});

describe("kingMoves", () => {
    it("na sredini prazne plošče ima 8 potez", () => {
        const pos = parseFen("8/8/8/8/4K3/8/8/8 w - - 0 1");
        const from = squareToIndex("e4");
        const moves = kingMoves(pos, from);
        expect(targets(moves)).toEqual(["d3", "d4", "d5", "e3", "e5", "f3", "f4", "f5"]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("v kotu ima 3 poteze", () => {
        const pos = parseFen("8/8/8/8/8/8/8/K7 w - - 0 1");
        expect(targets(kingMoves(pos, squareToIndex("a1")))).toEqual(["a2", "b1", "b2"]);
    });

    it("na robu ne skoči na drugo stran plošče", () => {
        const h4 = parseFen("8/8/8/8/7K/8/8/8 w - - 0 1");
        expect(targets(kingMoves(h4, squareToIndex("h4")))).toEqual(["g3", "g4", "g5", "h3", "h5"]);
        const a4 = parseFen("8/8/8/8/K7/8/8/8 w - - 0 1");
        expect(targets(kingMoves(a4, squareToIndex("a4")))).toEqual(["a3", "a5", "b3", "b4", "b5"]);
    });

    it("v začetni poziciji nima potez", () => {
        const pos = parseFen(START_FEN);
        expect(kingMoves(pos, squareToIndex("e1"))).toEqual([]);
        expect(kingMoves(pos, squareToIndex("e8"))).toEqual([]);
    });

    it("lahko vzame nasprotnikovo figuro, svoje ne", () => {
        // e4: beli kralj, d5: črni kmet (lahko vzame), f5: beli kmet (ne more tja).
        // Poteze so psevdo-legalne: ali je kralj v šahu, se še ne preverja.
        const pos = parseFen("8/8/8/3p1P2/4K3/8/8/8 w - - 0 1");
        expect(targets(kingMoves(pos, squareToIndex("e4")))).toEqual(["d3", "d4", "d5", "e3", "e5", "f3", "f4"]);
    });

    it("deluje tudi za črne figure", () => {
        // e1: črni kralj, d2: beli kmet (lahko vzame), e2: črni kmet (ne more tja)
        const pos = parseFen("8/8/8/8/8/8/3Pp3/4k3 b - - 0 1");
        expect(targets(kingMoves(pos, squareToIndex("e1")))).toEqual(["d1", "d2", "f1", "f2"]);
    });
});
