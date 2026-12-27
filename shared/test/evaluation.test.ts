import { describe, it, expect } from "vitest";
import { evaluateMaterial } from "../src/evaluation";
import type { Position } from "../src/position";

/**
 * Ustvari prazno šahovsko pozicijo z začetnimi metapodatki.
 *
 * Vsa polja šahovnice so prazna, pravice do rokade so
 * onemogočene, na potezi pa je beli igralec.
 *
 * @returns Nova prazna šahovska pozicija.
 */
function createEmptyPosition(): Position {
    return {
        board: Array(64).fill(null),
        turn: "w",
        castling: {
            whiteKingside: false,
            whiteQueenside: false,
            blackKingside: false,
            blackQueenside: false,
        },
        enPassant: null,
        halfmoveClock: 0,
        fullmoveNumber: 1,
    };
}

describe("evaluateMaterial", () => {
    it("vrne 0 pri prazni šahovnici", () => {
        const position = createEmptyPosition();

        expect(evaluateMaterial(position, "w")).toBe(0);
        expect(evaluateMaterial(position, "b")).toBe(0);
    });

    it("vrne 0, kadar imata obe strani enako materialno vrednost", () => {
        const position = createEmptyPosition();

        position.board[0] = { color: "w", type: "p" };
        position.board[8] = { color: "b", type: "p" };

        expect(evaluateMaterial(position, "w")).toBe(0);
        expect(evaluateMaterial(position, "b")).toBe(0);
    });

    it("pravilno ovrednoti dodatnega belega kmeta", () => {
        const position = createEmptyPosition();

        position.board[0] = { color: "w", type: "p" };
        position.board[8] = { color: "b", type: "p" };
        position.board[16] = { color: "w", type: "p" };

        expect(evaluateMaterial(position, "w")).toBe(100);
        expect(evaluateMaterial(position, "b")).toBe(-100);
    });

    it("pravilno ovrednoti dodatno črno damo", () => {
        const position = createEmptyPosition();

        position.board[0] = { color: "w", type: "p" };
        position.board[8] = { color: "b", type: "p" };
        position.board[16] = { color: "b", type: "q" };

        expect(evaluateMaterial(position, "w")).toBe(-900);
        expect(evaluateMaterial(position, "b")).toBe(900);
    });

    it("pravilno ovrednoti posamezne vrste figur", () => {
        const expectedValues = [
            { type: "p", value: 100 },
            { type: "n", value: 320 },
            { type: "b", value: 330 },
            { type: "r", value: 500 },
            { type: "q", value: 900 },
            { type: "k", value: 0 },
        ] as const;

        for (const { type, value } of expectedValues) {
            const position = createEmptyPosition();

            position.board[0] = { color: "w", type };

          expect(evaluateMaterial(position, "w")).toBe(value);
         expect(evaluateMaterial(position, "b")).toBe(value === 0 ? 0 : -value);

        }

    });

    it("pravilno sešteje material različnih figur", () => {
        const position = createEmptyPosition();

        position.board[0] = { color: "w", type: "q" };
        position.board[1] = { color: "w", type: "r" };
        position.board[2] = { color: "w", type: "p" };
        position.board[8] = { color: "b", type: "b" };
        position.board[9] = { color: "b", type: "n" };

        // Bela: 900 + 500 + 100 = 1500
        // Črna: 330 + 320 = 650
        // Razlika: 1500 - 650 = 850

        expect(evaluateMaterial(position, "w")).toBe(850);
        expect(evaluateMaterial(position, "b")).toBe(-850);
    });
});
