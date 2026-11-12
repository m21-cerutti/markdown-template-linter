/**
 * MTL619 heading-number-malformed (src/rules/heading.ts, docs/spec.md 2.15 "Numbering prefix
 * parser" and "Numbering check and findings", 4.3, 4.4 DIR5, DIR6). Phase N4a: the minimal pass and
 * fail pair; the full fixture matrix is phase N4f. Expected values come from the spec, not from the
 * code. Active only with a `# [numbering:decimal]` line in the template, one finding per heading,
 * anchored on the heading line, `{prefix}` the first word of the heading.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MTL619";
const DIR = "tests/fixtures/pairs/MTL619";

const PARENTHESIS_HINT = "; hint: use a dot, not a parenthesis, after the number";

const bad = (line: number, text: string, prefix: string, tag = "[numbering:decimal]", hint = "") => numbered(CODE, line, text, `'${prefix}' is not a valid number for ${tag}${hint}`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1. Setup`, H3 `1.1 Install`, H2 `2. Usage`", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MTL619 on the heading line hides the finding", findings: [] },
  { name: "fail-parenthesis-no-space", note: "`1)Setup`: the first word is not a number", findings: [bad(7, "1)Setup", "1)Setup", undefined, PARENTHESIS_HINT)] },
  { name: "fail-dot-no-space", note: "`1.Setup`: no blank after the number, the prefix is the whole word", findings: [bad(7, "1.Setup", "1.Setup")] },
  { name: "fail-leading-zero", note: "`01. Usage`: a part has no leading zero", findings: [bad(7, "01. Usage", "01.")] },
  { name: "fail-double-dot", note: "`1..2 Notes`: an empty part", findings: [bad(7, "1..2 Notes", "1..2")] },
  { name: "fail-number-without-text", note: "`1.` alone: a number with no bare text", findings: [bad(7, "1.", "1.")] },
  { name: "fail-digit-then-letter", note: "`3D models`: the word `3D` is not a number", findings: [bad(7, "3D models", "3D")] },
  {
    name: "pass-year-reads-as-number",
    note: "`2026 plans` is OK with the number 2026: not malformed, reported as sequence by MTL622 (known gap)",
    findings: [numbered("MTL622", 7, "2026 plans", "number '2026' is the first of its siblings, expected '1'")],
  },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MTL619 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MTL619 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MTL619", findings: [] },
];

describe("MTL619 heading-number-malformed", { tags: ["MTL619", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-malformed", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  const template = (tag: string): string => ["---", `# ${tag}`, 'title: "string"', "---", "", "# Guide"].join("\n");
  const target = (...lines: string[]): string => ["---", "title: Guide", "---", "", "# Guide", "", ...lines].join("\n");

  it("malformed words of the prefix parser: dot without space, leading zero, double dot, digit start, lone number", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 1.Setup", "", "## 01. Usage", "", "## 1..2 Notes", "", "## 3D models", "", "## 1."));
    expect(numberingRows(result)).toEqual([bad(7, "1.Setup", "1.Setup"), bad(9, "01. Usage", "01."), bad(11, "1..2 Notes", "1..2"), bad(13, "3D models", "3D"), bad(15, "1.", "1.")]);
  });

  it("the message names the numbering tag with its form and `from`", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot:from:3]"), target("## Setup", "", "### 1)Install"));
    expect(numberingRows(result)).toEqual([bad(9, "1)Install", "1)Install", "[numbering:decimal:dot:from:3]", PARENTHESIS_HINT)]);
  });

  it("a malformed heading resyncs on the expected number: the next sibling is checked from there", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 1)Setup", "", "## 2. Usage"));
    expect(numberingRows(result)).toEqual([bad(7, "1)Setup", "1)Setup", undefined, PARENTHESIS_HINT)]);
  });
});
