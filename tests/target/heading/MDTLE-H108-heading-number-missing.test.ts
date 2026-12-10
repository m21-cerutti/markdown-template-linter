/**
 * MDTLE-H108 heading-number-missing (src/rules/heading.ts, docs/spec.md 2.15 "Numbering check and
 * findings", 4.3, 4.4 DIR5, DIR6). Phase N4a: the minimal pass and fail pair; the full fixture
 * matrix is phase N4f. Expected values come from the spec, not from the code. Active only with a
 * `# [numbering:decimal]` line in the template, one finding per heading, anchored on the heading
 * line.
 */
import { describe, expect, it } from "vitest";
import { caseDirs, codesOf, expectPairCase, lintPair, lintTexts, numbered, numberingRows, registry, type PairCase } from "../../helpers/numbering-pairs.js";

const CODE = "MDTLE-H108";
const DIR = "tests/fixtures/pairs/MDTLE-H108";

/** The two hints of this code, verbatim from spec 2.15 "Numbering messages and hints" (change C17). */
const HINT_MARKUP = "; hint: write the number first, before any inline markup";
const HINT_ASCII = "; hint: write the number with ASCII digits 0-9";

/** Case -> fixture dir (same name) -> expected numbering findings. At least 1 pass- and 1 fail-. */
const CASES: readonly (PairCase & { readonly note: string })[] = [
  { name: "pass-all-numbered", note: "H2 `1. Setup`, H3 `1.1 Install`, H2 `2. Usage`", findings: [] },
  { name: "pass-no-numbering-line", note: "no numbering line in the template: unnumbered and malformed headings are not checked", findings: [] },
  { name: "pass-suppressed-by-disable-line", note: "disable-line MDTLE-H108 on the heading line hides the finding", findings: [] },
  { name: "fail-heading-without-number", note: "free detail heading `## Setup` is the first numbered heading, expected '1'", findings: [numbered(CODE, 7, "Setup", "no number (expected '1')")] },
  { name: "pass-clean-document-with-pinned-template-numbers", note: "worked example 1: the template pins `1.`, `2.`, `2.1`; the target adds free `1.1`, `1.2`", findings: [] },
  { name: "pass-h1-title-not-numbered", note: "the H1 title is above `from` (2): never checked, never numbered", findings: [] },
  { name: "fail-first-child-without-number", note: "`### Install` under `1. Setup`: expected '1.1'", findings: [numbered(CODE, 9, "Install", "no number (expected '1.1')")] },
  {
    name: "fail-pattern-instance-without-number",
    note: "pattern `Step {digits}` instances carry no number: numbered siblings 1 and 2",
    findings: [numbered(CODE, 7, "Step 1", "no number (expected '1')"), numbered(CODE, 9, "Step 2", "no number (expected '2')")],
  },
  {
    name: "fail-extra-in-tail-without-number",
    note: "an extra `## Extra` after the matched `1. Setup` is a numbered sibling (expected '2') and stays in the MDTLE-H106 list",
    findings: [numbered(CODE, 9, "Extra", "no number (expected '2')")],
    others: ["MDTLE-H106"],
  },
  { name: "fail-expected-form-under-dot", note: "`:dot`: the expected number is canonical, with its final dot", findings: [numbered(CODE, 7, "Setup", "no number (expected '1.')")] },
  { name: "pass-from-1-title-numbered", note: "`from:1`: the H1 `1. Guide` is numbered, `1.1` and `1.2` follow", findings: [] },
  { name: "fail-from-1-child-without-number", note: "`from:1`: `## Setup` under `# 1. Guide` is expected '1.1'", findings: [numbered(CODE, 7, "Setup", "no number (expected '1.1')")] },
  { name: "pass-heading-in-fence-ignored", note: "an unnumbered `## ...` line in a fenced block is not a heading", findings: [] },
  { name: "fail-heading-in-html-comment-counted", note: "a `#` line inside a multi-line HTML comment is a heading (2.6, known limitation kept on purpose)", findings: [numbered(CODE, 10, "Hidden in comment", "no number (expected '2')")] },
  { name: "pass-setext-heading-ignored", note: "a setext heading is not a heading: not numbered, not checked, no reset", findings: [] },
  { name: "fail-target-without-frontmatter-numbered", note: "`[frontmatter:optional]`: a target without frontmatter is numbered like any other", findings: [numbered(CODE, 3, "Setup", "no number (expected '1')")] },
  { name: "pass-toc-over-numbered-headings", note: "2.14 + 2.15 (a): entries `[2. Scope](#2-scope)` keep the raw number, slug `2-scope`: MDTLE-H300 to MDTLE-H307 stay quiet", findings: [] },
  { name: "pass-toc-omitted-heading-still-numbered", note: "2.15 (b): `2. Hidden` is omitted from the TOC and still a numbered sibling: the list shows 1 and 3", findings: [] },
  { name: "fail-toc-omitted-heading-still-checked", note: "2.15 (b): an omitted `### Hidden` without number is still checked (expected '1.1')", findings: [numbered(CODE, 12, "Hidden", "no number (expected '1.1')")] },
  { name: "pass-skip-unnumbered-appendix", note: "worked example 12: `## Appendix [numbering:skip]` and `### Notes` in its section are left out, `2. Usage` follows `1`", findings: [] },
  {
    name: "fail-without-skip-tag-appendix-and-notes",
    note: "worked example 12, variant without the tag: the complete list, `Appendix` and `Notes` unnumbered and `2. Usage` one slot late",
    findings: [numbered(CODE, 9, "Appendix", "no number (expected '2')"), numbered(CODE, 11, "Notes", "no number (expected '2.1')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")],
  },
  { name: "pass-skip-above-from-credits", note: "worked example 15: the skipped H1 `Credits` does not restart the numbering, `Thanks` inside its section is skipped too", findings: [] },
  {
    name: "fail-without-skip-tag-credits-restarts-scope",
    note: "worked example 15, variant without the tag: `# Credits` restarts the scope, `Thanks` is the first sibling (expected '1')",
    findings: [numbered(CODE, 11, "Thanks", "no number (expected '1')")],
  },
  {
    name: "fail-hint-inline-markup-before-number",
    note: "hint `write the number first, before any inline markup` (spec complete message of `**1.** Setup`)",
    findings: [numbered(CODE, 7, "**1.** Setup", `no number (expected '1')${HINT_MARKUP}`)],
  },
  {
    name: "fail-hint-non-ascii-digit",
    note: "hint `write the number with ASCII digits 0-9` (spec complete message of the fullwidth `１. Setup`)",
    findings: [numbered(CODE, 7, "\uFF11. Setup", `no number (expected '1')${HINT_ASCII}`)],
  },
  { name: "fail-start-zero-unnumbered-expects-zero", note: "`start:0`: the first unnumbered heading expects '0'", findings: [numbered(CODE, 7, "Setup", "no number (expected '0')")] },
  { name: "pass-suppressed-by-disable-next-line", note: "disable-next-line MDTLE-H108 on the line before the heading", findings: [] },
  { name: "pass-suppressed-by-disable-range", note: "begin disable / end disable MDTLE-H108 around the heading", findings: [] },
  { name: "pass-suppressed-by-disable-file", note: "disable-file MDTLE-H108", findings: [] },
];

describe("MDTLE-H108 heading-number-missing", { tags: ["MDTLE-H108", "heading"] }, () => {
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

  it("a heading with a malformed prefix is MDTLE-H109 only: one cause per heading", async () => {
    const result = await lintTexts(template(), target("## 1)Setup", "", "## Usage"));
    expect(numberingRows(result).map((row) => [row.code, row.line])).toEqual([
      ["MDTLE-H109", 7],
      ["MDTLE-H108", 9],
    ]);
  });

  it("numbering findings follow MDTLE-H103 and come in target line order across the codes", async () => {
    const unique = ["---", "# [numbering:decimal]", "# [unique-headings-names]", 'title: "string"', "---", "", "# Guide"].join("\n");
    const result = await lintTexts(unique, target("## 1)Usage", "", "## Setup", "", "## Setup"));
    expect(codesOf(result)).toEqual(["MDTLE-H103", "MDTLE-H109", "MDTLE-H108", "MDTLE-H108"]);
    expect(numberingRows(result).map((row) => row.line)).toEqual([7, 9, 11]);
  });

  it("numbering findings come before the TOC findings", async () => {
    const toc = ["---", "# [numbering:decimal]", 'title: "string"', "---", "", "# Guide", "", "## 1. Summary [toc]"].join("\n");
    const result = await lintTexts(toc, target("## 1. Summary", "", "### Detail A", "", "### Detail B"));
    expect(codesOf(result)).toEqual(["MDTLE-H108", "MDTLE-H108", "MDTLE-H300"]);
  });

  const MARKUP_HINT = "; hint: write the number first, before any inline markup";
  const ASCII_HINT = "; hint: write the number with ASCII digits 0-9";

  it("the hint of inline markup before the number (change C17): `**1.** Setup`, `_2_ Usage`, a code span", async () => {
    const result = await lintTexts(template(), target("## **1.** Setup", "", "## _2_ Usage", "", "## `3.` Notes"));
    expect(numberingRows(result)).toEqual([
      numbered(CODE, 7, "**1.** Setup", `no number (expected '1')${MARKUP_HINT}`),
      numbered(CODE, 9, "_2_ Usage", `no number (expected '2')${MARKUP_HINT}`),
      numbered(CODE, 11, "`3.` Notes", `no number (expected '3')${MARKUP_HINT}`),
    ]);
  });

  it("the hint of a non-ASCII digit first: fullwidth `１. Setup` and Arabic-Indic `٣. Usage`", async () => {
    const result = await lintTexts(template(), target("## \uFF11. Setup", "", "## \u0663. Usage"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 7, "\uFF11. Setup", `no number (expected '1')${ASCII_HINT}`), numbered(CODE, 9, "\u0663. Usage", `no number (expected '2')${ASCII_HINT}`)]);
  });

  it("the expected number in the hinted message is canonical: `:dot` and `start:0` apply", async () => {
    const header = ["---", "# [numbering:decimal:dot:start:0]", 'title: "string"', "---", "", "# Guide"].join("\n");
    const result = await lintTexts(header, target("## **0.** Setup", "", "### \uFF10.0 Install"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 7, "**0.** Setup", `no number (expected '0.')${MARKUP_HINT}`), numbered(CODE, 9, "\uFF10.0 Install", `no number (expected '0.0.')${ASCII_HINT}`)]);
  });

  it("no hint for the other unnumbered shapes: `(1) Setup`, `I. Setup`, `**Setup**`, `* 1. Setup`", async () => {
    const result = await lintTexts(template(), target("## (1) Setup", "", "## I. Setup", "", "## **Setup**", "", "## * 1. Setup"));
    expect(numberingRows(result).map((row) => row.message)).toEqual([
      "Heading: '(1) Setup': no number (expected '1')",
      "Heading: 'I. Setup': no number (expected '2')",
      "Heading: '**Setup**': no number (expected '3')",
      "Heading: '* 1. Setup': no number (expected '4')",
    ]);
  });

  it("`start:0`: the first unnumbered heading expects '0'", async () => {
    const header = ["---", "# [numbering:decimal:start:0]", 'title: "string"', "---", "", "# Guide"].join("\n");
    const result = await lintTexts(header, target("## Setup", "", "### Install", "", "## Usage"));
    expect(numberingRows(result)).toEqual([numbered(CODE, 7, "Setup", "no number (expected '0')"), numbered(CODE, 9, "Install", "no number (expected '0.0')"), numbered(CODE, 11, "Usage", "no number (expected '1')")]);
  });
});
