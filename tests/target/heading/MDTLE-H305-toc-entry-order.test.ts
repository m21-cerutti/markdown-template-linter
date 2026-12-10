/**
 * MDTLE-H305 toc-entry-order (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", 4.3,
 * 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. One finding per TOC for the FIRST adjacent pair of paired entries whose
 * row index drops, on the first line of the later entry; `{count}` is the number of such pairs.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H305";
const DIR = "tests/fixtures/pairs/MDTLE-H305";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-document-order", note: "entries in the order of their headings", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "swapped entries inside a begin/end disable MDTLE-H305 range", findings: [] },
  {
    name: "fail-two-entries-swapped",
    note: "Usage before Setup: one drop, the later entry is Setup",
    findings: [finding(CODE, 10, "entry 'Setup' is not in document order after 'Usage', 1 pair(s)")],
  },
  {
    name: "fail-reversed-list",
    note: "Gamma, Beta, Alpha: two drops, one finding for the first (later Beta, previous Gamma), count 2",
    findings: [finding(CODE, 10, "entry 'Beta' is not in document order after 'Gamma', 2 pair(s)")],
  },
  {
    name: "fail-order-with-nesting",
    note: "worked example 1, fourth variant: Usage, Setup, Install (Install indented)",
    findings: [finding(CODE, 10, "entry 'Setup' is not in document order after 'Usage `run`', 1 pair(s)")],
  },
];

describe("MDTLE-H305 toc-entry-order", { tags: ["MDTLE-H305", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-order", category: "heading", severity: "error", phase: "target", step: "headings" });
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
