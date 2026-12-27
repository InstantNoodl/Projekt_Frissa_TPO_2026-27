import { describe, expect, it } from "vitest";
import { findBestMove, isCheckmate, legalMoves, makeMove, parseFen } from "../src/index";

describe("findBestMove: mat v dveh potezah", () => {
    const cases = [
        ["beli", "7k/8/8/8/8/8/R7/1R4K1 w - - 0 1"],
        ["črni", "1r4k1/r7/8/8/8/8/8/7K b - - 0 1"],
    ];

    it.each(cases)("%s najde mat v dveh", (_barva, fen) => {
        const position = parseFen(fen);
        const { bestMove } = findBestMove(position, { maxDepth: 4, timeLimitMs: 10000 });
        expect(bestMove).not.toBeNull();

        // Po izbrani potezi mora na vsak odgovor obstajati mat.
        const afterFirst = makeMove(position, bestMove!);
        const replies = legalMoves(afterFirst);
        expect(replies.length).toBeGreaterThan(0);

        for (const reply of replies) {
            const afterReply = makeMove(afterFirst, reply);
            const canMate = legalMoves(afterReply).some((m) => isCheckmate(makeMove(afterReply, m)));
            expect(canMate).toBe(true);
        }
    }, 20000);
});
