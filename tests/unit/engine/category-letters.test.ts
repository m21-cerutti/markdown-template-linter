/**
 * `CATEGORIES` keeps the run order; the code letters follow `CATEGORY_LETTERS` (ADR 0020). This
 * test ties both together: one letter per category name, every category letter used once, and the
 * key order of src/engine/ranges.json equal to the letter order.
 */
import { describe, expect, it } from "vitest";
import { CATEGORY_LETTERS } from "../../../src/engine/model.js";
import { CATEGORIES, CATEGORY_RANGES, type Category } from "../../../src/engine/rule.js";
import ranges from "../../../src/engine/ranges.json" with { type: "json" };

const LETTER_OF: Readonly<Record<Category, string>> = {
  syntax: "S",
  presence: "P",
  type: "T",
  filename: "N",
  format: "F",
  bounds: "B",
  io: "I",
  heading: "H",
  content: "C",
};

/** The engine letter E has no category: it belongs to the run diagnostics. */
const ENGINE_LETTER = "E";

describe("category letters", () => {
  it("gives every category name exactly one letter", () => {
    expect(Object.keys(LETTER_OF).sort()).toEqual([...CATEGORIES].sort());
  });

  it("uses every category letter once, plus the engine letter", () => {
    const letters = [...Object.values(LETTER_OF), ENGINE_LETTER];
    expect(new Set(letters).size).toBe(letters.length);
    expect([...letters].sort().join("")).toBe([...CATEGORY_LETTERS].sort().join(""));
  });

  it("orders the ranges.json keys like CATEGORY_LETTERS", () => {
    const letters = Object.keys(ranges).map((name) => LETTER_OF[name as Category]);
    expect(letters.join("")).toBe([...CATEGORY_LETTERS].filter((letter) => letter !== ENGINE_LETTER).join(""));
  });

  it("gives each category the range of its letter", () => {
    for (const category of CATEGORIES) {
      const index = CATEGORY_LETTERS.indexOf(LETTER_OF[category]);
      expect(CATEGORY_RANGES[category][0]).toBe(index * 1000);
    }
  });
});
