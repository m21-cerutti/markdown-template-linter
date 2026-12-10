/**
 * MDTLE-H300 toc-empty (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", 4.3, 4.4
 * DIR5, DIR6). Fixtures of phase T4f from the list of 2.14 "TOC fixtures and tests for later
 * phases"; expected values come from the spec, not from the code. The finding is anchored on the
 * line of the TOC heading M, with the message `{label}: [toc] no table of contents entries found`.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H300";
const DIR = "tests/fixtures/pairs/MDTLE-H300";
const EMPTY = "no table of contents entries found";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-list-after-heading", note: "worked example 1: the list follows the omitted TOC heading", findings: [] },
  { name: "pass-list-written-by-extension", note: "list in the format of Markdown All in One 3.6.3 (escapes, code span, emphasis, emoji, number, hash)", findings: [] },
  { name: "pass-nothing-to-list", note: "every heading omitted (comment above, [toc:omit]) or out of range: no row, no list needed", findings: [] },
  { name: "pass-toc-heading-without-match", note: "D has no match: MDTLE-H001 only, no TOC finding", findings: [], others: ["MDTLE-H001"] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line on the TOC heading", findings: [] },
  { name: "fail-no-list", note: "the section has no list (worked example 1, eighth variant)", findings: [finding(CODE, 7, EMPTY)] },
  { name: "fail-list-after-next-heading", note: "a list after a later heading is not the TOC", findings: [finding(CODE, 7, EMPTY)] },
  { name: "fail-list-only-in-fence", note: "a list inside a fence is not read", findings: [finding(CODE, 7, EMPTY)] },
  { name: "fail-list-before-heading", note: "a list before the TOC heading is not the TOC; the anchor is the line of M", findings: [finding(CODE, 9, EMPTY)] },
  { name: "fail-no-list-section-scope", note: "label of a section-scope M: parent > text", findings: [finding(CODE, 9, EMPTY, "Docs > Contents")] },
  { name: "fail-two-tocs-second-without-list", note: "two [toc] headings, each its own TOC: the second has no list", findings: [finding(CODE, 14, EMPTY, "Index")] },
];

describe("MDTLE-H300 toc-empty", { tags: ["MDTLE-H300", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-empty", category: "heading", severity: "error", phase: "target", step: "headings" });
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
