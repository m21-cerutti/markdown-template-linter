/**
 * `[toc:omit]` at engine level (docs/spec.md 2.14 "TOC tag forms and placement", "TOC list builder"
 * input, change C15): the helper `omittedByTocTag` (the omitted-by-tag lines, computed from the
 * template/target match), the builder input `omittedByTag` of `tocHeadings`, the rule that `omit`
 * alone is not a TOC heading, and `tocBounds` / `tocRange` ignoring `omit`. Expected values are
 * derived from the spec text, not from the code. Body line `n` is file line `n + 4` (the
 * frontmatter takes lines 1 to 4), one heading per line, no blank lines.
 */
import { describe, expect, it } from "vitest";
import { loadDocument } from "../../../src/engine/load.js";
import { matchHeadings, type DocumentModel } from "../../../src/engine/model.js";
import { omittedByTocTag, tocChecks } from "../../../src/engine/toc-check.js";
import { tocBounds, tocHeadings, tocRange } from "../../../src/engine/toc.js";
import { parseDocument } from "../../../src/tags/parser.js";
import { SPEC_DEFAULTS, tagsOf, text } from "../../helpers/toc.js";

const FRONTMATTER = ["---", "title: x", "---", ""];

function load(body: readonly string[]): DocumentModel {
  const result = loadDocument([...FRONTMATTER, ...body].join("\n"));
  if (!result.ok) throw new Error(`load failed: ${result.failure.reason}`);
  return result.model;
}

/** The omitted-by-tag lines (sorted) of a template body and a target body. */
const omittedLines = (template: readonly string[], target: readonly string[]): number[] => [...omittedByTocTag(matchHeadings(load(template), load(target)))].sort((a, b) => a - b);

describe("omittedByTocTag: the lines of the target headings matched by a [toc:omit] heading (spec 2.14 builder input)", () => {
  it("is the line of the target heading a [toc:omit] template heading matches", () => {
    expect(omittedLines(["## Setup", "## Hidden [toc:omit]", "## Usage"], ["## Setup", "## Hidden", "## Usage"])).toEqual([6]);
  });

  it("is empty for a template with no [toc:omit]", () => {
    expect(omittedLines(["## Setup", "## Hidden", "## Usage"], ["## Setup", "## Hidden", "## Usage"])).toEqual([]);
  });

  it("the other toc forms do not omit: [toc], [toc:from:N], [toc:depth:N]", () => {
    expect(omittedLines(["## A [toc]", "## B [toc:from:3]", "## C [toc:depth:3]"], ["## A", "## B", "## C"])).toEqual([]);
  });

  it("combined with other forms (any order, any case) it still omits", () => {
    const template = ["## A [toc] [toc:omit]", "## B [TOC:Omit] [toc:depth:3]", "## C [toc:from:2] [toc:omit] [presence:required]"];
    expect(omittedLines(template, ["## A", "## B", "## C"])).toEqual([5, 6, 7]);
  });

  it("every instance of a [repeat-rules] run is omitted", () => {
    const template = ["## Setup", '## Step [pattern:"Step {digits}"] [repeat-rules:same-level] [toc:omit]', "## Usage"];
    expect(omittedLines(template, ["## Setup", "## Step 1", "## Step 2", "## Step 3", "## Usage"])).toEqual([6, 7, 8]);
  });

  it("a pattern heading without repeat omits its one match", () => {
    expect(omittedLines(['## Release [pattern:"Release {digits}"] [toc:omit]', "## Usage"], ["## Release 7", "## Usage"])).toEqual([5]);
  });

  it("a repeat run with no instance in the target adds nothing and is no error", () => {
    const template = ["## Setup", '## Step [pattern:"Step {digits}"] [repeat-rules:same-level] [toc:omit]'];
    expect(omittedLines(template, ["## Setup"])).toEqual([]);
  });

  it("a [toc:omit] heading with no match (absent optional heading) adds nothing", () => {
    expect(omittedLines(["## Setup", "## Extra [presence:optional] [toc:omit]", "## Usage"], ["## Setup", "## Usage"])).toEqual([]);
  });

  it("a [presence:template-only] heading has no match, so it adds nothing", () => {
    expect(omittedLines(["## Setup", "## Draft [presence:template-only] [toc:omit]"], ["## Setup", "## Draft"])).toEqual([]);
  });

  // An unchecked heading (invalid pattern, MDTLE-S104; or a child of a template-only parent) has no run,
  // hence no match, hence nothing to omit (spec 2.14: a template heading with no match adds nothing).
  // The `checked` flag is asserted too, so the cases cannot pass for another reason.
  it('an invalid-pattern heading with [toc:omit] is unchecked and omits nothing: `[pattern:"{version}"]`', () => {
    const template = ["## Setup", '## Release [pattern:"{version}"] [toc:omit]', "## Usage"];
    const target = ["## Setup", "## Release", "## Usage"];
    const entry = matchHeadings(load(template), load(target)).find((candidate) => candidate.section.text.startsWith("Release"));
    expect(entry).toMatchObject({ checked: false, match: null });
    expect(omittedLines(template, target)).toEqual([]);
  });

  it("a [toc:omit] child of a [presence:template-only] parent is unchecked and omits nothing", () => {
    const template = ["## Setup", "## Draft [presence:template-only]", "### Child [toc:omit]"];
    const target = ["## Setup", "## Draft", "### Child"];
    const entry = matchHeadings(load(template), load(target)).find((candidate) => candidate.section.text.startsWith("Child"));
    expect(entry).toMatchObject({ checked: false, match: null });
    expect(omittedLines(template, target)).toEqual([]);
  });

  it("only the matched heading is omitted, not its siblings or its subheadings", () => {
    expect(omittedLines(["## A", "## B [toc:omit]", "### Child", "## C"], ["## A", "## B", "### Child", "## C"])).toEqual([6]);
  });

  it("a [toc:omit] subheading is omitted in its own section", () => {
    expect(omittedLines(["## A", "### Child [toc:omit]", "## B"], ["## A", "### Child", "## B"])).toEqual([6]);
  });
});

describe("tocHeadings with omitted-by-tag lines (spec 2.14 builder steps 1 to 3)", () => {
  const headingsWith = (source: string, ...lines: number[]) => tocHeadings(parseDocument(source).body, "github", new Set(lines));

  it("flags the heading on an omitted line, and only that one", () => {
    expect(headingsWith(text("## A", "## B", "### C"), 2).map((heading) => heading.omitted)).toEqual([false, true, false]);
  });

  it("an omitted heading still counts in the slug map: `a`, then `a-1` for the second `A`", () => {
    const [omitted, listed] = headingsWith(text("## A", "## A"), 1);
    expect(omitted).toMatchObject({ line: 1, slug: "a", omitted: true });
    expect(listed).toMatchObject({ line: 2, slug: "a-1", omitted: false });
  });

  it("the slugs do not depend on the omitted set", () => {
    const source = text("## A", "## A", "## A", "## A-1");
    const slugs = (...lines: number[]) => headingsWith(source, ...lines).map((heading) => heading.slug);
    expect(slugs()).toEqual(["a", "a-1", "a-2", "a-1"]);
    expect(slugs(1, 3)).toEqual(slugs());
  });

  it("an empty set (the default) omits nothing", () => {
    expect(tocHeadings(parseDocument(text("## A", "## B")).body, "github").map((heading) => heading.omitted)).toEqual([false, false]);
  });

  it("the comment above and the tag give one omit flag", () => {
    expect(headingsWith(text("<!-- omit in toc -->", "## A", "## B"), 2).map((heading) => heading.omitted)).toEqual([true, false]);
  });

  it("a line that is not a heading line changes nothing", () => {
    expect(headingsWith(text("## A", "text", "## B"), 2, 40).map((heading) => heading.omitted)).toEqual([false, false]);
  });
});

describe("[toc:omit] alone is not a TOC heading (spec 2.14 Terms)", () => {
  const checks = (template: readonly string[], target: readonly string[]) => tocChecks(load(template), load(target), SPEC_DEFAULTS);

  it("a template with only [toc:omit] headings has no TOC check", () => {
    expect(checks(["## Setup [toc:omit]", "## Usage"], ["## Setup", "- [Usage](#usage)", "## Usage"])).toEqual([]);
  });

  it("[toc] [toc:omit] is a TOC heading that omits itself: one check, its own heading not among the rows", () => {
    const result = checks(["## Summary [toc] [toc:omit]", "## Setup"], ["## Summary", "- [Setup](#setup)", "## Setup"]);
    expect(result).toHaveLength(1);
    expect(result[0]?.match.line).toBe(5);
    expect(result[0]?.rows.map((row) => row.heading.raw)).toEqual(["Setup"]);
    expect(result[0]?.unlisted).toEqual([]);
    expect(result[0]?.dead).toEqual([]);
  });

  it("[toc:omit] on another heading leaves it out of the rows of every TOC of the file (two TOCs)", () => {
    const template = ["## First [toc]", "## Hidden [toc:omit]", "## Second [toc]", "## Usage"];
    const result = checks(template, ["## First", "## Hidden", "## Second", "## Usage"]);
    expect(result.map((check) => check.rows.map((row) => row.heading.raw))).toEqual([
      ["First", "Second", "Usage"],
      ["First", "Second", "Usage"],
    ]);
  });

  it("a heading omitted by the tag takes part in the slug map of the rows: the next `A` is `a-1`", () => {
    const result = checks(["## Summary [toc]", "## A [toc:omit]", "## A"], ["## Summary", "## A", "## A"]);
    expect(result[0]?.rows.map((row) => [row.heading.raw, row.anchor])).toEqual([
      ["Summary", "summary"],
      ["A", "a-1"],
    ]);
  });

  it("the entry of an omitted heading is dead, the entry of a listed one pairs", () => {
    const result = checks(["## Summary [toc] [toc:omit]", "## Setup [toc:omit]", "## Usage"], ["## Summary", "- [Setup](#setup)", "- [Usage](#usage)", "## Setup", "## Usage"]);
    expect(result[0]?.dead.map((entry) => entry.anchor)).toEqual(["setup"]);
    expect(result[0]?.pairs.map((pair) => pair.row.heading.raw)).toEqual(["Usage"]);
    expect(result[0]?.unlisted).toEqual([]);
  });
});

describe("tocBounds and tocRange ignore [toc:omit] (spec 2.14 tag forms)", () => {
  it("omit alone: no from, no depth, nothing ignored, the range is the config levels", () => {
    const bounds = tocBounds(tagsOf("## S [toc:omit]"));
    expect([bounds.from, bounds.depth, bounds.ignored]).toEqual([undefined, undefined, undefined]);
    expect(tocRange(tagsOf("## S [toc:omit]"), { start: 2, end: 4 })).toEqual({ start: 2, end: 4 });
  });

  it("omit between the bounds takes no part in the from/depth pair", () => {
    expect(tocRange(tagsOf("## S [toc:from:3] [toc:omit] [toc:depth:3]"), { start: 2, end: 4 })).toEqual({ start: 3, end: 3 });
    const conflict = tocBounds(tagsOf("## S [toc:from:4] [toc:omit] [toc:depth:2]"));
    expect([conflict.from?.level, conflict.depth?.level, conflict.ignored?.form]).toEqual([4, 2, "depth"]);
  });

  it("a second omit is not a bound and is not reported by the bounds", () => {
    const bounds = tocBounds(tagsOf("## S [toc:omit] [toc:omit]"));
    expect([bounds.from, bounds.depth, bounds.ignored]).toEqual([undefined, undefined, undefined]);
  });
});
