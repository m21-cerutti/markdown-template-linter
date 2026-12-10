/**
 * MDTLE-H200 heading-number-depth (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", worked example 3, 4.3, 4.4 DIR5, DIR6). Phase N4b: the minimal pass and fail pair; the
 * full fixture matrix is phase N4f. Expected values come from the spec, not from the code. The
 * depth counts the numbered ancestors (nesting), not the heading level; `{number}` is the word
 * without its final dot.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H200";
const DIR = "tests/fixtures/pairs/MDTLE-H200";

const depth = (line: number, text: string, found: string, parts: number, expected: number) => numbered(CODE, line, text, `number '${found}' has ${parts} part(s), expected ${expected}`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "an H4 straight under the H2 numbered `1.1`: the level skip is not a finding", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H200 on the heading line hides the finding", findings: [] },
  { name: "fail-level-skip", note: "worked example 3: H4 `1.1.1 Details` under H2 has depth 2, then `1.2 Install` passes", findings: [depth(9, "1.1.1 Details", "1.1.1", 3, 2)] },
  { name: "fail-too-many-parts", note: "H3 `1.1.1 Detail` under `1. Setup`: 3 parts, depth 2", findings: [depth(9, "1.1.1 Detail", "1.1.1", 3, 2)] },
  { name: "fail-too-few-parts", note: "H3 `1. Detail` under `1. Setup`: 1 part, depth 2", findings: [depth(9, "1. Detail", "1", 1, 2)] },
  { name: "pass-from-three-root-depth-one", note: "`from:3`: `1. Setup` under an unnumbered H2 is depth 1, `1.1` under it depth 2", findings: [] },
  { name: "pass-clean-deep-nesting-and-levels", note: "reverse direction: a larger clean document with H2 to H5, nesting 4 deep, siblings after a deeper run", findings: [] },
  { name: "fail-start-zero-too-many-parts", note: "`start:0`: `0.0.0 B` under `0. A` is three valid parts for depth 2", findings: [depth(9, "0.0.0 B", "0.0.0", 3, 2)] },
  {
    name: "fail-without-skip-tag-year-heading-and-zero-part",
    note: "worked example 13, variant without the tag: `Changelog` (MDTLE-H108), `2026 plans` read as the number 2026 (MDTLE-H200), `1. Usage` one slot late (MDTLE-H202)",
    findings: [numbered("MDTLE-H108", 9, "Changelog", "no number (expected '1')"), depth(11, "2026 plans", "2026", 1, 2), numbered("MDTLE-H202", 13, "1. Usage", "number '1' follows '1', expected '2'")],
  },
  { name: "pass-skip-subtree-any-depth", note: "worked example 12: every heading inside the section of the skipped `Appendix` is left out, at any depth, whatever its number", findings: [] },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H200 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H200 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H200", findings: [] },
];

describe("MDTLE-H200 heading-number-depth", { tags: ["MDTLE-H200", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-depth", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  it("too few parts: `3.` under an H2 is one part for depth 2", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "### 1. Detail"));
    expect(numberingRows(result)).toEqual([depth(9, "1. Detail", "1", 1, 2)]);
  });

  it("under the root a wrong prefix is a depth finding first, never a parent finding", async () => {
    const result = await lintTexts(template(), target("## 2.1 Setup"));
    expect(numberingRows(result)).toEqual([depth(7, "2.1 Setup", "2.1", 2, 1)]);
  });

  it("the final dot is left out of `{number}` (`1.1.1.` prints '1.1.1')", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "### 1.1.1. Detail"));
    expect(numberingRows(result)).toEqual([depth(9, "1.1.1. Detail", "1.1.1", 3, 2)]);
  });

  it("the depth counts the numbered ancestors, not the level (`from:3` under an unnumbered H2)", async () => {
    const result = await lintTexts(template("[numbering:decimal:from:3]"), target("## Part", "", "### 1. Setup", "", "#### 1.1 Install", "", "#### 1.2.1 Deep"));
    expect(numberingRows(result)).toEqual([depth(13, "1.2.1 Deep", "1.2.1", 3, 2)]);
  });

  it("a depth finding resyncs on the expected number: the next sibling is judged from there", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "### 1 Detail", "", "### 2 Next"));
    expect(numberingRows(result)).toEqual([depth(9, "1 Detail", "1", 1, 2), depth(11, "2 Next", "2", 1, 2)]);
  });

  it("a malformed number is MDTLE-H109 only: one cause per heading", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "### 1.1.1)Detail"));
    expect(codesOf(result)).toEqual(["MDTLE-H109"]);
  });

  it("a template without the numbering line is not checked", async () => {
    const plain = ["---", 'title: "string"', "---", "", "# Guide"].join("\n");
    const result = await lintTexts(plain, target("## 1. Setup", "", "#### 1.1.1 Details"));
    expect(codesOf(result)).toEqual([]);
  });
});
