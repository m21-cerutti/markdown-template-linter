/**
 * Epic B, phase B3: the binding of a next-block tag comment (`<!-- [content:table] -->`) to the
 * block that follows it, asserted on `analyzeDocument(...).document.commentTags` (the AST), not
 * through the linter. Subject: `bindNext` in src/tags/parser.ts (PLAN content-tags-refactor,
 * assumptions 8, 9, 10).
 *
 * Lines: the frontmatter takes lines 1-3, line 4 is blank, the body starts at line 5.
 */
import { describe, expect, it } from "vitest";
import type { CommentTag } from "../../../src/tags/ast.js";
import { analyzeDocument } from "../../../src/tags/parser.js";

const HEAD = '---\ntitle: "x"\n---\n\n';

/** The tag comments of a document; fails when the document did not parse. */
function tagsOf(body: string): readonly CommentTag[] {
  const { document } = analyzeDocument(`${HEAD}${body}`);
  if (document === null) throw new Error("document did not parse");
  return document.commentTags;
}

describe("comment tag binding: the block it binds to", () => {
  it("binds to a table: the run of table rows", () => {
    const [entry, ...rest] = tagsOf("<!-- [content:table] -->\n| a | b |\n|---|---|\n| 1 | 2 |\n");
    expect(rest).toEqual([]);
    expect(entry?.tag.check).toBe("table");
    expect(entry?.tag.position.line).toBe(5);
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "table", line: 6, endLine: 8 } });
  });

  it("binds to a list: the run of list-item lines", () => {
    const [entry] = tagsOf("<!-- [content:list] -->\n- a\n- b\n- c\n");
    expect(entry?.tag.check).toBe("list");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine: 8 } });
  });

  it("binds to a paragraph: the run of text lines", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\nsome text\nmore text\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "paragraph", line: 6, endLine: 7 } });
  });

  it("binds to a fence as kind fence with the WHOLE fence range", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\n```\ncode\nmore\n```\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "fence", line: 6, endLine: 9 } });
  });

  it("a run stops at a block of another kind", () => {
    const [entry] = tagsOf("<!-- [content:list] -->\n- a\n- b\ntext\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine: 7 } });
  });

  it("a blank line ends the run", () => {
    const [entry] = tagsOf("<!-- [content:list] -->\n- a\n\n- b\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine: 6 } });
  });
});

describe("comment tag binding: what is skipped, what is not recorded", () => {
  it("blank lines between the comment and the block are skipped", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\n\n\n| a |\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "table", line: 8, endLine: 8 } });
  });

  it("no blank line is needed: the block can follow on the next line", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\n| a |\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "table", line: 6, endLine: 6 } });
  });

  it("two consecutive tag comments stack on the same block", () => {
    const entries = tagsOf("<!-- [content:table] -->\n<!-- [content:list] -->\n\n| a |\n");
    expect(entries.map((entry) => entry.tag.check)).toEqual(["table", "list"]);
    expect(entries.map((entry) => entry.tag.position.line)).toEqual([5, 6]);
    const block = { kind: "table", line: 8, endLine: 8 };
    expect(entries.map((entry) => entry.binding)).toEqual([
      { state: "bound", block },
      { state: "bound", block },
    ]);
  });

  it("a prose comment between the tag comment and its block is transparent", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\n<!-- some note -->\n| a |\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "table", line: 7, endLine: 7 } });
  });

  it("an `md-template-lint` directive comment between the tag comment and its block is transparent", () => {
    const entries = tagsOf("<!-- [content:table] -->\n<!-- md-template-lint disable MDTLE-C201 -->\n| a |\n");
    expect(entries).toHaveLength(1);
    expect(entries[0]?.binding).toEqual({ state: "bound", block: { kind: "table", line: 7, endLine: 7 } });
  });

  it("a tag comment INSIDE a fence is not recorded, and a fence is never bound into", () => {
    const entries = tagsOf("```\n<!-- [content:table] -->\n| a |\n```\n");
    expect(entries).toEqual([]);
  });

  it("a tag comment right before a fence binds to the fence, not to what is inside it", () => {
    const entries = tagsOf("<!-- [content:table] -->\n```\n<!-- [content:list] -->\n| a |\n```\n");
    expect(entries).toHaveLength(1);
    expect(entries[0]?.binding).toEqual({ state: "bound", block: { kind: "fence", line: 6, endLine: 9 } });
  });
});

/**
 * The block kind comes from the shared line classifier (src/tags/line-kind.ts, the one the table and list
 * rules use), not from the lexer: `N)` markers, any decimal digit, long ordinals and Unicode whitespace
 * bind as a list or a table. Code points are built, so this file stays ASCII.
 */
describe("comment tag binding: block kinds follow the shared line classifier", () => {
  const ARABIC_ONE = String.fromCodePoint(0x661);
  const IDEOGRAPHIC_SPACE = String.fromCodePoint(0x3000);
  const NO_BREAK_SPACE = String.fromCodePoint(0xa0);

  it.each([
    ["a `1)` marker", "1) Step one.\n", 6],
    ["an Arabic-Indic digit ordinal", `${ARABIC_ONE}. item\n`, 6],
    ["a 10-digit ordinal", "1234567890. item\n", 6],
    ["an ideographic space after the marker", `-${IDEOGRAPHIC_SPACE}item\n`, 6],
    ["a Unicode-space indent", `${IDEOGRAPHIC_SPACE}* item\n`, 6],
  ])("binds as a list: %s", (_label, block, endLine) => {
    const [entry] = tagsOf(`<!-- [content:list] -->\n${block}`);
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine } });
  });

  it("a run of `1)` items is one list", () => {
    const [entry] = tagsOf("<!-- [content:list] -->\n1) one\n2) two\n");
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine: 7 } });
  });

  it("binds as a table: Unicode-space padding around the row", () => {
    const [entry] = tagsOf(`<!-- [content:table] -->\n${IDEOGRAPHIC_SPACE}| a |${IDEOGRAPHIC_SPACE}\n`);
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "table", line: 6, endLine: 6 } });
  });

  it("a line of only Unicode whitespace is blank: skipped between the comment and its block", () => {
    const [entry] = tagsOf(`<!-- [content:list] -->\n${NO_BREAK_SPACE}\n${IDEOGRAPHIC_SPACE}\n1) one\n`);
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 8, endLine: 8 } });
  });

  it("a Unicode-whitespace-only line ends a run like a blank line", () => {
    const [entry] = tagsOf(`<!-- [content:list] -->\n- a\n${NO_BREAK_SPACE}\n- b\n`);
    expect(entry?.binding).toEqual({ state: "bound", block: { kind: "list", line: 6, endLine: 6 } });
  });

  it("a marker with no text or no following space is not a list item: a paragraph", () => {
    expect((tagsOf("<!-- [content:list] -->\n1)\n")[0]?.binding as { block: { kind: string } }).block.kind).toBe("paragraph");
    expect((tagsOf("<!-- [content:list] -->\n-item\n")[0]?.binding as { block: { kind: string } }).block.kind).toBe("paragraph");
  });
});

describe("comment tag binding: dangling", () => {
  it("dangling before a heading", () => {
    const [entry] = tagsOf("<!-- [content:table] -->\n\n## Next\n");
    expect(entry?.binding).toEqual({ state: "dangling", before: "heading" });
  });

  it("dangling at the end of the file", () => {
    const [entry] = tagsOf("text\n<!-- [content:table] -->\n");
    expect(entry?.binding).toEqual({ state: "dangling", before: "eof" });
  });

  it("dangling at the end of the file after blank lines and a prose comment", () => {
    const [entry] = tagsOf("<!-- [content:list] -->\n\n<!-- note -->\n\n");
    expect(entry?.binding).toEqual({ state: "dangling", before: "eof" });
  });
});

describe("comment tag binding: line numbers and shapes", () => {
  it("CRLF line ends give the same structure as LF", () => {
    const body = "<!-- [content:table] -->\n\n| a |\n| b |\n";
    const lf = analyzeDocument(`${HEAD}${body}`).document?.commentTags;
    const crlf = analyzeDocument(`${HEAD}${body}`.replaceAll("\n", "\r\n")).document?.commentTags;
    expect(lf).toHaveLength(1);
    expect(crlf).toEqual(lf);
    expect(crlf?.[0]?.binding).toEqual({ state: "bound", block: { kind: "table", line: 7, endLine: 8 } });
  });

  it("a document without a tag comment has an empty `commentTags` array", () => {
    expect(tagsOf("## T\n\ntext\n<!-- some note -->\n")).toEqual([]);
    expect(analyzeDocument("").document?.commentTags).toEqual([]);
  });

  it("an unknown or malformed tag comment is a finding, not a recorded tag", () => {
    const analysis = analyzeDocument(`${HEAD}<!-- [nope:x] -->\n<!-- [content:nope] -->\n| a |\n`);
    expect(analysis.document?.commentTags).toEqual([]);
    expect(analysis.findings.map((finding) => finding.reason)).toEqual(["unknown", "malformed"]);
  });

  it("an indented tag comment (inside a list item context) is recorded and binds like a flush one", () => {
    // Pinned real behaviour: the parser does not model list nesting. The indentation is ignored,
    // the tag is recorded at its own column, and it binds to the next block (here the indented table row).
    const entries = tagsOf("- item\n  <!-- [content:table] -->\n  | a |\n");
    expect(entries).toHaveLength(1);
    expect(entries[0]?.tag.position).toEqual({ line: 6, column: 8 });
    expect(entries[0]?.binding).toEqual({ state: "bound", block: { kind: "table", line: 7, endLine: 7 } });
  });

  it("a multi-line comment is inert: no tag recorded, no finding", () => {
    // Pinned real behaviour: only a whole-line one-line comment is a tag comment.
    const analysis = analyzeDocument(`${HEAD}<!--\n[content:table]\n-->\n| a |\n`);
    expect(analysis.document?.commentTags).toEqual([]);
    expect(analysis.findings).toEqual([]);
  });
});
