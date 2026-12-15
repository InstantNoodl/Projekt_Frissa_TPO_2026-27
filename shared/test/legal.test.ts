import { describe, expect, it } from "vitest";
import {
    indexToSquare,
    inCheck,
    isCheckmate,
    isStalemate,
    legalMoves,
    parseFen,
    START_FEN,
    type BoardMove,
} from "../src/index";

// Poteza v zapisu UCI, npr. "e2e4" ali "e7e8q".
function uci(m: BoardMove): string {
    return indexToSquare(m.from) + indexToSquare(m.to) + (m.promotion ?? "");
}

// Urejen seznam legalnih potez v zapisu UCI.
function legal(fen: string): string[] {
    return legalMoves(parseFen(fen)).map(uci).sort();
}

describe("inCheck", () => {
    it("v začetni poziciji ni šaha", () => {
        expect(inCheck(parseFen(START_FEN))).toBe(false);
    });

    it("šah s trdnjavo, skakačem in kmetom", () => {
        expect(inCheck(parseFen("4k3/8/8/8/8/8/8/4R1K1 b - - 0 1"))).toBe(true);
        expect(inCheck(parseFen("4k3/8/3N4/8/8/8/8/4K3 b - - 0 1"))).toBe(true);
        expect(inCheck(parseFen("4k3/3P4/8/8/8/8/8/4K3 b - - 0 1"))).toBe(true);
    });

    it("zaprta linija ni šah", () => {
        // črni kmet e7 zapira trdnjavi e1 pot do kralja
        expect(inCheck(parseFen("4k3/4p3/8/8/8/8/8/4RK2 b - - 0 1"))).toBe(false);
    });

    it("gleda le kralja strani, ki je na potezi", () => {
        // beli kralj e1 je v šahu (trdnjava e8), a na potezi je črni
        expect(inCheck(parseFen("4r1k1/8/8/8/8/8/8/4K3 b - - 0 1"))).toBe(false);
    });
});

describe("legalMoves", () => {
    it("začetna pozicija: 20 potez", () => {
        expect(legalMoves(parseFen(START_FEN))).toHaveLength(20);
    });

    it("vezana figura se ne sme premakniti", () => {
        // skakač e2 je vezan na kralja e1 (trdnjava e7), ostanejo le poteze kralja
        expect(legal("4k3/4r3/8/8/8/8/4N3/4K3 w - - 0 1")).toEqual(["e1d1", "e1d2", "e1f1", "e1f2"]);
    });

    it("kralj se ne umakne vzdolž linije šaha", () => {
        // trdnjava a1 daje šah; f1 je po umiku kralja še vedno napadeno
        expect(legal("4k3/8/8/8/8/8/8/r3K3 w - - 0 1")).toEqual(["e1d2", "e1e2", "e1f2"]);
    });

    it("en passant, ki odkrije kralja, ni legalen", () => {
        // po b5xc6 bi z 5. vrste izginila oba kmeta in trdnjava h5 bi napadla kralja a5
        expect(legal("8/8/8/KPp4r/8/8/8/4k3 w - c6 0 1")).toEqual(["a5a4", "a5a6", "a5b6", "b5b6"]);
    });

    it("kiwipete: 48 potez", () => {
        expect(legalMoves(parseFen("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1"))).toHaveLength(48);
    });

    it("pozicija 3: 14 potez (2 psevdo-legalni sta nelegalni)", () => {
        expect(legalMoves(parseFen("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1"))).toHaveLength(14);
    });

    it("pozicija 4: 6 potez", () => {
        expect(legalMoves(parseFen("r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1"))).toHaveLength(6);
    });

    it("pozicija 5: 44 potez", () => {
        expect(legalMoves(parseFen("rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8"))).toHaveLength(44);
    });
});

describe("isCheckmate in isStalemate", () => {
    it("začetna pozicija: ne mat ne pat", () => {
        const position = parseFen(START_FEN);
        expect(isCheckmate(position)).toBe(false);
        expect(isStalemate(position)).toBe(false);
    });

    it("šah, iz katerega se da umakniti, ni mat", () => {
        const position = parseFen("4k3/8/8/8/8/8/8/4R1K1 b - - 0 1");
        expect(isCheckmate(position)).toBe(false);
        expect(isStalemate(position)).toBe(false);
    });

    it("najhitrejši mat (1. f3 e5 2. g4 Dh4#)", () => {
        const position = parseFen("rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3");
        expect(isCheckmate(position)).toBe(true);
        expect(isStalemate(position)).toBe(false);
    });

    it("mat na zadnji vrsti", () => {
        expect(isCheckmate(parseFen("R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1"))).toBe(true);
    });

    it("pat: kralj nima polja, a ni v šahu", () => {
        const position = parseFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1");
        expect(isStalemate(position)).toBe(true);
        expect(isCheckmate(position)).toBe(false);
    });
    it("mat v kotu h8 (zadnje polje šahovnice)", () => {
        const position = parseFen("7k/6Q1/6K1/8/8/8/8/8 b - - 0 1");
        expect(isCheckmate(position)).toBe(true);
        expect(isStalemate(position)).toBe(false);
    });
});
