/**
 * TOC rows builder and formatter (docs/spec.md 2.14 "TOC list builder" steps 3 to 6, worked
 * examples 1 and 2, the ordered example; tmp/research_maio-toc.md section 1). Table-driven: a
 * document text and settings to the exact list text. Expected values are derived from the spec
 * and the research, not from the code.
 */
import { describe, expect, it } from "vitest";
import { TOC_DEFAULTS, TOC_MARKERS, buildTocRows, formatToc, tocHeadings, type TocRange, type TocSettings } from "../../../src/engine/toc.js";
import { parseDocument } from "../../../src/tags/parser.js";
import { SPEC_DEFAULTS, headingsOf, rowsOf, text, tocOf } from "../../helpers/toc.js";

const ALL: TocRange = { start: 1, end: 6 };
const ORDERED: TocSettings = { ...SPEC_DEFAULTS, orderedList: true, indentSize: 3, levels: ALL };

interface Case {
  readonly name: string;
  readonly source: string;
  readonly settings?: TocSettings;
  /** Overrides the range (default: the `levels` of the settings). */
  readonly range?: TocRange;
  readonly toc: string;
}

const CASES: readonly Case[] = [
  {
    name: "worked example 1: the omitted TOC heading and the H1 are not listed (levels 2..4)",
    source: text("# Guide", "<!-- omit in toc -->", "## Summary", "", "## Setup", "", "### Install", "", "## Usage `run`"),
    toc: text("- [Setup](#setup)", "  - [Install](#install)", "- [Usage `run`](#usage-run)", ""),
  },
  {
    name: "the TOC heading is listed like any other heading unless it is omitted",
    source: text("# Guide", "## Summary", "## Setup"),
    toc: text("- [Summary](#summary)", "- [Setup](#setup)", ""),
  },
  {
    name: "research: nesting relative to the shallowest level (levels 1..6)",
    source: text("# A", "## B", "### C", "## D"),
    settings: { ...SPEC_DEFAULTS, levels: ALL },
    toc: text("- [A](#a)", "  - [B](#b)", "    - [C](#c)", "  - [D](#d)", ""),
  },
  {
    name: "default range 2..4 leaves the H1 and the H5 out",
    source: text("# A", "## B", "### C", "#### D", "##### E", "## F"),
    toc: text("- [B](#b)", "  - [C](#c)", "    - [D](#d)", "- [F](#f)", ""),
  },
  {
    name: "relative to the shallowest LISTED level, not to the start of the range",
    source: text("### A", "#### B", "### C"),
    toc: text("- [A](#a)", "  - [B](#b)", "- [C](#c)", ""),
  },
  {
    name: "range 1..6 and no H1: the first listed level is the start",
    source: text("## A", "### B"),
    settings: { ...SPEC_DEFAULTS, levels: ALL },
    toc: text("- [A](#a)", "  - [B](#b)", ""),
  },
  {
    name: "a skipped level is not normalised: C is two units deep",
    source: text("## A", "#### C"),
    toc: text("- [A](#a)", "    - [C](#c)", ""),
  },
  {
    name: "a skipped level, indentSize 3",
    source: text("## A", "#### C"),
    settings: { ...SPEC_DEFAULTS, indentSize: 3 },
    toc: text("- [A](#a)", "      - [C](#c)", ""),
  },
  {
    name: "Q-T1: a leading row deeper than a later one is dropped",
    source: text("#### X", "## A"),
    toc: text("- [A](#a)", ""),
  },
  {
    name: "Q-T1: every leading deeper row is dropped",
    source: text("#### X", "### Y", "## A", "### C"),
    toc: text("- [A](#a)", "  - [C](#c)", ""),
  },
  {
    name: "Q-T1: only the leading rows are dropped, a later deeper row stays",
    source: text("### X", "## A", "### C"),
    toc: text("- [A](#a)", "  - [C](#c)", ""),
  },
  {
    name: "worked example 2: the quirk Q-T2 anchors a, a-1, a-1",
    source: text("## A", "## A", "## A-1"),
    toc: text("- [A](#a)", "- [A](#a-1)", "- [A-1](#a-1)", ""),
  },
  {
    name: "worked example 2: X is dropped and still takes part in the slug map",
    source: text("#### X", "## A", "## A", "## A-1"),
    toc: text("- [A](#a)", "- [A](#a-1)", "- [A-1](#a-1)", ""),
  },
  {
    name: "an omitted heading is not listed, its subheadings are",
    source: text("## B", "<!-- omit in toc -->", "## A", "### Child"),
    toc: text("- [B](#b)", "  - [Child](#child)", ""),
  },
  {
    name: "Q-T1 after an omitted heading: the subheading becomes a leading deeper row and is dropped",
    source: text("<!-- omit in toc -->", "## A", "### Child", "## B"),
    toc: text("- [B](#b)", ""),
  },
  {
    name: "the trailing omit comment does not omit: the heading is listed, the comment is in its raw content (entry `A `, anchor `a-`)",
    source: text("## B", "## A <!-- omit in toc -->", "### Child"),
    toc: text("- [B](#b)", "- [A ](#a-)", "  - [Child](#child)", ""),
  },
  {
    name: "a blank line between the omit comment and the heading breaks it: the heading is listed",
    source: text("<!-- omit in toc -->", "", "## A"),
    toc: text("- [A](#a)", ""),
  },
  {
    name: "an omitted heading still counts for the duplicate slugs",
    source: text("<!-- omit in toc -->", "## A", "## A"),
    toc: text("- [A](#a-1)", ""),
  },
  {
    name: "a heading in a fence is not listed",
    source: text("## A", "```", "## Fenced", "```", "## B"),
    toc: text("- [A](#a)", "- [B](#b)", ""),
  },
  {
    name: "an empty slug: the row is [🚀](#)",
    source: text("## 🚀", "## Launch"),
    toc: text("- [🚀](#)", "- [Launch](#launch)", ""),
  },
  {
    name: "escaped entry text and slug (worked example 3)",
    source: text("## A & B", "## Foo_bar", "## C#", "## 1. Scope"),
    toc: text("- [A \\& B](#a--b)", "- [Foo\\_bar](#foo_bar)", "- [C#](#c)", "- [1. Scope](#1-scope)", ""),
  },
  {
    name: "the long heading of worked example 3",
    source: "## Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b> ##",
    toc: text("- [Use `foo_bar` and *em* link  bold](#use-foo_bar-and-em-link--bold)", ""),
  },
  // Markers and indentation.
  {
    name: "marker *",
    source: text("## A", "### B"),
    settings: { ...SPEC_DEFAULTS, marker: "*" },
    toc: text("* [A](#a)", "  * [B](#b)", ""),
  },
  {
    name: "marker +",
    source: text("## A", "### B"),
    settings: { ...SPEC_DEFAULTS, marker: "+" },
    toc: text("+ [A](#a)", "  + [B](#b)", ""),
  },
  {
    name: "indentSize 4",
    source: text("## A", "### B", "#### C"),
    settings: { ...SPEC_DEFAULTS, indentSize: 4 },
    toc: text("- [A](#a)", "    - [B](#b)", "        - [C](#c)", ""),
  },
  {
    name: "indentSize 1",
    source: text("## A", "### B", "#### C"),
    settings: { ...SPEC_DEFAULTS, indentSize: 1 },
    toc: text("- [A](#a)", " - [B](#b)", "  - [C](#c)", ""),
  },
  {
    name: "indentSize 8",
    source: text("## A", "### B"),
    settings: { ...SPEC_DEFAULTS, indentSize: 8 },
    toc: text("- [A](#a)", "        - [B](#b)", ""),
  },
  // Ordered lists.
  {
    name: "ordered example of the spec: 1., child indent 3, counters per level",
    source: text("# A", "## B", "## C", "# D"),
    settings: ORDERED,
    toc: text("1. [A](#a)", "   1. [B](#b)", "   2. [C](#c)", "2. [D](#d)", ""),
  },
  {
    name: "ordered: the counters of the deeper levels restart under each parent",
    source: text("# A", "## B", "## C", "# D", "## E", "## F"),
    settings: ORDERED,
    toc: text("1. [A](#a)", "   1. [B](#b)", "   2. [C](#c)", "2. [D](#d)", "   1. [E](#e)", "   2. [F](#f)", ""),
  },
  {
    name: "ordered: three levels, a row resets every deeper level",
    source: text("# A", "## B", "### C", "### D", "## E", "### F", "## G"),
    settings: ORDERED,
    toc: text("1. [A](#a)", "   1. [B](#b)", "      1. [C](#c)", "      2. [D](#d)", "   2. [E](#e)", "      1. [F](#f)", "   3. [G](#g)", ""),
  },
  {
    name: "ordered: the marker key is not used",
    source: text("# A", "## B"),
    settings: { ...ORDERED, marker: "*" },
    toc: text("1. [A](#a)", "   1. [B](#b)", ""),
  },
  {
    name: "ordered: indentSize 2 given",
    source: text("# A", "## B"),
    settings: { ...ORDERED, indentSize: 2 },
    toc: text("1. [A](#a)", "  1. [B](#b)", ""),
  },
  {
    name: "ordered: indentSize 4 given",
    source: text("# A", "## B"),
    settings: { ...ORDERED, indentSize: 4 },
    toc: text("1. [A](#a)", "    1. [B](#b)", ""),
  },
  {
    name: "ordered with the default levels 2..4: the first listed level is the start",
    source: text("# Title", "## A", "### B", "## C"),
    settings: { ...ORDERED, levels: { start: 2, end: 4 } },
    toc: text("1. [A](#a)", "   1. [B](#b)", "2. [C](#c)", ""),
  },
  {
    // KNOWN GAP of the spec: the research states the effect, not the amount; the implemented reading
    // adds `d - 1` spaces per ancestor whose counter has `d` digits.
    name: "ordered: a two-digit ancestor counter adds one space to its descendants",
    source: text(...Array.from({ length: 10 }, (_, index) => `# H${index + 1}`), "## Child", "# H11", "## Child2"),
    settings: ORDERED,
    toc: text(
      "1. [H1](#h1)",
      "2. [H2](#h2)",
      "3. [H3](#h3)",
      "4. [H4](#h4)",
      "5. [H5](#h5)",
      "6. [H6](#h6)",
      "7. [H7](#h7)",
      "8. [H8](#h8)",
      "9. [H9](#h9)",
      "10. [H10](#h10)",
      "    1. [Child](#child)",
      "11. [H11](#h11)",
      "    1. [Child2](#child2)",
      "",
    ),
  },
  {
    name: "ordered: a one-digit ancestor counter adds nothing (the ninth row)",
    source: text(...Array.from({ length: 9 }, (_, index) => `# H${index + 1}`), "## Child"),
    settings: ORDERED,
    toc: text("1. [H1](#h1)", "2. [H2](#h2)", "3. [H3](#h3)", "4. [H4](#h4)", "5. [H5](#h5)", "6. [H6](#h6)", "7. [H7](#h7)", "8. [H8](#h8)", "9. [H9](#h9)", "   1. [Child](#child)", ""),
  },
  // Nothing to list: the text is empty.
  { name: "a file with no heading", source: text("plain text"), toc: "" },
  { name: "every heading is omitted", source: text("<!-- omit in toc -->", "## A", "<!-- omit from toc -->", "## B"), toc: "" },
  { name: "every heading is outside the range", source: text("# A", "##### B"), toc: "" },
  { name: "an empty range (start above end) lists nothing", source: text("## A", "### B"), range: { start: 5, end: 4 }, toc: "" },
  { name: "a range of one level", source: text("## A", "### B", "## C"), range: { start: 3, end: 3 }, toc: text("- [B](#b)", "") },
];

describe("rows and formatted list (spec 2.14 builder steps 3 to 6)", () => {
  for (const testCase of CASES) {
    it(testCase.name, () => {
      expect(tocOf(testCase.source, testCase.settings, testCase.range)).toBe(testCase.toc);
    });
  }
});

describe("omitted-by-tag lines (spec 2.14 builder input, `[toc:omit]`)", () => {
  /** The TOC text of `source` when the headings on `omittedLines` are omitted by `[toc:omit]`. */
  const tocWithTagOmits = (source: string, ...omittedLines: number[]): string => formatToc(buildTocRows(tocHeadings(parseDocument(source).body, "github", new Set(omittedLines)), SPEC_DEFAULTS.levels, SPEC_DEFAULTS));

  it("a heading on an omitted line is not listed, its subheadings are", () => {
    expect(tocWithTagOmits(text("## B", "## A", "### Child", "## C"), 2)).toBe(text("- [B](#b)", "  - [Child](#child)", "- [C](#c)", ""));
  });

  it("Q-T1 applies after the omitted heading: its subheading becomes a leading deeper row and is dropped", () => {
    expect(tocWithTagOmits(text("## A", "### Child", "## B"), 1)).toBe(text("- [B](#b)", ""));
  });

  it("the omitted heading still takes part in the slug map: the next `A` is `a-1`", () => {
    expect(tocWithTagOmits(text("## A", "## A"), 1)).toBe(text("- [A](#a-1)", ""));
  });

  it("the comment above and the tag together omit the heading once", () => {
    expect(tocWithTagOmits(text("## B", "<!-- omit in toc -->", "## A"), 3)).toBe(text("- [B](#b)", ""));
  });

  it("the same set applies at every level, also a level outside the range (no effect there)", () => {
    expect(tocWithTagOmits(text("# Top", "## A", "##### Deep"), 1, 3)).toBe(text("- [A](#a)", ""));
  });

  it("a line that is not a heading line changes nothing", () => {
    expect(tocWithTagOmits(text("## A", "text", "## B"), 2, 99)).toBe(text("- [A](#a)", "- [B](#b)", ""));
  });

  it("an empty set (the default) omits nothing", () => {
    expect(tocWithTagOmits(text("## A", "## B"))).toBe(text("- [A](#a)", "- [B](#b)", ""));
  });
});

describe("rows (spec 2.14 builder steps 4 and 5, check steps DEPTH and PAIRING input)", () => {
  it("fields of a row: heading, entry text, anchor, relative level, depth, marker, indent, source", () => {
    const rows = rowsOf(text("# Guide", "<!-- omit in toc -->", "## Summary", "", "## Setup", "", "### Install", "", "## Usage `run`"));
    expect(rows.map(({ heading, text: entry, anchor, relativeLevel, depth, marker, indent, source }) => ({ line: heading.line, entry, anchor, relativeLevel, depth, marker, indent, source }))).toEqual([
      { line: 5, entry: "Setup", anchor: "setup", relativeLevel: 0, depth: 0, marker: "-", indent: "", source: "- [Setup](#setup)" },
      { line: 7, entry: "Install", anchor: "install", relativeLevel: 1, depth: 1, marker: "-", indent: "  ", source: "  - [Install](#install)" },
      { line: 9, entry: "Usage `run`", anchor: "usage-run", relativeLevel: 0, depth: 0, marker: "-", indent: "", source: "- [Usage `run`](#usage-run)" },
    ]);
  });

  it("the expected depth is the stack of open relative levels (pop while the top is larger or equal)", () => {
    const rows = rowsOf(text("# A", "## B", "### C", "## D", "# E", "### F", "## G"), { ...SPEC_DEFAULTS, levels: ALL });
    expect(rows.map((row) => [row.relativeLevel, row.depth])).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [1, 1],
      [0, 0],
      [2, 1],
      [1, 1],
    ]);
  });

  it("a skipped level: relative level 2, expected depth 1", () => {
    const rows = rowsOf(text("## A", "#### C", "## D"));
    expect(rows.map((row) => [row.relativeLevel, row.depth])).toEqual([
      [0, 0],
      [2, 1],
      [0, 0],
    ]);
  });

  it("a row of an ordered list carries its `N.` marker and indent", () => {
    const rows = rowsOf(text("# A", "## B", "## C", "# D"), ORDERED);
    expect(rows.map((row) => [row.marker, row.indent])).toEqual([
      ["1.", ""],
      ["1.", "   "],
      ["2.", "   "],
      ["2.", ""],
    ]);
  });

  it("the first row of a TOC is always at relative level 0 and depth 0 (Q-T1)", () => {
    const rows = rowsOf(text("#### X", "### Y", "## A", "### C"));
    expect(rows[0]?.relativeLevel).toBe(0);
    expect(rows[0]?.depth).toBe(0);
    expect(rows.map((row) => row.heading.raw)).toEqual(["A", "C"]);
  });

  it("duplicate-slug rows: the anchors of worked example 2", () => {
    expect(rowsOf(text("## A", "## A", "## A-1")).map((row) => row.anchor)).toEqual(["a", "a-1", "a-1"]);
  });

  it("the range is a parameter: the same headings give different rows per range", () => {
    const headings = headingsOf(text("# A", "## B", "### C", "#### D"));
    expect(buildTocRows(headings, { start: 2, end: 3 }, SPEC_DEFAULTS).map((row) => row.heading.raw)).toEqual(["B", "C"]);
    expect(buildTocRows(headings, { start: 1, end: 1 }, SPEC_DEFAULTS).map((row) => row.heading.raw)).toEqual(["A"]);
    expect(buildTocRows(headings, { start: 3, end: 6 }, SPEC_DEFAULTS).map((row) => row.heading.raw)).toEqual(["C", "D"]);
  });

  it("returns no rows for an empty heading list", () => {
    expect(buildTocRows([], SPEC_DEFAULTS.levels, SPEC_DEFAULTS)).toEqual([]);
  });
});

describe("formatToc: the line end", () => {
  const rows = rowsOf(text("## A", "### B"));

  it("joins the rows with LF and ends with one LF by default", () => {
    expect(formatToc(rows)).toBe("- [A](#a)\n  - [B](#b)\n");
  });

  it("uses the line ending it is given (CRLF)", () => {
    expect(formatToc(rows, "\r\n")).toBe("- [A](#a)\r\n  - [B](#b)\r\n");
  });

  it("is empty for no row, whatever the line ending", () => {
    expect(formatToc([])).toBe("");
    expect(formatToc([], "\r\n")).toBe("");
  });

  it("the formatted text is the rows' lines, one line end after each", () => {
    expect(formatToc(rows)).toBe(`${rows.map((row) => row.source).join("\n")}\n`);
  });
});

describe("the defaults and the markers of the spec", () => {
  it("TOC_DEFAULTS is the settings table of the spec: levels 2..4, github, `-`, indent 2, bullet list", () => {
    expect(TOC_DEFAULTS).toEqual({ levels: { start: 2, end: 4 }, slugifyMode: "github", marker: "-", indentSize: 2, orderedList: false });
  });

  it("the bullet markers are -, * and +", () => {
    expect([...TOC_MARKERS]).toEqual(["-", "*", "+"]);
  });
});
