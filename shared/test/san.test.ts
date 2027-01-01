import { describe, expect, it } from "vitest";
import { legalMoves, parseFen, START_FEN, squareToIndex, toSan, type Square } from "../src/index";

// Zapis SAN poteze v zapisu UCI ("e2e4", "e7e8q") v poziciji fen. Poteza mora biti legalna.
function san(fen: string, uci: string): string {
    const position = parseFen(fen);
    const from = squareToIndex(uci.slice(0, 2) as Square);
    const to = squareToIndex(uci.slice(2, 4) as Square);
    const promotion = uci[4];
    const move = legalMoves(position).find(
        (m) => m.from === from && m.to === to && m.promotion === promotion
    );
    expect(move, `${uci} ni legalna`).toBeDefined();
    return toSan(position, move!);
}

describe("toSan: osnovno", () => {
    it("poteza kmeta in figure", () => {
        expect(san(START_FEN, "e2e4")).toBe("e4");
        expect(san(START_FEN, "g1f3")).toBe("Nf3");
    });

    it("jemanje s kmetom in s figuro", () => {
        expect(san("rnbqkbnr/ppp1pppp/8/3p4/4P3/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 2", "e4d5")).toBe("exd5");
        expect(san("r1bqkbnr/pppp1ppp/2n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 3 3", "b5c6")).toBe("Bxc6");
    });

    it("en passant", () => {
        expect(san("8/8/8/3pP3/8/8/8/k3K3 w - d6 0 1", "e5d6")).toBe("exd6");
    });

    it("rokada na obe strani, za belega in črnega", () => {
        const white = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
        const black = "r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1";
        expect(san(white, "e1g1")).toBe("O-O");
        expect(san(white, "e1c1")).toBe("O-O-O");
        expect(san(black, "e8g8")).toBe("O-O");
        expect(san(black, "e8c8")).toBe("O-O-O");
    });
});

describe("toSan: promocija, šah in mat", () => {
    it("promocija", () => {
        expect(san("8/4P3/8/8/8/8/k7/4K3 w - - 0 1", "e7e8q")).toBe("e8=Q");
        expect(san("8/4P3/8/8/8/8/k7/4K3 w - - 0 1", "e7e8n")).toBe("e8=N");
    });

    it("promocija z jemanjem in šahom", () => {
        expect(san("k2r4/4P3/8/8/8/8/8/4K3 w - - 0 1", "e7d8q")).toBe("exd8=Q+");
    });

    it("šah", () => {
        expect(san("4k3/8/8/8/8/8/8/R3K3 w - - 0 1", "a1a8")).toBe("Ra8+");
    });

    it("mat", () => {
        // Norčev mat: 1. f3 e5 2. g4 Qh4#
        expect(san("rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq g3 0 2", "d8h4")).toBe("Qh4#");
    });
});

describe("toSan: razločevanje enakih figur", () => {
    it("po stolpcu: Nbd2, Nfd2", () => {
        const fen = "4k3/8/8/8/8/8/8/1N2KN2 w - - 0 1";
        expect(san(fen, "b1d2")).toBe("Nbd2");
        expect(san(fen, "f1d2")).toBe("Nfd2");
    });

    it("po vrsti, ko sta figuri v istem stolpcu: R1a3, R5a3", () => {
        const fen = "4k3/8/8/R7/8/8/8/R3K3 w - - 0 1";
        expect(san(fen, "a1a3")).toBe("R1a3");
        expect(san(fen, "a5a3")).toBe("R5a3");
    });

    it("s stolpcem in vrsto, ko ne zadošča ne eno ne drugo: Qh4e1", () => {
        const fen = "8/8/k7/8/4Q2Q/8/8/K6Q w - - 0 1";
        expect(san(fen, "h4e1")).toBe("Qh4e1");
        expect(san(fen, "e4e1")).toBe("Qee1");
        expect(san(fen, "h1e1")).toBe("Q1e1");
    });

    it("ne razločuje, če druga enaka figura ne more legalno na isto polje (vezana figura)", () => {
        // Oba skakača bi lahko šla na e4, a skakač d2 je vezan (lovec b4 – kralj e1).
        const fen = "4k3/8/8/6N1/1b6/8/3N4/4K3 w - - 0 1";
        expect(san(fen, "g5e4")).toBe("Ne4");
    });
});
