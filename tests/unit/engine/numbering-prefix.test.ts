/**
 * The number PREFIX parser and `stripNumberPrefix` (docs/spec.md 2.15 "Numbering prefix parser",
 * steps 1 to 4 and its examples; 2.11 comparison key). Table-driven: every row of the spec
 * table and every step is one row here. Expected values are derived from the spec, not from the
 * code.
 */
import { describe, expect, it } from "vitest";
import { parseNumberPrefix, stripNumberPrefix, type NumberPrefix } from "../../../src/engine/numbering.js";

const ok = (number: string, parts: string[], dot: boolean, rest: string): NumberPrefix => ({ kind: "ok", parts, dot, number, rest });
const bad = (prefix: string): NumberPrefix => ({ kind: "malformed", prefix });
const NONE: NumberPrefix = { kind: "missing" };

type Row = readonly [text: string, expected: NumberPrefix];

describe("prefix parser: OK rows (spec 2.15 step 3: a number word AND bare text)", () => {
  const OK: readonly Row[] = [
    // The spec examples.
    ["1. Setup", ok("1.", ["1"], true, "Setup")],
    ["1.2 Setup", ok("1.2", ["1", "2"], false, "Setup")],
    ["1.2. Setup", ok("1.2.", ["1", "2"], true, "Setup")],
    ["10 Setup", ok("10", ["10"], false, "Setup")],
    ["2026 plans", ok("2026", ["2026"], false, "plans")],
    // Multi-digit parts stay digit strings, in order.
    ["10.2 Setup", ok("10.2", ["10", "2"], false, "Setup")],
    ["1.10 Setup", ok("1.10", ["1", "10"], false, "Setup")],
    ["10.2. Setup", ok("10.2.", ["10", "2"], true, "Setup")],
    ["1.10.100 Setup", ok("1.10.100", ["1", "10", "100"], false, "Setup")],
    ["9 Setup", ok("9", ["9"], false, "Setup")],
    ["1.1.1.1.1.1 Deep", ok("1.1.1.1.1.1", ["1", "1", "1", "1", "1", "1"], false, "Deep")],
    // Any number of digits, never converted to a number type.
    ["123456789012345678901234567890 x", ok("123456789012345678901234567890", ["123456789012345678901234567890"], false, "x")],
    // The word ends at the first space or tab; every blank after it is dropped from the bare text, nothing else is.
    ["1\tSetup", ok("1", ["1"], false, "Setup")],
    ["1.   Setup", ok("1.", ["1"], true, "Setup")],
    ["1. \t Setup", ok("1.", ["1"], true, "Setup")],
    ["1. Setup  with   spaces", ok("1.", ["1"], true, "Setup  with   spaces")],
    ["1. Setup 2. Usage", ok("1.", ["1"], true, "Setup 2. Usage")],
    // The bare text is anything, a number or punctuation included.
    ["1. . dots", ok("1.", ["1"], true, ". dots")],
    ["1. 2", ok("1.", ["1"], true, "2")],
    ["1 (a)", ok("1", ["1"], false, "(a)")],
  ];

  for (const [text, expected] of OK) {
    it(`${JSON.stringify(text)} is OK`, () => {
      expect(parseNumberPrefix(text)).toEqual(expected);
    });
  }
});

describe("prefix parser: NONE rows (spec 2.15 step 1: empty, or the first character is not an ASCII digit)", () => {
  const NONES: readonly string[] = ["", "Setup", "(1) Setup", "(1.) Setup", "a1. Setup", ".1 Setup", "-1 Setup", "#1 Setup", "I. Setup", "\u0661. Setup", " 1. Setup", "\t1. Setup", "Setup 1."];

  for (const text of NONES) {
    it(`${JSON.stringify(text)} is NONE`, () => {
      expect(parseNumberPrefix(text)).toEqual(NONE);
    });
  }
});

describe("prefix parser: BAD rows (spec 2.15 step 4: a digit first, the word is not a number or no bare text follows)", () => {
  const BAD: readonly (readonly [text: string, prefix: string])[] = [
    // The spec examples.
    ["1)Setup", "1)Setup"],
    ["1.Setup", "1.Setup"],
    ["01. Setup", "01."],
    ["1..2 Setup", "1..2"],
    ["3D models", "3D"],
    ["1.", "1."],
    // A number with no bare text, however it is written: the word is the whole text.
    ["1", "1"],
    ["1.2", "1.2"],
    ["1.2.", "1.2."],
    ["1. ", "1."],
    ["1.\t", "1."],
    // Leading zero in any part (`part = [1-9][0-9]*`), zero itself included.
    ["0 Setup", "0"],
    ["0. Setup", "0."],
    ["1.0 Setup", "1.0"],
    ["1.02 Setup", "1.02"],
    ["10.0 Setup", "10.0"],
    ["00 Setup", "00"],
    // Empty part, doubled or leading dot, dot after the final dot.
    ["1.2.. Setup", "1.2.."],
    ["1..2. Setup", "1..2."],
    ["1... Setup", "1..."],
    // Other separators and letters.
    ["1) Setup", "1)"],
    ["1: Setup", "1:"],
    ["1, Setup", "1,"],
    ["1-2 Setup", "1-2"],
    ["1,2 Setup", "1,2"],
    ["1.a Setup", "1.a"],
    ["1a Setup", "1a"],
    ["2026plans", "2026plans"],
    ["1.2.3a Setup", "1.2.3a"],
    ["1\u0661 Setup", "1\u0661"],
  ];

  for (const [text, prefix] of BAD) {
    it(`${JSON.stringify(text)} is BAD with prefix ${JSON.stringify(prefix)}`, () => {
      expect(parseNumberPrefix(text)).toEqual(bad(prefix));
    });
  }
});

describe("prefix parser: the four steps, one rule at a time", () => {
  it("step 2: the word stops at a tab as at a space", () => {
    expect(parseNumberPrefix("1.2\tSetup")).toEqual(ok("1.2", ["1", "2"], false, "Setup"));
    expect(parseNumberPrefix("1.2)\tSetup")).toEqual(bad("1.2)"));
  });

  it("step 3: a final dot is not a part", () => {
    const dotted = parseNumberPrefix("1.2.3. Setup");
    expect(dotted).toEqual(ok("1.2.3.", ["1", "2", "3"], true, "Setup"));
    const plain = parseNumberPrefix("1.2.3 Setup");
    expect(plain).toEqual(ok("1.2.3", ["1", "2", "3"], false, "Setup"));
  });

  it("step 3: the same number with and without a final dot differs by DOT only", () => {
    const withDot = parseNumberPrefix("4.5. Name");
    const without = parseNumberPrefix("4.5 Name");
    expect(withDot).toMatchObject({ kind: "ok", parts: ["4", "5"], dot: true });
    expect(without).toMatchObject({ kind: "ok", parts: ["4", "5"], dot: false });
  });

  it("step 4: `{prefix}` of a BAD result is the word up to the first blank, not the whole text", () => {
    expect(parseNumberPrefix("1)Setup is long and has spaces")).toEqual(bad("1)Setup"));
  });

  it("a known gap of the spec: a year reads as the number 2026, never as BAD", () => {
    expect(parseNumberPrefix("2026 plans").kind).toBe("ok");
  });
});

describe("prefix parser with `start:0` (change C17): `part = 0 | [1-9][0-9]*`, a zero part only as a lone `0`", () => {
  const OK_ZERO: readonly Row[] = [
    ["0. Intro", ok("0.", ["0"], true, "Intro")],
    ["0 Intro", ok("0", ["0"], false, "Intro")],
    ["1.0 Intro", ok("1.0", ["1", "0"], false, "Intro")],
    ["1.0. Intro", ok("1.0.", ["1", "0"], true, "Intro")],
    ["0.1 Intro", ok("0.1", ["0", "1"], false, "Intro")],
    ["0.0 Why", ok("0.0", ["0", "0"], false, "Why")],
    ["0.0. Why", ok("0.0.", ["0", "0"], true, "Why")],
    ["0.0.0 Deep", ok("0.0.0", ["0", "0", "0"], false, "Deep")],
    ["10.0 Setup", ok("10.0", ["10", "0"], false, "Setup")],
    ["0.10 Setup", ok("0.10", ["0", "10"], false, "Setup")],
    ["100.0.100 Setup", ok("100.0.100", ["100", "0", "100"], false, "Setup")],
    ["0\tIntro", ok("0", ["0"], false, "Intro")],
    ["0.   Intro", ok("0.", ["0"], true, "Intro")],
    // The numbers that were OK without `start:0` read the same.
    ["1. Setup", ok("1.", ["1"], true, "Setup")],
    ["1.2 Setup", ok("1.2", ["1", "2"], false, "Setup")],
  ];

  for (const [text, expected] of OK_ZERO) {
    it(`${JSON.stringify(text)} is OK with start:0`, () => {
      expect(parseNumberPrefix(text, true)).toEqual(expected);
    });
  }

  const BAD_ZERO: readonly (readonly [text: string, prefix: string])[] = [
    // Still no leading zero: `00` and `01` never.
    ["00 Setup", "00"],
    ["00. Setup", "00."],
    ["01. Setup", "01."],
    ["01 Setup", "01"],
    ["1.00 Setup", "1.00"],
    ["1.01 Setup", "1.01"],
    ["0.01 Setup", "0.01"],
    ["0.00 Setup", "0.00"],
    ["007 Setup", "007"],
    // No bare text, however the number is written, the zero included.
    ["0", "0"],
    ["0.", "0."],
    ["0.0", "0.0"],
    ["1.0", "1.0"],
    ["0. ", "0."],
    // Empty part, wrong separator, letter after the zero.
    ["0..1 Setup", "0..1"],
    ["0.. Setup", "0.."],
    ["0) Setup", "0)"],
    ["0.Setup", "0.Setup"],
    ["0a Setup", "0a"],
    ["1.0a Setup", "1.0a"],
    ["0,1 Setup", "0,1"],
  ];

  for (const [text, prefix] of BAD_ZERO) {
    it(`${JSON.stringify(text)} is BAD with start:0, prefix ${JSON.stringify(prefix)}`, () => {
      expect(parseNumberPrefix(text, true)).toEqual(bad(prefix));
    });
  }

  it("NONE does not depend on `start:0`: the first character decides", () => {
    for (const text of ["", "Setup", "(0) Setup", "-0 Setup", ".0 Setup", "\uFF10. Setup"]) {
      expect(parseNumberPrefix(text, true), text).toEqual(NONE);
      expect(parseNumberPrefix(text, false), text).toEqual(NONE);
    }
  });
});

describe("prefix parser WITHOUT `start:0`: a part 0 is BAD, exactly as before change C17", () => {
  const ZERO: readonly (readonly [text: string, prefix: string])[] = [
    ["0. Intro", "0."],
    ["0 Intro", "0"],
    ["1.0 Intro", "1.0"],
    ["0.1 Intro", "0.1"],
    ["0.0 Why", "0.0"],
    ["10.0 Setup", "10.0"],
    ["1.2.0 Setup", "1.2.0"],
    ["00 Setup", "00"],
    ["01. Setup", "01."],
    ["1.00 Setup", "1.00"],
  ];

  for (const [text, prefix] of ZERO) {
    it(`${JSON.stringify(text)} is BAD, with the flag off and with it left out`, () => {
      expect(parseNumberPrefix(text, false)).toEqual(bad(prefix));
      expect(parseNumberPrefix(text)).toEqual(bad(prefix));
    });
  }
});

describe("stripNumberPrefix with `start:0` (spec 2.15 prefix parser: `compare-numbering` calls it with the same line)", () => {
  const ROWS: readonly (readonly [text: string, zero: boolean, key: string])[] = [
    ["0. Notes", true, "Notes"],
    ["0. Notes", false, "0. Notes"],
    ["0 Notes", true, "Notes"],
    ["0 Notes", false, "0 Notes"],
    ["1.0 Notes", true, "Notes"],
    ["1.0 Notes", false, "1.0 Notes"],
    ["0.0. Notes", true, "Notes"],
    ["0.0. Notes", false, "0.0. Notes"],
    // BAD with and without the flag: kept whole.
    ["00 Notes", true, "00 Notes"],
    ["01. Notes", true, "01. Notes"],
    ["0.", true, "0."],
    ["0", true, "0"],
    ["0) Notes", true, "0) Notes"],
    // Unchanged by the flag.
    ["1. Notes", true, "Notes"],
    ["1. Notes", false, "Notes"],
    ["Notes", true, "Notes"],
    ["", true, ""],
  ];

  for (const [text, zero, key] of ROWS) {
    it(`${JSON.stringify(text)} with zero=${zero} gives ${JSON.stringify(key)}`, () => {
      expect(stripNumberPrefix(text, zero)).toBe(key);
    });
  }
});

describe("stripNumberPrefix (spec 2.11 comparison key: OK stripped, NONE and BAD kept whole)", () => {
  const ROWS: readonly (readonly [text: string, key: string])[] = [
    // OK: the bare text, the example of 2.11 included.
    ["1. Notes", "Notes"],
    ["2. Notes", "Notes"],
    ["1.2 Notes", "Notes"],
    ["1.2. Notes", "Notes"],
    ["10 Notes", "Notes"],
    ["2026 plans", "plans"],
    ["1.   Notes  and  more", "Notes  and  more"],
    ["1\tNotes", "Notes"],
    // NONE: the whole text.
    ["Notes", "Notes"],
    ["(1) Notes", "(1) Notes"],
    ["", ""],
    // BAD: the whole text, as without the option.
    ["1)Notes", "1)Notes"],
    ["1.Notes", "1.Notes"],
    ["01. Notes", "01. Notes"],
    ["1..2 Notes", "1..2 Notes"],
    ["3D models", "3D models"],
    ["1.", "1."],
    ["1", "1"],
  ];

  for (const [text, key] of ROWS) {
    it(`${JSON.stringify(text)} gives ${JSON.stringify(key)}`, () => {
      expect(stripNumberPrefix(text)).toBe(key);
    });
  }

  it("`1. Notes`, `2. Notes` and `Notes` are one name; `1)Notes` is its own", () => {
    const keys = ["1. Notes", "2. Notes", "Notes", "1)Notes"].map((text) => stripNumberPrefix(text));
    expect(keys).toEqual(["Notes", "Notes", "Notes", "1)Notes"]);
  });
});
