/**
 * MDTLE-H306 toc-entry-depth (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", 4.3,
 * 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. One finding per paired entry whose reader depth differs from the depth
 * the nesting stack gives its row, on the first line of the entry, `{k}` and `{d}` counted from 0.
 * The reader depth is never compared with a heading level and the indentation unit does not matter.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H306";
const DIR = "tests/fixtures/pairs/MDTLE-H306";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-two-space-nesting", note: "worked example 1: Install indented by two spaces", findings: [] },
  { name: "pass-tab-nesting", note: "one tab per level reads the same as two spaces", findings: [] },
  { name: "pass-four-space-nesting", note: "four spaces per level is lenient: no fixed indentation unit", findings: [] },
  { name: "pass-skipped-level", note: "`## Alpha` then `#### Deep`: Deep is one nesting level below Alpha, whatever the indent", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "a flat list inside a begin/end disable MDTLE-H306 range", findings: [] },
  {
    name: "fail-flat-list",
    note: "worked example 1, third variant: Install without its two spaces",
    findings: [finding(CODE, 10, "entry 'Install' is nested at depth 0, heading is at depth 1")],
  },
  {
    name: "fail-child-too-deep",
    note: "Usage nested under Install: depth 2, its heading is at depth 0",
    findings: [finding(CODE, 11, "entry 'Usage' is nested at depth 2, heading is at depth 0")],
  },
];

describe("MDTLE-H306 toc-entry-depth", { tags: ["MDTLE-H306", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-depth", category: "heading", severity: "error", phase: "target", step: "headings" });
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
