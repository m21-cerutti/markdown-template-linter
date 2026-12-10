/**
 * MDTLE-H304 toc-entry-text (src/rules/heading.ts, docs/spec.md 2.14 "TOC check and findings", "TOC
 * entry text and slugs", 4.3, 4.4 DIR5, DIR6). Fixtures of phase T4f from the list of 2.14;
 * expected values come from the spec, not from the code. One finding per paired entry whose text
 * is not the entry text of its heading (string equality), on the first line of the entry; `{heading}`
 * is the raw content of the heading.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, finding, lintPair, registry, type PairCase } from "../../helpers/toc-pairs.js";

const CODE = "MDTLE-H304";
const DIR = "tests/fixtures/pairs/MDTLE-H304";

/** Case -> fixture dir (same name) -> expected TOC findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-escaped-text", note: "worked example 3: `A \\& B`", findings: [] },
  { name: "pass-code-span-and-emphasis", note: "worked example 3: code span and emphasis markup kept as written", findings: [] },
  { name: "pass-link-image-and-html-dropped", note: "worked example 3, third row: link markup, image and inline HTML dropped (two spaces remain)", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "a renamed entry inside a begin/end disable MDTLE-H304 range", findings: [] },
  {
    name: "fail-renamed-heading",
    note: "worked example 1, fifth variant: `[Set up](#setup)`",
    findings: [finding(CODE, 9, "entry 'Set up' differs from heading 'Setup'")],
  },
  {
    name: "fail-unescaped-ampersand",
    note: "the entry text of `A & B` is `A \\& B`",
    findings: [finding(CODE, 9, "entry 'A & B' differs from heading 'A & B'")],
  },
  {
    name: "fail-image-text-kept",
    note: "the alt text of an image is dropped from the entry text; {heading} is the raw content",
    findings: [finding(CODE, 9, "entry 'Pre alt text post' differs from heading 'Pre ![alt text](a.png) post'")],
  },
];

describe("MDTLE-H304 toc-entry-text", { tags: ["MDTLE-H304", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "toc-entry-text", category: "heading", severity: "error", phase: "target", step: "headings" });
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
