/**
 * MDTLE-H203 heading-number-form (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", worked example 4, 4.3, 4.4 DIR5, DIR6). Phase N4c: the minimal pass and fail pair; the
 * full fixture matrix is phase N4f. Expected values come from the spec, not from the code. The form
 * is checked only under `:dot` or `:nodot`, and only when no earlier cause applies.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H203";
const DIR = "tests/fixtures/pairs/MDTLE-H203";

const form = (line: number, text: string, found: string, kind: "dot" | "nodot") =>
  numbered(CODE, line, text, kind === "dot" ? `number '${found}' lacks the final dot required by [numbering:decimal:dot]` : `number '${found}' has a final dot, forbidden by [numbering:decimal:nodot]`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail- */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "fail-missing-final-dot", note: "`:dot`: `2 Usage` lacks the final dot", findings: [form(9, "2 Usage", "2", "dot")] },
  { name: "fail-final-dot-forbidden", note: "`:nodot`: `2. Usage` has a final dot", findings: [form(9, "2. Usage", "2.", "nodot")] },
  { name: "pass-form-unchecked", note: "no argument: `1.` and `2` mixed give no finding", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H203 on the heading line hides the finding", findings: [] },
  { name: "fail-dot-required", note: "worked example 4: `:dot`, `1.1 Install` lacks the final dot, `1.2. Configure` has it", findings: [form(9, "1.1 Install", "1.1", "dot")] },
  { name: "fail-nodot-required", note: "worked example 4 variant `:nodot`: `1.2. Configure` has a final dot, printed whole as '1.2.'", findings: [form(11, "1.2. Configure", "1.2.", "nodot")] },
  { name: "pass-form-dot-all-dotted", note: "`:dot` and every number ends with a dot", findings: [] },
  {
    name: "pass-wrong-number-hides-form",
    note: "`:dot`, `3 B` after `1. A`: wrong number AND missing dot, only the number is reported (one cause per heading)",
    findings: [numbered("MDTLE-H202", 9, "3 B", "number '3' follows '1.', expected '2.'")],
  },
  { name: "pass-dot-with-from-three", note: "`:dot:from:3`: dotted numbers under an unnumbered H2", findings: [] },
  {
    name: "fail-dot-start-five-canonical-tag",
    note: "worked example 9: `:dot:start:5`, only `6.5 Options` lacks its dot; the tag in the message is canonical",
    findings: [numbered(CODE, 15, "6.5 Options", "number '6.5' lacks the final dot required by [numbering:decimal:dot:start:5]")],
  },
  { name: "pass-dot-start-zero", note: "`:dot:start:0`: `0.`, `0.0.`, `0.1.`, `1.` all dotted", findings: [] },
  {
    name: "fail-nodot-start-zero-tag-in-message",
    note: "`[numbering:decimal:nodot:from:2:start:0]` prints as `[numbering:decimal:nodot:start:0]` (default `from:2` dropped); `0. A` has a final dot",
    findings: [numbered(CODE, 7, "0. A", "number '0.' has a final dot, forbidden by [numbering:decimal:nodot:start:0]")],
  },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H203 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H203 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H203", findings: [] },
];

describe("MDTLE-H203 heading-number-form", { tags: ["MDTLE-H203", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-form", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  it("a number with parts keeps its final dot as written in the message (`1.2.` under `:nodot`)", async () => {
    const result = await lintTexts(template("[numbering:decimal:nodot]"), target("## 1 A", "", "### 1.1. B"));
    expect(numberingRows(result)).toEqual([form(9, "1.1. B", "1.1.", "nodot")]);
  });

  it("without `:dot` or `:nodot` no heading gets a form finding, whatever the dots", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 1. A", "", "### 1.1 B", "", "## 2 C", "", "### 2.1. D"));
    expect(codesOf(result)).toEqual([]);
  });

  it("a wrong number AND a wrong form give the number finding only (one cause per heading)", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1. A", "", "## 3 B"));
    expect(codesOf(result)).toEqual(["MDTLE-H202"]);
  });

  it("the form shows once the number is fixed", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1. A", "", "## 2 B"));
    expect(codesOf(result)).toEqual(["MDTLE-H203"]);
  });

  it("a suppressed form finding still moves the reference (the next heading is judged by the written number)", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1 A <!-- md-template-lint disable-line MDTLE-H203 -->", "", "## 2. B"));
    expect(codesOf(result)).toEqual([]);
  });

  it("worked example 9 (`:dot:start:5`, change C17): the only finding is the missing dot of `6.5`, `{tag}` is the canonical tag with `:start:5`", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot:start:5]"), target("## 5. Setup", "", "### 5.5. Install", "", "### 5.6. Configure", "", "## 6. Usage", "", "### 6.5 Options"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 15, "6.5 Options", "number '6.5' lacks the final dot required by [numbering:decimal:dot:start:5]")]);
  });

  it("under `:dot:start:0` the form is checked only once the number is right: `0 A` lacks the dot, `1 B` after it passes the number", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot:start:0]"), target("## 0 A", "", "## 1. B"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 7, "0 A", "number '0' lacks the final dot required by [numbering:decimal:dot:start:0]")]);
  });

  it("`:nodot:from:3:start:0` names all three parts in the tag", async () => {
    const result = await lintTexts(template("[numbering:decimal:nodot:from:3:start:0]"), target("## Part", "", "### 0. A"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 9, "0. A", "number '0.' has a final dot, forbidden by [numbering:decimal:nodot:from:3:start:0]")]);
  });
});
