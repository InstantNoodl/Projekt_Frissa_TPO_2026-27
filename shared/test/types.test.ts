import { describe, it, expect } from "vitest";
import { isSquare } from "../src/index";

describe("isSquare", () => {
    it("sprejme veljavna polja", () => {
        expect(isSquare("a1")).toBe(true);
        expect(isSquare("h8")).toBe(true);
        expect(isSquare("e4")).toBe(true);
    });

    it("zavrne neveljavne vrednosti", () => {
        expect(isSquare("z9")).toBe(false);
        expect(isSquare("a0")).toBe(false);
        expect(isSquare("a9")).toBe(false);
        expect(isSquare("E4")).toBe(false);
        expect(isSquare("e44")).toBe(false);
        expect(isSquare("")).toBe(false);
        expect(isSquare(42)).toBe(false);
        expect(isSquare(null)).toBe(false);
    });
});
