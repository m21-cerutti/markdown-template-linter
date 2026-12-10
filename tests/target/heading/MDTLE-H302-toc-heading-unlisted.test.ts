/**
 * MDTLE-H302 toc-heading-unlisted (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings",
 * 4.3, 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14; expected values come from the
 * spec, not from the code. One finding per TOC, anchored on the line of the TOC heading M, with
 * `{count}` headings and `{pylist}` their raw contents in row order.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H302";
const DIR = "tests/fixtures/pairs/MDTLE-H302";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-listed", note: "worked example 1", findings: [] },
  { name: "pass-deeper-than-range-not-listed", note: "a level 5 heading is outside the default range 2..4", findings: [] },
  { name: "pass-omitted-heading", note: "both omit comments (in, from), each alone on the line above its heading", findings: [] },
  { name: "pass-omitted-by-comment-above", note: "owner example: the comment above the TOC heading, list Setup and Usage", findings: [] },
  { name: "pass-omitted-by-template-tag", note: "template `## Summary [toc] [toc:omit]`, plain `## Summary` in the target", findings: [] },
  { name: "pass-omitted-by-template-tag-on-repeat-run", note: "[toc:omit] on a [repeat-rules] heading: every instance (Step 1..3) is left out", findings: [] },
  { name: "pass-omitted-by-comment-and-template-tag", note: "the comment above and [toc:omit] on one heading: omitted once, no finding", findings: [] },
  { name: "pass-heading-lists-itself", note: "owner example: template `## Summary [toc]`, the list holds Summary, Setup, Usage", findings: [] },
  { name: "pass-toc-omit-without-match", note: "[toc:omit] on an absent optional heading omits nothing and gives no finding", findings: [] },
  { name: "pass-heading-in-fence", note: "a heading line in a fence is not a heading", findings: [] },
  { name: "pass-depth-argument", note: "[toc:depth:3] hides the level 4 heading", findings: [] },
  { name: "pass-from-argument", note: "[toc:from:3] lists levels 3 and 4 only; the level 2 headings and M are outside", findings: [] },
  { name: "pass-leading-deeper-row-dropped", note: "Q-T1: the first row is deeper than the start level, it is dropped and is not unlisted", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H302 on the TOC heading hides the finding", findings: [] },
  {
    name: "fail-heading-missing",
    note: "worked example 1, first variant: line 10 deleted",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Install']")],
  },
  {
    name: "fail-several-missing-one-finding",
    note: "two headings missing: one finding per TOC, headings in row order",
    findings: [finding(CODE, 7, "2 heading(s) not listed: ['Install', 'Usage `run`']")],
  },
  {
    name: "fail-toc-heading-not-omitted",
    note: "the TOC heading is listed like any other heading, so it is missing from the list",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Summary']")],
  },
  {
    name: "fail-trailing-omit-comment-does-not-omit",
    note: "`### Hidden <!-- omit in toc -->` is listed: it still matches (stored text `Hidden`), the list lacks it, the message prints its raw content",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Hidden <!-- omit in toc -->']")],
  },
  {
    name: "fail-omit-comment-after-blank-line",
    note: "a blank line between the omit comment and `### Hidden` breaks the omit: the plain raw content is unlisted",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Hidden']")],
  },
  {
    name: "fail-trailing-omit-toc-heading-lists-nothing",
    note: "worked example 4: the TOC heading `## Summary <!-- omit in toc -->` matches (no MDTLE-H001), is listed, and the list of its siblings lacks it",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Summary <!-- omit in toc -->']")],
  },
  {
    name: "fail-dead-entry-leaves-heading-unlisted",
    note: "worked example 1, second variant: the dead entry pairs with nothing, MDTLE-H302 first (anchor on M), then MDTLE-H303",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Setup']"), finding("MDTLE-H303", 9, "entry 'Setup' links to '#setpu', no listed heading has this anchor")],
  },
  {
    name: "fail-unlisted-heading-prints-raw-content",
    note: "the pylist holds the raw content of the heading, not the entry text",
    findings: [finding(CODE, 7, "1 heading(s) not listed: ['Use `foo_bar` & *em*']")],
  },
  {
    name: "fail-two-tocs-second-incomplete",
    note: "two [toc] headings: the second is its own TOC, label and anchor of its own match",
    findings: [finding(CODE, 14, "1 heading(s) not listed: ['Usage']", "Index")],
  },
];

describe("MDTLE-H302 toc-heading-unlisted", { tags: ["MDTLE-H302", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-heading-unlisted", category: "heading", severity: "error", phase: "target", step: "headings" });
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
