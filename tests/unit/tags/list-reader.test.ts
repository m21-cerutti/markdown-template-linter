import { describe, expect, it } from "vitest";
import { NOT_LINK_REASONS, type ListBlock, type ListItem, type NotLinkReason } from "../../../src/tags/ast.js";
import { readListBlocks } from "../../../src/tags/list-reader.js";
import { parseDocument } from "../../../src/tags/parser.js";

// Tests of the list-item and inline-link reader (docs/spec.md 2.13, ADR 0017), written from the
// spec. Like tests/unit/tags/tags.test.ts, they parse short strings instead of fixture files.
// The `unreadable` reason cannot come from real input (the grammar accepts every line), so it is
// forced in tests/unit/tags/list-reader-unreadable.test.ts.

const readText = (text: string): ListBlock[] => readListBlocks(parseDocument(text).body);
const read = (...lines: string[]): ListBlock[] => readText(lines.join("\n"));
const itemsOf = (...lines: string[]): ListItem[] => read(...lines).flatMap((b) => b.items);

function only(...lines: string[]): ListItem {
  const items = itemsOf(...lines);
  expect(items).toHaveLength(1);
  const [item] = items;
  if (item === undefined) throw new Error("no item");
  return item;
}

type Verdict = { readonly kind: "link"; readonly text: string; readonly anchor: string } | { readonly kind: "not-link"; readonly reason: NotLinkReason };

const link = (text: string, anchor: string): Verdict => ({ kind: "link", text, anchor });
const notLink = (reason: NotLinkReason): Verdict => ({ kind: "not-link", reason });
const verdictOf = (item: ListItem): Verdict => (item.kind === "link" ? { kind: "link", text: item.text, anchor: item.anchor } : { kind: "not-link", reason: item.reason });

/** `[startLine, endLine, item lines]` of each block. */
const outline = (blocks: readonly ListBlock[]): [number, number, number[]][] => blocks.map((b) => [b.startLine, b.endLine, b.items.map((i) => i.line)]);

const A = "- [A](#a)";
const B = "- [B](#b)";

describe("NOT_LINK_REASONS", () => {
  it("lists the reasons in the order of spec 2.13 (the first that holds wins)", () => {
    expect(NOT_LINK_REASONS).toEqual(["multi-line", "unreadable", "task-box", "html-anchor", "image", "reference-link", "multiple-links", "external-target", "surrounding-text", "unsupported-link", "no-link"]);
  });
});

describe("marker forms", () => {
  const markers: [string, ListItem["marker"], number | null][] = [
    ["- a", "-", null],
    ["* a", "*", null],
    ["+ a", "+", null],
    ["1. a", ".", 1],
    ["12. a", ".", 12],
    ["007. a", ".", 7],
    ["0. a", ".", 0],
    ["123456789. a", ".", 123456789],
    ["-\ta", "-", null],
    ["*   a", "*", null],
    ["+\t\ta", "+", null],
    ["1.\ta", ".", 1],
    ["9.   a", ".", 9],
  ];
  for (const [line, marker, ordinal] of markers) {
    it(`reads ${JSON.stringify(line)} as an item`, () => {
      expect(only(line)).toMatchObject({
        marker,
        ordinal,
        raw: "a",
        line: 1,
        endLine: 1,
        column: 1,
        indent: 0,
        depth: 0,
        parent: null,
      });
    });
  }

  const notItems = ["-", "*", "+", "-x", "*x", "+x", "--", "+++", "**bold**", "*em*", "1.", "1.x", "1.5 apples", "1)", "1) a", "1) [A](#a)", "1234567890. a", "10000000000. [A](#a)", "a. b", "1 . a"];
  for (const line of notItems) {
    it(`does not read ${JSON.stringify(line)} as an item (TEXT)`, () => {
      expect(read(line)).toEqual([]);
      // TEXT directly after an item is a continuation line.
      expect(only(A, line)).toMatchObject({ kind: "not-link", reason: "multi-line", endLine: 2 });
    });
  }

  it("starts a new block at each top-level marker change, each item keeping its own marker", () => {
    const blocks = read("- a", "* b", "1. c", "+ d");
    expect(outline(blocks)).toEqual([
      [1, 1, [1]],
      [2, 2, [2]],
      [3, 3, [3]],
      [4, 4, [4]],
    ]);
    expect(blocks.flatMap((b) => b.items).map((i) => [i.marker, i.ordinal])).toEqual([
      ["-", null],
      ["*", null],
      [".", 1],
      ["+", null],
    ]);
  });

  it("keeps a marker with an empty rest as an item (marker, space, nothing)", () => {
    expect(only("- ")).toMatchObject({ kind: "not-link", reason: "no-link", raw: "" });
    expect(only("-\t")).toMatchObject({ kind: "not-link", reason: "no-link", raw: "" });
    expect(only("1. ")).toMatchObject({ kind: "not-link", reason: "no-link", raw: "", ordinal: 1 });
  });
});

describe("indentation forms and columns", () => {
  const firstItem: [string, number, number][] = [
    ["- a", 0, 1],
    [" - a", 1, 2],
    ["  - a", 2, 3],
    ["   - a", 3, 4],
    ["   1. a", 3, 4],
  ];
  for (const [line, indent, column] of firstItem) {
    it(`starts a block with ${JSON.stringify(line)} (indent ${indent}, column ${column})`, () => {
      expect(only(line)).toMatchObject({ indent, column, depth: 0, parent: null });
    });
  }

  const tooDeepToStart = ["    - a", "     - a", "\t- a", " \t- a", "  \t- a", "   \t- a", "    1. a", "    - [A](#a)"];
  for (const line of tooDeepToStart) {
    it(`does not start a block with ${JSON.stringify(line)} (four columns or more is TEXT)`, () => {
      expect(read(line)).toEqual([]);
      expect(read("text", "", line)).toEqual([]);
      expect(read("text", line)).toEqual([]);
    });
  }

  it("does not start a block at four columns after a block was closed", () => {
    expect(outline(read(A, "# H", "    - [B](#b)"))).toEqual([[1, 1, [1]]]);
  });

  // Second item of an open block: indent in columns (a tab goes to the next multiple of four),
  // column = characters before the marker plus one (a tab counts as one).
  const insideBlock: [string, number, number][] = [
    ["\t- b", 4, 2],
    ["    - b", 4, 5],
    ["  \t- b", 4, 4],
    [" \t- b", 4, 3],
    ["   \t- b", 4, 5],
    ["\t\t- b", 8, 3],
    [" \t \t- b", 8, 5],
    ["     \t- b", 8, 7],
    ["\t  - b", 6, 4],
    ["        - b", 8, 9],
    ["\t1. b", 4, 2],
  ];
  for (const [line, indent, column] of insideBlock) {
    it(`measures ${JSON.stringify(line)} as indent ${indent}, column ${column}`, () => {
      const items = itemsOf("- a", line);
      expect(items).toHaveLength(2);
      expect(items[1]).toMatchObject({ indent, column, line: 2, depth: 1, parent: 0, raw: "b" });
    });
  }
});

describe("nesting stack (spec 2.13 Nesting)", () => {
  type Shape = [depth: number, parent: number | null, indent: number];
  const cases: { name: string; lines: string[]; shape: Shape[] }[] = [
    {
      name: "two spaces per level, dedent to a sibling",
      lines: ["- a", "  - b", "    - c", "  - d", "- e"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [2, 1, 4],
        [1, 0, 2],
        [0, null, 0],
      ],
    },
    {
      name: "worked example of the spec (dedent to an in-between column)",
      lines: [A, "  - [B](#b)", "      - [C](#c)", "  - [D](#d)", "- [E](#e)"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [2, 1, 6],
        [1, 0, 2],
        [0, null, 0],
      ],
    },
    {
      name: "worked example with a tab before B and D",
      lines: [A, "\t- [B](#b)", "      - [C](#c)", "\t- [D](#d)", "- [E](#e)"],
      shape: [
        [0, null, 0],
        [1, 0, 4],
        [2, 1, 6],
        [1, 0, 4],
        [0, null, 0],
      ],
    },
    {
      name: "three spaces per level",
      lines: ["- a", "   - b", "      - c", "   - d"],
      shape: [
        [0, null, 0],
        [1, 0, 3],
        [2, 1, 6],
        [1, 0, 3],
      ],
    },
    {
      name: "four spaces per level",
      lines: ["- a", "    - b", "        - c", "    - d"],
      shape: [
        [0, null, 0],
        [1, 0, 4],
        [2, 1, 8],
        [1, 0, 4],
      ],
    },
    {
      name: "one tab per level",
      lines: ["- a", "\t- b", "\t\t- c", "\t- d", "- e"],
      shape: [
        [0, null, 0],
        [1, 0, 4],
        [2, 1, 8],
        [1, 0, 4],
        [0, null, 0],
      ],
    },
    {
      name: "tabs and spaces mix by columns",
      lines: ["- a", "  - b", "\t- c", "  \t  - d", "    - e"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [2, 1, 4],
        [3, 2, 6],
        [2, 1, 4],
      ],
    },
    {
      name: "one extra space makes a child",
      lines: ["- a", " - b", "  - c"],
      shape: [
        [0, null, 0],
        [1, 0, 1],
        [2, 1, 2],
      ],
    },
    {
      name: "a skipped level is still one level deeper",
      lines: ["- a", "        - b"],
      shape: [
        [0, null, 0],
        [1, 0, 8],
      ],
    },
    {
      name: "an item less indented than the first one is top level",
      lines: ["  - a", "- b", "  - c"],
      shape: [
        [0, null, 2],
        [0, null, 0],
        [1, 1, 2],
      ],
    },
    {
      name: "dedent to a column between two levels",
      lines: ["- a", "    - b", "  - c", "   - d"],
      shape: [
        [0, null, 0],
        [1, 0, 4],
        [1, 0, 2],
        [2, 2, 3],
      ],
    },
    {
      name: "dedent several levels at once",
      lines: ["- a", "  - b", "    - c", "      - d", "  - e"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [2, 1, 4],
        [3, 2, 6],
        [1, 0, 2],
      ],
    },
    {
      name: "children of the second top-level item",
      lines: ["- a", "  - b", "- c", "  - d"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [0, null, 0],
        [1, 2, 2],
      ],
    },
    {
      name: "ordered and bullet items nest by indentation only",
      lines: ["1. a", "   - b", "   - c", "2. d"],
      shape: [
        [0, null, 0],
        [1, 0, 3],
        [1, 0, 3],
        [0, null, 0],
      ],
    },
    {
      name: "a loose list is one block and keeps nesting across blank lines",
      lines: ["- a", "", "  - b", "", "- c"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [0, null, 0],
      ],
    },
    {
      name: "parent is an index into items, continuation lines make no item",
      lines: ["- a", "more", "  - b", "continued", "  - c"],
      shape: [
        [0, null, 0],
        [1, 0, 2],
        [1, 0, 2],
      ],
    },
  ];
  for (const { name, lines, shape } of cases) {
    it(name, () => {
      const blocks = read(...lines);
      expect(blocks).toHaveLength(1);
      expect(blocks[0]?.items.map((i): Shape => [i.depth, i.parent, i.indent])).toEqual(shape);
    });
  }

  it("reads the worked example as one block of lines 1 to 5 with the right links", () => {
    const blocks = read(A, "  - [B](#b)", "      - [C](#c)", "  - [D](#d)", "- [E](#e)");
    expect(outline(blocks)).toEqual([[1, 5, [1, 2, 3, 4, 5]]]);
    expect(blocks[0]?.items.map(verdictOf)).toEqual([link("A", "a"), link("B", "b"), link("C", "c"), link("D", "d"), link("E", "e")]);
  });

  it("reads `1. [A](#a)` as an ordered item with ordinal 1", () => {
    expect(only("1. [A](#a)")).toMatchObject({ kind: "link", marker: ".", ordinal: 1 });
  });
});

describe("LINK items", () => {
  const links: { line: string; text: string; anchor: string }[] = [
    { line: "- [A](#a)", text: "A", anchor: "a" },
    { line: "- [x](#a)", text: "x", anchor: "a" },
    { line: "- [X](#a)", text: "X", anchor: "a" },
    { line: "- [ ](#a)", text: " ", anchor: "a" },
    { line: "- [](#a)", text: "", anchor: "a" },
    { line: "- [A \\[x\\]](#a)", text: "A \\[x\\]", anchor: "a" },
    { line: "+ [A \\[x\\]](#a)", text: "A \\[x\\]", anchor: "a" },
    { line: "- [a\\\\](#a)", text: "a\\\\", anchor: "a" },
    { line: "- [a \\] b](#a)", text: "a \\] b", anchor: "a" },
    { line: "- [`code`](#a)", text: "`code`", anchor: "a" },
    { line: "- [a `b` c](#a)", text: "a `b` c", anchor: "a" },
    { line: "- [`a]b`](#a)", text: "`a]b`", anchor: "a" },
    { line: "- [`[`](#a)", text: "`[`", anchor: "a" },
    { line: "- [``a`b``](#a)", text: "``a`b``", anchor: "a" },
    { line: "- [`a\\`](#a)", text: "`a\\`", anchor: "a" },
    { line: "- [a`b](#a)", text: "a`b", anchor: "a" },
    { line: "- [a``b`c](#a)", text: "a``b`c", anchor: "a" },
    { line: "- [**A**](#a)", text: "**A**", anchor: "a" },
    { line: "- [a<b>c](#a)", text: "a<b>c", anchor: "a" },
    { line: "- [a (b)](#a)", text: "a (b)", anchor: "a" },
    { line: "- [!](#a)", text: "!", anchor: "a" },
    { line: "- [Ünï ✓](#ünï)", text: "Ünï ✓", anchor: "ünï" },
    { line: "- [A](#Sec-1_x.y)", text: "A", anchor: "Sec-1_x.y" },
    { line: "- [A](#a%20B)", text: "A", anchor: "a%20B" },
    { line: "- [A](#A)", text: "A", anchor: "A" },
    { line: "- [A](#a#b)", text: "A", anchor: "a#b" },
    { line: "- [A](##)", text: "A", anchor: "#" },
    // Empty anchor (spec 2.13: `(#)` is a LINK with anchor ""), balanced parentheses in the anchor.
    { line: "- [A](#)", text: "A", anchor: "" },
    { line: "- [🚀](#)", text: "🚀", anchor: "" },
    { line: "- [](#)", text: "", anchor: "" },
    { line: "- [A](#)  \t", text: "A", anchor: "" },
    { line: "1. [A](#)", text: "A", anchor: "" },
    { line: "- [A](#foo-(bar))", text: "A", anchor: "foo-(bar)" },
    { line: "- [A](#(a(b)c))", text: "A", anchor: "(a(b)c)" },
    { line: "- [A](#())", text: "A", anchor: "()" },
    { line: "- [A](#(a))", text: "A", anchor: "(a)" },
    { line: "- [A](#a(b)(c))", text: "A", anchor: "a(b)(c)" },
    { line: "- [A](#a(b(c)d)e)", text: "A", anchor: "a(b(c)d)e" },
    { line: "- [A](#foo-(bar)-baz)", text: "A", anchor: "foo-(bar)-baz" },
    { line: "- [`x(`](#a)", text: "`x(`", anchor: "a" },
    { line: "- [a (b](#c)", text: "a (b", anchor: "c" },
    { line: "- [a) b](#c)", text: "a) b", anchor: "c" },
    { line: "-   [A](#a)", text: "A", anchor: "a" },
    { line: "-\t\t[A](#a)", text: "A", anchor: "a" },
    { line: "- [A](#a)   ", text: "A", anchor: "a" },
    { line: "- [A](#a)\t \t", text: "A", anchor: "a" },
    { line: "1. [A](#a)", text: "A", anchor: "a" },
    { line: "  * [A](#a)", text: "A", anchor: "a" },
  ];
  for (const { line, text, anchor } of links) {
    it(`reads ${JSON.stringify(line)} as link ${JSON.stringify(text)} to #${anchor}`, () => {
      expect(only(line)).toMatchObject({
        kind: "link",
        text,
        anchor,
        raw: `[${text}](#${anchor})`,
      });
    });
  }

  it("stores text and anchor as written: no unescaping, decoding or case folding", () => {
    const item = only("- [A \\*b\\* `c`](#Foo%2Fbar)");
    expect(item).toMatchObject({ kind: "link", text: "A \\*b\\* `c`", anchor: "Foo%2Fbar" });
  });

  it("gives the marker, ordinal, indent, column and line of a link item", () => {
    expect(only("   1. [A](#a)")).toMatchObject({
      kind: "link",
      line: 1,
      endLine: 1,
      column: 4,
      marker: ".",
      ordinal: 1,
      indent: 3,
      depth: 0,
      parent: null,
      raw: "[A](#a)",
    });
  });

  it("numbers lines as file lines: frontmatter, headings and blank lines count", () => {
    const blocks = read("---", "title: x", "---", "# Contents", "", "- [A](#a)", "  - [B](#b)", "", "## Next", "text", "", "1. [C](#c)");
    expect(outline(blocks)).toEqual([
      [6, 7, [6, 7]],
      [12, 12, [12]],
    ]);
    expect(blocks[0]?.items[1]).toMatchObject({ line: 7, endLine: 7, column: 3, indent: 2 });
    expect(blocks[1]?.items[0]).toMatchObject({ ordinal: 1, marker: ".", column: 1 });
  });
});

describe("spec 2.13 example table", () => {
  const rows: { lines: string[]; expected: Verdict | null }[] = [
    { lines: ["- [A](#a)"], expected: link("A", "a") },
    { lines: ["+ [A \\[x\\]](#a)"], expected: link("A \\[x\\]", "a") },
    { lines: ["- [A][r]"], expected: notLink("reference-link") },
    { lines: ['- <a href="#a">A</a>'], expected: notLink("html-anchor") },
    { lines: ["- ![A](#a)"], expected: notLink("image") },
    { lines: ["- [A](#a) [B](#b)"], expected: notLink("multiple-links") },
    { lines: ["- [A](https://x.test)"], expected: notLink("external-target") },
    { lines: ["- see [A](#a)"], expected: notLink("surrounding-text") },
    { lines: ["- **[A](#a)**"], expected: notLink("surrounding-text") },
    { lines: ["- [ ] [A](#a)"], expected: notLink("task-box") },
    { lines: ['- [A](#a "title")'], expected: notLink("unsupported-link") },
    { lines: ["- [A](<#a>)"], expected: notLink("unsupported-link") },
    { lines: ["- [A](#)"], expected: link("A", "") },
    { lines: ["- [A](#foo-(bar))"], expected: link("A", "foo-(bar)") },
    { lines: ["- [A](#a(b)"], expected: notLink("unsupported-link") },
    { lines: ["- [A](#a)b)"], expected: notLink("surrounding-text") },
    { lines: ["- [A]( #a)"], expected: notLink("unsupported-link") },
    { lines: ["- [A](a.md)"], expected: notLink("external-target") },
    { lines: ["- [x]"], expected: notLink("task-box") },
    { lines: ["- [ ]"], expected: notLink("task-box") },
    { lines: ["- [ ] [x]"], expected: notLink("task-box") },
    { lines: ["- [A](#a) [x]"], expected: notLink("surrounding-text") },
    { lines: ["- done [x]"], expected: notLink("no-link") },
    { lines: ["- [x](#a)"], expected: link("x", "a") },
    { lines: ["- [](#a)"], expected: link("", "a") },
    { lines: ["- A"], expected: notLink("no-link") },
    { lines: ["- "], expected: notLink("no-link") },
    { lines: [A, "more"], expected: notLink("multi-line") },
    { lines: ["1) [A](#a)"], expected: null },
  ];
  for (const { lines, expected } of rows) {
    it(`${JSON.stringify(lines)} is ${expected === null ? "not an item" : JSON.stringify(expected)}`, () => {
      const items = itemsOf(...lines);
      if (expected === null) expect(items).toEqual([]);
      else expect(items.map(verdictOf)).toEqual([expected]);
    });
  }
});

describe("every NotLinkReason has a case (fail-closed items)", () => {
  // `Record<NotLinkReason, ...>` makes the compiler reject a reason added to the type without a
  // row here; the test below does the same at run time for the NOT_LINK_REASONS list.
  const cases: Record<NotLinkReason, string[][]> = {
    "multi-line": [
      [A, "more"],
      ["- [x]", "more"],
      ["- ![A](#a)", "more", "and more"],
    ],
    // Forced in list-reader-unreadable.test.ts (the grammar accepts every line of real input).
    unreadable: [],
    "task-box": [["- [x]"], ["- [X]"], ["- [ ]"], ["- [ ] [A](#a)"], ["- [x] [A](#a)"], ["- [x] done"], ["- [ ] [x]"], ["- [x]\tdone"], ["- [x]  "], ["- [ ] <a href=x>"], ["1. [ ] item"]],
    "html-anchor": [['- <a href="#a">A</a>'], ['- <A HREF="#a">A</A>'], ["- <a>x</a>"], ["- <a\tname=x>"], ['- [A](#a) <a href="#b">B</a>'], ["- x <a href=y>"], ["- <a href=x> ![A](#a)"], ["- <A>"], ["- <a name=x>"], ["- x <a b"]],
    image: [["- ![A](#a)"], ["- ![](x.png)"], ["- ![A](https://x.test/a.png)"], ["- [![A](b.png)](#a)"], ["- ![A][r]"], ["- ![A](#a) [B](#b)"], ["- ![alt"]],
    "reference-link": [["- [A][r]"], ["- [A][]"], ["- [A][x]"], ["- [A][r](#a)"], ["- x [A][r] y"]],
    "multiple-links": [["- [A](#a) [B](#b)"], ["- [A](#a)[B](#b)"], ["- [A](#a), [B](#b)"], ["- [A](#a) and [B](https://x.test)"], ["- [A](a.md) [B](#b)"], ["- [A](#a) [B](#b) [C](#c)"]],
    "external-target": [["- [A](https://x.test)"], ["- [A](a.md)"], ["- [A](a.md#frag)"], ["- [A](mailto:x@y.test)"], ["- [A](./a)"], ["- [](a.md)"], ["- [A](/#a)"]],
    "surrounding-text": [
      ["- see [A](#a)"],
      ["- **[A](#a)**"],
      ["- [A](#a) text"],
      ["- [A](#a)."],
      ["- [A](#a) [x]"],
      ["- [A](#a) [ ]"],
      ["- 1. [A](#a)"],
      ["- [A](#a))"],
      ["- [A](#a)[r]"],
      ["- \\![A](#a)"],
      ["- \u00a0[A](#a)"],
      ["- `x`[A](#a)"],
      ["- [A](#a) `](`"],
    ],
    "unsupported-link": [
      ['- [A](#a "title")'],
      ["- [A](#a 'title')"],
      ["- [A](<#a>)"],
      ["- [A]( #a)"],
      ["- [A](# )"],
      ["- [A](#a )"],
      ["- [A]()"],
      ["- [A]( )"],
      ["- [A](#a"],
      // An unclosed `(` in the target (spec 2.13 Item content: parentheses must balance).
      ["- [A](#a(b)"],
      ["- [A](#a((b)"],
      ["- [A](#(a)"],
      ["- [A](#a(b) c)"],
      ["- [A](a(b)"],
      ["- [A](#a\\b)"],
      ["- [A](#a\\(b))"],
      ["- [[A]](#a)"],
      ["- [A]](#a)"],
      ["- [A\\](#a)"],
      ["- A](#a)"],
      // Reason 10 is stated on `raw`: a `](` inside a code span still counts.
      ["- `](`"],
    ],
    "no-link": [
      ["- A"],
      ["- "],
      ["-\t"],
      ["- done [x]"],
      ["- [A]"],
      ["- [A] [r]"],
      ["- [x]x"],
      ["- [xx]"],
      ["- [  ]"],
      ["- (#a)"],
      ["- #a"],
      ["- [A(#a)"],
      ["- `<a href>`"],
      ["- \\<a href=x>"],
      ["- <abbr>x</abbr>"],
      // `<a` needs a following space, tab or `>` inside `raw`; trailing blanks are not part of raw.
      ["- <a"],
      ["- <a "],
      ["- <a\t"],
      ["- x <a"],
      ["- x <a "],
      ["- <abc"],
      ["- `![`"],
      ["- \\![A"],
      ["- `[A][r]`"],
      ["- [A]\\[r]"],
      ["- plain text"],
    ],
  };

  it("has a row for exactly the reasons of NOT_LINK_REASONS", () => {
    expect(Object.keys(cases).sort()).toEqual([...NOT_LINK_REASONS].sort());
  });

  it("gives at least one case to every reason that real input can produce", () => {
    for (const reason of NOT_LINK_REASONS) {
      if (reason === "unreadable") continue;
      expect(cases[reason].length, reason).toBeGreaterThan(0);
    }
  });

  for (const reason of NOT_LINK_REASONS) {
    for (const lines of cases[reason]) {
      it(`${reason}: ${JSON.stringify(lines)}`, () => {
        const items = itemsOf(...lines);
        expect(items).toHaveLength(1);
        expect(items.map(verdictOf)).toEqual([notLink(reason)]);
      });
    }
  }
});

describe("`<a` at the end of an item line", () => {
  const cases: [string, string, NotLinkReason][] = [
    ["- <a", "<a", "no-link"],
    ["- <a ", "<a", "no-link"],
    ["- <a\t", "<a", "no-link"],
    ["- x <a ", "x <a", "no-link"],
    ["- <abc", "<abc", "no-link"],
    ['- <a href="#x">t</a>', '<a href="#x">t</a>', "html-anchor"],
    ["- <a>", "<a>", "html-anchor"],
    ["- <A>", "<A>", "html-anchor"],
    ["- <a name=x>", "<a name=x>", "html-anchor"],
    ["- x <a b", "x <a b", "html-anchor"],
  ];
  for (const [line, raw, reason] of cases) {
    it(`reads ${JSON.stringify(line)} as ${reason} with raw ${JSON.stringify(raw)}`, () => {
      expect(only(line)).toMatchObject({ kind: "not-link", reason, raw });
    });
  }
});

describe("reason order (the first reason that holds wins)", () => {
  const winners: { name: string; lines: string[]; reason: NotLinkReason }[] = [
    { name: "multi-line over task-box", lines: ["- [x]", "more"], reason: "multi-line" },
    { name: "multi-line over a plain link", lines: [A, "more"], reason: "multi-line" },
    { name: "multi-line over html-anchor", lines: ["- <a href=x>", "more"], reason: "multi-line" },
    { name: "task-box over html-anchor", lines: ["- [ ] <a href=x>"], reason: "task-box" },
    { name: "task-box over image", lines: ["- [x] ![A](#a)"], reason: "task-box" },
    { name: "task-box over no-link", lines: ["- [x]"], reason: "task-box" },
    { name: "html-anchor over image", lines: ["- ![A](#a) <a href=x>"], reason: "html-anchor" },
    {
      name: "html-anchor over multiple-links",
      lines: ["- <a href=x> [A](#a) [B](#b)"],
      reason: "html-anchor",
    },
    { name: "image over reference-link", lines: ["- ![A][r]"], reason: "image" },
    { name: "image over external-target", lines: ["- ![A](a.md)"], reason: "image" },
    {
      name: "reference-link over multiple-links",
      lines: ["- [A][r] [B](#b) [C](#c)"],
      reason: "reference-link",
    },
    {
      name: "multiple-links over external-target",
      lines: ["- [A](a.md) [B](a.md)"],
      reason: "multiple-links",
    },
    {
      name: "multiple-links over surrounding-text",
      lines: ["- x [A](#a) [B](#b)"],
      reason: "multiple-links",
    },
    {
      name: "external-target over unsupported-link",
      lines: ["- [A](a.md)"],
      reason: "external-target",
    },
    {
      name: "surrounding-text over unsupported-link",
      lines: ['- x [A](#a) "t"'],
      reason: "surrounding-text",
    },
  ];
  for (const { name, lines, reason } of winners) {
    it(name, () => {
      expect(itemsOf(...lines).map(verdictOf)).toEqual([notLink(reason)]);
    });
  }
});

describe("multi-line items", () => {
  it("makes the item NOT-LINK multi-line and sets endLine to the continuation line", () => {
    const blocks = read(A, "more");
    expect(blocks).toEqual([
      {
        startLine: 1,
        endLine: 2,
        items: [
          {
            kind: "not-link",
            reason: "multi-line",
            line: 1,
            endLine: 2,
            column: 1,
            marker: "-",
            ordinal: null,
            indent: 0,
            depth: 0,
            parent: null,
            raw: "[A](#a)",
          },
        ],
      },
    ]);
  });

  it("extends endLine over several continuation lines and keeps raw to the first line", () => {
    const item = only("1. [A](#a)  ", "more", "and more");
    expect(item).toMatchObject({
      reason: "multi-line",
      line: 1,
      endLine: 3,
      raw: "[A](#a)",
      marker: ".",
      ordinal: 1,
    });
  });

  it("continues the last item only, also a nested one", () => {
    const items = itemsOf("- a", "  - [B](#b)", "more", "- [C](#c)");
    expect(items.map((i) => [i.kind, i.endLine])).toEqual([
      ["not-link", 1],
      ["not-link", 3],
      ["link", 4],
    ]);
    expect(items[0]).toMatchObject({ reason: "no-link" });
    expect(items[1]).toMatchObject({ reason: "multi-line", depth: 1, parent: 0 });
  });

  it("takes an indented text line after an item as a continuation", () => {
    expect(only(A, "   indented")).toMatchObject({ reason: "multi-line", endLine: 2 });
    expect(only(A, "\t\tindented")).toMatchObject({ reason: "multi-line", endLine: 2 });
  });

  it("does not make an item multi-line when a blank line separates the text", () => {
    const blocks = read(A, "", "text");
    expect(outline(blocks)).toEqual([[1, 1, [1]]]);
    expect(blocks[0]?.items[0]).toMatchObject({ kind: "link", endLine: 1 });
  });
});

describe("list block start and end (spec 2.13 List blocks)", () => {
  const cases: { name: string; lines: string[]; blocks: [number, number, number[]][] }[] = [
    { name: "one item", lines: [A], blocks: [[1, 1, [1]]] },
    { name: "two adjacent items", lines: [A, B], blocks: [[1, 2, [1, 2]]] },
    {
      name: "a blank line inside a list (loose list)",
      lines: [A, "", B],
      blocks: [[1, 3, [1, 3]]],
    },
    { name: "a whitespace-only line is blank", lines: [A, " \t ", B], blocks: [[1, 3, [1, 3]]] },
    { name: "several blank lines inside", lines: [A, "", "", B], blocks: [[1, 4, [1, 4]]] },
    {
      name: "trailing blank lines are not part of the block",
      lines: [A, "", ""],
      blocks: [[1, 1, [1]]],
    },
    { name: "leading blank lines", lines: ["", "", A], blocks: [[3, 3, [3]]] },
    { name: "text before the list", lines: ["intro", "", A], blocks: [[3, 3, [3]]] },
    {
      name: "a text line after a blank line ends the list",
      lines: [A, "", "text", B],
      blocks: [
        [1, 1, [1]],
        [4, 4, [4]],
      ],
    },
    {
      name: "an indented paragraph after a blank line ends the list too",
      lines: [A, "", "  indented paragraph", B],
      blocks: [
        [1, 1, [1]],
        [4, 4, [4]],
      ],
    },
    {
      name: "two lists separated by a paragraph",
      lines: [A, "", "text", "", "- [C](#c)"],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
    {
      name: "a heading ends the list",
      lines: [A, "# H", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a deeper heading after a blank line ends the list",
      lines: [A, "", "###### H", "", B],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
    {
      name: "a list before the first heading",
      lines: [A, B, "", "# H", "", "- [C](#c)"],
      blocks: [
        [1, 2, [1, 2]],
        [6, 6, [6]],
      ],
    },
    {
      name: "a fence line ends the list",
      lines: [A, "```", "x", "```", B],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
    {
      name: "a tilde fence line ends the list",
      lines: [A, "~~~", "x", "~~~", B],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
    { name: "an unclosed fence runs to the end", lines: [A, "```", B], blocks: [[1, 1, [1]]] },
    {
      name: "a thematic break `***` ends the list",
      lines: [A, "***", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break `---` ends the list",
      lines: [A, "---", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break `___` ends the list",
      lines: [A, "___", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break `* * *` ends the list",
      lines: [A, "* * *", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break `- - -` ends the list",
      lines: [A, "- - -", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break with tabs and trailing blanks ends the list",
      lines: [A, "-\t-\t- \t", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break with more than three marks ends the list",
      lines: [A, "* * * * *", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a thematic break indented by three spaces ends the list",
      lines: [A, "   ***", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a quote line ends the list",
      lines: [A, "> q", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a quote line indented by three spaces ends the list",
      lines: [A, "   > q", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "an HTML comment line ends the list",
      lines: [A, "<!-- c -->", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "an HTML comment start indented by three spaces ends the list",
      lines: [A, "   <!-- c", B],
      blocks: [
        [1, 1, [1]],
        [3, 3, [3]],
      ],
    },
    {
      name: "a quote indented by four columns is TEXT: a continuation line",
      lines: [A, "    > q", B],
      blocks: [[1, 3, [1, 3]]],
    },
    {
      name: "a comment start indented by four columns is TEXT: a continuation line",
      lines: [A, "    <!-- c -->", B],
      blocks: [[1, 3, [1, 3]]],
    },
    {
      name: "a quote after a blank line still ends the list",
      lines: [A, "", "> q", B],
      blocks: [
        [1, 1, [1]],
        [4, 4, [4]],
      ],
    },
    {
      name: "a top-level change of marker starts a new block each time",
      lines: ["- a", "* b", "+ c", "1. d", "- e"],
      blocks: [
        [1, 1, [1]],
        [2, 2, [2]],
        [3, 3, [3]],
        [4, 4, [4]],
        [5, 5, [5]],
      ],
    },
    {
      name: "a block ends at the end of the file, even without a final line feed",
      lines: [A, B],
      blocks: [[1, 2, [1, 2]]],
    },
    {
      name: "a block after a text line that is not a continuation (no open block)",
      lines: ["text", A],
      blocks: [[2, 2, [2]]],
    },
    {
      name: "blocks do not overlap and keep line order",
      lines: [A, "", "# H", A, B, "", "text", "", "1. [C](#c)"],
      blocks: [
        [1, 1, [1]],
        [4, 5, [4, 5]],
        [9, 9, [9]],
      ],
    },
    { name: "no item, no block", lines: ["text", "", "# H", "| a |"], blocks: [] },
  ];
  for (const { name, lines, blocks } of cases) {
    it(name, () => {
      expect(outline(read(...lines))).toEqual(blocks);
    });
  }

  it("keeps the continuation chain going through several text lines, then the next item", () => {
    const blocks = read(A, "more", "more2", B);
    expect(outline(blocks)).toEqual([[1, 4, [1, 4]]]);
    expect(blocks[0]?.items.map((i) => i.endLine)).toEqual([3, 4]);
  });

  it("reads a text line after a blank line as ending the block, never as a continuation", () => {
    const blocks = read(A, "", "text");
    expect(blocks[0]?.endLine).toBe(1);
    expect(blocks[0]?.items[0]).toMatchObject({ kind: "link" });
  });

  it("starts a second block after a closed one for an item that follows the closing text", () => {
    const blocks = read(A, "", "text", B);
    expect(blocks.map((b) => b.items.map(verdictOf))).toEqual([[link("A", "a")], [link("B", "b")]]);
  });

  it("reads items on the later lines of a multi-line HTML comment as items (known limit)", () => {
    const blocks = read("<!--", A, "-->");
    // `<!--` is COMMENT and `-->` is TEXT: the item is read, and the text line continues it.
    expect(outline(blocks)).toEqual([[2, 3, [2]]]);
    expect(blocks[0]?.items[0]).toMatchObject({ reason: "multi-line", endLine: 3 });
  });
});

describe("marker change at depth 0 starts a new block (spec 2.13 List blocks)", () => {
  // The four marker kinds: each bullet character is its own kind, ordered items are one kind.
  const kinds: { name: string; marker: ListItem["marker"]; line: (n: string) => string }[] = [
    { name: "-", marker: "-", line: (n) => `- ${n}` },
    { name: "*", marker: "*", line: (n) => `* ${n}` },
    { name: "+", marker: "+", line: (n) => `+ ${n}` },
    { name: "ordered", marker: ".", line: (n) => `1. ${n}` },
  ];
  const pairs = kinds.flatMap((from) => kinds.map((to) => ({ from, to })));

  it("covers 16 ordered pairs of marker kinds", () => {
    expect(pairs).toHaveLength(16);
  });

  for (const { from, to } of pairs) {
    const label = `${from.name} then ${to.name}`;
    const same = from.name === to.name;

    it(`${label}: ${same ? "one block" : "two blocks"} when adjacent`, () => {
      const blocks = read(from.line("a"), to.line("b"));
      expect(outline(blocks)).toEqual(
        same
          ? [[1, 2, [1, 2]]]
          : [
              [1, 1, [1]],
              [2, 2, [2]],
            ],
      );
      expect(blocks.flatMap((b) => b.items).map((i) => i.marker)).toEqual([from.marker, to.marker]);
    });

    it(`${label}: ${same ? "one block" : "two blocks"} after a blank line`, () => {
      const blocks = read(from.line("a"), "", to.line("b"));
      expect(outline(blocks)).toEqual(
        same
          ? [[1, 3, [1, 3]]]
          : [
              [1, 1, [1]],
              [3, 3, [3]],
            ],
      );
    });

    it(`${label}: ${same ? "one block" : "two blocks"} after several blank and whitespace lines`, () => {
      const blocks = read(from.line("a"), "", " \t", "", to.line("b"));
      expect(outline(blocks)).toEqual(
        same
          ? [[1, 5, [1, 5]]]
          : [
              [1, 1, [1]],
              [5, 5, [5]],
            ],
      );
    });

    it(`${label}: the second item is a child, in the same block, when nested`, () => {
      const blocks = read(from.line("a"), `  ${to.line("b")}`);
      expect(outline(blocks)).toEqual([[1, 2, [1, 2]]]);
      expect(blocks[0]?.items[1]).toMatchObject({ marker: to.marker, depth: 1, parent: 0, indent: 2 });
    });

    it(`${label}: the second item is a child after a blank line, when nested`, () => {
      const blocks = read(from.line("a"), "", `  ${to.line("b")}`);
      expect(outline(blocks)).toEqual([[1, 3, [1, 3]]]);
      expect(blocks[0]?.items[1]).toMatchObject({ depth: 1, parent: 0 });
    });

    it(`${label}: the first item of a new block is at depth 0 with no parent`, () => {
      const blocks = read(from.line("a"), to.line("b"), `  ${to.line("c")}`);
      const second = same ? blocks[0]?.items[1] : blocks[1]?.items[0];
      const child = same ? blocks[0]?.items[2] : blocks[1]?.items[1];
      expect(second).toMatchObject({ depth: 0, parent: null, marker: to.marker });
      expect(child).toMatchObject({ depth: 1, parent: same ? 1 : 0, marker: to.marker });
    });

    it(`${label}: the same result for CRLF line ends`, () => {
      const lines = [from.line("[A](#a)"), "", to.line("[B](#b)")];
      expect(readText(lines.join("\r\n"))).toEqual(readText(lines.join("\n")));
    });
  }

  it("compares a top-level item with the FIRST item of its block, not with the previous one", () => {
    expect(outline(read("- a", "* b", "- c", "- d"))).toEqual([
      [1, 1, [1]],
      [2, 2, [2]],
      [3, 4, [3, 4]],
    ]);
    expect(outline(read("- a", "* b", "* c", "- d", "* e"))).toEqual([
      [1, 1, [1]],
      [2, 3, [2, 3]],
      [4, 4, [4]],
      [5, 5, [5]],
    ]);
  });

  it("does not split on a different ordinal: ordered items are one kind", () => {
    const blocks = read("1. a", "2. b", "10. c", "007. d");
    expect(outline(blocks)).toEqual([[1, 4, [1, 2, 3, 4]]]);
    expect(blocks[0]?.items.map((i) => i.ordinal)).toEqual([1, 2, 10, 7]);
  });

  it("keeps a nested marker change a child at any depth, and the block whole", () => {
    const blocks = read("- a", "  * b", "    + c", "      1. d", "        - e", "          * f");
    expect(outline(blocks)).toEqual([[1, 6, [1, 2, 3, 4, 5, 6]]]);
    expect(blocks[0]?.items.map((i) => [i.marker, i.depth, i.parent])).toEqual([
      ["-", 0, null],
      ["*", 1, 0],
      ["+", 2, 1],
      [".", 3, 2],
      ["-", 4, 3],
      ["*", 5, 4],
    ]);
  });

  it("keeps nested items of another marker as children after a top-level item of the first marker", () => {
    // The worked example of the spec: the ordered item is a child of A, one block.
    const blocks = read(A, "  1. [B](#b)", "- [C](#c)");
    expect(outline(blocks)).toEqual([[1, 3, [1, 2, 3]]]);
    expect(blocks[0]?.items.map((i) => [i.marker, i.depth, i.parent])).toEqual([
      ["-", 0, null],
      [".", 1, 0],
      ["-", 0, null],
    ]);
  });

  it("splits at a top-level item whose marker differs after nested items of the first marker", () => {
    const blocks = read("- a", "  * b", "    + c", "* d", "  - e");
    expect(outline(blocks)).toEqual([
      [1, 3, [1, 2, 3]],
      [4, 5, [4, 5]],
    ]);
    expect(blocks[1]?.items.map((i) => [i.marker, i.depth, i.parent])).toEqual([
      ["*", 0, null],
      ["-", 1, 0],
    ]);
  });

  it("restarts the nesting stack and the parent indexes in the new block", () => {
    const blocks = read("- a", "  - b", "    - c", "* d", "  * e", "    * f", "  * g");
    expect(outline(blocks)).toEqual([
      [1, 3, [1, 2, 3]],
      [4, 7, [4, 5, 6, 7]],
    ]);
    expect(blocks[1]?.items.map((i) => [i.depth, i.parent])).toEqual([
      [0, null],
      [1, 0],
      [2, 1],
      [1, 0],
    ]);
  });

  it("uses the first item of the new block as the reference for the next split", () => {
    expect(outline(read("- a", "* b", "  - c", "- d", "* e"))).toEqual([
      [1, 1, [1]],
      [2, 3, [2, 3]],
      [4, 4, [4]],
      [5, 5, [5]],
    ]);
  });

  it("closes the first block at the split: endLine, continuation and multi-line stay with their block", () => {
    const blocks = read("- a", "more", "* b", "more b", "+ c");
    expect(outline(blocks)).toEqual([
      [1, 2, [1]],
      [3, 4, [3]],
      [5, 5, [5]],
    ]);
    expect(blocks.map((b) => b.items[0])).toMatchObject([
      { kind: "not-link", reason: "multi-line", endLine: 2 },
      { kind: "not-link", reason: "multi-line", endLine: 4 },
      { kind: "not-link", reason: "no-link", endLine: 5 },
    ]);
  });

  it("does not split for a TEXT line, only the next item decides", () => {
    expect(outline(read("- a", "text", "- b"))).toEqual([[1, 3, [1, 3]]]);
  });

  it("gives every block of a split run its own link items", () => {
    const blocks = read(A, B, "* [C](#c)", "+ [D](#d)", "1. [E](#e)");
    expect(blocks.map((b) => b.items.map(verdictOf))).toEqual([[link("A", "a"), link("B", "b")], [link("C", "c")], [link("D", "d")], [link("E", "e")]]);
  });

  it("splits per the spec example: three lines, no indentation, three blocks", () => {
    expect(outline(read("- [A](#a)", "* [B](#b)", "1. [C](#c)"))).toEqual([
      [1, 1, [1]],
      [2, 2, [2]],
      [3, 3, [3]],
    ]);
  });

  describe("interplay with the nesting stack, columns and tabs", () => {
    const cases: {
      name: string;
      lines: string[];
      blocks: [number, number, number[]][];
      shape: [depth: number, parent: number | null][];
    }[] = [
      {
        name: "an item less indented than the first one is top level: another marker splits",
        lines: ["  - a", "* b"],
        blocks: [
          [1, 1, [1]],
          [2, 2, [2]],
        ],
        shape: [
          [0, null],
          [0, null],
        ],
      },
      {
        name: "an item less indented than the first one with the same marker stays in the block",
        lines: ["  - a", "- b"],
        blocks: [[1, 2, [1, 2]]],
        shape: [
          [0, null],
          [0, null],
        ],
      },
      {
        name: "a sibling at the first item's column with another marker splits",
        lines: ["  - a", "  * b"],
        blocks: [
          [1, 1, [1]],
          [2, 2, [2]],
        ],
        shape: [
          [0, null],
          [0, null],
        ],
      },
      {
        name: "one extra column makes a child: another marker stays",
        lines: ["  - a", "   * b"],
        blocks: [[1, 2, [1, 2]]],
        shape: [
          [0, null],
          [1, 0],
        ],
      },
      {
        name: "a tab after a first item of three columns makes a child (four columns)",
        lines: ["   - a", "\t* b"],
        blocks: [[1, 2, [1, 2]]],
        shape: [
          [0, null],
          [1, 0],
        ],
      },
      {
        name: "a tab as the child of an unindented first item stays in the block",
        lines: ["- a", "\t* b", "\t+ c"],
        blocks: [[1, 3, [1, 2, 3]]],
        shape: [
          [0, null],
          [1, 0],
          [1, 0],
        ],
      },
      {
        name: "two tabs (a skipped level) make a child of another marker",
        lines: ["- a", "\t\t* b"],
        blocks: [[1, 2, [1, 2]]],
        shape: [
          [0, null],
          [1, 0],
        ],
      },
      {
        name: "mixed spaces and a tab reaching four columns make a child",
        lines: ["- a", "  \t* b", " \t+ c"],
        blocks: [[1, 3, [1, 2, 3]]],
        shape: [
          [0, null],
          [1, 0],
          [1, 0],
        ],
      },
      {
        name: "a top-level item of another marker after tab-nested items splits",
        lines: ["- a", "\t* b", "* c"],
        blocks: [
          [1, 2, [1, 2]],
          [3, 3, [3]],
        ],
        shape: [
          [0, null],
          [1, 0],
          [0, null],
        ],
      },
      {
        name: "dedent to an in-between column is a child, so another marker stays",
        lines: ["- a", "      * b", "  + c"],
        blocks: [[1, 3, [1, 2, 3]]],
        shape: [
          [0, null],
          [1, 0],
          [1, 0],
        ],
      },
      {
        name: "dedent below the first item's column makes a top-level item that splits",
        lines: ["   - a", "  * b"],
        blocks: [
          [1, 1, [1]],
          [2, 2, [2]],
        ],
        shape: [
          [0, null],
          [0, null],
        ],
      },
      {
        name: "a sibling of a tab-nested child with another marker stays in the block",
        lines: ["- a", "\t* b", "    + c"],
        blocks: [[1, 3, [1, 2, 3]]],
        shape: [
          [0, null],
          [1, 0],
          [1, 0],
        ],
      },
      {
        name: "the new block's first item may be indented: its own column is the top level",
        lines: ["  - a", "  * b", "    + c", "* d"],
        blocks: [
          [1, 1, [1]],
          [2, 4, [2, 3, 4]],
        ],
        shape: [
          [0, null],
          [0, null],
          [1, 0],
          [0, null],
        ],
      },
      {
        name: "after a split, an item of the first block's marker splits again",
        lines: ["  - a", "  * b", "  - c"],
        blocks: [
          [1, 1, [1]],
          [2, 2, [2]],
          [3, 3, [3]],
        ],
        shape: [
          [0, null],
          [0, null],
          [0, null],
        ],
      },
      {
        name: "ordered nested under a bullet, then a top-level ordered item splits",
        lines: ["- a", "   1. b", "1. c"],
        blocks: [
          [1, 2, [1, 2]],
          [3, 3, [3]],
        ],
        shape: [
          [0, null],
          [1, 0],
          [0, null],
        ],
      },
      {
        name: "the same marker nested and top level is one block",
        lines: ["1. a", "   1. b", "2. c", "   * d"],
        blocks: [[1, 4, [1, 2, 3, 4]]],
        shape: [
          [0, null],
          [1, 0],
          [0, null],
          [1, 2],
        ],
      },
    ];
    for (const { name, lines, blocks, shape } of cases) {
      it(name, () => {
        const result = read(...lines);
        expect(outline(result)).toEqual(blocks);
        // `parent` is an index inside the item's own block.
        expect(result.flatMap((b) => b.items).map((i) => [i.depth, i.parent])).toEqual(shape);
      });
    }
  });
});

describe('empty anchor (spec 2.13: `(#)` is a LINK with anchor "")', () => {
  it("reads `[🚀](#)` as a link with text 🚀 and an empty anchor", () => {
    expect(only("- [🚀](#)")).toEqual({
      kind: "link",
      text: "🚀",
      anchor: "",
      line: 1,
      endLine: 1,
      column: 1,
      marker: "-",
      ordinal: null,
      indent: 0,
      depth: 0,
      parent: null,
      raw: "[🚀](#)",
    });
  });

  const notLinks: [string, NotLinkReason][] = [
    ["- see [A](#)", "surrounding-text"],
    ["- [A](#) x", "surrounding-text"],
    ["- [A](#) [B](#)", "multiple-links"],
    ["- [A](#) [B](#b)", "multiple-links"],
    ['- [A](# "t")', "unsupported-link"],
    ["- [A](# )", "unsupported-link"],
    ["- [A](<#>)", "unsupported-link"],
    ["- [A]( #)", "unsupported-link"],
    ["- ![A](#)", "image"],
    ["- [ ] [A](#)", "task-box"],
    ["- [A]()", "unsupported-link"],
    ["- [A](x)", "external-target"],
  ];
  for (const [line, reason] of notLinks) {
    it(`reads ${JSON.stringify(line)} as not-link ${reason}`, () => {
      expect(itemsOf(line).map(verdictOf)).toEqual([notLink(reason)]);
    });
  }

  it("keeps an empty-anchor item multi-line when a continuation follows", () => {
    expect(only("- [A](#)", "more")).toMatchObject({ kind: "not-link", reason: "multi-line" });
  });

  it("reads empty anchors in a nested list with the same nesting rules", () => {
    const blocks = read("- [A](#)", "  - [B](#)", "- [C](#c)");
    expect(blocks[0]?.items.map((i) => [i.kind, i.depth, "anchor" in i ? i.anchor : null])).toEqual([
      ["link", 0, ""],
      ["link", 1, ""],
      ["link", 0, "c"],
    ]);
  });
});

describe("balanced parentheses in the link target (spec 2.13 Item content)", () => {
  const cases: { line: string; expected: Verdict; note: string }[] = [
    { line: "- [A](#foo-(bar))", expected: link("A", "foo-(bar)"), note: "balanced pair" },
    { line: "- [A](#(a(b)c))", expected: link("A", "(a(b)c)"), note: "balanced nested" },
    { line: "- [A](#a(b)(c))", expected: link("A", "a(b)(c)"), note: "two balanced pairs" },
    { line: "- [A](#())", expected: link("A", "()"), note: "empty balanced pair" },
    { line: "- [A](#a(b)", expected: notLink("unsupported-link"), note: "unclosed (" },
    { line: "- [A](#a(b(c))", expected: notLink("unsupported-link"), note: "unclosed outer (" },
    { line: "- [A](#a((b)", expected: notLink("unsupported-link"), note: "unclosed inner (" },
    { line: "- [A](#(", expected: notLink("unsupported-link"), note: "lone ( and no )" },
    { line: "- [A](#a)b)", expected: notLink("surrounding-text"), note: "extra ) ends the link, rest is text" },
    { line: "- [A](#a))", expected: notLink("surrounding-text"), note: "extra ) at the end" },
    { line: "- [A](#a(b)))", expected: notLink("surrounding-text"), note: "balanced then an extra )" },
    { line: "- [A](#a)(b)", expected: notLink("surrounding-text"), note: "text in parentheses after the link" },
    { line: "- [A](#a) (b)", expected: notLink("surrounding-text"), note: "spaced text in parentheses after" },
    { line: "- (x) [A](#a)", expected: notLink("surrounding-text"), note: "text in parentheses before" },
    { line: "- [A](#a(b)c", expected: notLink("unsupported-link"), note: "unclosed ( then text" },
    { line: "- [A](#a(b) c)", expected: notLink("unsupported-link"), note: "space inside the target" },
    { line: "- [A](#a (b))", expected: notLink("unsupported-link"), note: "space before the pair" },
    { line: "- [E]()", expected: notLink("unsupported-link"), note: "empty target stays unsupported" },
    { line: "- [A](a(b))", expected: notLink("external-target"), note: "balanced external target" },
    { line: "- [A](a(b)", expected: notLink("unsupported-link"), note: "unclosed ( in an external target" },
    { line: "- [A](#a) `)`", expected: notLink("surrounding-text"), note: "code span after the link" },
    { line: "- [A](#a) `(`", expected: notLink("surrounding-text"), note: "code span with ( after the link" },
    { line: "- [A](#a(`)`", expected: notLink("unsupported-link"), note: "unclosed ( before a backtick run" },
    { line: "- [`)`](#a)", expected: link("`)`", "a"), note: "code span with ) in the text" },
    { line: "- [`(`](#a)", expected: link("`(`", "a"), note: "code span with ( in the text" },
    { line: "- [`](#a)`](#b)", expected: link("`](#a)`", "b"), note: "code span with a whole link in the text" },
    { line: "- [a\\)](#b)", expected: link("a\\)", "b"), note: "escaped ) in the text" },
    { line: "- [a\\(](#b)", expected: link("a\\(", "b"), note: "escaped ( in the text" },
    { line: "- [A](#a\\)", expected: notLink("unsupported-link"), note: "backslash is not a target character" },
    { line: "- [A](#a\\(b))", expected: notLink("unsupported-link"), note: "escaped ( in the target" },
    { line: "- `[A](#a(b)`", expected: notLink("unsupported-link"), note: "raw holds ]( inside a code span" },
  ];
  for (const { line, expected, note } of cases) {
    it(`${JSON.stringify(line)} (${note}) is ${JSON.stringify(expected)}`, () => {
      expect(itemsOf(line).map(verdictOf)).toEqual([expected]);
    });
  }

  it("keeps the balanced anchor as written, without decoding or folding", () => {
    expect(only("- [A](#Foo-(Bar%20x))")).toMatchObject({
      kind: "link",
      anchor: "Foo-(Bar%20x)",
      raw: "[A](#Foo-(Bar%20x))",
    });
  });

  it("reads balanced links in nested ordered and bullet items", () => {
    const blocks = read("1. [A](#a-(b))", "   - [B](#b-(c(d)))", "2. [C](#c)");
    expect(blocks).toHaveLength(1);
    expect(blocks[0]?.items.map(verdictOf)).toEqual([link("A", "a-(b)"), link("B", "b-(c(d))"), link("C", "c")]);
  });

  it("gives the same result for CRLF line ends", () => {
    const lines = ["- [A](#foo-(bar))", "- [B](#a(b)", "- [C](#a)b)", "- [D](#)", "* [E](#e)"];
    expect(readText(lines.join("\r\n"))).toEqual(readText(lines.join("\n")));
    expect(readText(`${lines.join("\r\n")}\r\n`)).toEqual(readText(`${lines.join("\n")}\n`));
  });
});

describe("thematic breaks, quotes and comments are not items", () => {
  const breaks = ["***", "---", "___", "* * *", "- - -", "_ _ _", "* * * * *", "*  *  *", "-\t-\t-", "- - - ", "   - - -", "   * * *", "  ***  "];
  for (const line of breaks) {
    it(`reads ${JSON.stringify(line)} as a thematic break, not an item`, () => {
      expect(read(A, line)).toEqual([{ startLine: 1, endLine: 1, items: [expect.anything()] }]);
      expect(only(A, line)).toMatchObject({ kind: "link" });
      expect(read("text", "", line)).toEqual([]);
    });
  }

  it("reads `    - - -` (four columns) as an item with raw `- -`", () => {
    const items = itemsOf(A, "    - - -");
    expect(items).toHaveLength(2);
    expect(items[1]).toMatchObject({
      kind: "not-link",
      reason: "no-link",
      marker: "-",
      raw: "- -",
      indent: 4,
      column: 5,
      depth: 1,
      parent: 0,
    });
    expect(itemsOf(A, "\t- - -")[1]).toMatchObject({ raw: "- -", indent: 4, column: 2 });
    expect(itemsOf(A, "    * * *")[1]).toMatchObject({ marker: "*", raw: "* *" });
  });

  it("reads `- -` and `- * -` and `+ + +` as items (not a thematic break)", () => {
    expect(only("- -")).toMatchObject({ marker: "-", raw: "-" });
    expect(only("- * -")).toMatchObject({ marker: "-", raw: "* -" });
    expect(only("+ + +")).toMatchObject({ marker: "+", raw: "+ +" });
    expect(only("* - *")).toMatchObject({ marker: "*", raw: "- *" });
  });

  const quoted = ["> - [A](#a)", ">- [A](#a)", "   > - [A](#a)", ">", "> > 1. [A](#a)"];
  for (const line of quoted) {
    it(`does not read the quote line ${JSON.stringify(line)}`, () => {
      expect(read(line)).toEqual([]);
      expect(outline(read(line, B))).toEqual([[2, 2, [2]]]);
    });
  }

  it("does not read a list-looking comment line", () => {
    expect(read("<!-- - [A](#a) -->")).toEqual([]);
    expect(read("   <!-- - [A](#a)")).toEqual([]);
  });
});

describe("fenced code blocks are not read", () => {
  const cases: { name: string; lines: string[]; blocks: [number, number, number[]][] }[] = [
    { name: "backtick fence", lines: ["```", A, "```"], blocks: [] },
    { name: "tilde fence", lines: ["~~~", A, "~~~"], blocks: [] },
    { name: "fence with an info string", lines: ["```md", A, "1. x", "```"], blocks: [] },
    { name: "unclosed fence runs to the end", lines: ["```", A, B], blocks: [] },
    { name: "unclosed tilde fence", lines: ["~~~", A], blocks: [] },
    {
      name: "a tilde line does not close a backtick fence",
      lines: ["```", "~~~", A, "```"],
      blocks: [],
    },
    {
      name: "a backtick line does not close a tilde fence",
      lines: ["~~~", "```", A, "~~~"],
      blocks: [],
    },
    {
      name: "a longer fence needs an equal or longer closing",
      lines: ["````", "```", A, "````"],
      blocks: [],
    },
    { name: "fence indented by three spaces", lines: ["   ```", A, "   ```"], blocks: [] },
    {
      name: "a list after a closed fence is read",
      lines: ["```", A, "```", B],
      blocks: [[4, 4, [4]]],
    },
    {
      name: "a list before and after a fence",
      lines: [A, "```", "x", "```", B],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
    {
      name: "a list after a tilde fence with blank lines",
      lines: ["~~~", A, "~~~", "", B],
      blocks: [[5, 5, [5]]],
    },
    {
      name: "a four-space ``` line is not a fence: the list after it is read",
      lines: ["    ```", A],
      blocks: [[2, 2, [2]]],
    },
    {
      name: "fence content that looks like headings, quotes and breaks",
      lines: ["```", "# H", "> q", "---", "* * *", A, "```", B],
      blocks: [[8, 8, [8]]],
    },
    {
      name: "a fence between two items splits them even when the content is blank",
      lines: [A, "```", "", "```", B],
      blocks: [
        [1, 1, [1]],
        [5, 5, [5]],
      ],
    },
  ];
  for (const { name, lines, blocks } of cases) {
    it(name, () => {
      expect(outline(read(...lines))).toEqual(blocks);
    });
  }
});

describe("line ends, final line and trailing blanks", () => {
  const documents: Record<string, string[]> = {
    links: ["# T", "", A, "  - [B](#b)", "", "- [C](#c)"],
    mixed: ["---", "title: x", "---", "# T", "", "- [x]", "- see [A](#a)", "  more", "", "1. one", "2. two  \t", "", "```", "- hidden", "```", "- [E](#e)  ", "\t- [F](#f)"],
    "no list": ["# T", "", "text"],
    "break and quote": [A, "* * *", "> q", B, "<!-- c -->", "- [C](#c)"],
  };
  for (const [name, lines] of Object.entries(documents)) {
    it(`gives the same result for CRLF, CR and LF line ends (${name})`, () => {
      const lf = lines.join("\n");
      const expected = readText(lf);
      expect(readText(lines.join("\r\n"))).toEqual(expected);
      expect(readText(lines.join("\r"))).toEqual(expected);
      expect(readText(`\uFEFF${lf}`)).toEqual(expected);
      expect(readText(`${lines.join("\r\n")}\r\n`)).toEqual(readText(`${lf}\n`));
      for (const item of expected.flatMap((b) => b.items)) expect(item.raw).not.toContain("\r");
    });
  }

  it("never holds a CR in raw for a CRLF item", () => {
    const items = readText("- [A](#a)\r\n- text\r\n- [x]\r\n- a [x]\r\n").flatMap((b) => b.items);
    expect(items.map((i) => i.raw)).toEqual(["[A](#a)", "text", "[x]", "a [x]"]);
  });

  const lastLines = ["- [A](#a)", "1. [A](#a)", "- [x]", "- [ ]", "- a [x]", "- [A](#a) [x]", "- ", "-\t", "- [A](#a)  ", "  - a", "- a", "- <a ", "- <a href=x>", "- [A][r]"];
  for (const last of lastLines) {
    it(`reads a last item ${JSON.stringify(last)} with no final LF like the same item with one`, () => {
      const expected = readText(`- first\n${last}\n`);
      expect(readText(`- first\n${last}`)).toEqual(expected);
      expect(readText(`- first\n${last}\n\n`)).toEqual(expected);
      expect(readText(last)).toEqual(readText(`${last}\n`));
      expect(outline(readText(last))).toEqual([[1, 1, [1]]]);
    });
  }

  const blanks: [string, string][] = [
    ["- [A](#a)   ", "[A](#a)"],
    ["- [A](#a)\t\t", "[A](#a)"],
    ["- text \t ", "text"],
    ["- a  b  ", "a  b"],
    ["-   spaced out", "spaced out"],
    ["-\t\ttab then text\t", "tab then text"],
    ["- [x] \t", "[x]"],
    ["- <a href=x> ", "<a href=x>"],
    ["- a\u00a0", "a\u00a0"],
    ["1.    [A](#a)  ", "[A](#a)"],
  ];
  for (const [line, raw] of blanks) {
    it(`takes raw ${JSON.stringify(raw)} from ${JSON.stringify(line)} (blanks after the marker and at the end are removed)`, () => {
      expect(only(line).raw).toBe(raw);
    });
  }

  it("returns no block for empty input, blank lines only, or no list", () => {
    expect(readText("")).toEqual([]);
    expect(readText("\n")).toEqual([]);
    expect(readText("\n\n\n")).toEqual([]);
    expect(readText(" \t \n\t\n   ")).toEqual([]);
    expect(readText("plain text")).toEqual([]);
    expect(readListBlocks([])).toEqual([]);
  });
});

describe("the reader never throws", () => {
  const junk: [string, string][] = [
    ["NUL", "\u0000"],
    ["NUL before a marker", "\u0000- a"],
    ["NUL in an item", "- \u0000[A](#a)\u0000"],
    ["NUL after the link", "- [A](#a)\u0000"],
    ["control characters", "- a\u0001\u0002\u001b\u007f"],
    ["vertical tab and form feed", "- a\u000bb\u000cc"],
    ["noncharacters", "- \uFFFE\uFFFF"],
    ["lone surrogates", "- \ud800 \udc00x"],
    ["line and paragraph separators", "- a\u2028b\u2029c"],
    ["astral characters", "- [😀](#😀)"],
    ["zero width and no-break space", "-\u200b[A](#a)\u00a0"],
    ["only markers", "- - - - -"],
    ["only brackets", "- [[[[]]]]((()))"],
    ["backticks", "- ```` ` `` ```"],
    ["backslashes", "- \\\\\\\\\\"],
    ["a trailing backslash", "- [A](#a)\\"],
    ["an unterminated link", "- [A](#a"],
    ["an unterminated code span", "- [`A](#a)"],
    ["a lone bang and angle", "- ! < > <a"],
  ];
  for (const [name, text] of junk) {
    it(`reads ${name} without throwing`, () => {
      expect(() => readText(text)).not.toThrow();
      expectWellFormed(readText(text));
      expectWellFormed(readText(`# H\n\n${text}\n\n${text}`));
    });
  }

  it("reads a very long item line", () => {
    const text = "x".repeat(20000);
    const item = only(`- [${text}](#a)`);
    expect(item).toMatchObject({ kind: "link", anchor: "a" });
    expect(item.kind === "link" ? item.text.length : -1).toBe(20000);
    expect(only(`- ${text}`)).toMatchObject({ kind: "not-link", reason: "no-link" });
    expect(only(`- [A](#${text})`)).toMatchObject({ kind: "link", anchor: text });
  });

  it("reads very long runs of brackets, backticks and links", () => {
    for (const unit of ["[", "]", "`", "\\", "(", ")", "[a](#", "![", "<a ", "[ ]"]) {
      const blocks = readText(`- ${unit.repeat(3000)}\n- ${unit.repeat(3000)}`);
      expectWellFormed(blocks);
      expect(blocks).toHaveLength(1);
    }
  });

  it("reads a deep nesting of many items", () => {
    const lines = Array.from({ length: 300 }, (_unused, index) => `${" ".repeat(index)}- [a](#a)`);
    const [block] = read(...lines);
    expect(block?.items).toHaveLength(300);
    expect(block?.items[299]).toMatchObject({ depth: 299, parent: 298, indent: 299 });
  });

  it("reads a long list", () => {
    const lines = Array.from({ length: 3000 }, (_unused, index) => `- [i${index}](#i${index})`);
    const [block] = read(...lines);
    expect(block?.items).toHaveLength(3000);
    expect(block?.endLine).toBe(3000);
  });
});

describe("bounded pseudo-random robustness", () => {
  const alphabet = [..."[]()#-*+1.<>!`", " ", "\t", "x", "X", "a"];
  const indents = ["", "", " ", "  ", "   ", "\t", "    ", " \t"];
  const markers = ["- ", "* ", "+ ", "1. ", "11. ", "-", "1.", "", ""];

  /** Mulberry32: a small deterministic generator, so a failure is reproducible. */
  function generator(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function documentOf(seed: number, lineCount: number): string[] {
    const next = generator(seed);
    const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T;
    return Array.from({ length: lineCount }, () => {
      const length = Math.floor(next() * 16);
      let body = "";
      for (let index = 0; index < length; index += 1) body += pick(alphabet);
      return next() < 0.15 ? body : `${pick(indents)}${pick(markers)}${body}`;
    });
  }

  for (const seed of [1, 2, 3, 20260511, 987654321]) {
    it(`reads 300 random lines (seed ${seed}) into well-formed blocks, the same for CRLF`, () => {
      const lines = documentOf(seed, 300);
      const blocks = readText(lines.join("\n"));
      expectWellFormed(blocks);
      expect(readText(lines.join("\r\n"))).toEqual(blocks);
      expect(readText(`${lines.join("\n")}\n`)).toEqual(blocks);
    });

    it(`reads 300 random link-shaped lines with parentheses (seed ${seed}) into well-formed blocks`, () => {
      const next = generator(seed + 2000);
      const pick = <T>(items: readonly T[]): T => items[Math.floor(next() * items.length)] as T;
      const targetChars = ["(", ")", "(", ")", "a", "#", "a", " "];
      const lines = Array.from({ length: 300 }, () => {
        const length = Math.floor(next() * 8);
        let target = "";
        for (let index = 0; index < length; index += 1) target += pick(targetChars);
        const tail = pick(["", "", "", " x", ")", " [b](#b)", "  \t"]);
        return `${pick(indents)}${pick(["- ", "- ", "* ", "+ ", "1. "])}[a](#${target})${tail}`;
      });
      const blocks = readText(lines.join("\n"));
      expectWellFormed(blocks);
      expect(readText(lines.join("\r\n"))).toEqual(blocks);
      // Every item of the document is read: items fall into blocks, none is dropped or doubled
      // (first items of 4+ columns outside a block are TEXT, so count only what a block holds).
      const items = blocks.flatMap((b) => b.items);
      expect(items.length).toBeGreaterThan(0);
      expect(new Set(items.map((i) => i.line)).size).toBe(items.length);
    });

    it(`reads 300 random single-item documents (seed ${seed}) without throwing`, () => {
      const lines = documentOf(seed + 1000, 300);
      for (const line of lines) {
        expectWellFormed(readText(`- ${line}`));
        expectWellFormed(readText(`- first\n- ${line}\n  - ${line}\n${line}`));
      }
    });
  }
});

describe("thematic-break lexing keeps the ordinary body AST unchanged", () => {
  const kinds = (...lines: string[]): string[] => parseDocument(lines.join("\n")).body.map((b) => b.kind);

  it("keeps a `* * *` line as body kind text", () => {
    const body = parseDocument("# T\n* * *\n").body;
    expect(body).toMatchObject([
      { kind: "heading", line: 1 },
      { kind: "text", line: 2, raw: "* * *" },
    ]);
  });

  for (const line of ["* * *", "- - -", "_ _ _", "*  *  *", "* * * * *", "-\t-\t-", "***", "---"]) {
    it(`keeps ${JSON.stringify(line)} out of the list-item kind`, () => {
      expect(kinds("text", line)).toEqual(["text", "text"]);
    });
  }

  it("lexes `1)` and ten or more digits as text, not list items (spec 2.13 points 1 and 2)", () => {
    expect(kinds("text", "1) a", "1234567890. a", "10000000000. a")).toEqual(["text", "text", "text", "text"]);
  });

  it("keeps ordinary lines in their kinds", () => {
    expect(kinds("# T", "", "- a", "* b", "+ c", "1. d", "123456789. e", "  - f", "\t- g", "| a | b |", "<!-- c -->", "plain")).toEqual([
      "heading",
      "blank",
      "list-item",
      "list-item",
      "list-item",
      "list-item",
      "list-item",
      "list-item",
      "list-item",
      "table-row",
      "html-comment",
      "text",
    ]);
  });
});

// ---------------------------------------------------------------------------
// Invariants of every result, from spec 2.13 "Shape of the result" and "Nesting".
// ---------------------------------------------------------------------------

const MARKERS: ReadonlySet<string> = new Set(["-", "*", "+", "."]);
const REASONS: ReadonlySet<string> = new Set(NOT_LINK_REASONS);
const BLANKS: ReadonlySet<string> = new Set([" ", "\t"]);
// Anchor characters of spec 2.13: parentheses are allowed when balanced (checked apart).
const ANCHOR_FORBIDDEN = [" ", "\t", "<", ">", "\\"];

/** True when every `(` of `text` is closed by a later `)` and no `)` closes nothing. */
function balanced(text: string): boolean {
  let open = 0;
  for (const char of text) {
    if (char === "(") open += 1;
    else if (char === ")") {
      open -= 1;
      if (open < 0) return false;
    }
  }
  return open === 0;
}

function expectWellFormed(blocks: readonly ListBlock[]): void {
  let previousEnd = 0;
  for (const block of blocks) {
    expect(block.startLine).toBeGreaterThan(previousEnd);
    expect(block.endLine).toBeGreaterThanOrEqual(block.startLine);
    expect(block.items.length).toBeGreaterThan(0);
    const [first] = block.items;
    expect(first).toMatchObject({ line: block.startLine, depth: 0, parent: null });
    expect(first?.indent).toBeLessThanOrEqual(3);
    expect(block.items.at(-1)?.endLine).toBe(block.endLine);
    // A block never mixes top-level marker kinds (spec 2.13 List blocks): a depth-0 item with
    // another marker than the first item starts a new block.
    for (const item of block.items) {
      if (item.depth === 0) expect(item.marker).toBe(first?.marker);
    }
    let previousItemEnd = block.startLine - 1;
    block.items.forEach((item, index) => {
      expect(item.line).toBeGreaterThan(previousItemEnd);
      expect(item.endLine).toBeGreaterThanOrEqual(item.line);
      previousItemEnd = item.endLine;
      expect(["link", "not-link"]).toContain(item.kind);
      expect(MARKERS.has(item.marker)).toBe(true);
      if (item.marker === ".") {
        expect(Number.isInteger(item.ordinal)).toBe(true);
        expect(item.ordinal).toBeGreaterThanOrEqual(0);
        expect(item.ordinal).toBeLessThanOrEqual(999999999);
      } else {
        expect(item.ordinal).toBeNull();
      }
      expect(item.column).toBeGreaterThanOrEqual(1);
      expect(item.indent).toBeGreaterThanOrEqual(item.column - 1);
      // Nesting: the parent is the nearest earlier item with a smaller indentation.
      let parent: number | null = null;
      for (let earlier = index - 1; earlier >= 0 && parent === null; earlier -= 1) {
        if ((block.items[earlier]?.indent ?? Number.POSITIVE_INFINITY) < item.indent) {
          parent = earlier;
        }
      }
      expect(item.parent).toBe(parent);
      expect(item.depth).toBe(parent === null ? 0 : (block.items[parent]?.depth ?? -2) + 1);
      // raw: no CR, no blank at either end.
      expect(item.raw).not.toContain("\r");
      expect(BLANKS.has(item.raw.charAt(0))).toBe(false);
      expect(BLANKS.has(item.raw.charAt(item.raw.length - 1))).toBe(false);
      if (item.kind === "link") {
        expect(item).not.toHaveProperty("reason");
        expect(item.endLine).toBe(item.line);
        // The anchor may be empty (`[x](#)`) and holds balanced parentheses only.
        for (const forbidden of ANCHOR_FORBIDDEN) expect(item.anchor).not.toContain(forbidden);
        expect(balanced(item.anchor)).toBe(true);
        expect(item.raw).toBe(`[${item.text}](#${item.anchor})`);
      } else {
        expect(REASONS.has(item.reason)).toBe(true);
        expect(item.reason === "multi-line").toBe(item.endLine > item.line);
      }
    });
    previousEnd = block.endLine;
  }
}
