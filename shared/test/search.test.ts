
import { describe, expect, it } from "vitest";
import {
    findBestMove,
    indexToSquare,
    parseFen,
    START_FEN,
    type BoardMove,
} from "../src/index";

/**
 * Pretvori potezo v zapis UCI, npr. e2e4 ali e7e8q.
 *
 * @param move Poteza v internem zapisu.
 * @returns Poteza v zapisu UCI.
 */
function toUci(move: BoardMove): string {
    return (
        indexToSquare(move.from) +
        indexToSquare(move.to) +
        (move.promotion ?? "")
    );
}

describe("findBestMove", () => {
    it("v začetni poziciji vrne legalno potezo", () => {
        const position = parseFen(START_FEN);
        const result = findBestMove(position, {
            maxDepth: 2,
            timeLimitMs: 2000,
        });

        expect(result.bestMove).not.toBeNull();
        expect(result.depth).toBeGreaterThan(0);
        expect(result.nodes).toBeGreaterThan(0);
    });

    it("najde mat v eni potezi", () => {
        // Beli lahko matira s potezo Qg7#.
        const position = parseFen(
            "7k/8/5KQ1/8/8/8/8/8 w - - 0 1"
        );

        const result = findBestMove(position, {
            maxDepth: 1,
            timeLimitMs: 2000,
        });

        expect(result.bestMove).not.toBeNull();
        expect(toUci(result.bestMove!)).toBe("g6g7");
        expect(result.score).toBeGreaterThan(90000);
    });

    it("prepozna že nastali mat", () => {
        const position = parseFen(
            "7k/6Q1/6K1/8/8/8/8/8 b - - 0 1"
        );

        const result = findBestMove(position);

        expect(result.bestMove).toBeNull();
        expect(result.score).toBeGreaterThan(90000);
        expect(result.depth).toBe(0);
    });

    it("prepozna pat", () => {
        const position = parseFen(
            "7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"
        );

        const result = findBestMove(position);

        expect(result.bestMove).toBeNull();
        expect(result.score).toBe(0);
        expect(result.depth).toBe(0);
    });

    it("v dobljeni poziciji ne vzame figure, če s tem povzroči pat (tudi pri globini 1)", () => {
        // Bxb1 vzame trdnjavo, nato črni (Kh8, h7) nima legalne poteze.
        const position = parseFen(
            "7k/5K1p/7P/N7/4B3/PPP5/8/1r6 w - - 0 1"
        );

        for (const maxDepth of [1, 2, 3]) {
            const result = findBestMove(position, { maxDepth, timeLimitMs: 5000 });

            expect(toUci(result.bestMove!)).not.toBe("e4b1");
            expect(result.score).toBeGreaterThan(0);
        }
    });

    it("vrne legalno potezo tudi pri zelo kratki časovni omejitvi", () => {
        const position = parseFen(START_FEN);
        const result = findBestMove(position, {
            maxDepth: 10,
            timeLimitMs: 1,
        });

        expect(result.bestMove).not.toBeNull();
    });

    it("zavrne neveljavne nastavitve", () => {
        const position = parseFen(START_FEN);

        expect(() =>
            findBestMove(position, { maxDepth: 0 })
        ).toThrow();

        expect(() =>
            findBestMove(position, { timeLimitMs: 0 })
        ).toThrow();
    });
});
