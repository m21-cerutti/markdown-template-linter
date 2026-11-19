/**
 * Round trip at engine level (docs/spec.md 2.14 "TOC generator" round trip, 2.13 reader): the
 * list written by `formatToc` from the rows, read back with `readListBlocks`, is ONE block whose
 * items carry the text, the anchor and the depth of the rows. This is the contract the check
 * (phase T4) relies on: the check pairs entries with rows by anchor, compares the entry text
 * and compares the reader depth with the expected row depth. The check rule itself is T4.
 * Expected values are the rows (built from the spec tables in toc-rows.test.ts), not the code.
 */
import { describe, expect, it } from "vitest";
import { formatToc, type TocSettings } from "../../../src/engine/toc.js";
import { SLUGIFY_MODES } from "../../../src/engine/toc-slug.js";
import { readListBlocks } from "../../../src/tags/list-reader.js";
import { parseDocument } from "../../../src/tags/parser.js";
import { SPEC_DEFAULTS, rowsOf, text, tocOf } from "../../helpers/toc.js";

const ALL = { start: 1, end: 6 } as const;

/** Heading sets of the fixtures: every shape the builder has a rule for. */
const SETS: readonly (readonly [name: string, source: string])[] = [
  ["guide (worked example 1)", text("# Guide", "<!-- omit in toc -->", "## Summary", "", "## Setup", "", "### Install", "", "## Usage `run`")],
  ["trailing omit comment (not omitted)", text("# Guide", "", "## Summary <!-- omit in toc -->", "", "## Setup")],
  ["research nesting", text("# A", "## B", "### C", "## D")],
  ["research ordered example", text("# A", "## B", "## C", "# D")],
  ["quirk Q-T2 duplicates", text("## A", "## A", "## A-1")],
  ["empty anchors and duplicate empty slugs", text("## 🚀", "## Launch", "## 🚀")],
  ["skipped level", text("## A", "#### C", "## D")],
  ["leading deeper rows dropped (Q-T1)", text("#### X", "### Y", "## A", "### C")],
  ["escaped entry text", text("## A & B", "## Foo_bar", "## [x] y", "## back`tick", "## a\\b", "## 2 * 3", "## `[x]` and `&`")],
  ["long heading", "## Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b> ##"],
  ["emoji, number and hash", text("## 🚀 Launch", "## 1. Scope", "## C#")],
  ["twelve top-level rows and children (two-digit counters)", text(...Array.from({ length: 12 }, (_, index) => `# H${index + 1}\n## Child${index + 1}\n### Leaf${index + 1}`))],
  ["deep nesting and dedents", text("# A", "## B", "### C", "#### D", "##### E", "###### F", "# G", "### H", "## I")],
];

const BULLET_SETTINGS: readonly TocSettings[] = (["-", "*", "+"] as const).flatMap((marker) => [1, 2, 4, 8].map((indentSize): TocSettings => ({ ...SPEC_DEFAULTS, levels: ALL, marker, indentSize })));
const ORDERED_SETTINGS: readonly TocSettings[] = [2, 3, 4, 8].map((indentSize): TocSettings => ({ ...SPEC_DEFAULTS, levels: ALL, orderedList: true, indentSize }));

function expectRoundTrip(source: string, settings: TocSettings, eol = "\n"): void {
  const rows = rowsOf(source, settings);
  const toc = formatToc(rows, eol);
  const blocks = readListBlocks(parseDocument(toc).body);
  if (rows.length === 0) {
    expect(blocks).toEqual([]);
    return;
  }
  expect(blocks).toHaveLength(1);
  const [block] = blocks;
  expect(block?.startLine).toBe(1);
  expect(block?.endLine).toBe(rows.length);
  expect(block?.items).toHaveLength(rows.length);
  rows.forEach((row, index) => {
    const item = block?.items[index];
    expect(item?.kind).toBe("link");
    if (item?.kind !== "link") return;
    expect(item.text).toBe(row.text);
    expect(item.anchor).toBe(row.anchor);
    expect(item.depth).toBe(row.depth);
    expect(item.line).toBe(index + 1);
    expect(item.indent).toBe(row.indent.length);
    if (settings.orderedList) {
      expect(item.marker).toBe(".");
      expect(item.ordinal).toBe(Number.parseInt(row.marker, 10));
    } else {
      expect(item.marker).toBe(settings.marker);
      expect(item.ordinal).toBeNull();
    }
  });
}

describe("round trip: format then read back (spec 2.14, 2.13)", () => {
  for (const [name, source] of SETS) {
    describe(name, () => {
      for (const settings of BULLET_SETTINGS) {
        it(`bullet ${settings.marker} indentSize ${settings.indentSize}`, () => {
          expectRoundTrip(source, settings);
        });
      }
      for (const settings of ORDERED_SETTINGS) {
        it(`ordered indentSize ${settings.indentSize}`, () => {
          expectRoundTrip(source, settings);
        });
      }
      it("default settings (levels 2..4)", () => {
        expectRoundTrip(source, SPEC_DEFAULTS);
      });
      it("CRLF line ends read the same as LF", () => {
        expectRoundTrip(source, { ...SPEC_DEFAULTS, levels: ALL }, "\r\n");
      });
    });
  }

  for (const mode of SLUGIFY_MODES) {
    it(`slug mode ${mode}: anchors are read back as written`, () => {
      const settings: TocSettings = { ...SPEC_DEFAULTS, levels: ALL, slugifyMode: mode };
      for (const [, source] of SETS) expectRoundTrip(source, settings);
    });
  }

  it("a row with an empty anchor is a link item with anchor `` (`[🚀](#)`)", () => {
    const toc = tocOf(text("## 🚀", "## Launch"));
    expect(toc).toBe("- [🚀](#)\n- [Launch](#launch)\n");
    const [block] = readListBlocks(parseDocument(toc).body);
    expect(block?.items.map((item) => (item.kind === "link" ? [item.text, item.anchor] : null))).toEqual([
      ["🚀", ""],
      ["Launch", "launch"],
    ]);
  });

  it("duplicate-slug rows are read back as the anchors a, a-1, a-1 (the pairing input of the check)", () => {
    const [block] = readListBlocks(parseDocument(tocOf(text("## A", "## A", "## A-1"))).body);
    expect(block?.items.map((item) => (item.kind === "link" ? [item.text, item.anchor] : null))).toEqual([
      ["A", "a"],
      ["A", "a-1"],
      ["A-1", "a-1"],
    ]);
  });

  it("no row, no list: the empty text reads as no block", () => {
    expect(readListBlocks(parseDocument(tocOf(text("# A"))).body)).toEqual([]);
  });

  it("the worked example 1 list is one block of lines 1 to 3 with depths 0, 1, 0", () => {
    const toc = tocOf(text("# Guide", "<!-- omit in toc -->", "## Summary", "", "## Setup", "", "### Install", "", "## Usage `run`"));
    const [block, ...rest] = readListBlocks(parseDocument(toc).body);
    expect(rest).toEqual([]);
    expect([block?.startLine, block?.endLine]).toEqual([1, 3]);
    expect(block?.items.map((item) => item.depth)).toEqual([0, 1, 0]);
  });

  it("the list text placed in a document after a heading is the first block of that section", () => {
    const toc = tocOf(text("<!-- omit in toc -->", "## Summary", "## Setup", "### Install"));
    const doc = text("# Guide", "<!-- omit in toc -->", "## Summary", "", toc.trimEnd(), "", "## Setup", "", "### Install");
    const [block] = readListBlocks(parseDocument(doc).body);
    expect([block?.startLine, block?.endLine]).toEqual([5, 6]);
    expect(block?.items.map((item) => (item.kind === "link" ? item.anchor : null))).toEqual(["setup", "install"]);
  });
});
