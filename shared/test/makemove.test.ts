import { describe, expect, it } from "vitest";
import {
    makeMove,
    parseFen,
    squareToIndex,
    START_FEN,
    toFen,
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

// Iz pozicije fen odigra poteze po vrsti in vrne FEN končne pozicije.
function play(fen: string, ...moves: string[]): string {
    let position = parseFen(fen);
    for (const m of moves) {
        position = makeMove(position, mv(m));
    }
    return toFen(position);
}

const CASTLING = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
const CASTLING_B = "r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1";

describe("makeMove: osnovno", () => {
    it("e2e4: dvojni korak nastavi en passant polje, na potezi je črni", () => {
        expect(play(START_FEN, "e2e4")).toBe("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
    });

    it("po potezi črnega se poveča številka poteze", () => {
        expect(play(START_FEN, "e2e4", "c7c5")).toBe("rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2");
    });

    it("tiha poteza figure poveča števec polpotez in pobriše en passant", () => {
        expect(play(START_FEN, "e2e4", "c7c5", "g1f3")).toBe("rnbqkbnr/pp1ppppp/8/2p5/4P3/5N2/PPPP1PPP/RNBQKB1R b KQkq - 1 2");
    });

    it("enojni korak kmeta ne nastavi en passant, ponastavi števec", () => {
        expect(play("4k3/8/8/8/8/8/4P3/4K3 w - - 7 30", "e2e3")).toBe("4k3/8/8/8/8/4P3/8/4K3 b - - 0 30");
    });

    it("jemanje ponastavi števec polpotez", () => {
        expect(play("4k3/8/8/3p4/8/8/8/3RK3 w - - 5 10", "d1d5")).toBe("4k3/8/8/3R4/8/8/8/4K3 b - - 0 10");
    });

    it("ne spremeni vhodne pozicije (ne šahovnice ne pravic do rokade)", () => {
        const position = parseFen(CASTLING);
        makeMove(position, mv("e1g1"));
        expect(toFen(position)).toBe(CASTLING);
    });
});

describe("makeMove: en passant", () => {
    it("beli vzame en passant: odstrani črnega kmeta za ciljnim poljem", () => {
        expect(play("4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2", "e5d6")).toBe("4k3/8/3P4/8/8/8/8/4K3 b - - 0 2");
    });

    it("črni vzame en passant", () => {
        expect(play("4k3/8/8/8/3Pp3/8/8/4K3 b - d3 0 2", "e4d3")).toBe("4k3/8/8/8/8/3p4/8/4K3 w - - 0 3");
    });

    it("en passant polje velja le eno potezo", () => {
        expect(play(START_FEN, "e2e4", "g8f6")).toBe("rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2");
    });
});

describe("makeMove: promocija", () => {
    it("kmet postane dama", () => {
        expect(play("k7/4P3/8/8/8/8/8/4K3 w - - 3 50", "e7e8q")).toBe("k3Q3/8/8/8/8/8/8/4K3 b - - 0 50");
    });

    it("podpromocija v skakača", () => {
        expect(play("k7/4P3/8/8/8/8/8/4K3 w - - 3 50", "e7e8n")).toBe("k3N3/8/8/8/8/8/8/4K3 b - - 0 50");
    });

    it("črni: promocija z jemanjem", () => {
        expect(play("4k3/8/8/8/8/8/1p6/R3K3 b Q - 0 40", "b2a1q")).toBe("4k3/8/8/8/8/8/8/q3K3 w - - 0 41");
    });
});

describe("makeMove: rokada", () => {
    it("kratka rokada belega premakne tudi trdnjavo", () => {
        expect(play(CASTLING, "e1g1")).toBe("r3k2r/8/8/8/8/8/8/R4RK1 b kq - 1 1");
    });

    it("dolga rokada belega", () => {
        expect(play(CASTLING, "e1c1")).toBe("r3k2r/8/8/8/8/8/8/2KR3R b kq - 1 1");
    });

    it("kratka rokada črnega", () => {
        expect(play(CASTLING_B, "e8g8")).toBe("r4rk1/8/8/8/8/8/8/R3K2R w KQ - 1 2");
    });

    it("dolga rokada črnega", () => {
        expect(play(CASTLING_B, "e8c8")).toBe("2kr3r/8/8/8/8/8/8/R3K2R w KQ - 1 2");
    });
});

describe("makeMove: pravice do rokade", () => {
    it("poteza kralja odvzame obe pravici", () => {
        expect(play(CASTLING, "e1e2")).toBe("r3k2r/8/8/8/8/8/4K3/R6R b kq - 1 1");
    });

    it("poteza trdnjave odvzame pravico na njeni strani", () => {
        expect(play(CASTLING, "h1h5")).toBe("r3k2r/8/8/7R/8/8/8/R3K3 b Qkq - 1 1");
        expect(play(CASTLING_B, "a8a5")).toBe("4k2r/8/8/r7/8/8/8/R3K2R w KQk - 1 2");
    });

    it("jemanje trdnjave odvzame pravico tudi nasprotniku", () => {
        expect(play(CASTLING, "a1a8")).toBe("R3k2r/8/8/8/8/8/8/4K2R b Kk - 0 1");
    });
});
