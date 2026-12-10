/**
 * Epic B, phase B1 (red first): parser-level findings of the next-block content tags
 * (`<!-- [content:table] -->`, PLAN assumptions 2, 8, 9), through `analyzeDocument`.
 *
 * The binding structure (which block a tag comment binds to) has no AST node yet, so it is
 * pinned through the linter in `tests/integration/content-next-block-comment.test.ts`.
 * The TOC and numbering tags keep their own suites (`toc-tag.test.ts`, `numbering-tag.test.ts`).
 */
import { describe, expect, it } from "vitest";
import { analyzeDocument } from "../../../src/tags/parser.js";

const HEAD = '---\ntitle: "x"\n---\n\n';

/** `reason tag @line` of every finding, in source order. */
const summary = (text: string): string[] => analyzeDocument(text).findings.map((finding) => `${finding.reason} ${finding.tag} @${finding.position.line}`);

describe("parser: content tags in a body comment", () => {
  it("grammar errors: none for a tag comment, a prose comment and a directive comment", () => {
    for (const comment of ["<!-- [content:table] -->", "<!-- [content:list] -->", "<!-- some note -->", "<!-- md-template-lint disable MDTLE-C201 -->"]) {
      expect(analyzeDocument(`${HEAD}## T\n\n${comment}\n\n| a |\n`).grammarErrors).toEqual([]);
    }
  });

  it("a well-formed tag comment is no finding", () => {
    expect(summary(`${HEAD}## T\n\n<!-- [content:table] -->\n\n| a | b |\n`)).toEqual([]);
    expect(summary(`${HEAD}## T\n\n<!-- [content:list] -->\n\n- a\n`)).toEqual([]);
  });

  it("a stack of tag comments is no finding", () => {
    expect(summary(`${HEAD}## T\n\n<!-- [content:table] -->\n<!-- [content:table] -->\n\n| a | b |\n`)).toEqual([]);
  });

  it("a prose comment, a bracket among prose and a directive comment are no finding", () => {
    expect(summary(`${HEAD}## T\n\n<!-- some note -->\n<!-- see [nope:x] here -->\n<!-- md-template-lint disable MDTLE-C201 -->\n`)).toEqual([]);
  });

  it("a comment inside a fenced code block is inert: no finding", () => {
    expect(summary(`${HEAD}## T\n\n\`\`\`\n<!-- [nope:x] -->\n<!-- [content:nope] -->\n\`\`\`\n`)).toEqual([]);
  });

  it("an unknown family in a tag comment is an `unknown` finding on its line", () => {
    expect(summary(`${HEAD}## T\n\n<!-- [nope:x] -->\n`)).toEqual(["unknown [nope:x] @7"]);
  });

  it("a known family with a bad type in a tag comment is a `malformed` finding on its line", () => {
    expect(summary(`${HEAD}## T\n\n<!-- [content:nope] -->\n`)).toEqual(["malformed [content:nope] @7"]);
    expect(summary(`${HEAD}## T\n\n<!-- [content] -->\n`)).toEqual(["malformed [content] @7"]);
  });

  it("CRLF line ends give the same findings", () => {
    expect(summary(`${HEAD}## T\n\n<!-- [nope:x] -->\n`.replaceAll("\n", "\r\n"))).toEqual(["unknown [nope:x] @7"]);
  });
});

describe("parser: the heading form of `table` and `list` is no longer a content tag", () => {
  it("`## T [content:table]` is a malformed tag finding (reported as MDTLE-S102)", () => {
    // Real result before the change: no finding (a valid content tag).
    expect(summary(`${HEAD}## T [content:table]\n`)).toEqual(["malformed [content:table] @5"]);
  });

  it("`## T [content:list]` is a malformed tag finding (reported as MDTLE-S102)", () => {
    expect(summary(`${HEAD}## T [content:list]\n`)).toEqual(["malformed [content:list] @5"]);
  });

  it("the heading tags that stay are still valid in a heading", () => {
    expect(summary(`${HEAD}## T [content:non-empty]\n`)).toEqual([]);
  });
});
