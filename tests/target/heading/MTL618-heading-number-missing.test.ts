/**
 * MTL618 heading-number-missing (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", 4.3, 4.4 DIR5, DIR6). Phase N4a: the minimal pass and fail pair; the full fixture
 * matrix is phase N4f. Expected values come from the spec, not from the code. Active only with a
 * `# [numbering:decimal]` line in the template, one finding per heading, anchored on the heading
 * line.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MTL618";
const DIR = "tests/fixtures/pairs/MTL618";

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1. Setup`, H3 `1.1 Install`, H2 `2. Usage`", findings: [] },
  { name: "pass-no-numbering-line", note: "no numbering line in the template: unnumbered and malformed headings are not checked", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MTL618 on the heading line hides the finding", findings: [] },
  { name: "fail-heading-without-number", note: "`## Setup` is the first numbered heading, expected '1'", findings: [numbered(CODE, 7, "Setup", "no number (expected '1')")] },
];

describe("MTL618 heading-number-missing", { tags: ["MTL618", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-missing", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  const template = (...lines: string[]): string => ["---", "# [numbering:decimal]", 'title: "string"', "---", "", "# Guide", ...lines].join("\n");
  const target = (...lines: string[]): string => ["---", "title: Guide", "---", "", "# Guide", "", ...lines].join("\n");

  it("the depth of a missing deeper heading gives its expected number (`2.1` under `2. Usage`)", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "## 2. Usage", "", "### Install"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 11, "Install", "no number (expected '2.1')")]);
  });

  it("a missing heading resyncs on the expected number: the next missing heading is the next sibling", async () => {
    const result = await lintTexts(template(), target("## Setup", "", "## Usage"));
    expect(numberingRows(result).map((row) => row.message)).toEqual(["Heading: 'Setup': no number (expected '1')", "Heading: 'Usage': no number (expected '2')"]);
  });

  it("the H1 title is not numbered (the default `from` is 2)", async () => {
    const result = await lintTexts(template(), target());
    expect(codesOf(result)).toEqual([]);
  });

  it("a heading with a malformed prefix is MTL619 only: one cause per heading", async () => {
    const result = await lintTexts(template(), target("## 1)Setup", "", "## Usage"));
    expect(numberingRows(result).map((row) => [row.code, row.line])).toEqual([
      ["MTL619", 7],
      ["MTL618", 9],
    ]);
  });

  it("numbering findings follow MTL613 and come in target line order across the codes", async () => {
    const unique = ["---", "# [numbering:decimal]", "# [unique-headings-names]", 'title: "string"', "---", "", "# Guide"].join("\n");
    const result = await lintTexts(unique, target("## 1)Usage", "", "## Setup", "", "## Setup"));
    expect(codesOf(result)).toEqual(["MTL613", "MTL619", "MTL618", "MTL618"]);
    expect(numberingRows(result).map((row) => row.line)).toEqual([7, 9, 11]);
  });

  it("numbering findings come before the TOC findings", async () => {
    const toc = ["---", "# [numbering:decimal]", 'title: "string"', "---", "", "# Guide", "", "## 1. Summary [toc]"].join("\n");
    const result = await lintTexts(toc, target("## 1. Summary", "", "### Detail A", "", "### Detail B"));
    expect(codesOf(result)).toEqual(["MTL618", "MTL618", "MTL630"]);
  });
});
