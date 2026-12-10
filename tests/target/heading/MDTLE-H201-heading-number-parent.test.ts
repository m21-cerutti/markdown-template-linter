/**
 * MDTLE-H201 heading-number-parent (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", worked example 6, 4.3, 4.4 DIR5, DIR6). Phase N4b: the minimal pass and fail pair; the
 * full fixture matrix is phase N4f. Expected values come from the spec, not from the code. Only
 * under a numbered parent; `{parent}` is the canonical reference number, `{ptext}` the stored text.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H201";
const DIR = "tests/fixtures/pairs/MDTLE-H201";

const parent = (line: number, text: string, found: string, ref: string, parentText: string) => numbered(CODE, line, text, `number '${found}' does not extend the number '${ref}' of its parent '${parentText}'`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H3 `1.1 Notes` extends the number 1 of `1. Install`", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H201 on the heading line hides the finding", findings: [] },
  { name: "fail-parent-mismatch", note: "`2.1 Notes` under `1. Install`: the first part is not 1", findings: [parent(9, "2.1 Notes", "2.1", "1", "1. Install")] },
  {
    name: "fail-wrong-parent-prefix",
    note: "worked example 6 (`from:3`): H4 `2.1 Notes` under `1. Install` after two restarting H2",
    findings: [parent(17, "2.1 Notes", "2.1", "1", "1. Install")],
  },
  {
    name: "pass-parent-chain-resynced",
    note: "a wrong parent number gives one finding (here MDTLE-H202 on `3. Usage`) and its child `3.1 Options` passes against the written 3",
    findings: [numbered("MDTLE-H202", 9, "3. Usage", "number '3' follows '1', expected '2'")],
  },
  {
    name: "pass-root-has-no-parent-check",
    note: "under the root a wrong prefix is a depth finding first, never MDTLE-H201",
    findings: [numbered("MDTLE-H200", 7, "2.1 Setup", "number '2.1' has 2 part(s), expected 1")],
  },
  { name: "fail-start-zero-wrong-parent-prefix", note: "`start:0`: `1.0 B` under `0. A` (reference number '0')", findings: [parent(9, "1.0 B", "1.0", "0", "0. A")] },
  { name: "pass-start-zero-parent-chain", note: "`start:0`: `0.0` under `0.`, `1.0` under `1.`", findings: [] },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H201 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H201 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H201", findings: [] },
];

describe("MDTLE-H201 heading-number-parent", { tags: ["MDTLE-H201", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-parent", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  it("the parent number is the canonical reference (final dot under `:dot`)", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1. Install", "", "### 2.1. Notes"));
    expect(numberingRows(result)).toEqual([parent(9, "2.1. Notes", "2.1", "1.", "1. Install")]);
  });

  it("worked example 6: an H4 under an H3 chain is judged against the whole reference number", async () => {
    const result = await lintTexts(template(), target("## 1. Install", "", "### 1.1 Setup", "", "#### 2.1.1 Notes"));
    expect(numberingRows(result)).toEqual([parent(11, "2.1.1 Notes", "2.1.1", "1.1", "1.1 Setup")]);
  });

  it("the parent check comes before the sequence check: one cause per heading", async () => {
    const result = await lintTexts(template(), target("## 1. Install", "", "### 2.5 Notes"));
    expect(codesOf(result)).toEqual(["MDTLE-H201"]);
  });

  it("the parent chain resyncs: the next sibling is judged against the reference of its parent", async () => {
    const result = await lintTexts(template(), target("## 1. Install", "", "### 2.1 Notes", "", "### 1.2 More"));
    expect(numberingRows(result)).toEqual([parent(9, "2.1 Notes", "2.1", "1", "1. Install")]);
  });

  it("under the root no parent finding exists (a wrong prefix is a depth finding)", async () => {
    const result = await lintTexts(template(), target("## 2.1 Setup"));
    expect(codesOf(result)).toEqual(["MDTLE-H200"]);
  });
});
