import { describe, it, expect } from "vitest";
import { parseFen, toFen, squareToIndex, START_FEN } from "../src/index";

describe("parseFen", () => {
    it("prebere začetno pozicijo", () => {
        const pos = parseFen(START_FEN);
        expect(pos.board).toHaveLength(64);
        expect(pos.board[squareToIndex("a1")]).toEqual({ color: "w", type: "r" });
        expect(pos.board[squareToIndex("e1")]).toEqual({ color: "w", type: "k" });
        expect(pos.board[squareToIndex("d8")]).toEqual({ color: "b", type: "q" });
        expect(pos.board[squareToIndex("h7")]).toEqual({ color: "b", type: "p" });
        expect(pos.board[squareToIndex("e4")]).toBeNull();
        expect(pos.turn).toBe("w");
        expect(pos.castling).toEqual({
            whiteKingside: true, whiteQueenside: true,
            blackKingside: true, blackQueenside: true,
        });
        expect(pos.enPassant).toBeNull();
        expect(pos.halfmoveClock).toBe(0);
        expect(pos.fullmoveNumber).toBe(1);
    });

    it("prebere en passant", () => {
        const pos = parseFen("rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2");
        expect(pos.enPassant).toBe(squareToIndex("e6"));
        expect(pos.fullmoveNumber).toBe(2);
    });

    it("prebere delno rokado, črnega na potezi in števce", () => {
        const pos = parseFen("r3k2r/8/8/8/8/8/8/R3K2R b Kq - 12 34");
        expect(pos.turn).toBe("b");
        expect(pos.castling).toEqual({
            whiteKingside: true, whiteQueenside: false,
            blackKingside: false, blackQueenside: true,
        });
        expect(pos.halfmoveClock).toBe(12);
        expect(pos.fullmoveNumber).toBe(34);
    });
});

describe("toFen", () => {
    const fens = [
        START_FEN,
        "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
        "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
        "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
        "r3k2r/8/8/8/8/8/8/R3K2R b Kq - 12 34",
    ];

    it.each(fens)("vrne enak FEN: %s", (fen) => {
        expect(toFen(parseFen(fen))).toBe(fen);
    });
});

describe("parseFen z napačnim vhodom", () => {
    const bad = [
        "",                                                            // prazen niz
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0",      // 5 delov
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP w KQkq - 0 1",             // 7 vrst
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNX w KQkq - 0 1",    // neznana figura X
        "rnbqkbnr/ppppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",   // 9 polj v vrsti
        "rnbqkbnr/ppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",     // 7 polj v vrsti
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1",    // na potezi x
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KX - 0 1",      // rokada X
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq e9 0 1",   // en passant e9
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - -1 1",   // negativen števec
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 abc",  // ni število
    ];

    it.each(bad)("vrže napako: %s", (fen) => {
        expect(() => parseFen(fen)).toThrow();
    });
});
