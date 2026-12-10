/**
 * MDTLE-H202 heading-number-sequence (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", worked example 2, 4.3, 4.4 DIR5, DIR6). Phase N4b: the minimal pass and fail pair; the
 * full fixture matrix is phase N4f. Expected values come from the spec, not from the code. The
 * walk resyncs on the written last part, so one deleted section is ONE finding.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H202";
const DIR = "tests/fixtures/pairs/MDTLE-H202";

const sequence = (line: number, text: string, found: string, prev: string | undefined, expected: string) =>
  numbered(CODE, line, text, prev === undefined ? `number '${found}' is the first of its siblings, expected '${expected}'` : `number '${found}' follows '${prev}', expected '${expected}'`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1.`, H2 `2.`, H3 `2.1`", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H202 on the heading line hides the finding", findings: [] },
  { name: "fail-deleted-section", note: "worked example 2: `3. Usage` after `1. Setup`, ONE finding, `3.1 Options` passes after the resync", findings: [sequence(9, "3. Usage", "3", "1", "2")] },
  {
    name: "fail-template-number-error-target-follows-template",
    note: "worked example 5, lint phase: the template pins `3. Usage` after `1.` (its own MDTLE-H204), the target written as the template says gets MDTLE-H202",
    findings: [sequence(9, "3. Usage", "3", "1", "2")],
  },
  { name: "fail-gap", note: "`1.3 Y` after `1.1 X`: expected '1.2'", findings: [sequence(11, "1.3 Y", "1.3", "1.1", "1.2")] },
  { name: "fail-duplicate-number", note: "`1. B` after `1. A`: the number follows itself", findings: [sequence(9, "1. B", "1", "1", "2")] },
  { name: "fail-first-sibling-not-one", note: "`2. Setup` is the first sibling: expected '1'", findings: [sequence(7, "2. Setup", "2", undefined, "1")] },
  {
    name: "fail-deleted-optional-section-one-finding",
    note: "worked example 2 as written: template pins `2. Notes [presence:optional]`, target lacks it, `3.1.1 Detail` is free detail: one finding",
    findings: [sequence(9, "3. Usage", "3", "1", "2")],
  },
  {
    name: "fail-deleted-required-section-one-numbering-finding",
    note: "worked example 2, `Notes` required: MDTLE-H001 as well, still one numbering finding",
    findings: [sequence(9, "3. Usage", "3", "1", "2")],
    others: ["MDTLE-H001"],
  },
  { name: "fail-restart-after-lower-level-heading", note: "`from:3`: `## Part two` restarts, so `### 2. C` is the first sibling (expected '1')", findings: [sequence(15, "2. C", "2", undefined, "1")] },
  {
    name: "pass-resync-no-cascade",
    note: "a malformed `1)Setup` (MDTLE-H109) resyncs on the expected 1: `2. Usage` and `2.1 Options` pass",
    findings: [numbered("MDTLE-H109", 7, "1)Setup", "'1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number")],
  },
  { name: "pass-trailing-dot-variants-unchecked-form", note: "`1.`, `2`, `2.1.`, `2.2` mixed, no `:dot` or `:nodot`: no finding", findings: [] },
  { name: "pass-two-h1-restart", note: "`from:2` and a second H1 `Appendix` (an MDTLE-H106 extra): its `## 1. C` restarts at 1", findings: [], others: ["MDTLE-H106"] },
  { name: "pass-suppressed-finding-still-resyncs", note: "disable-line on `3. B` hides it; `4. C` is judged against the written 3", findings: [] },
  {
    name: "fail-trailing-directive-comment-keeps-number",
    note: "a heading with a trailing directive comment keeps its number; the stored text drops the comment",
    findings: [sequence(7, "3. Setup", "3", undefined, "1")],
  },
  { name: "pass-pattern-instances-numbered", note: '`[pattern:"{digits}. {text}"] [repeat-rules:same-level]` instances are numbered siblings 1, 2, 3', findings: [] },
  { name: "fail-pattern-instance-gap", note: "pattern instances `1. Alpha`, `3. Beta`: expected '2'", findings: [sequence(9, "3. Beta", "3", "1", "2")] },
  { name: "pass-pattern-gap-between-numbered-template-headings", note: "worked example 5 variant: template `1.`, pattern gap, `3.` and a target that follows it", findings: [] },
  { name: "pass-repeat-run-under-numbered-parent", note: "a repeat run `1.{digits} {text}` under `1. Steps`: `1.1`, `1.2`", findings: [] },
  { name: "fail-repeat-run-instance-gap", note: "repeat run instances `1.1`, `1.3`: expected '1.2'", findings: [sequence(11, "1.3 Beta", "1.3", "1.1", "1.2")] },
  { name: "pass-order-first-number-key-ascending", note: "`[order:first:number:ascending]` reads the number prefix as its key: 1, 2, 3 ascend", findings: [] },
  {
    name: "fail-order-descending-numbers",
    note: "keys 2 then 1 break the ascending order (MDTLE-H009) and the numbering (`2.` first, `1.` after `2`)",
    findings: [sequence(7, "2. Alpha", "2", undefined, "1"), sequence(9, "1. Beta", "1", "2", "3")],
    others: ["MDTLE-H009"],
  },
  { name: "pass-start-zero-sequence", note: "`start:0`: H2 `0.`, `1.`, `2.`, children `0.0`, `0.1` under `0.` and `1.0` under `1.`", findings: [] },
  { name: "fail-start-zero-first-sibling-written-one", note: "worked example 8: `1. Setup` is the first of its siblings, expected '0', and `2. Usage` then passes", findings: [sequence(7, "1. Setup", "1", undefined, "0")] },
  { name: "fail-start-zero-dot-expected-canonical", note: "worked example 8, variant `:dot:start:0`: the expected number is canonical, `expected '0.'`", findings: [sequence(7, "1. Setup", "1", undefined, "0.")] },
  { name: "fail-start-zero-from-three-restart", note: "worked example 10: `from:3:start:0`, `## Part two` restarts the run at 0, `### 1. Install` expected '0'", findings: [sequence(15, "1. Install", "1", undefined, "0")] },
  { name: "pass-start-zero-from-three-restart", note: "worked example 10, variant `### 0. Install`: no finding", findings: [] },
  { name: "fail-start-zero-second-zero-follows-zero", note: "`start:0`: a last part 0 is not `no sibling yet`: the second `0. B` follows '0', expected '1'", findings: [sequence(9, "0. B", "0", "0", "1")] },
  { name: "pass-start-five-sequence", note: "`start:5`: `5`, `6`, `7`; `5.5`, `5.6`; `6.5`", findings: [] },
  { name: "fail-start-five-first-child-written-six", note: "`start:5`: the first child of `5.` is expected '5.5'", findings: [sequence(9, "5.6 Install", "5.6", undefined, "5.5")] },
  { name: "pass-skip-pattern-repeat-no-gap", note: "worked example 14: `[numbering:skip]` on a pattern and repeat heading: instances and `### Added` skipped, `2. Usage` follows `1`", findings: [] },
  {
    name: "fail-without-skip-tag-pattern-repeat-four-findings",
    note: "worked example 14, variant without the tag: three MDTLE-H108 (instances and `Added`) then MDTLE-H202 on `2. Usage`",
    findings: [
      numbered("MDTLE-H108", 9, "Release 1.2.0", "no number (expected '2')"),
      numbered("MDTLE-H108", 11, "Added", "no number (expected '2.1')"),
      numbered("MDTLE-H108", 13, "Release 1.1.0", "no number (expected '3')"),
      sequence(15, "2. Usage", "2", "3", "4"),
    ],
  },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H202 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H202 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H202", findings: [] },
];

describe("MDTLE-H202 heading-number-sequence", { tags: ["MDTLE-H202", "heading"] }, () => {
  it("is registered in category heading, error, target step headings", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-sequence", category: "heading", severity: "error", phase: "target", step: "headings" });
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

  const template = (tag = "[numbering:decimal]"): string => ["---", `# ${tag}`, 'title: "string"', "---", "", "# Guide"].join("\n");
  const target = (...lines: string[]): string => ["---", "title: Guide", "---", "", "# Guide", "", ...lines].join("\n");

  it("the first sibling must be 1: no previous sibling gives the first-of-its-siblings form", async () => {
    const result = await lintTexts(template(), target("## 2. Setup"));
    expect(numberingRows(result)).toEqual([sequence(7, "2. Setup", "2", undefined, "1")]);
  });

  it("a duplicate number follows itself (`1` follows '1', expected '2')", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "## 1. Usage"));
    expect(numberingRows(result)).toEqual([sequence(9, "1. Usage", "1", "1", "2")]);
  });

  it("the previous sibling is the canonical reference number of the parent plus its last part", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot]"), target("## 1. Setup", "", "### 1.1. A", "", "### 1.3. B"));
    expect(numberingRows(result)).toEqual([sequence(11, "1.3. B", "1.3", "1.1.", "1.2.")]);
  });

  it("a numbering of children restarts under each parent", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "### 1.1 X", "", "## 2. B", "", "### 2.2 Y"));
    expect(numberingRows(result)).toEqual([sequence(13, "2.2 Y", "2.2", undefined, "2.1")]);
  });

  it("two deleted sections are still one finding per gap, each resynced on the written number", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "## 3. B", "", "## 4. C", "", "## 6. D"));
    expect(numberingRows(result).map((row) => row.line)).toEqual([9, 13]);
  });

  it("CRLF input gives the same findings (line endings are normalized before the parser, 1.1)", async () => {
    const crlf = target("## 1. Setup", "", "## 3. Usage").replaceAll("\n", "\r\n");
    const result = await lintTexts(template(), crlf);
    expect(numberingRows(result)).toEqual([sequence(9, "3. Usage", "3", "1", "2")]);
  });

  it("a numbered line in a fence or a setext heading takes no part: the numbers stay consecutive", async () => {
    const result = await lintTexts(template(), target("## 1. Setup", "", "```text", "## 9. In a fence", "```", "", "Notes", "-----", "", "## 2. Usage"));
    expect(numberingRows(result)).toEqual([]);
  });

  it("the cause order puts the parent check first: a wrong parent is not a sequence finding", async () => {
    const result = await lintTexts(template(), target("## 1. A", "", "### 2.1 X"));
    expect(codesOf(result)).toEqual(["MDTLE-H201"]);
  });

  it("worked example 8 (`start:0`, change C17): `1. Setup` is the first of its siblings, expected '0', and `2. Usage` then passes", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:0]"), target("## 1. Setup", "", "## 2. Usage"));
    expect(numberingRows(result)).toEqual([sequence(7, "1. Setup", "1", undefined, "0")]);
  });

  it("worked example 8, variant `:dot:start:0`: the expected number is canonical, `expected '0.'`", async () => {
    const result = await lintTexts(template("[numbering:decimal:dot:start:0]"), target("## 1. Setup", "", "## 2. Usage"));
    expect(numberingRows(result)).toEqual([sequence(7, "1. Setup", "1", undefined, "0.")]);
  });

  it("worked example 8, `start:1` written is the default: `[numbering:decimal:start:1]` expects '1'", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:1]"), target("## 2. Setup"));
    expect(numberingRows(result)).toEqual([sequence(7, "2. Setup", "2", undefined, "1")]);
  });

  it("worked example 10 (`from:3:start:0`): `Part two` restarts the run at 0, `### 1. Install` is the first of its siblings, expected '0'", async () => {
    const result = await lintTexts(template("[numbering:decimal:from:3:start:0]"), target("## Part one", "", "### 0. Setup", "", "### 1. Usage", "", "## Part two", "", "### 1. Install"));
    expect(numberingRows(result)).toEqual([sequence(15, "1. Install", "1", undefined, "0")]);
    const fixed = await lintTexts(template("[numbering:decimal:from:3:start:0]"), target("## Part one", "", "### 0. Setup", "", "### 1. Usage", "", "## Part two", "", "### 0. Install"));
    expect(numberingRows(fixed)).toEqual([]);
  });

  it("`start:0`: the second `0.` follows '0' (a last part of 0 is not `no sibling yet`), expected '1'", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:0]"), target("## 0. A", "", "## 0. B"));
    expect(numberingRows(result)).toEqual([sequence(9, "0. B", "0", "0", "1")]);
  });

  it("`start:5` and `start:99`: the first sibling is expected at START", async () => {
    expect(numberingRows(await lintTexts(template("[numbering:decimal:start:5]"), target("## 6. A", "", "### 6.6 a")))).toEqual([sequence(7, "6. A", "6", undefined, "5"), sequence(9, "6.6 a", "6.6", undefined, "6.5")]);
    expect(numberingRows(await lintTexts(template("[numbering:decimal:start:99]"), target("## 1. A")))).toEqual([sequence(7, "1. A", "1", undefined, "99")]);
  });
});
