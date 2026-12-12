import { describe, it, expect } from "vitest";
import { squareToIndex, indexToSquare } from "../src/index";

describe("squareToIndex", () => {
    it("pretvori polja v indekse", () => {
        expect(squareToIndex("a1")).toBe(0);
        expect(squareToIndex("h1")).toBe(7);
        expect(squareToIndex("a2")).toBe(8);
        expect(squareToIndex("e4")).toBe(28);
        expect(squareToIndex("a8")).toBe(56);
        expect(squareToIndex("h8")).toBe(63);
    });
});

describe("indexToSquare", () => {
    it("pretvori indekse v polja", () => {
        expect(indexToSquare(0)).toBe("a1");
        expect(indexToSquare(7)).toBe("h1");
        expect(indexToSquare(28)).toBe("e4");
        expect(indexToSquare(63)).toBe("h8");
    });

    it("je obratna od squareToIndex za vseh 64 polj", () => {
        for (let i = 0; i < 64; i++) {
            expect(squareToIndex(indexToSquare(i))).toBe(i);
        }
    });

    it("vrže napako za indeks zunaj šahovnice", () => {
        expect(() => indexToSquare(-1)).toThrow();
        expect(() => indexToSquare(64)).toThrow();
        expect(() => indexToSquare(3.5)).toThrow();
    });
});
