/**
 * Rule code format `MDTLE-CTRR` (OpenProject 4947): the format of every real code, the old-to-new
 * mapping table as a bijection (old `MTLxxx` and interim `MTL-CTTRR` both onto `MDTLE-CTRR`),
 * `codeNumber`, `isSuppressible` by category letter. Written before the code change: red until
 * the implementation Task.
 *
 * `MDTLE-CTRR` = prefix `MDTLE-`, category letter, 1-digit type, 2-digit rule. It drops the
 * leading type digit of the interim `MTL-CTTRR` (`MTL-H0204` gives `MDTLE-H204`).
 *
 * `codeNumber` contract (new shape): for `MDTLE-` + letter + 3 digits it returns an ordering key
 * `index(letter in S,E,P,T,N,F,B,I,H,C) * 1000 + the 3 digits`, so numeric order is the
 * category order of the spec table; any other string (old `MTLxyz`, interim `MTL-CTTRR`, bad
 * letter, lower case, wrong digit count) gives null.
 */
import { describe, expect, it } from "vitest";
import { isSuppressible, RUN_CODES } from "../../../src/engine/directives.js";
import { codeNumber } from "../../../src/engine/model.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { CATEGORY_ORDER, CODE_MAPPING, mappingProblems, OLD_CODES, oldCode, RETIRED_MAPPING } from "../../helpers/code-mapping.js";

const FORMAT = /^MDTLE-[SEPTNFBIHC]\d{3}$/;
const registry = createRegistry();
const realCodes = [...registry.rules.map((rule) => rule.code), ...RUN_CODES];
const newCodes = Object.values(CODE_MAPPING);

/** Old first digit to category letter (assumption 4); content (7) is listed by hand. */
const LETTER_OF_DIGIT: Readonly<Record<string, string>> = { "0": "S", "1": "N", "2": "P", "3": "F", "4": "B", "5": "T", "6": "H", "8": "I", "9": "E" };
const CONTENT_INTERIM: Readonly<Record<string, string>> = { "701": "MTL-C0001", "704": "MTL-C0002", "705": "MTL-C0003", "702": "MTL-C0201", "703": "MTL-C0301" };

/** Interim `MTL-CTTRR` code of the old digits, derived here so the test does not read the script's table. */
const interimOf = (digits: string): string => CONTENT_INTERIM[digits] ?? `MTL-${LETTER_OF_DIGIT[digits.charAt(0)] ?? "?"}0${digits.charAt(1)}0${digits.charAt(2)}`;
/** Final `MDTLE-CTRR` code of an interim code: drop the leading type digit. */
const finalOfInterim = (interim: string): string => `MDTLE-${interim.charAt(4)}${interim.slice(6)}`;
/** The 3 digits of each old code, in table order. */
const OLD_DIGITS = OLD_CODES.map((old) => old.slice(3));

describe("rule code format", () => {
  it("every rule code and run code matches MDTLE-CTRR", () => {
    const bad = realCodes.filter((code) => !FORMAT.test(code));
    expect(bad).toEqual([]);
  });

  it("the real codes are exactly the mapped new codes plus the codes added after the renumber", () => {
    // Epic B: body-comment tag findings (S04xx) and the next-block content findings (C01xx) have no old code.
    const added = ["MDTLE-S401", "MDTLE-S402", "MDTLE-C101", "MDTLE-C102"];
    expect([...new Set(realCodes)].sort()).toEqual([...newCodes, ...added].sort());
  });

  it("uses no reserved content type: C4 to C9 are reserved, path style moved from C10 to I1", () => {
    expect(realCodes.filter((code) => /^MDTLE-C[4-9]\d\d$/.test(code))).toEqual([]);
    expect(realCodes.filter((code) => /^MDTLE-C1\d\d$/.test(code)).sort()).toEqual(["MDTLE-C101", "MDTLE-C102"]);
  });
});

describe("old to new code mapping", () => {
  it("covers every old code once, 618-619 and 620-637 included", () => {
    expect(Object.keys(CODE_MAPPING).sort()).toEqual([...OLD_CODES].sort());
    for (const digits of ["618", "619", "620", "624", "630", "637"]) expect(CODE_MAPPING[oldCode(digits)]).toBeDefined();
  });

  it("has no duplicate old code", () => {
    expect(new Set(OLD_CODES).size).toBe(OLD_CODES.length);
  });

  it("has no duplicate new code", () => {
    expect(new Set(newCodes).size).toBe(newCodes.length);
  });

  it("maps every code to the new format", () => {
    expect(newCodes.filter((code) => !FORMAT.test(code))).toEqual([]);
  });

  it("pins the assumption examples", () => {
    // Old codes are built from their digits (oldCode), so no old-format code is written here.
    const examples: Record<string, string> = {
      "012": "MDTLE-S102",
      "913": "MDTLE-E103",
      "801": "MDTLE-I001",
      "613": "MDTLE-H103",
      "618": "MDTLE-H108",
      "619": "MDTLE-H109",
      "620": "MDTLE-H200",
      "624": "MDTLE-H204",
      "630": "MDTLE-H300",
      "637": "MDTLE-H307",
      "701": "MDTLE-C001",
      "704": "MDTLE-C002",
      "705": "MDTLE-C003",
      "702": "MDTLE-C201",
      "703": "MDTLE-C301",
    };
    for (const [digits, code] of Object.entries(examples)) expect(CODE_MAPPING[oldCode(digits)], digits).toBe(code);
  });

  it("is a bijection onto well-formed codes (scripts/renumber-codes.ts check)", () => {
    expect(mappingProblems()).toEqual([]);
  });

  it("the interim MTL-CTTRR code of every old code maps one-to-one to MDTLE-CTRR", () => {
    expect(OLD_DIGITS).toContain("618");
    expect(OLD_DIGITS).toContain("637");
    const interims = OLD_DIGITS.map(interimOf);
    expect(new Set(interims).size).toBe(OLD_DIGITS.length);
    const finals = interims.map(finalOfInterim);
    expect(new Set(finals).size).toBe(OLD_DIGITS.length);
    expect(finals.filter((code) => !FORMAT.test(code))).toEqual([]);
  });

  it("every old code, MTL618 to MTL637 included, maps to the final code of its interim code", () => {
    for (const digits of OLD_DIGITS) {
      expect(CODE_MAPPING[oldCode(digits)], oldCode(digits)).toBe(finalOfInterim(interimOf(digits)));
    }
    const range = OLD_DIGITS.filter((digits) => Number(digits) >= 618 && Number(digits) <= 637);
    expect(range.length).toBeGreaterThanOrEqual(15);
  });

  it("maps the retired heading-level-missing slot to MDTLE-H002, outside the live codes", () => {
    expect(Object.values(RETIRED_MAPPING)).toEqual(["MDTLE-H002"]);
    expect(newCodes).not.toContain("MDTLE-H002");
  });
});

describe("codeNumber", () => {
  it("is the category index times 1000 plus the 3 digits", () => {
    expect(codeNumber("MDTLE-S102")).toBe(102);
    expect(codeNumber("MDTLE-E103")).toBe(1103);
    expect(codeNumber("MDTLE-P001")).toBe(2001);
    expect(codeNumber("MDTLE-H204")).toBe(8204);
    expect(codeNumber("MDTLE-C301")).toBe(9301);
  });

  it("orders by the category order S, E, P, T, N, F, B, I, H, C", () => {
    const keys = [...CATEGORY_ORDER].map((letter) => codeNumber(`MDTLE-${letter}001`));
    expect(keys.every((key) => key !== null)).toBe(true);
    expect(keys).toEqual([...keys].sort((a, b) => (a ?? 0) - (b ?? 0)));
  });

  it("sorts real codes by category order first, then by number, on the new codes", () => {
    const sorted = [...new Set(realCodes)].sort((a, b) => (codeNumber(a) ?? Number.NaN) - (codeNumber(b) ?? Number.NaN));
    expect(sorted.every((code) => codeNumber(code) !== null)).toBe(true);
    const letters = sorted.map((code) => CATEGORY_ORDER.indexOf(code.charAt(6)));
    expect(letters).toEqual([...letters].sort((a, b) => a - b));
    expect(sorted.indexOf("MDTLE-H204")).toBeGreaterThan(sorted.indexOf("MDTLE-H108"));
    expect(sorted.indexOf("MDTLE-H204")).toBeLessThan(sorted.indexOf("MDTLE-H300"));
    expect(sorted.indexOf("MDTLE-H307")).toBeLessThan(sorted.indexOf("MDTLE-C001"));
  });

  it("is null for the old and interim shapes and for malformed codes", () => {
    for (const code of [oldCode("012"), "MTL-S0102", "MDTLE-S0102", "MDTLE-X001", "MDTLE-s001", "mdtle-S001", "MDTLE-S01", "MDTLE-S00a", "MDTLES001", ""]) {
      expect(codeNumber(code), code).toBeNull();
    }
  });
});

describe("isSuppressible", () => {
  it("never suppresses MDTLE-H204 (old MTL624, a template error)", () => {
    expect(isSuppressible("MDTLE-H204")).toBe(false);
    expect(CODE_MAPPING[oldCode("624")]).toBe("MDTLE-H204");
  });

  it("suppresses the file categories P, T, N, F, B, I, H, C and no syntax or engine code", () => {
    for (const code of newCodes) {
      const letter = code.charAt(6);
      const expected = "PTNFBIHC".includes(letter) && code !== "MDTLE-H204";
      expect(isSuppressible(code), code).toBe(expected);
    }
  });
});
