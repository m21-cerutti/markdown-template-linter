/**
 * Rule code format `MTL-CTTRR` (plan content-tags-refactor, assumptions 3 to 7, phase A1):
 * the format of every real code, the old-to-new mapping table as a bijection, `codeNumber`,
 * `isSuppressible` by category letter. Written before the code change: red until phase A2.
 *
 * `codeNumber` contract (new shape): for `MTL-` + letter + 4 digits it returns an ordering key
 * `index(letter in S,E,P,T,N,F,B,I,H,C) * 10000 + the 4 digits`, so numeric order is the
 * category order of the spec table; any other string (old `MTLxyz`, bad letter, lower case,
 * wrong digit count) gives null.
 */
import { describe, expect, it } from "vitest";
import { isSuppressible, RUN_CODES } from "../../../src/engine/directives.js";
import { codeNumber } from "../../../src/engine/model.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { CATEGORY_ORDER, CODE_MAPPING, mappingProblems, OLD_CODES, oldCode } from "../../helpers/code-mapping.js";

const FORMAT = /^MTL-[SEPTNFBIHC]\d{4}$/;
const registry = createRegistry();
const realCodes = [...registry.rules.map((rule) => rule.code), ...RUN_CODES];
const newCodes = Object.values(CODE_MAPPING);

describe("rule code format", () => {
  it("every rule code and run code matches MTL-CTTRR", () => {
    const bad = realCodes.filter((code) => !FORMAT.test(code));
    expect(bad).toEqual([]);
  });

  it("the real codes are exactly the mapped new codes plus the codes added after the renumber", () => {
    // Epic B: body-comment tag findings (S04xx) and the next-block content findings (C01xx) have no old code.
    const added = ["MTL-S0401", "MTL-S0402", "MTL-C0101", "MTL-C0102"];
    expect([...new Set(realCodes)].sort()).toEqual([...newCodes, ...added].sort());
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
      "012": "MTL-S0102",
      "913": "MTL-E0103",
      "801": "MTL-I0001",
      "613": "MTL-H0103",
      "618": "MTL-H0108",
      "619": "MTL-H0109",
      "620": "MTL-H0200",
      "624": "MTL-H0204",
      "630": "MTL-H0300",
      "637": "MTL-H0307",
      "701": "MTL-C0001",
      "704": "MTL-C0002",
      "705": "MTL-C0003",
      "702": "MTL-C0201",
      "703": "MTL-C0301",
    };
    for (const [digits, code] of Object.entries(examples)) expect(CODE_MAPPING[oldCode(digits)], digits).toBe(code);
  });

  it("is a bijection onto well-formed codes (scripts/renumber-codes.ts check)", () => {
    expect(mappingProblems()).toEqual([]);
  });
});

describe("codeNumber", () => {
  it("is the category index times 10000 plus the 4 digits", () => {
    expect(codeNumber("MTL-S0102")).toBe(102);
    expect(codeNumber("MTL-E0103")).toBe(10103);
    expect(codeNumber("MTL-P0001")).toBe(20001);
    expect(codeNumber("MTL-H0204")).toBe(80204);
    expect(codeNumber("MTL-C0301")).toBe(90301);
  });

  it("orders by the category order S, E, P, T, N, F, B, I, H, C", () => {
    const keys = [...CATEGORY_ORDER].map((letter) => codeNumber(`MTL-${letter}0001`));
    expect(keys.every((key) => key !== null)).toBe(true);
    expect(keys).toEqual([...keys].sort((a, b) => (a ?? 0) - (b ?? 0)));
  });

  it("is null for the old shape and for malformed codes", () => {
    for (const code of [oldCode("012"), "MTL-X0001", "MTL-s0001", "mtl-S0001", "MTL-S001", "MTL-S00011", "MTL-S00a1", "MTLS0001", ""]) {
      expect(codeNumber(code), code).toBeNull();
    }
  });
});

describe("isSuppressible", () => {
  it("never suppresses MTL-H0204 (old MTL-H0204, a template error)", () => {
    expect(isSuppressible("MTL-H0204")).toBe(false);
  });

  it("suppresses the file categories P, T, N, F, B, I, H, C and no syntax or engine code", () => {
    for (const code of newCodes) {
      const letter = code.charAt(4);
      const expected = "PTNFBIHC".includes(letter) && code !== "MTL-H0204";
      expect(isSuppressible(code), code).toBe(expected);
    }
  });
});
