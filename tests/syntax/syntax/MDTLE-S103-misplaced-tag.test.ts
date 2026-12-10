/**
 * MDTLE-S103 misplaced-tag (src/rules/syntax.ts, docs/spec.md 2.7, 4.3, 7.3, change C05), via
 * `--verify`. A tag of the other region. A warning: `--verify` exits 0.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MDTLE-S103";
const DIR = "tests/fixtures/templates/MDTLE-S103";

const warning = (message: string, line: number, column: number, sourceLine: string) => ({ code: CODE, severity: "warning", message, line, column, sourceLine }) as const;

/** A numbering tag on a heading line (spec 2.15): column of its `[`, the label keeps the bracket. */
const misplacedNumbering = (sourceLine: string, text: string, tag: string, line: number) => warning(`Heading '${text} ${tag}': tag ${tag} is not valid in a heading`, line, sourceLine.indexOf("[") + 1, sourceLine);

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
  // Spec 2.15 placement table: `[numbering:...]` after a key is inert and not reported (as the
  // filename tag and `[unique-headings-names:compare-numbering]`), any form and case.
  { name: "pass-numbering-on-key-line-inert", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15: other text or tags on the comment line make it inert, not reported.
  { name: "pass-numbering-in-mixed-comment-inert", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table: the tag is frontmatter-only, so on a heading of any level and in
  // any form it is misplaced; the label keeps the bracket; column of the `[` (10, 13, 13, 12, 12).
  {
    name: "fail-numbering-in-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      misplacedNumbering("## Setup [numbering:decimal]", "Setup", "[numbering:decimal]", 7),
      misplacedNumbering("### Install [numbering:decimal:dot]", "Install", "[numbering:decimal:dot]", 9),
      misplacedNumbering("#### Detail [NUMBERING:DECIMAL:NODOT:FROM:3]", "Detail", "[NUMBERING:DECIMAL:NODOT:FROM:3]", 11),
      misplacedNumbering("##### Deep [numbering:decimal:dot:from:3]", "Deep", "[numbering:decimal:dot:from:3]", 13),
      misplacedNumbering("###### Six [numbering:decimal:from:6]", "Six", "[numbering:decimal:from:6]", 15),
    ],
  },
  // Spec 2.15 (change C17): `[numbering:skip]` is a heading tag, so on a heading of any level, any
  // case, it is in its region: no finding.
  { name: "pass-numbering-skip-on-headings", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.7: in mixed comment text (other text or other tags on the line) the tag is inert.
  { name: "pass-numbering-skip-in-mixed-comment-inert", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table: only the end of a heading line is read for tags (2.6, 2.7), so on a
  // paragraph, a list item, a table cell and inside a fence `[numbering:skip]` is text: inert, not reported.
  { name: "pass-numbering-skip-on-non-heading-lines", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table: a well-formed `start` part on a heading is the same misplaced
  // frontmatter tag; the label keeps the bracket, the tag is as written, column of its `[` (10, 13).
  {
    name: "fail-numbering-start-in-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      misplacedNumbering("## Setup [numbering:decimal:start:0]", "Setup", "[numbering:decimal:start:0]", 7),
      misplacedNumbering("### Install [numbering:decimal:dot:from:3:start:5]", "Install", "[numbering:decimal:dot:from:3:start:5]", 9),
    ],
  },
  // Spec 2.15 placement table: `[numbering:skip]` after a key is the misplaced heading tag, the tag as
  // written, at the `[` (column 8 after `n: x # `, 14 after `title: "x" # `).
  {
    name: "fail-numbering-skip-after-frontmatter-key",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Field 'n': tag [numbering:skip] is not valid in frontmatter", 2, 8, "n: x # [numbering:skip]"), warning("Field 'title': tag [NUMBERING:Skip] is not valid in frontmatter", 3, 14, 'title: "x" # [NUMBERING:Skip]')],
  },
  // Spec 2.15 placement table: `# [numbering:skip]` alone on a frontmatter line is misplaced too,
  // unlike `[toc]` (the numbering family owns that line shape), with the label of the standalone
  // numbering line, at the `[` (column 3).
  {
    name: "fail-numbering-skip-standalone-line",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Filename comment: tag [numbering:skip] is not valid in frontmatter", 2, 3, "# [numbering:skip]"), warning("Filename comment: tag [NUMBERING:Skip] is not valid in frontmatter", 3, 3, "# [NUMBERING:Skip]")],
  },
  // Spec 2.15 placement table: `# [numbering:decimal]` in the template BODY is an H1 whose text is
  // the bracket: misplaced, label `[numbering:decimal]`, column of the `[` (3). The `MDTLE-H001`
  // companion is a lint-run finding, outside `--verify`.
  {
    name: "fail-numbering-in-body-h1",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading '[numbering:decimal]': tag [numbering:decimal] is not valid in a heading", 5, 3, "# [numbering:decimal]")],
  },
];

describe("MDTLE-S103 misplaced-tag (--verify)", { tags: ["MDTLE-S103", "syntax"] }, () => {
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
