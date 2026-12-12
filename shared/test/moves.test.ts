import { describe, expect, it } from "vitest";
import {
    bishopMoves,
    castlingMoves,
    indexToSquare,
    isSquareAttacked,
    kingMoves,
    knightMoves,
    parseFen,
    pawnMoves,
    pseudoLegalMoves,
    queenMoves,
    rookMoves,
    squareToIndex,
    START_FEN,
    type BoardMove,
} from "../src/index";

// Iz seznama potez naredi urejen seznam ciljnih polj, npr. ["a3", "c3"].
// Pri promociji doda še figuro, npr. "e8q".
function targets(moves: BoardMove[]): string[] {
    return moves.map((m) => indexToSquare(m.to) + (m.promotion ?? "")).sort();
}

// Poteza v zapisu UCI, npr. "e2e4" ali "e7e8q".
function uci(m: BoardMove): string {
    return indexToSquare(m.from) + indexToSquare(m.to) + (m.promotion ?? "");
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

const KIWIPETE = "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1";

describe("bishopMoves", () => {
    it("na sredini prazne plošče ima 13 potez", () => {
        const pos = parseFen("8/8/8/8/3B4/8/8/8 w - - 0 1");
        const from = squareToIndex("d4");
        const moves = bishopMoves(pos, from);
        expect(targets(moves)).toEqual(["a1", "a7", "b2", "b6", "c3", "c5", "e3", "e5", "f2", "f6", "g1", "g7", "h8"]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("iz kota gre po celi diagonali", () => {
        const pos = parseFen("8/8/8/8/8/8/8/B7 w - - 0 1");
        expect(targets(bishopMoves(pos, squareToIndex("a1")))).toEqual(["b2", "c3", "d4", "e5", "f6", "g7", "h8"]);
    });

    it("na robu ne preide na drugo stran plošče", () => {
        const h4 = parseFen("8/8/8/8/7B/8/8/8 w - - 0 1");
        expect(targets(bishopMoves(h4, squareToIndex("h4")))).toEqual(["d8", "e1", "e7", "f2", "f6", "g3", "g5"]);
        const a4 = parseFen("8/8/8/8/B7/8/8/8 w - - 0 1");
        expect(targets(bishopMoves(a4, squareToIndex("a4")))).toEqual(["b3", "b5", "c2", "c6", "d1", "d7", "e8"]);
    });

    it("v začetni poziciji nima potez", () => {
        const pos = parseFen(START_FEN);
        expect(bishopMoves(pos, squareToIndex("c1"))).toEqual([]);
    });

    it("se ustavi pred svojo figuro in na nasprotnikovi", () => {
        // d4: beli lovec; f6, b2: beli kmetje (ustavita ga pred sabo); b6: črni kmet (vzame, naprej ne gre)
        const pos = parseFen("8/8/1p3P2/8/3B4/8/1P6/8 w - - 0 1");
        expect(targets(bishopMoves(pos, squareToIndex("d4")))).toEqual(["b6", "c3", "c5", "e3", "e5", "f2", "g1"]);
    });

    it("deluje tudi za črne figure", () => {
        // po 1. e4 e5 ima črni lovec f8 prosto diagonalo do a3
        const pos = parseFen("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2");
        expect(targets(bishopMoves(pos, squareToIndex("f8")))).toEqual(["a3", "b4", "c5", "d6", "e7"]);
    });
});

describe("rookMoves", () => {
    it("na sredini prazne plošče ima 14 potez", () => {
        const pos = parseFen("8/8/8/8/3R4/8/8/8 w - - 0 1");
        const from = squareToIndex("d4");
        const moves = rookMoves(pos, from);
        expect(targets(moves)).toEqual(["a4", "b4", "c4", "d1", "d2", "d3", "d5", "d6", "d7", "d8", "e4", "f4", "g4", "h4"]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("na robu ne preide na drugo stran plošče", () => {
        const h4 = parseFen("8/8/8/8/7R/8/8/8 w - - 0 1");
        expect(targets(rookMoves(h4, squareToIndex("h4")))).toEqual(["a4", "b4", "c4", "d4", "e4", "f4", "g4", "h1", "h2", "h3", "h5", "h6", "h7", "h8"]);
        const a4 = parseFen("8/8/8/8/R7/8/8/8 w - - 0 1");
        expect(targets(rookMoves(a4, squareToIndex("a4")))).toEqual(["a1", "a2", "a3", "a5", "a6", "a7", "a8", "b4", "c4", "d4", "e4", "f4", "g4", "h4"]);
    });

    it("v začetni poziciji nima potez", () => {
        const pos = parseFen(START_FEN);
        expect(rookMoves(pos, squareToIndex("a1"))).toEqual([]);
        expect(rookMoves(pos, squareToIndex("h8"))).toEqual([]);
    });

    it("se ustavi pred svojo figuro in na nasprotnikovi", () => {
        // d4: bela trdnjava; d6: beli kmet; b4: črni skakač, f4: črni kmet (vzame, naprej ne gre)
        const pos = parseFen("8/8/3P4/8/1n1R1p2/8/8/8 w - - 0 1");
        expect(targets(rookMoves(pos, squareToIndex("d4")))).toEqual(["b4", "c4", "d1", "d2", "d3", "d5", "e4", "f4"]);
    });

    it("deluje tudi za črne figure", () => {
        // a8: črna trdnjava; e8: črni kralj (ustavi), a1: bela trdnjava (vzame)
        const pos = parseFen("r3k2r/8/8/8/8/8/8/R3K2R b Kq - 12 34");
        expect(targets(rookMoves(pos, squareToIndex("a8")))).toEqual(["a1", "a2", "a3", "a4", "a5", "a6", "a7", "b8", "c8", "d8"]);
    });
});

describe("queenMoves", () => {
    it("na sredini prazne plošče ima 27 potez", () => {
        const pos = parseFen("8/8/8/8/3Q4/8/8/8 w - - 0 1");
        const from = squareToIndex("d4");
        const moves = queenMoves(pos, from);
        expect(targets(moves)).toEqual([
            "a1", "a4", "a7", "b2", "b4", "b6", "c3", "c4", "c5",
            "d1", "d2", "d3", "d5", "d6", "d7", "d8",
            "e3", "e4", "e5", "f2", "f4", "f6", "g1", "g4", "g7", "h4", "h8",
        ]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("v začetni poziciji nima potez", () => {
        const pos = parseFen(START_FEN);
        expect(queenMoves(pos, squareToIndex("d1"))).toEqual([]);
        expect(queenMoves(pos, squareToIndex("d8"))).toEqual([]);
    });

    it("v zapleteni poziciji (kiwipete): bela dama", () => {
        const pos = parseFen(KIWIPETE);
        expect(targets(queenMoves(pos, squareToIndex("f3")))).toEqual(["d3", "e3", "f4", "f5", "f6", "g3", "g4", "h3", "h5"]);
    });

    it("v zapleteni poziciji (kiwipete): črna dama", () => {
        const pos = parseFen(KIWIPETE);
        expect(targets(queenMoves(pos, squareToIndex("e7")))).toEqual(["c5", "d6", "d8", "f8"]);
    });
});

describe("pawnMoves", () => {
    it("iz začetne vrste gre za 1 ali 2 polji (beli)", () => {
        const pos = parseFen(START_FEN);
        const from = squareToIndex("e2");
        const moves = pawnMoves(pos, from);
        expect(targets(moves)).toEqual(["e3", "e4"]);
        expect(moves.every((m) => m.from === from)).toBe(true);
    });

    it("iz začetne vrste gre za 1 ali 2 polji (črni)", () => {
        const pos = parseFen(START_FEN);
        expect(targets(pawnMoves(pos, squareToIndex("d7")))).toEqual(["d5", "d6"]);
    });

    it("izven začetne vrste gre le za 1 polje", () => {
        const white = parseFen("8/8/8/8/8/4P3/8/8 w - - 0 1");
        expect(targets(pawnMoves(white, squareToIndex("e3")))).toEqual(["e4"]);
        const black = parseFen("8/8/4p3/8/8/8/8/8 b - - 0 1");
        expect(targets(pawnMoves(black, squareToIndex("e6")))).toEqual(["e5"]);
    });

    it("ne gre naprej, če je polje pred njim zasedeno", () => {
        // e3: črni skakač; naravnost ga kmet ne more vzeti, čezenj pa ne more skočiti
        const pos = parseFen("8/8/8/8/8/4n3/4P3/8 w - - 0 1");
        expect(pawnMoves(pos, squareToIndex("e2"))).toEqual([]);
    });

    it("dvojni korak le, če sta prosti obe polji", () => {
        // e4: črni skakač, e3 je prosto
        const pos = parseFen("8/8/8/8/4n3/8/4P3/8 w - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("e2")))).toEqual(["e3"]);
    });

    it("jemlje diagonalno, a le nasprotnikove figure", () => {
        // d4: beli kmet; c5: črni kmet (lahko vzame), e5: beli skakač (ne more)
        const pos = parseFen("8/8/8/2p1N3/3P4/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("d4")))).toEqual(["c5", "d5"]);
    });

    it("na robu ne jemlje na drugi strani plošče", () => {
        // a4: beli kmet, h4: črni kmet (z indeksi bi bilo a4 + 7 = h4)
        const a4 = parseFen("8/8/8/8/P6p/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(a4, squareToIndex("a4")))).toEqual(["a5"]);
        // h4: beli kmet, a6: črni kmet (z indeksi bi bilo h4 + 9 = a6)
        const h4 = parseFen("8/8/p7/8/7P/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(h4, squareToIndex("h4")))).toEqual(["h5"]);
    });

    it("črni kmet gre in jemlje navzdol", () => {
        // e5: črni kmet; d4, f4: beli kmetje
        const pos = parseFen("8/8/8/4p3/3P1P2/8/8/8 b - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("e5")))).toEqual(["d4", "e4", "f4"]);
    });

    it("en passant za belega, le če je polje v FEN", () => {
        // črni je ravno odigral d7-d5, beli kmet e5 lahko vzame na d6
        const withEp = parseFen("8/8/8/3pP3/8/8/8/8 w - d6 0 1");
        expect(targets(pawnMoves(withEp, squareToIndex("e5")))).toEqual(["d6", "e6"]);
        const withoutEp = parseFen("8/8/8/3pP3/8/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(withoutEp, squareToIndex("e5")))).toEqual(["e6"]);
    });

    it("en passant za črnega", () => {
        // beli je ravno odigral d2-d4, črni kmet e4 lahko vzame na d3
        const pos = parseFen("8/8/8/8/3Pp3/8/8/8 b - d3 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("e4")))).toEqual(["d3", "e3"]);
    });

    it("promocija: 4 poteze namesto ene", () => {
        const pos = parseFen("8/4P3/8/8/8/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("e7")))).toEqual(["e8b", "e8n", "e8q", "e8r"]);
    });

    it("promocija tudi pri jemanju", () => {
        // e7: beli kmet, d8: črna trdnjava
        const pos = parseFen("3r4/4P3/8/8/8/8/8/8 w - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("e7")))).toEqual([
            "d8b", "d8n", "d8q", "d8r", "e8b", "e8n", "e8q", "e8r",
        ]);
    });

    it("promocija za črnega", () => {
        const pos = parseFen("8/8/8/8/8/8/3p4/8 b - - 0 1");
        expect(targets(pawnMoves(pos, squareToIndex("d2")))).toEqual(["d1b", "d1n", "d1q", "d1r"]);
    });
});

describe("pseudoLegalMoves", () => {
    it("v začetni poziciji ima beli 20 potez", () => {
        const pos = parseFen(START_FEN);
        expect(pseudoLegalMoves(pos).map(uci).sort()).toEqual([
            "a2a3", "a2a4", "b1a3", "b1c3", "b2b3", "b2b4", "c2c3", "c2c4", "d2d3", "d2d4",
            "e2e3", "e2e4", "f2f3", "f2f4", "g1f3", "g1h3", "g2g3", "g2g4", "h2h3", "h2h4",
        ]);
    });

    it("vrne le poteze strani, ki je na potezi", () => {
        const pos = parseFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1");
        const moves = pseudoLegalMoves(pos);
        expect(moves.length).toBe(20);
        expect(moves.every((m) => pos.board[m.from]?.color === "b")).toBe(true);
    });

    it("kiwipete: 48 potez, vključno z obema rokadama", () => {
        const pos = parseFen(KIWIPETE);
        const moves = pseudoLegalMoves(pos).map(uci);
        expect(moves.length).toBe(48);
        expect(moves).toContain("e1g1");
        expect(moves).toContain("e1c1");
    });

    it("šteje tudi poteze, ki bi pustile kralja v šahu", () => {
        // legalnih je 14; Kb6 (napada ga kmet c7) in b5-b6 (vezan kmet) sta le psevdo-legalni
        const pos = parseFen("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1");
        expect(pseudoLegalMoves(pos).length).toBe(16);
    });
});

describe("isSquareAttacked", () => {
    // kratica za lažje branje
    const attacked = (fen: string, square: string, by: "w" | "b") =>
        isSquareAttacked(parseFen(fen), squareToIndex(square as any), by);

    it("začetna pozicija: kmetje napadajo diagonalno naprej", () => {
        expect(attacked(START_FEN, "e3", "w")).toBe(true);
        expect(attacked(START_FEN, "e3", "b")).toBe(false);
        expect(attacked(START_FEN, "e4", "w")).toBe(false);
        expect(attacked(START_FEN, "e6", "b")).toBe(true);
    });

    it("beli kmet napada gor levo in desno, ne naravnost in ne nazaj", () => {
        const fen = "8/8/8/8/4P3/8/8/8 w - - 0 1";
        expect(attacked(fen, "d5", "w")).toBe(true);
        expect(attacked(fen, "f5", "w")).toBe(true);
        expect(attacked(fen, "e5", "w")).toBe(false);
        expect(attacked(fen, "d3", "w")).toBe(false);
    });

    it("črni kmet napada navzdol", () => {
        const fen = "8/8/8/4p3/8/8/8/8 b - - 0 1";
        expect(attacked(fen, "d4", "b")).toBe(true);
        expect(attacked(fen, "f4", "b")).toBe(true);
        expect(attacked(fen, "e4", "b")).toBe(false);
        expect(attacked(fen, "d6", "b")).toBe(false);
    });

    it("kmet na robu ne napada čez rob", () => {
        // z indeksi bi bilo a6 - 9 = h4
        const fen = "8/8/8/8/7P/8/8/8 w - - 0 1";
        expect(attacked(fen, "g5", "w")).toBe(true);
        expect(attacked(fen, "a6", "w")).toBe(false);
    });

    it("skakač", () => {
        const fen = "8/8/8/8/8/8/8/6N1 w - - 0 1";
        expect(attacked(fen, "e2", "w")).toBe(true);
        expect(attacked(fen, "f3", "w")).toBe(true);
        expect(attacked(fen, "h3", "w")).toBe(true);
        expect(attacked(fen, "g3", "w")).toBe(false);
    });

    it("trdnjava: napada tudi polje svoje figure, za njo pa ne", () => {
        // a1: bela trdnjava, a4: beli kmet
        const fen = "8/8/8/8/P7/8/8/R7 w - - 0 1";
        expect(attacked(fen, "a3", "w")).toBe(true);
        expect(attacked(fen, "a4", "w")).toBe(true);
        expect(attacked(fen, "a5", "w")).toBe(false);
        expect(attacked(fen, "h1", "w")).toBe(true);
    });

    it("lovec", () => {
        const fen = "8/1b6/8/8/8/8/8/8 b - - 0 1";
        expect(attacked(fen, "h1", "b")).toBe(true);
        expect(attacked(fen, "a8", "b")).toBe(true);
        expect(attacked(fen, "a6", "b")).toBe(true);
        expect(attacked(fen, "c8", "b")).toBe(true);
        expect(attacked(fen, "b6", "b")).toBe(false);
    });

    it("dama: kot trdnjava in lovec skupaj", () => {
        const fen = "3q4/8/8/8/8/8/8/8 b - - 0 1";
        expect(attacked(fen, "d1", "b")).toBe(true);
        expect(attacked(fen, "h4", "b")).toBe(true);
        expect(attacked(fen, "a5", "b")).toBe(true);
        expect(attacked(fen, "e6", "b")).toBe(false);
    });

    it("kralj", () => {
        const fen = "4k3/8/8/8/8/8/8/8 b - - 0 1";
        for (const sq of ["d7", "e7", "f7", "d8", "f8"]) {
            expect(attacked(fen, sq, "b")).toBe(true);
        }
        expect(attacked(fen, "e6", "b")).toBe(false);
    });

    it("kiwipete: polja, ki jih napada črni", () => {
        expect(attacked(KIWIPETE, "g2", "b")).toBe(true);   // kmet h3
        expect(attacked(KIWIPETE, "c3", "b")).toBe(true);   // kmet b4
        expect(attacked(KIWIPETE, "d5", "b")).toBe(true);   // kmet e6, skakača b6 in f6
        for (const sq of ["c1", "d1", "e1", "f1", "g1"]) {
            expect(attacked(KIWIPETE, sq, "b")).toBe(false);
        }
    });
});

describe("castlingMoves", () => {
    const castles = (fen: string) => castlingMoves(parseFen(fen)).map(uci).sort();

    it("v začetni poziciji ni rokade (figure vmes)", () => {
        expect(castles(START_FEN)).toEqual([]);
    });

    it("obe rokadi za belega in za črnega", () => {
        expect(castles("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1")).toEqual(["e1c1", "e1g1"]);
        expect(castles("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1")).toEqual(["e8c8", "e8g8"]);
    });

    it("le tiste, za katere so pravice v FEN", () => {
        expect(castles("r3k2r/8/8/8/8/8/8/R3K2R w Kq - 0 1")).toEqual(["e1g1"]);
        expect(castles("r3k2r/8/8/8/8/8/8/R3K2R b Kq - 0 1")).toEqual(["e8c8"]);
    });

    it("ne čez figuro (tudi b1 mora biti prazno)", () => {
        expect(castles("r3k2r/8/8/8/8/8/8/RN2K2R w KQkq - 0 1")).toEqual(["e1g1"]);
    });

    it("ne iz šaha", () => {
        // črna trdnjava e8 napada belega kralja na e1
        expect(castles("4rk2/8/8/8/8/8/8/R3K2R w KQ - 0 1")).toEqual([]);
    });

    it("ne čez napadeno polje in ne na napadeno polje", () => {
        // f8 napada f1 (kralj gre čez), g8 napada g1 (kralj pride tja)
        expect(castles("5rk1/8/8/8/8/8/8/R3K2R w KQ - 0 1")).toEqual(["e1c1"]);
        expect(castles("1k4r1/8/8/8/8/8/8/R3K2R w KQ - 0 1")).toEqual(["e1c1"]);
    });

    it("pri dolgi rokadi sme biti b1 napadeno, d1 pa ne", () => {
        // b8 napada b1: rokada je dovoljena (kralj ne gre čez b1)
        expect(castles("1r4k1/8/8/8/8/8/8/R3K2R w KQ - 0 1")).toEqual(["e1c1", "e1g1"]);
        // d8 napada d1: dolga rokada ni dovoljena
        expect(castles("3r2k1/8/8/8/8/8/8/R3K2R w KQ - 0 1")).toEqual(["e1g1"]);
    });

    it("črni ne gre čez napadeno polje", () => {
        // bela trdnjava f1 napada f8
        expect(castles("r3k2r/8/8/8/8/8/8/5RK1 b kq - 0 1")).toEqual(["e8c8"]);
    });
});
