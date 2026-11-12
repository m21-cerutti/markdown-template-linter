/**
 * MTL013 misplaced-tag (src/rules/syntax.ts, docs/spec.md 2.7, 4.3, 7.3, change C05), via
 * `--verify`. A tag of the other region. A warning: `--verify` exits 0.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MTL013";
const DIR = "tests/fixtures/templates/MTL013";

const warning = (message: string, line: number, column: number, sourceLine: string) => ({ code: CODE, severity: "warning", message, line, column, sourceLine }) as const;

/** Case -> fixture `<name>.md` -> expected `--verify` result. */
const CASES: readonly VerifyCase[] = [
  // A field tag on a key line and a heading tag on a heading.
  { name: "pass-tags-in-their-region", exitCode: 0, status: "ok", diagnostics: [] },
  // A heading tag on a key line.
  {
    name: "fail-heading-tag-in-frontmatter",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Field 'n': tag [content:table] is not valid in frontmatter", 2, 8, "n: x # [content:table]")],
  },
  // A field tag on a heading.
  {
    name: "fail-field-tag-in-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [count:min:1]': tag [count:min:1] is not valid in a heading", 4, 10, "## Notes [count:min:1]")],
  },
  // Field shape tags on headings (spec 2.9).
  {
    name: "fail-format-shape-in-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Heading 'Notes [format:semver]': tag [format:semver] is not valid in a heading", 4, 10, "## Notes [format:semver]"),
      warning("Heading 'Dates [format:elements:date]': tag [format:elements:date] is not valid in a heading", 5, 11, "### Dates [format:elements:date]"),
    ],
  },
  // `[order:ascending]` keeps its field meaning on a key line; the spec 2.10 tags on headings.
  {
    name: "pass-order-ascending-field-and-heading-tags",
    exitCode: 0,
    status: "ok",
    diagnostics: [],
  },
  // The spec 2.10 heading tags, every `first:` order form and `[content:subheadings:no-extra]`
  // in frontmatter comments, column of the `[` (spec 2.7, 2.10).
  {
    name: "fail-heading-pattern-repeat-order-tags-in-frontmatter",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      ["a", '[pattern:"{semver}"]'],
      ["b", "[repeat-rules:same-level]"],
      ["c", "[repeat-rules:same-level:min:2]"],
      ["d", "[repeat-rules:same-level:max:3]"],
      ["e", "[order:descending]"],
      ["f", "[order:first:number:ascending]"],
      ["g", "[order:first:number:descending]"],
      ["h", "[order:first:date:ascending]"],
      ["i", "[order:first:date:descending]"],
      ["j", "[order:first:semver:ascending]"],
      ["k", "[ORDER:First:Semver:Descending]"],
      ["l", "[content:subheadings:no-extra]"],
      ["m", '[pattern:"a]b \\"c\\""]'],
    ].map(([key = "", tag = ""], index) => warning(`Field '${key}': tag ${tag} is not valid in frontmatter`, index + 2, 8, `${key}: x # ${tag}`)),
  },
  // ADR 0015: the frontmatter-only `[frontmatter:optional]` on a heading, inert.
  {
    name: "fail-frontmatter-optional-in-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [frontmatter:optional]': tag [frontmatter:optional] is not valid in a heading", 4, 10, "## Notes [frontmatter:optional]")],
  },
  // Spec 2.14 placement table: the body-only `[toc]` (bare, a known tag) and `[toc:...]` after a
  // key are misplaced, one finding per tag, at the `[` of the tag (column 14 after `title: "x" # `).
  {
    name: "fail-toc-after-frontmatter-key",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Field 'title': tag [toc] is not valid in frontmatter", 2, 14, 'title: "x" # [toc]'),
      warning("Field 'author': tag [toc:depth:3] is not valid in frontmatter", 3, 15, 'author: "y" # [toc:depth:3]'),
      warning("Field 'both': tag [toc] is not valid in frontmatter", 4, 13, 'both: "z" # [toc] [toc:from:2]'),
      warning("Field 'both': tag [toc:from:2] is not valid in frontmatter", 4, 19, 'both: "z" # [toc] [toc:from:2]'),
    ],
  },
  // Spec 2.14 placement table: `[toc:omit]` after a key is misplaced too, one finding per tag,
  // with the tag as written (`[TOC:Omit]`), at the `[` of the tag (columns 14, 15 and 26).
  {
    name: "fail-toc-omit-after-frontmatter-key",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Field 'title': tag [toc:omit] is not valid in frontmatter", 2, 14, 'title: "x" # [toc:omit]'),
      warning("Field 'author': tag [TOC:Omit] is not valid in frontmatter", 3, 15, 'author: "y" # [TOC:Omit] [toc]'),
      warning("Field 'author': tag [toc] is not valid in frontmatter", 3, 26, 'author: "y" # [TOC:Omit] [toc]'),
    ],
  },
  // Spec 2.14: `# [toc]` alone on a frontmatter line is inert and not reported, any case.
  { name: "pass-toc-standalone-frontmatter-line", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.14: `# [toc:omit]` alone on a frontmatter line is inert, any case.
  { name: "pass-toc-omit-standalone", exitCode: 0, status: "ok", diagnostics: [] },
  // The same with an argument (`from`, `depth`).
  { name: "pass-toc-standalone-with-argument", exitCode: 0, status: "ok", diagnostics: [] },
  // Other text or other tags on the comment line: inert, not reported.
  { name: "pass-toc-in-mixed-comment-line", exitCode: 0, status: "ok", diagnostics: [] },
];

describe("MTL013 misplaced-tag (--verify)", { tags: ["MTL013", "syntax"] }, () => {
  it("is registered in category syntax, warning, phase template", () => {
    expect(createRegistry().byCode.get(CODE)).toMatchObject({
      name: "misplaced-tag",
      category: "syntax",
      severity: "warning",
      phase: "template",
    });
  });

  it("has at least 1 pass- case and at least 1 fail- case, one fixture file each", () => {
    expectTemplateCases(CODE, CASES);
  });

  for (const { name, ...expected } of CASES) {
    it(`${name}: ${DIR}/${name}.md`, async () => {
      expect(await verifyFixture(CODE, name)).toEqual(expected);
    });
  }
});
