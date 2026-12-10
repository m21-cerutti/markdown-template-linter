/**
 * MDTLE-H307 toc-entry-duplicate (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", 4.3,
 * 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. One finding per entry past the last row of its anchor, on the first line
 * of the repeated entry; `{heading}` is the raw content of the heading of the last row of that anchor.
 * Quirk Q-T2 (`a`, `a-1`, `a-1`, worked example 2) is not a repeat.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H307";
const DIR = "tests/fixtures/pairs/MDTLE-H307";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-same-name-twice-each-once", note: "worked example 2: headings A, A, A-1 listed as a, a-1, a-1", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "a repeated entry inside a begin/end disable MDTLE-H307 range", findings: [] },
  {
    name: "fail-heading-listed-twice",
    note: "worked example 1, sixth variant: `- [Setup](#setup)` added after the last entry",
    findings: [finding(CODE, 11, "heading 'Setup' is listed twice")],
  },
  {
    name: "fail-third-entry-for-two-same-slugs",
    note: "two headings A (anchors a, a-1) and a third entry for a-1: the third is the repeat",
    findings: [finding(CODE, 11, "heading 'A' is listed twice")],
  },
];

describe("MDTLE-H307 toc-entry-duplicate", { tags: ["MDTLE-H307", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-duplicate", category: "heading", severity: "error", phase: "target", step: "headings" });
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
});
