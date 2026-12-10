/**
 * MDTLE-H109 heading-number-malformed (src/rules/heading.ts, docs/spec.md 2.15 "Numbering prefix
 * parser" and "Numbering check and findings", 4.3, 4.4 DIR5, DIR6). Phase N4a: the minimal pass and
 * fail pair; the full fixture matrix is phase N4f. Expected values come from the spec, not from the
 * code. Active only with a `# [numbering:decimal]` line in the template, one finding per heading,
 * anchored on the heading line, `{prefix}` the first word of the heading.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H109";
const DIR = "tests/fixtures/pairs/MDTLE-H109";

const PARENTHESIS_HINT = "; hint: use a dot, not a parenthesis, after the number";
const ZERO_HINT = "; hint: a number part 0 needs :start:0 in the numbering tag";

const bad = (line: number, text: string, prefix: string, tag = "[numbering:decimal]", hint = "") => numbered(CODE, line, text, `'${prefix}' is not a valid number for ${tag}${hint}`);

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1. Setup`, H3 `1.1 Install`, H2 `2. Usage`", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H109 on the heading line hides the finding", findings: [] },
  { name: "fail-parenthesis-no-space", note: "`1)Setup`: the first word is not a number", findings: [bad(7, "1)Setup", "1)Setup", undefined, PARENTHESIS_HINT)] },
  { name: "fail-dot-no-space", note: "`1.Setup`: no blank after the number, the prefix is the whole word", findings: [bad(7, "1.Setup", "1.Setup")] },
  { name: "fail-leading-zero", note: "`01. Usage`: a part has no leading zero", findings: [bad(7, "01. Usage", "01.")] },
  { name: "fail-double-dot", note: "`1..2 Notes`: an empty part", findings: [bad(7, "1..2 Notes", "1..2")] },
  { name: "fail-number-without-text", note: "`1.` alone: a number with no bare text", findings: [bad(7, "1.", "1.")] },
  { name: "fail-digit-then-letter", note: "`3D models`: the word `3D` is not a number", findings: [bad(7, "3D models", "3D")] },
  {
    name: "pass-year-reads-as-number",
    note: "`2026 plans` is OK with the number 2026: not malformed, reported as sequence by MDTLE-H202 (known gap)",
    findings: [numbered("MDTLE-H202", 7, "2026 plans", "number '2026' is the first of its siblings, expected '1'")],
  },
  {
    name: "fail-zero-part-without-start-complete-list",
    note: "worked example 7, variant without `start:0`: four MDTLE-H109 with the zero hint and two MDTLE-H202 (the BAD `1.0 Install` took slot 1), in line order",
    findings: [
      bad(7, "0. Intro", "0.", undefined, ZERO_HINT),
      bad(9, "0.0 Why", "0.0", undefined, ZERO_HINT),
      bad(11, "0.1 Scope", "0.1", undefined, ZERO_HINT),
      numbered("MDTLE-H202", 13, "1. Setup", "number '1' follows '1', expected '2'"),
      bad(15, "1.0 Install", "1.0", undefined, ZERO_HINT),
      numbered("MDTLE-H202", 17, "1.1 Configure", "number '1.1' follows '1.1', expected '1.2'"),
    ],
  },
  { name: "pass-start-zero-allows-zero-part", note: "worked example 7 with `start:0`: the zero part is valid, no finding", findings: [] },
  {
    name: "fail-zero-part-with-start-two-keeps-hint",
    note: "`start:2` is not `start:0`: `0. Intro` is BAD with the zero hint, the tag carries `:start:2`",
    findings: [bad(7, "0. Intro", "0.", "[numbering:decimal:start:2]", ZERO_HINT)],
  },
  {
    name: "fail-leading-zero-under-start-zero-no-hint",
    note: "`start:0` allows the lone part 0 only: `01. Setup` is BAD with no hint, the tag carries `:start:0`",
    findings: [bad(7, "01. Setup", "01.", "[numbering:decimal:start:0]")],
  },
  {
    name: "pass-skip-heading-that-starts-with-a-number",
    note: "worked example 13: `Changelog [numbering:skip]` leaves `2026 plans` out of the walk, `1. Usage` is the second sibling after `0. Intro`",
    findings: [],
  },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H109 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H109 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H109", findings: [] },
];

describe("MDTLE-H109 heading-number-malformed", { tags: ["MDTLE-H109", "heading"] }, () => {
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

  it("worked example 7, variant without `start:0`: six findings in line order, four MDTLE-H109 with the zero hint and two MDTLE-H202", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 0. Intro", "", "### 0.0 Why", "", "### 0.1 Scope", "", "## 1. Setup", "", "### 1.0 Install", "", "### 1.1 Configure", "", "## 2. Usage"));
    expect(numberingRows(result)).toEqual([
      bad(7, "0. Intro", "0.", undefined, ZERO_HINT),
      bad(9, "0.0 Why", "0.0", undefined, ZERO_HINT),
      bad(11, "0.1 Scope", "0.1", undefined, ZERO_HINT),
      numbered("MDTLE-H202", 13, "1. Setup", "number '1' follows '1', expected '2'"),
      bad(15, "1.0 Install", "1.0", undefined, ZERO_HINT),
      numbered("MDTLE-H202", 17, "1.1 Configure", "number '1.1' follows '1.1', expected '1.2'"),
    ]);
  });

  it("worked example 7 with `start:0`: no finding", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:0]"), target("## 0. Intro", "", "### 0.0 Why", "", "### 0.1 Scope", "", "## 1. Setup", "", "### 1.0 Install", "", "### 1.1 Configure", "", "## 2. Usage"));
    expect(codesOf(result)).toEqual([]);
  });

  it("the zero hint is for a configuration without `start:0` only: `start:2` keeps it, the tag in the message carries `:start:2`", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:2]"), target("## 0. Intro"));
    expect(numberingRows(result)).toEqual([bad(7, "0. Intro", "0.", "[numbering:decimal:start:2]", ZERO_HINT)]);
  });

  it("under `start:0` `00`, `01.` and a lone `0.` are malformed with no hint, and the tag carries `:start:0`", async () => {
    const result = await lintTexts(template("[numbering:decimal:start:0]"), target("## 00 A", "", "## 01. B", "", "## 0."));
    const tag = "[numbering:decimal:start:0]";
    expect(numberingRows(result)).toEqual([bad(7, "00 A", "00", tag), bad(9, "01. B", "01.", tag), bad(11, "0.", "0.", tag)]);
  });

  it("the four shapes of the hint are one fixed sentence each, and only the parenthesis and zero shapes are MDTLE-H109", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 1.2) Setup", "", "## 0 Intro", "", "## 1.0 Intro"));
    expect(numberingRows(result)).toEqual([bad(7, "1.2) Setup", "1.2)", undefined, PARENTHESIS_HINT), bad(9, "0 Intro", "0", undefined, ZERO_HINT), bad(11, "1.0 Intro", "1.0", undefined, ZERO_HINT)]);
  });

  it("no hint for `01. Setup`, a lone `0.` or `3D models`, and none on a depth finding", async () => {
    const result = await lintTexts(template("[numbering:decimal]"), target("## 01. Setup", "", "## 0.", "", "## 3D models", "", "## 4. 0. x", "", "### 4.1.1 0. y"));
    expect(numberingRows(result).map((row) => row.message)).toEqual([
      "Heading: '01. Setup': '01.' is not a valid number for [numbering:decimal]",
      "Heading: '0.': '0.' is not a valid number for [numbering:decimal]",
      "Heading: '3D models': '3D' is not a valid number for [numbering:decimal]",
      // `4. 0. x` is slot 4 and clean: its bare text is not read; its child has three parts for depth 2.
      "Heading: '4.1.1 0. y': number '4.1.1' has 3 part(s), expected 2",
    ]);
  });
});
