/**
 * TOC heading inline reading (docs/spec.md 2.14 "TOC entry text and slugs", terms "RAW CONTENT",
 * the nine scanner rules, ENTRY TEXT and PLAIN TEXT; tmp/research_maio-toc.md section 2).
 * Tables of raw heading content to entry text, to tokens, to plain text. Expected values are
 * derived from the spec and the research, not from the code.
 */
import { describe, expect, it } from "vitest";
import { contentText, headingContent, plainText, scanInline } from "../../../src/engine/toc-inline.js";
import { compact, entryOf, headingsOf, text } from "../../helpers/toc.js";

type Table = readonly (readonly [string, string])[];

const LONG = "Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b>";

describe("raw content of a heading line (spec 2.14 terms)", () => {
  const CASES: Table = [
    ["## Foo", "Foo"],
    ["# Foo", "Foo"],
    ["###### Foo", "Foo"],
    ["##   Spaced   ", "Spaced"],
    ["##\tTabbed\t", "Tabbed"],
    ["## Foo ##", "Foo"],
    ["# Foo #  ", "Foo"],
    ["## Foo ###", "Foo"],
    ["## Foo\t#", "Foo"],
    ["## C#", "C#"],
    ["## Foo #bar", "Foo #bar"],
    ["## A ## B", "A ## B"],
    ["## Foo\\#", "Foo\\#"],
    // Nothing else is removed: a trailing comment, a tag and emphasis stay.
    ["## Summary <!-- omit in toc -->", "Summary <!-- omit in toc -->"],
    ["## Summary [toc]", "Summary [toc]"],
    ["## Foo ## <!-- omit in toc -->", "Foo ## <!-- omit in toc -->"],
    ["## **Bold** `code`", "**Bold** `code`"],
    [`## ${LONG} ##`, LONG],
  ];
  for (const [line, raw] of CASES) {
    it(`${JSON.stringify(line)} gives ${JSON.stringify(raw)}`, () => {
      expect(headingContent(line)).toBe(raw);
    });
  }

  it("is what the heading list stores as `raw`", () => {
    expect(headingsOf(text("## Foo ##", "## C#")).map((heading) => heading.raw)).toEqual(["Foo", "C#"]);
  });
});

describe("entry text (spec 2.14 worked example 3 and the escape rule)", () => {
  const CASES: Table = [
    // Worked example 3 and the research.
    ["A & B", "A \\& B"],
    ["Foo_bar", "Foo\\_bar"],
    ["Use `foo_bar` and *em*", "Use `foo_bar` and *em*"],
    [LONG, "Use `foo_bar` and *em* link  bold"],
    ["🚀 Launch", "🚀 Launch"],
    ["1. Scope", "1. Scope"],
    ["C#", "C#"],
    ["🚀", "🚀"],
    ["Plain", "Plain"],
    // The escaped set: & * < > [ \ ] _ and the backtick.
    ["a & b", "a \\& b"],
    ["a < b", "a \\< b"],
    ["a > b", "a \\> b"],
    ["[x]", "\\[x\\]"],
    ["a\\b", "a\\\\b"],
    ["a_b", "a\\_b"],
    ["back`tick", "back\\`tick"],
    ["a * b", "a \\* b"],
    ["2 * 3 * 4", "2 \\* 3 \\* 4"],
    // Characters outside the set stay as they are.
    ["a ~ b # c % d $ e", "a ~ b # c % d $ e"],
    ["a (b) {c} | d ! e", "a (b) {c} | d ! e"],
    // Code spans: backtick runs and content kept, unescaped.
    ["`a_b`", "`a_b`"],
    ["`[x]` and `&`", "`[x]` and `&`"],
    ["``a`b``", "``a`b``"],
    // Emphasis and strong: markup kept as written.
    ["*em*", "*em*"],
    ["_em_", "_em_"],
    ["**strong** and __strong__", "**strong** and __strong__"],
    ["***both***", "***both***"],
    ["a*b*c", "a*b*c"],
    // Unresolved delimiters are text and escaped.
    ["a *b", "a \\*b"],
    ["a _b", "a \\_b"],
    ["foo_bar_", "foo\\_bar\\_"],
    ["snake_case_word", "snake\\_case\\_word"],
    ["`a", "\\`a"],
    ["``a`", "\\`\\`a\\`"],
    // The delimiter algorithm: the multiple-of-3 rule leaves the inner `**` as text.
    ["*foo**bar*", "*foo\\*\\*bar*"],
    // Links: the text is kept (read recursively), the link markup dropped.
    ["[link](http://x) text", "link text"],
    ['[t](http://x "title")', "t"],
    ["[a *b* c](u)", "a *b* c"],
    ["[`a_b`](u)", "`a_b`"],
    ["[text]()", "text"],
    ["see [a_b](u)", "see a\\_b"],
    // Autolinks: a link whose text is the address.
    ["<https://x.test>", "https://x.test"],
    ["<a@b.co>", "a@b.co"],
    // Images are dropped, the alt text too; the spaces around them stay.
    ["![img](a.png) X", " X"],
    ["A ![img](a.png) B", "A  B"],
    ['![alt *x*](a.png "t")', ""],
    // Inline HTML is dropped; the text between tags stays.
    ["<b>bold</b>", "bold"],
    ["<!-- c --> Foo", " Foo"],
    ["Foo <br/> bar", "Foo  bar"],
    ["Summary <!-- omit in toc -->", "Summary "],
    // Reference links are not read (no definitions): plain text.
    ["[foo]", "\\[foo\\]"],
    ["[foo][bar]", "\\[foo\\]\\[bar\\]"],
    ["[foo][]", "\\[foo\\]\\[\\]"],
    // Entities: numeric and the five named ones are decoded to text (then escaped).
    ["&amp;", "\\&"],
    ["&lt;x&gt;", "\\<x\\>"],
    ["&quot;q&quot; &apos;s&apos;", `"q" 's'`],
    ["&#35; x", "# x"],
    ["&#x23; x", "# x"],
    // KNOWN GAP of the spec: every other named entity stays literal text (its `&` is escaped).
    ["&copy; 2026", "\\&copy; 2026"],
    // Backslash escapes: the character is text (and escaped by the rule, KNOWN GAP), the backslash is dropped.
    ["a \\* b", "a \\* b"],
    ["\\# x", "# x"],
    ["a\\_b", "a\\_b"],
    ["\\`x\\`", "\\`x\\`"],
    // Not strikethrough, not an emoji code.
    ["~~x~~", "~~x~~"],
    [":smile: hi", ":smile: hi"],
  ];
  for (const [raw, entry] of CASES) {
    it(`${JSON.stringify(raw)} gives ${JSON.stringify(entry)}`, () => {
      expect(entryOf(raw)).toBe(entry);
    });
  }

  it("headings of a file carry it as `text` (the entry text of each heading)", () => {
    const source = text("## A & B", "## Foo_bar", `## ${LONG} ##`, "## 🚀 Launch", "## 1. Scope", "## C#", "## 🚀");
    expect(headingsOf(source).map((heading) => heading.text)).toEqual(["A \\& B", "Foo\\_bar", "Use `foo_bar` and *em* link  bold", "🚀 Launch", "1. Scope", "C#", "🚀"]);
  });
});

describe("scanner rules 1 to 9 as tokens (spec 2.14)", () => {
  const CASES: readonly (readonly [rule: string, raw: string, tokens: string[]])[] = [
    ["1 backslash before ASCII punctuation: the character is text", "\\*a", ["T:*a"]],
    ["1 any other backslash is text", "a\\b", ["T:a\\b"]],
    ["2 code span", "`a b`", ["code1:a b"]],
    ["2 code span, run of two", "``a`b``", ["code2:a`b"]],
    ["2 unmatched run is text", "`a", ["T:`a"]],
    ["2 runs of different length do not pair", "``a`", ["T:``a`"]],
    ["3 autolink", "<https://x.test>", ["link-open", "T:https://x.test", "link-close"]],
    ["3 email autolink", "<a@b.co>", ["link-open", "T:a@b.co", "link-close"]],
    ["4 inline HTML tag", "x<b>y", ["T:x", "html:<b>", "T:y"]],
    ["4 closing tag", "</b>", ["html:</b>"]],
    ["4 comment", "a<!-- c -->b", ["T:a", "html:<!-- c -->", "T:b"]],
    ["5 image, the alt text goes with it", "![alt](a.png)", ["image:alt"]],
    ["6 inline link", "[t](http://x)", ["link-open", "T:t", "link-close"]],
    ["6 link text is read recursively", "[*t*](u)", ["link-open", "em-open:*", "T:t", "em-close:*", "link-close"]],
    ["6 shortcut reference is text", "[t]", ["T:[t]"]],
    ["6 reference link is text", "[t][r]", ["T:[t][r]"]],
    ["7 emphasis", "*a*", ["em-open:*", "T:a", "em-close:*"]],
    ["7 emphasis with underscore", "_a_", ["em-open:_", "T:a", "em-close:_"]],
    ["7 strong", "**a**", ["strong-open:**", "T:a", "strong-close:**"]],
    ["7 intraword underscore is text", "snake_case", ["T:snake_case"]],
    ["7 intraword asterisk is emphasis", "a*b*c", ["T:a", "em-open:*", "T:b", "em-close:*", "T:c"]],
    ["7 unresolved delimiter is text", "a *b", ["T:a *b"]],
    ["7 flanking: `*` between spaces is text", "a * b", ["T:a * b"]],
    ["8 numeric entity", "&#35;", ["T:#"]],
    ["8 hex entity", "&#x23;", ["T:#"]],
    ["8 named entity amp", "&amp;", ["T:&"]],
    ["8 other named entity stays literal (KNOWN GAP)", "&copy;", ["T:&copy;"]],
    ["9 strikethrough is text", "~~x~~", ["T:~~x~~"]],
    ["9 emoji code is text", ":smile:", ["T::smile:"]],
    ["9 Unicode emoji is a text character", "🚀", ["T:🚀"]],
    ["9 empty content has no token", "", []],
  ];
  for (const [rule, raw, tokens] of CASES) {
    it(`rule ${rule}: ${JSON.stringify(raw)}`, () => {
      expect(compact(scanInline(raw))).toEqual(tokens);
    });
  }
});

describe("plain text and token content (slug inputs)", () => {
  const PLAIN: Table = [
    ["A & B", "A & B"],
    ["Use `foo_bar` and *em*", "Use foo_bar and em"],
    [LONG, "Use foo_bar and em link  bold"],
    ["![img](a.png) X", " X"],
    ["[t](u) <b>x</b>", "t x"],
    ["a\\*b", "a*b"],
    ["&amp;", "&"],
  ];
  for (const [raw, plain] of PLAIN) {
    it(`plainText of ${JSON.stringify(raw)} is ${JSON.stringify(plain)}`, () => {
      expect(plainText(scanInline(raw))).toBe(plain);
    });
  }

  const CONTENT: Table = [
    ["Use `foo_bar` and *em*", "Use foo_bar and em"],
    ["![alt text](a.png) Z", "alt text Z"],
    ["a <b>x</b>", "a <b>x</b>"],
    [LONG, "Use foo_bar and em link img <b>bold</b>"],
  ];
  for (const [raw, content] of CONTENT) {
    it(`contentText (vscode input) of ${JSON.stringify(raw)} is ${JSON.stringify(content)}`, () => {
      expect(contentText(scanInline(raw))).toBe(content);
    });
  }
});
