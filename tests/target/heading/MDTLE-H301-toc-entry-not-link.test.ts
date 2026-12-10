/**
 * MDTLE-H301 toc-entry-not-link (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings",
 * 4.3, 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. Every NOT-LINK item of the block gets one finding, on its first line,
 * whatever the reason (the reason is not in the message); the item lists nothing, so a heading it
 * stood for is also MDTLE-H302 (worked example 1, seventh variant). A directive comment cannot sit
 * inside the list, so the suppression case wraps the list in a begin/end disable range.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H301";
const DIR = "tests/fixtures/pairs/MDTLE-H301";
const NOT_LINK = "list item is not a link to a heading";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-items-links", note: "worked example 1", findings: [] },
  { name: "pass-nested-links", note: "three levels of nested links", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "a prose item inside a begin/end disable MDTLE-H301 range", findings: [] },
  {
    name: "fail-text-item",
    note: "worked example 1, seventh variant: `- Usage run` lists nothing, its heading is unlisted",
    findings: [finding("MDTLE-H302", 7, "1 heading(s) not listed: ['Usage `run`']"), finding(CODE, 11, NOT_LINK)],
  },
  { name: "fail-reference-link-item", note: "reason reference-link, an extra item", findings: [finding(CODE, 12, NOT_LINK)] },
  { name: "fail-external-link-item", note: "reason external-target, an extra item", findings: [finding(CODE, 12, NOT_LINK)] },
  { name: "fail-task-box-item", note: "reason task-box (a link after the box does not count), an extra item", findings: [finding(CODE, 12, NOT_LINK)] },
  {
    name: "fail-multi-line-item",
    note: "reason multi-line: the item whose text continues is NOT-LINK and lists nothing; the finding is on its first line",
    findings: [finding("MDTLE-H302", 7, "1 heading(s) not listed: ['Usage `run`']"), finding(CODE, 11, NOT_LINK)],
  },
];

describe("MDTLE-H301 toc-entry-not-link", { tags: ["MDTLE-H301", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-not-link", category: "heading", severity: "error", phase: "target", step: "headings" });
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
