/**
 * MDTLE-S101 unknown-heading-tag (src/rules/syntax.ts, docs/spec.md 2.7, 4.3, 7.3), via `--verify`.
 * A warning: the template stays ok and `--verify` exits 0. Line and column point at the tag.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MDTLE-S101";
const DIR = "tests/fixtures/templates/MDTLE-S101";

const warning = (message: string, line: number, column: number, sourceLine: string) => ({ code: CODE, severity: "warning", message, line, column, sourceLine }) as const;

/** Case -> fixture `<name>.md` -> expected `--verify` result. */
const CASES: readonly VerifyCase[] = [
  // Known heading tags give no warning.
  { name: "pass-known-heading-tags", exitCode: 0, status: "ok", diagnostics: [] },
  // An unknown family on an H2.
  {
    name: "fail-unknown-tag-on-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [nope:y]': unknown tag [nope:y]", 4, 10, "## Notes [nope:y]")],
  },
  // One warning per heading, in source order (H1 and H2).
  {
    name: "fail-unknown-tags-on-two-headings",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Title [alpha]': unknown tag [alpha]", 4, 9, "# Title [alpha]"), warning("Heading 'Notes [beta:z]': unknown tag [beta:z]", 6, 10, "## Notes [beta:z]")],
  },
  // Spec 2.11: a typo of `[unique-headings-names]` (singular `heading`) is an unknown tag.
  {
    name: "fail-unique-headings-names-typo",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [unique-heading-names]': unknown tag [unique-heading-names]", 4, 10, "## Notes [unique-heading-names]")],
  },
  // Spec 2.14: `[tocs]` and `[table-of-contents]` are not the tag `[toc]`: unknown on a heading.
  {
    name: "fail-toc-typo",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [tocs]': unknown tag [tocs]", 7, 10, "## Notes [tocs]"), warning("Heading 'More [table-of-contents]': unknown tag [table-of-contents]", 9, 9, "## More [table-of-contents]")],
  },
  // Spec 2.14: the four forms (`[toc]`, `[toc:from:N]`, `[toc:depth:N]`, `[toc:omit]`, alone or
  // combined as `[toc] [TOC:Omit]`), the case-insensitive spelling (`[TOC:DEPTH:3]`, `[Toc:From:3]`)
  // on headings, and `# [toc]` / `# note [toc]` / `# [toc:omit]` on frontmatter comment lines (inert).
  { name: "pass-toc-forms", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 (change C17): the heading tag `[numbering:skip]`, case-insensitive, is a known tag
  // (in a template without a numbering line it has no effect and no diagnostic).
  { name: "pass-numbering-skip-forms", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table: the typo `[numberng:decimal]` is not the numbering family: unknown
  // on a heading (the well-formed tag would be the misplaced MDTLE-S103), column of the `[`.
  {
    name: "fail-numbering-typo",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Setup [numberng:decimal]': unknown tag [numberng:decimal]", 5, 10, "## Setup [numberng:decimal]")],
  },
];

describe("MDTLE-S101 unknown-heading-tag (--verify)", { tags: ["MDTLE-S101", "syntax"] }, () => {
  it("is registered in category syntax, warning, phase template", () => {
    expect(createRegistry().byCode.get(CODE)).toMatchObject({
      name: "unknown-heading-tag",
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
