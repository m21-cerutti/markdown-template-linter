/**
 * MDTLE-H303 toc-entry-dead (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", 4.3,
 * 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. One finding per dead entry (an anchor no row has), on the first line of
 * the entry, with the anchor as written. A dead entry pairs with nothing, so the heading it should
 * have named may also be unlisted (MDTLE-H302, anchored on M, listed first).
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H303";
const DIR = "tests/fixtures/pairs/MDTLE-H303";
const dead = (line: number, text: string, anchor: string) => finding(CODE, line, `entry '${text}' links to '#${anchor}', no listed heading has this anchor`);

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-code-span-and-emoji-slug", note: "`use-foo_bar`, `-launch` and the empty anchor of an emoji-only heading", findings: [] },
  { name: "pass-duplicate-suffix-anchors", note: "Q-T2 (worked example 2): the anchors a, a-1, a-1 pair by anchor and position", findings: [] },
  { name: "pass-numbered-heading-slug", note: "`## 1. Scope` has the slug `1-scope`", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "a dead entry inside a begin/end disable MDTLE-H303 range", findings: [] },
  {
    name: "fail-anchor-typo",
    note: "worked example 1, second variant: `#setpu`; the heading it leaves is unlisted",
    findings: [finding("MDTLE-H302", 7, "1 heading(s) not listed: ['Setup']"), dead(9, "Setup", "setpu")],
  },
  {
    name: "fail-entry-summary-slug-of-trailing-toc-heading",
    note: "worked example 4: the slug of `## Summary <!-- omit in toc -->` is `summary-`, so the entry `#summary` is dead; the heading is also unlisted",
    findings: [finding("MDTLE-H302", 7, "1 heading(s) not listed: ['Summary <!-- omit in toc -->']"), dead(9, "Summary", "summary")],
  },
  { name: "fail-entry-for-omitted-heading", note: "a heading omitted by the comment above has no row, so its entry is dead", findings: [dead(10, "Hidden", "hidden")] },
  {
    name: "fail-entry-for-heading-omitted-by-tag",
    note: "[toc:omit] on the TOC heading: it has no row, so the entry `Summary` is dead",
    findings: [dead(9, "Summary", "summary")],
  },
  { name: "fail-entry-for-heading-out-of-range", note: "a level 5 heading is outside the range 2..4, so its entry is dead", findings: [dead(12, "Deep", "deep")] },
  {
    name: "fail-two-dead-entries",
    note: "one MDTLE-H303 per dead entry, in line order, after the MDTLE-H302 on M",
    findings: [finding("MDTLE-H302", 7, "2 heading(s) not listed: ['Setup', 'Usage `run`']"), dead(9, "Setup", "setpu"), dead(11, "Usage `run`", "usge-run")],
  },
  {
    name: "fail-anchor-case-differs",
    note: "anchors are compared as written, no case folding",
    findings: [finding("MDTLE-H302", 7, "1 heading(s) not listed: ['Setup']"), dead(9, "Setup", "Setup")],
  },
];

describe("MDTLE-H303 toc-entry-dead", { tags: ["MDTLE-H303", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-dead", category: "heading", severity: "error", phase: "target", step: "headings" });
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
