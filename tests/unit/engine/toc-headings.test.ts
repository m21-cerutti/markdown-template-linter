/**
 * TOC headings of a file, omit comments and level ranges (docs/spec.md 2.14 "TOC list builder"
 * steps 1 and 3, "OMIT", "TOC tag forms and placement", "TOC settings"; tmp/research_maio-toc.md
 * sections 4 and 5). Expected values are derived from the spec and the research, not from the
 * code.
 */
import { describe, expect, it } from "vitest";
import { tocBounds, tocRange, type TocRange } from "../../../src/engine/toc.js";
import { headingsOf, tagsOf, text } from "../../helpers/toc.js";

describe("headings of a file (spec 2.14 builder step 1)", () => {
  it("lists every ATX heading in file order with line, level, raw content, entry text and slug", () => {
    const source = text("# Guide", "", "## Setup", "", "### Install `x`", "", "###### Deep");
    expect(headingsOf(source).map(({ line, level, raw, text: entry, slug, omitted }) => ({ line, level, raw, entry, slug, omitted }))).toEqual([
      { line: 1, level: 1, raw: "Guide", entry: "Guide", slug: "guide", omitted: false },
      { line: 3, level: 2, raw: "Setup", entry: "Setup", slug: "setup", omitted: false },
      { line: 5, level: 3, raw: "Install `x`", entry: "Install `x`", slug: "install-x", omitted: false },
      { line: 7, level: 6, raw: "Deep", entry: "Deep", slug: "deep", omitted: false },
    ]);
  });

  it("does not read headings in a fenced code block, and the frontmatter is not part of the body", () => {
    const source = text("---", "title: x", "---", "", "## Real", "```", "## Fenced", "```", "~~~~", "## Tilde", "~~~~", "## Last");
    expect(headingsOf(source).map((heading) => [heading.line, heading.raw])).toEqual([
      [5, "Real"],
      [12, "Last"],
    ]);
  });

  it("is empty for a file with no heading", () => {
    expect(headingsOf(text("plain", "", "- item"))).toEqual([]);
    expect(headingsOf("")).toEqual([]);
  });

  it("an empty slug is kept (the row is later written `[🚀](#)`)", () => {
    expect(headingsOf("## 🚀").map((heading) => [heading.text, heading.slug])).toEqual([["🚀", ""]]);
  });

  it("worked example 3 of the spec, one heading per file (github)", () => {
    const rows: readonly (readonly [line: string, entry: string, slug: string])[] = [
      ["## A & B", "A \\& B", "a--b"],
      ["## Foo_bar", "Foo\\_bar", "foo_bar"],
      ["## Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b> ##", "Use `foo_bar` and *em* link  bold", "use-foo_bar-and-em-link--bold"],
      ["## 🚀 Launch", "🚀 Launch", "-launch"],
      ["## 1. Scope", "1. Scope", "1-scope"],
      ["## C#", "C#", "c"],
      ["## 🚀", "🚀", ""],
    ];
    for (const [line, entry, slug] of rows) {
      const [heading] = headingsOf(line);
      expect([line, heading?.text, heading?.slug]).toEqual([line, entry, slug]);
    }
  });
});

describe("omit comments (spec 2.14 OMIT; research section 5)", () => {
  /** The omit flag of the LAST heading of `source`. */
  const omittedOf = (...lines: string[]): boolean => headingsOf(text(...lines)).at(-1)?.omitted ?? false;

  const OMITTED: readonly (readonly [name: string, lines: string[]])[] = [
    ["line above, in", ["<!-- omit in toc -->", "## A"]],
    ["line above, from", ["<!-- omit from toc -->", "## A"]],
    ["line above, trailing spaces on the comment", ["<!-- omit in toc -->  ", "## A"]],
    ["line above, trailing tab on the comment", ["<!-- omit from toc -->\t", "## A"]],
    ["line above, after other text", ["text", "<!-- omit in toc -->", "## A"]],
    ["line above, after a heading", ["# Top", "<!-- omit in toc -->", "## A"]],
    ["line above, level 1", ["<!-- omit in toc -->", "# A"]],
    ["line above, level 6", ["<!-- omit in toc -->", "###### A"]],
    ["line above, and a trailing comment too: the line above decides", ["<!-- omit in toc -->", "## A <!-- omit from toc -->"]],
  ];

  const LISTED: readonly (readonly [name: string, lines: string[]])[] = [
    ["no comment", ["## A"]],
    // The TRAILING form does not omit (spec 2.14 OMIT, change C15): the heading is listed like any other.
    ["trailing, in", ["## A <!-- omit in toc -->"]],
    ["trailing, from", ["## A <!-- omit from toc -->"]],
    ["trailing, trailing spaces", ["## A <!-- omit in toc -->   "]],
    ["trailing, trailing tab", ["## A <!-- omit from toc -->\t"]],
    ["trailing, no space before the comment", ["## A<!-- omit in toc -->"]],
    ["trailing, level 1", ["# A <!-- omit in toc -->"]],
    ["trailing, level 6", ["###### A <!-- omit in toc -->"]],
    ["trailing, after another comment", ["## A <!-- note --> <!-- omit in toc -->"]],
    ["trailing, after a tag", ["## A [toc] <!-- omit in toc -->"]],
    ["trailing, after a closing sequence", ["## A ## <!-- omit in toc -->"]],
    ["blank line between the comment and the heading", ["<!-- omit in toc -->", "", "## A"]],
    ["two blank lines between", ["<!-- omit in toc -->", "", "", "## A"]],
    ["indented comment above (two spaces)", ["  <!-- omit in toc -->", "## A"]],
    ["indented comment above (one space)", [" <!-- omit from toc -->", "## A"]],
    ["indented comment above (tab)", ["\t<!-- omit in toc -->", "## A"]],
    ["text between the comment and the heading", ["<!-- omit in toc -->", "text", "## A"]],
    ["comment two lines above, a heading between", ["<!-- omit in toc -->", "## Other", "## A"]],
    ["another comment above", ["<!-- note -->", "## A"]],
    ["another trailing comment", ["## A <!-- note -->"]],
    ["the omit comment is not the last thing on the line", ["## A <!-- omit in toc --> <!-- note -->"]],
    ["the omit comment is followed by text", ["## A <!-- omit in toc --> x"]],
    ["the words without the comment markers", ["## omit in toc"]],
    ["the words in the middle of the text", ["## A omit in toc B"]],
    ["the omit comment of the previous heading (it ends that line, not the next)", ["## Other <!-- omit in toc -->", "## A"]],
    // KNOWN GAP of the spec: only the two exact strings are read (single spaces, lower case).
    ["upper case", ["## A <!-- OMIT IN TOC -->"]],
    ["no spaces inside the comment", ["## A <!--omit in toc-->"]],
    ["two spaces inside the comment", ["## A <!--  omit in toc  -->"]],
    ["two spaces between the words", ["## A <!-- omit  in toc -->"]],
    ["no space before the closing marker", ["## A <!-- omit in toc-->"]],
    ["the comment above in upper case", ["<!-- OMIT IN TOC -->", "## A"]],
    ["the comment above with no spaces", ["<!--omit in toc-->", "## A"]],
    ["the comment above with another word", ["<!-- omit toc -->", "## A"]],
  ];

  for (const [name, lines] of OMITTED) {
    it(`omitted: ${name}`, () => {
      expect(omittedOf(...lines)).toBe(true);
    });
  }
  for (const [name, lines] of LISTED) {
    it(`not omitted: ${name}`, () => {
      expect(omittedOf(...lines)).toBe(false);
    });
  }

  it("omits that heading only: the subheadings and the next heading stay", () => {
    const source = text("<!-- omit in toc -->", "## A", "### Child", "#### Grandchild", "## B");
    expect(headingsOf(source).map((heading) => heading.omitted)).toEqual([true, false, false, false]);
  });

  it("the trailing form stays in the raw content, so the entry text keeps the space before it and the slug ends with a dash", () => {
    const [heading] = headingsOf("## A <!-- omit in toc -->");
    expect(heading).toMatchObject({ raw: "A <!-- omit in toc -->", text: "A ", slug: "a-", omitted: false });
  });

  it("a comment above applies to the next heading only", () => {
    expect(headingsOf(text("<!-- omit in toc -->", "## A", "## B", "### C")).map((heading) => heading.omitted)).toEqual([true, false, false]);
  });

  it("the omit comment stays in the raw content (the raw content removes nothing else)", () => {
    expect(headingsOf("## A <!-- omit in toc -->").map((heading) => heading.raw)).toEqual(["A <!-- omit in toc -->"]);
  });

  it("an omitted heading keeps its line, level and slug", () => {
    const [omitted, after] = headingsOf(text("<!-- omit in toc -->", "## A", "## A"));
    expect(omitted).toMatchObject({ line: 2, level: 2, slug: "a", omitted: true });
    expect(after).toMatchObject({ line: 3, slug: "a-1", omitted: false });
  });
});

describe("level range of a TOC (spec 2.14 tag forms; research section 4)", () => {
  const DEFAULT: TocRange = { start: 2, end: 4 };
  const ALL: TocRange = { start: 1, end: 6 };

  const CASES: readonly (readonly [name: string, line: string, levels: TocRange, range: TocRange])[] = [
    ["no argument, default levels", "## Summary [toc]", DEFAULT, { start: 2, end: 4 }],
    ["no tag at all", "## Summary", DEFAULT, { start: 2, end: 4 }],
    ["levels from the config", "## Summary [toc]", { start: 3, end: 5 }, { start: 3, end: 5 }],
    ["from replaces the start", "## Summary [toc:from:3]", DEFAULT, { start: 3, end: 4 }],
    ["depth replaces the end", "## Summary [toc:depth:3]", DEFAULT, { start: 2, end: 3 }],
    ["from and depth", "## Summary [toc:from:3] [toc:depth:3]", DEFAULT, { start: 3, end: 3 }],
    ["depth and from, any order", "## Summary [toc:depth:3] [toc:from:2]", DEFAULT, { start: 2, end: 3 }],
    ["the bare form with a bound adds nothing", "## Summary [toc] [toc:depth:3]", DEFAULT, { start: 2, end: 3 }],
    ["case-insensitive keywords", "## Summary [TOC:Depth:3]", DEFAULT, { start: 2, end: 3 }],
    ["from on all levels", "## Summary [toc:from:3]", ALL, { start: 3, end: 6 }],
    ["depth on all levels", "## Summary [toc:depth:2]", ALL, { start: 1, end: 2 }],
    ["from 1 reaches the top level", "## Summary [toc:from:1]", DEFAULT, { start: 1, end: 4 }],
    ["depth 6 reaches the bottom level", "## Summary [toc:depth:6]", DEFAULT, { start: 2, end: 6 }],
    ["from above the end of the config: an empty range, no diagnostic", "## Summary [toc:from:5]", DEFAULT, { start: 5, end: 4 }],
    ["depth below the start of the config: an empty range", "## Summary [toc:depth:1]", DEFAULT, { start: 2, end: 1 }],
    // Conflicts: the later of the pair `from` / `depth` is ignored when `from` is larger than `depth`.
    ["from after depth, from larger: the later (from) is ignored", "## Summary [toc:depth:2] [toc:from:4]", DEFAULT, { start: 2, end: 2 }],
    ["from before depth, from larger: the later (depth) is ignored", "## Summary [toc:from:4] [toc:depth:2]", DEFAULT, { start: 4, end: 4 }],
    ["from equal to depth is no conflict", "## Summary [toc:from:3] [toc:depth:3]", DEFAULT, { start: 3, end: 3 }],
    // A second copy of a form: the first stays.
    ["second depth is ignored", "## Summary [toc:depth:2] [toc:depth:3]", DEFAULT, { start: 2, end: 2 }],
    ["second from is ignored", "## Summary [toc:from:3] [toc:from:2]", DEFAULT, { start: 3, end: 4 }],
    ["second bare form adds nothing", "## Summary [toc] [toc]", DEFAULT, { start: 2, end: 4 }],
    ["the pair is the first from and the first depth", "## Summary [toc:from:4] [toc:depth:3] [toc:depth:5]", DEFAULT, { start: 4, end: 4 }],
  ];

  for (const [name, line, levels, range] of CASES) {
    it(`${name}: ${line}`, () => {
      expect(tocRange(tagsOf(line), levels)).toEqual(range);
    });
  }

  it("tocBounds names the first from, the first depth and the ignored tag of a conflict", () => {
    const none = tocBounds(tagsOf("## S [toc]"));
    expect([none.from, none.depth, none.ignored]).toEqual([undefined, undefined, undefined]);

    const pair = tocBounds(tagsOf("## S [toc:from:2] [toc:depth:3]"));
    expect([pair.from?.level, pair.depth?.level, pair.ignored]).toEqual([2, 3, undefined]);

    const laterDepth = tocBounds(tagsOf("## S [toc:from:4] [toc:depth:2]"));
    expect([laterDepth.from?.level, laterDepth.depth?.level, laterDepth.ignored?.form, laterDepth.ignored?.level]).toEqual([4, 2, "depth", 2]);

    const laterFrom = tocBounds(tagsOf("## S [toc:depth:2] [toc:from:4]"));
    expect([laterFrom.ignored?.form, laterFrom.ignored?.level]).toEqual(["from", 4]);

    const copies = tocBounds(tagsOf("## S [toc:depth:2] [toc:depth:3]"));
    expect([copies.depth?.level, copies.ignored]).toEqual([2, undefined]);
  });
});
