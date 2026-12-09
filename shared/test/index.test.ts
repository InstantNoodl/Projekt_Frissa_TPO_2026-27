import { describe, it, expect } from "vitest";
import { START_FEN } from "../src/index";

describe("START_FEN", () => {
  it("ima 6 delov", () => {
    expect(START_FEN.split(" ")).toHaveLength(6);
  });
});
