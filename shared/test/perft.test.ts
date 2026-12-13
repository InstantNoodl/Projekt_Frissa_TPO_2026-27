import { describe, expect, it } from "vitest";
import { parseFen, perft, START_FEN } from "../src/index";

// Znane vrednosti perft (Chess Programming Wiki, stran "Perft Results").
// counts[i] je rezultat za globino i + 1.
const POSITIONS: { name: string; fen: string; counts: number[] }[] = [
    { name: "začetna", fen: START_FEN, counts: [20, 400, 8902, 197281] },
    { name: "kiwipete", fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", counts: [48, 2039, 97862] },
    { name: "pozicija 3", fen: "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", counts: [14, 191, 2812, 43238] },
    { name: "pozicija 4", fen: "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", counts: [6, 264, 9467] },
    { name: "pozicija 4 (zrcalna)", fen: "r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1", counts: [6, 264, 9467] },
    { name: "pozicija 5", fen: "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", counts: [44, 1486, 62379] },
    { name: "pozicija 6", fen: "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10", counts: [46, 2079, 89890] },
];

describe("perft", () => {
    it("globina 0 je 1 (sama pozicija)", () => {
        expect(perft(parseFen(START_FEN), 0)).toBe(1);
    });

    for (const { name, fen, counts } of POSITIONS) {
        counts.forEach((expected, i) => {
            it(`${name}, globina ${i + 1}: ${expected}`, () => {
                expect(perft(parseFen(fen), i + 1)).toBe(expected);
            });
        });
    }
});

// Globlje preverjanje traja ~40 s, zato je izklopljeno.
// Za zagon odstrani ".skip" (npr. pred večjo spremembo v moves.ts ali makemove.ts).
describe.skip("perft globoko (počasno)", () => {
    const DEEP: { name: string; fen: string; depth: number; expected: number }[] = [
        { name: "začetna", fen: START_FEN, depth: 5, expected: 4865609 },
        { name: "kiwipete", fen: "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1", depth: 4, expected: 4085603 },
        { name: "pozicija 3", fen: "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1", depth: 5, expected: 674624 },
        { name: "pozicija 4", fen: "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1", depth: 4, expected: 422333 },
        { name: "pozicija 5", fen: "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8", depth: 4, expected: 2103487 },
        { name: "pozicija 6", fen: "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10", depth: 4, expected: 3894594 },
    ];

    for (const { name, fen, depth, expected } of DEEP) {
        it(`${name}, globina ${depth}: ${expected}`, () => {
            expect(perft(parseFen(fen), depth)).toBe(expected);
        }, 60_000);
    }
});
