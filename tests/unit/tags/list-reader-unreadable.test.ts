import { describe, expect, it, vi } from "vitest";
import { MdTemplateLexer } from "../../../src/generated/MdTemplateLexer.js";
import { NOT_LINK_REASONS } from "../../../src/tags/ast.js";
import { readListBlocks } from "../../../src/tags/list-reader.js";
import { parseDocument } from "../../../src/tags/parser.js";

// The `unreadable` reason (spec 2.13, reason 2): "the reader grammar reported a syntax error on
// the item line ... the reader fails closed instead of reading a recovered tree". The grammar
// accepts every line of real input, so no document can reach this path. The recognizer factory
// is wrapped here to report a syntax event for the item-reader parse (lexer mode LIST_LINE) of
// every source that contains the word BAD; the parse tree itself stays valid, so a reader that
// used the tree instead of failing closed would return a LINK and fail these tests. Stage 1
// (`parseDocument`, other lexer modes) is untouched.

vi.mock("../../../src/tags/listeners.js", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../src/tags/listeners.js")>();
  return {
    ...actual,
    createRecognizers: (...args: Parameters<typeof actual.createRecognizers>) => {
      const recognizers = actual.createRecognizers(...args);
      const [source, mode] = args;
      if (mode === MdTemplateLexer.LIST_LINE && source.includes("BAD")) {
        Object.defineProperty(recognizers.log, "isEmpty", { get: () => false });
      }
      return recognizers;
    },
  };
});

const read = (...lines: string[]) => readListBlocks(parseDocument(lines.join("\n")).body);

describe("unreadable items (fail closed)", () => {
  it("is one of the NotLinkReasons", () => {
    expect(NOT_LINK_REASONS).toContain("unreadable");
  });

  it("reads an item line with a syntax error as NOT-LINK unreadable, not as the link it looks like", () => {
    const blocks = read("- [A](#a)", "- [BAD](#b)", "- [C](#c)");
    expect(blocks).toHaveLength(1);
    expect(blocks[0]).toMatchObject({ startLine: 1, endLine: 3 });
    expect(blocks[0]?.items).toMatchObject([
      { kind: "link", text: "A", anchor: "a" },
      { kind: "not-link", reason: "unreadable", line: 2, endLine: 2, raw: "[BAD](#b)" },
      { kind: "link", text: "C", anchor: "c" },
    ]);
  });

  it("keeps the raw text of the line, marker data and nesting of an unreadable item", () => {
    const blocks = read("- a", "  3.\t  BAD x [A](#a)  \t", "- c");
    expect(blocks[0]?.items).toMatchObject([
      { kind: "not-link", reason: "no-link", depth: 0 },
      {
        kind: "not-link",
        reason: "unreadable",
        line: 2,
        column: 3,
        marker: ".",
        ordinal: 3,
        indent: 2,
        depth: 1,
        parent: 0,
        raw: "BAD x [A](#a)",
      },
      { kind: "not-link", reason: "no-link", depth: 0, parent: null },
    ]);
  });

  it("reads a lone unreadable item, at any bullet marker", () => {
    for (const marker of ["-", "*", "+"]) {
      const items = read(`${marker} BAD`).flatMap((b) => b.items);
      expect(items).toMatchObject([{ kind: "not-link", reason: "unreadable", marker, raw: "BAD" }]);
    }
  });

  it("lets multi-line win over unreadable (reason order)", () => {
    const items = read("- [BAD](#a)", "more").flatMap((b) => b.items);
    expect(items).toMatchObject([{ kind: "not-link", reason: "multi-line", endLine: 2 }]);
  });

  it("leaves the lines around an unreadable item unchanged", () => {
    const blocks = read("# H", "", "- [A](#a)", "", "- BAD", "", "text", "- [B](#b)");
    expect(blocks.map((b) => [b.startLine, b.endLine])).toEqual([
      [3, 5],
      [8, 8],
    ]);
  });
});
