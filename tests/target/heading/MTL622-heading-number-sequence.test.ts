/**
 * MTL622 heading-number-sequence (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", worked example 2, 4.3, 4.4 DIR5, DIR6). Phase N4b: the minimal pass and fail pair; the
 * full fixture matrix is phase N4f. Expected values come from the spec, not from the code. The
 * walk resyncs on the written last part, so one deleted section is ONE finding.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MTL622";
const DIR = "tests/fixtures/pairs/MTL622";

const sequence = (line: number, text: string, found: string, prev: string | undefined, expected: string) =>
  numbered(CODE, line, text, prev === undefined ? `number '${found}' is the first of its siblings, expected '${expected}'` : `number '${found}' follows '${prev}', expected '${expected}'`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1.`, H2 `2.`, H3 `2.1`", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MTL622 on the heading line hides the finding", findings: [] },
  { name: "fail-deleted-section", note: "worked example 2: `3. Usage` after `1. Setup`, ONE finding, `3.1 Options` passes after the resync", findings: [sequence(9, "3. Usage", "3", "1", "2")] },
];

describe("MTL622 heading-number-sequence", { tags: ["MTL622", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-sequence", category: "heading", severity: "error", phase: "target", step: "headings" });
  });

  it("has at least 1 pass- case and at least 1 fail- case, one fixture dir each", () => {
    expect(caseDirs(DIR)).toEqual(CASES.map((testCase) => testCase.name).sort());
    expect(CASES.some((testCase) => testCase.name.startsWith("pass-"))).toBe(true);
    expect(CASES.some((testCase) => testCase.name.startsWith("fail-"))).toBe(true);
  });

  for (const testCase of CASES) {
    it(`${testCase.name}: ${DIR}/${testCase.name} (${testCase.note})`, async () => {
      expectPairCase(CODE, testCase, await lintPair(DIR, testCase.name));
    });
  }

  const template = (tag = "[numbering:decimal]"): string => ["---", `# ${tag}`, 'title: "string"', "---", "", "# Guide"].join("\n");
  const target = (...lines: string[]): string => ["---", "title: Guide", "---", "", "# Guide", "", ...lines].join("\n");

  it("the first sibling must be 1: no previous sibling gives the first-of-its-siblings form", async () => {
    const result = await lintTexts(template(), target("## 2. Setup"));
    expect(numberingRows(result)).toEqual([sequence(7, "2. Setup", "2", undefined, "1")]);
  });

  it("a duplicate number follows itself (`1` follows '1', expected '2')", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "## 1. Usage"));
    expect(numberingRows(result)).toEqual([sequence(9, "1. Usage", "1", "1", "2")]);
  });

  it("the previous sibling is the canonical reference number of the parent plus its last part", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1. Setup", "", "### 1.1. A", "", "### 1.3. B"));
    expect(numberingRows(result)).toEqual([sequence(11, "1.3. B", "1.3", "1.1.", "1.2.")]);
  });

  it("a numbering of children restarts under each parent", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "### 1.1 X", "", "## 2. B", "", "### 2.2 Y"));
    expect(numberingRows(result)).toEqual([sequence(13, "2.2 Y", "2.2", undefined, "2.1")]);
  });

  it("two deleted sections are still one finding per gap, each resynced on the written number", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "## 3. B", "", "## 4. C", "", "## 6. D"));
    expect(numberingRows(result).map((row) => row.line)).toEqual([9, 13]);
  });

  it("the cause order puts the parent check first: a wrong parent is not a sequence finding", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "### 2.1 X"));
    expect(codesOf(result)).toEqual(["MTL621"]);
  });
});
