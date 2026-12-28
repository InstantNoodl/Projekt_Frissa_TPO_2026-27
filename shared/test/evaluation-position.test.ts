// Testi za položajni del ocenjevalne funkcije (tabele vrednosti polj).
import { describe, expect, it } from "vitest";
import { evaluatePosition } from "../src/evaluation";
import { parseFen, START_FEN } from "../src/fen";

/** Ocena pozicije, zapisane v FEN, z vidika belega. */
const score = (fen: string) => evaluatePosition(parseFen(fen), "w");

describe("evaluatePosition: položaj figur", () => {
    it("začetna pozicija je izenačena", () => {
        expect(score(START_FEN)).toBe(0);
    });

    it("konj v sredini je boljši kot v kotu", () => {
        expect(score("4k3/8/8/8/3N4/8/8/4K3 w - - 0 1"))
            .toBeGreaterThan(score("4k3/8/8/8/8/8/8/N3K3 w - - 0 1"));
    });

    it("zrcalna pozicija ima nasprotno oceno", () => {
        expect(score("4k3/8/8/8/8/5N2/4P3/4K3 w - - 0 1"))
            .toBe(-score("4k3/4p3/5n2/8/8/8/8/4K3 w - - 0 1"));
    });

    it("v končnici je kralj boljši v sredini", () => {
        expect(score("7k/8/8/8/4K3/8/8/8 w - - 0 1"))
            .toBeGreaterThan(score("7k/8/8/8/8/8/8/6K1 w - - 0 1"));
    });

    it("z damami na šahovnici naj kralj ostane zadaj", () => {
        expect(score("rq4k1/8/8/8/8/8/8/RQ4K1 w - - 0 1"))
            .toBeGreaterThan(score("rq4k1/8/8/8/4K3/8/8/RQ6 w - - 0 1"));
    });
});
