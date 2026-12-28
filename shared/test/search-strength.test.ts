import { describe, expect, it } from "vitest";
import { findBestMove, indexToSquare, parseFen, START_FEN } from "../src/index";

function best(fen: string, maxDepth: number, timeLimitMs = 10000) {
    const result = findBestMove(parseFen(fen), { maxDepth, timeLimitMs });
    const move = result.bestMove!;
    return { ...result, uci: indexToSquare(move.from) + indexToSquare(move.to) };
}

describe("findBestMove: moč in časovna omejitev", () => {
    it("vzame nebranjeno damo", () => {
        expect(best("4k3/8/8/3q4/8/8/8/3RK3 w - - 0 1", 3).uci).toBe("d1d5");
    });

    it("z damo ne vzame branjenega kmeta (učinek horizonta)", () => {
        expect(best("4k3/8/4p3/3p4/8/8/8/3QK3 w - - 0 1", 1).uci).not.toBe("d1d5");
    });

    it("spoštuje časovno omejitev", () => {
        const start = Date.now();
        const result = best(START_FEN, 50, 300);
        expect(Date.now() - start).toBeLessThan(1000);
        expect(result.depth).toBeGreaterThanOrEqual(1);
    });
});
