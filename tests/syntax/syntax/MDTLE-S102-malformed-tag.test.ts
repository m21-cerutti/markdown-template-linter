/**
 * MDTLE-S102 malformed-tag (src/rules/syntax.ts, docs/spec.md 2.7, 4.3, 7.3), via `--verify`. A
 * known family with a wrong argument. A warning: `--verify` exits 0. Line and column point at the
 * first token that does not fit.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MDTLE-S102";
const DIR = "tests/fixtures/templates/MDTLE-S102";

const warning = (message: string, line: number, column: number, sourceLine: string) => ({ code: CODE, severity: "warning", message, line, column, sourceLine }) as const;
/** A malformed heading tag: the bracket stays in the heading text (spec 2.7). */
const heading = (text: string, line: number, column: number, sourceLine: string) => {
  const tag = text.slice(text.indexOf("["));
  return warning(`Heading '${text}': malformed tag ${tag}`, line, column, sourceLine);
};

/** A malformed tag alone on a standalone frontmatter line: the message of the filename line (spec 2.15). */
const standalone = (tag: string, line: number, column: number) => warning(`Filename comment: malformed tag ${tag}`, line, column, `# ${tag}`);
/** A malformed tag after the key `field` (value `x`). */
const onKey = (field: string, tag: string, line: number, column: number) => warning(`Field '${field}': malformed tag ${tag}`, line, column, `${field}: x # ${tag}`);
/**
 * One malformed tag in the three placements of the shared fixture layout: the standalone line 2
 * (column `standaloneColumn`), the key line 3 (`n`, column `keyColumn`) and the heading `## A` on
 * line 8 (spec 2.15 column paragraph: on a heading the finding is at the word `numbering`, the
 * column 7 after `## A [`).
 */
const threePlaces = (tag: string, standaloneColumn: number, keyColumn: number) => [standalone(tag, 2, standaloneColumn), onKey("n", tag, 3, keyColumn), heading(`A ${tag}`, 8, 7, `## A ${tag}`)];

/**
 * The malformed numbering forms of the spec 2.15 placement table with the column of the first
 * token each placement refuses (spec 2.15 column paragraph): [tag, standalone column, key-line
 * column]. `# [numbering:` is 13 characters, `n: x # [numbering:` 18.
 */
const NUMBERING_FORMS = [
  ["[numbering:roman]", 14, 19],
  ["[numbering:alpha]", 14, 19],
  ["[numbering]", 13, 18],
  ["[numbering:]", 14, 19],
  ["[numbering:decimal:x]", 22, 27],
  ["[numbering:decimal:from:0]", 27, 32],
  ["[numbering:decimal:from:7]", 27, 32],
  ["[numbering:decimal:from:03]", 27, 32],
  ["[numbering:decimal:from:12]", 27, 32],
  ["[numbering:decimal:dot:nodot]", 26, 31],
  ["[numbering:decimal:from:3:dot]", 29, 34],
] as const;

/**
 * The malformed `start` and `skip` forms of the spec 2.15 table "Exact columns of the MDTLE-S102 finding"
 * (change C17): [tag, standalone column, key-line column]. On a heading every form is at the word
 * `numbering` (column 7), whatever the argument. The spec table, not the code, is the source.
 */
const START_SKIP_FORMS = [
  ["[numbering:decimal:start:100]", 28, 33],
  ["[numbering:decimal:start:00]", 28, 33],
  ["[numbering:decimal:start:01]", 28, 33],
  ["[numbering:decimal:start:-1]", 28, 33],
  ["[numbering:decimal:start:+1]", 28, 33],
  ["[numbering:decimal:start:x]", 28, 33],
  ["[numbering:decimal:start:1.5]", 29, 34],
  ["[numbering:decimal:start:]", 28, 33],
  ["[numbering:decimal:start]", 27, 32],
  ["[numbering:decimal:start:0:from:3]", 29, 34],
  ["[numbering:decimal:start:0:dot]", 29, 34],
  ["[numbering:decimal:start:1:start:2]", 29, 34],
  ["[numbering:skip:x]", 14, 19],
  ["[numbering:skip:]", 14, 19],
] as const;
/** Key names of the key-line fixture and heading texts of the heading fixture, one per form. */
const FORM_LETTERS = "abcdefghijklmn";

/** Case -> fixture `<name>.md` -> expected `--verify` result. */
const CASES: readonly VerifyCase[] = [
  // Field, heading and filename tags with valid arguments.
  { name: "pass-well-formed-tags", exitCode: 0, status: "ok", diagnostics: [] },
  // A field tag whose bound is not a number.
  {
    name: "fail-field-tag-bound-not-a-number",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Field 'n': malformed tag [count:min:abc]", 2, 19, "n: x # [count:min:abc]")],
  },
  // A heading tag whose bound is not a number.
  {
    name: "fail-heading-tag-bound-not-a-number",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Notes [content:min-lines:x]': malformed tag [content:min-lines:x]", 4, 29, "## Notes [content:min-lines:x]")],
  },
  // The filename comment names an unknown case convention.
  {
    name: "fail-filename-comment-unknown-case",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Filename comment: malformed tag [filename:case:bogus]", 2, 18, "# [filename:case:bogus]")],
  },
  // The four field shape tags, case-insensitive, next to other tags (spec 2.9).
  { name: "pass-format-shape-tags", exitCode: 0, status: "ok", diagnostics: [] },
  // A field shape tag whose shape is not `semver` or `date` (spec 2.9).
  {
    name: "fail-field-format-shape-bad",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Field 'v': malformed tag [format:dates]", 2, 16, "v: x # [format:dates]"), warning("Field 'w': malformed tag [format:elements:semvers]", 3, 25, "w: x # [format:elements:semvers]")],
  },
  // The other bad shape forms: column of the first token that does not fit (spec 2.7, 2.9).
  {
    name: "fail-field-format-shape-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Field 'a': malformed tag [format:semvers]", 2, 16, "a: x # [format:semvers]"),
      warning("Field 'b': malformed tag [format:elements:dates]", 3, 25, "b: x # [format:elements:dates]"),
      warning("Field 'c': malformed tag [format:elements:]", 4, 25, "c: x # [format:elements:]"),
      warning("Field 'd': malformed tag [format:elements]", 5, 24, "d: x # [format:elements]"),
      // Spec 3.2 step A4: the comment holds the word `ISO`, so `e` is a date field, and the
      // malformed tag is no `[format:date]`: MDTLE-S106 at column 1 sorts first (spec 2.9).
      {
        code: "MDTLE-S106",
        severity: "warning",
        message: "Field 'e' (type=date): no [format:date], default date formats apply",
        line: 6,
        column: 1,
        sourceLine: "e: x # [format:iso-date]",
      },
      warning("Field 'e': malformed tag [format:iso-date]", 6, 16, "e: x # [format:iso-date]"),
      warning("Field 'f': malformed tag [format:elements:semver:x]", 7, 31, "f: x # [format:elements:semver:x]"),
    ],
  },
  // The heading tags of spec 2.10 on H1 to H6, keywords in any case, a `]`, `\"`, `\\` and
  // `{{` inside the quotes (spec 2.10, section 9 "P1 grammar and tags").
  { name: "pass-heading-pattern-repeat-order-tags", exitCode: 0, status: "ok", diagnostics: [] },
  // Pattern tags of a wrong shape (spec 2.10): no quotes, the only quote escaped, text after
  // the closing quote. The bracket stays in the heading text.
  {
    name: "fail-heading-pattern-tag-malformed",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("R [pattern:Release]", 4, 15, "## R [pattern:Release]"), heading('R [pattern:"x\\"]', 5, 20, '## R [pattern:"x\\"]'), heading('R [pattern:"x"y]', 6, 19, '### R [pattern:"x"y]')],
  },
  // An unclosed quote: the tag ends at the end of the heading (spec 2.10).
  {
    name: "fail-heading-pattern-tag-unclosed-quote",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading('R [pattern:"x]', 4, 18, '## R [pattern:"x]')],
  },
  // Repeat tags of a wrong shape: N is 1 or more without a leading zero, `max` needs N, the
  // level word is `same-level` (spec 2.10).
  {
    name: "fail-heading-repeat-tag-malformed",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      heading("R [repeat-rules:same-level:min:0]", 4, 35, "## R [repeat-rules:same-level:min:0]"),
      heading("R [repeat-rules:same-level:min:02]", 5, 35, "## R [repeat-rules:same-level:min:02]"),
      heading("R [repeat-rules:same-level:max]", 6, 34, "## R [repeat-rules:same-level:max]"),
      heading("R [repeat-rules:other-level]", 7, 22, "#### R [repeat-rules:other-level]"),
    ],
  },
  // Order tags of a wrong shape (spec 2.10): unknown direction, unknown key, `first` without
  // key or direction.
  {
    name: "fail-heading-order-tag-malformed",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      heading("R [order:sideways]", 4, 13, "## R [order:sideways]"),
      heading("R [order:first:version:ascending]", 5, 19, "## R [order:first:version:ascending]"),
      heading("R [order:first]", 6, 18, "## R [order:first]"),
      heading("R [order:first:number]", 7, 29, "###### R [order:first:number]"),
    ],
  },
  // A plural `no-extras` (spec 2.10 section 9): the stray `s` after the keyword `no-extra`.
  {
    name: "fail-heading-content-no-extras",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("R [content:subheadings:no-extras]", 4, 35, "## R [content:subheadings:no-extras]")],
  },
  // The dropped `[presence:exist]` on a heading (spec 2.6 "Dropped tag"): MDTLE-S102, and the
  // bracket stays in the heading text.
  {
    name: "fail-heading-presence-exist-dropped",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("Intro [presence:exist]", 4, 20, "## Intro [presence:exist]")],
  },
  // Peeling goes from the right (spec 2.6): `[content:non-empty]` is a recognized tag and is
  // peeled first; `[presence:exist]` is malformed, so peeling stops there and the bracket
  // stays in the heading text. One warning, the content tag is not reported.
  {
    name: "fail-heading-presence-exist-before-content-tag",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("Intro [presence:exist]", 4, 20, "## Intro [presence:exist] [content:non-empty]")],
  },
  // The malformed tag is the RIGHTMOST bracket: peeling stops at once, so the recognized
  // `[content:non-empty]` before it stays in the heading text too (spec 2.6, 2.7). The
  // column is the one of `exist` (the first token that does not fit).
  {
    name: "fail-heading-presence-exist-after-content-tag",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Heading 'Intro [content:non-empty] [presence:exist]': malformed tag [presence:exist]", 4, 40, "## Intro [content:non-empty] [presence:exist]")],
  },
  // Keywords are case-insensitive, so `EXIST` is the same dropped word; the tag is printed as
  // written (spec 2, 4.3 `{tag}`).
  {
    name: "fail-heading-presence-exist-uppercase",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("Intro [presence:EXIST]", 4, 20, "## Intro [presence:EXIST]")],
  },
  // The same tag in a frontmatter comment: MDTLE-S102 too, no longer the misplaced MDTLE-S103.
  {
    name: "fail-field-presence-exist-dropped",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Field 'n': malformed tag [presence:exist]", 2, 18, "n: x # [presence:exist]")],
  },
  // `[unique-headings-names]` in every place of the spec 2.11 placement table that gives no
  // finding: the standalone switch line (twice, any case), a mixed comment line, after a key,
  // on H1 to H6, any case, next to another tag, twice on one heading.
  { name: "pass-unique-headings-names-tags", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15: a well-formed standalone `# [numbering:...]` line; the second line is ignored
  // silently. Parse-layer fixture for the syntax reference (TAG_FIXTURES); the numbering
  // fixtures proper are the ones below and the `heading` tests.
  { name: "pass-numbering-standalone-line", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 forms table: every form on a standalone line, lower, upper and mixed case,
  // `from` 1 and 6; the later lines are ignored silently, so the fixture also proves every form
  // parses (a malformed one would be reported).
  { name: "pass-numbering-forms", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table: a second or later well-formed numbering line is ignored, no diagnostic.
  { name: "pass-numbering-second-line-ignored", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.11 (change C16): `[unique-headings-names:compare-numbering]` on headings of H1 to H4,
  // any case, twice on one heading, next to another tag and next to the plain form: no finding.
  { name: "pass-unique-names-compare-numbering-heading", exitCode: 0, status: "ok", diagnostics: [] },
  // The same on the template-wide standalone line (any case, twice, mixed with the plain form),
  // in a mixed comment line and after a key (inert): no finding.
  { name: "pass-unique-names-compare-numbering-frontmatter", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 placement table, malformed rows: one fixture per form, each in the three placements
  // (standalone line, key line, heading). Columns follow the "Column of the MDTLE-S102 finding"
  // paragraph: the first token the frontmatter grammar refuses, the word `numbering` on a heading.
  { name: "fail-numbering-roman", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:roman]", 14, 19) },
  { name: "fail-numbering-alpha", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:alpha]", 14, 19) },
  // `[numbering]` (the closing `]`) and `[numbering:]` (the closing `]` after the colon).
  {
    name: "fail-numbering-no-style",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      standalone("[numbering]", 2, 13),
      standalone("[numbering:]", 3, 14),
      onKey("n", "[numbering]", 4, 18),
      onKey("m", "[numbering:]", 5, 19),
      heading("A [numbering]", 10, 7, "## A [numbering]"),
      heading("B [numbering:]", 12, 7, "## B [numbering:]"),
    ],
  },
  // An argument after the style that is neither `dot`, `nodot` nor `from`.
  { name: "fail-numbering-unknown-argument", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:x]", 22, 27) },
  // The digit predicate: exactly one digit 1 to 6; column of the digit token.
  { name: "fail-numbering-from-zero", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:from:0]", 27, 32) },
  { name: "fail-numbering-from-seven", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:from:7]", 27, 32) },
  { name: "fail-numbering-from-two-digits", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:from:12]", 27, 32) },
  { name: "fail-numbering-from-leading-zero", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:from:03]", 27, 32) },
  // `dot` and `nodot` together: the second one is refused.
  { name: "fail-numbering-dot-and-nodot", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:dot:nodot]", 26, 31) },
  // Wrong order (`from:3` before `dot`): the `:` after the level now enters the optional `start`
  // group (change C17), so `dot` is the refused token, one column later than before.
  { name: "fail-numbering-wrong-order", exitCode: 0, status: "ok", diagnostics: threePlaces("[numbering:decimal:from:3:dot]", 29, 34) },
  // Every malformed form of the table after a key (keys `a` to `k`, lines 2 to 12) and alone on a
  // standalone line (lines 2 to 12, `Filename comment:` wording, no switch).
  {
    name: "fail-numbering-malformed-on-key-line",
    exitCode: 0,
    status: "ok",
    diagnostics: NUMBERING_FORMS.map(([tag, , keyColumn], index) => onKey("abcdefghijk".charAt(index), tag, index + 2, keyColumn)),
  },
  {
    name: "fail-numbering-malformed-on-standalone-line",
    exitCode: 0,
    status: "ok",
    diagnostics: NUMBERING_FORMS.map(([tag, standaloneColumn], index) => standalone(tag, index + 2, standaloneColumn)),
  },
  // Spec 2.15 (change C17): every accepted `start:0` to `start:99`, alone and with `dot`/`nodot`
  // and `from`, in lower, upper and mixed case. The later lines are ignored silently, so the
  // fixture proves every form parses (a malformed one would be reported).
  { name: "pass-numbering-start-forms", exitCode: 0, status: "ok", diagnostics: [] },
  // Spec 2.15 table "Exact columns of the MDTLE-S102 finding": every malformed `start` form and the
  // `skip` forms with an argument, after a key (keys `a` to `n`, lines 2 to 15), alone on a
  // standalone line (lines 2 to 15, `Filename comment:` wording) and on a heading (`## A` to
  // `## N`, lines 7, 9 ... 33, column 7 whatever the argument).
  {
    name: "fail-numbering-start-skip-malformed-on-key-line",
    exitCode: 0,
    status: "ok",
    diagnostics: START_SKIP_FORMS.map(([tag, , keyColumn], index) => onKey(FORM_LETTERS.charAt(index), tag, index + 2, keyColumn)),
  },
  {
    name: "fail-numbering-start-skip-malformed-on-standalone-line",
    exitCode: 0,
    status: "ok",
    diagnostics: START_SKIP_FORMS.map(([tag, standaloneColumn], index) => standalone(tag, index + 2, standaloneColumn)),
  },
  {
    name: "fail-numbering-start-skip-malformed-on-heading",
    exitCode: 0,
    status: "ok",
    diagnostics: START_SKIP_FORMS.map(([tag], index) => heading(`${FORM_LETTERS.charAt(index).toUpperCase()} ${tag}`, 7 + 2 * index, 7, `## ${FORM_LETTERS.charAt(index).toUpperCase()} ${tag}`)),
  },
  // Spec 2.11 (change C16): an unknown option or an empty one, in the three placements. Column of
  // the token after the `:` (`x` or the closing `]`): 26 standalone, 31 key line, 29 heading.
  {
    name: "fail-unique-names-unknown-option",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      standalone("[unique-headings-names:x]", 2, 26),
      standalone("[unique-headings-names:]", 3, 26),
      onKey("n", "[unique-headings-names:x]", 4, 31),
      onKey("m", "[unique-headings-names:]", 5, 31),
      heading("A [unique-headings-names:x]", 10, 29, "## A [unique-headings-names:x]"),
      heading("B [unique-headings-names:]", 12, 29, "## B [unique-headings-names:]"),
    ],
  },
  // `compare-numbering` takes no argument: the second `:` is refused (columns 43, 48 and 46).
  {
    name: "fail-unique-names-option-with-extra-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      standalone("[unique-headings-names:compare-numbering:x]", 2, 43),
      onKey("n", "[unique-headings-names:compare-numbering:x]", 3, 48),
      heading("A [unique-headings-names:compare-numbering:x]", 8, 46, "## A [unique-headings-names:compare-numbering:x]"),
    ],
  },
  // Spec 2.11: the tag with an argument other than `compare-numbering` is malformed anywhere:
  // on the standalone line (reported like the filename line), after a key, on a heading (the
  // bracket stays in the heading text). Column of the first token that does not fit: since
  // change C16 the `:` is accepted (it can start `:compare-numbering`), so it is the argument
  // (or the `]` of the empty argument), one column after the `:` (pin moved by N2).
  {
    name: "fail-unique-headings-names-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Filename comment: malformed tag [unique-headings-names:x]", 2, 26, "# [unique-headings-names:x]"),
      warning("Field 'n': malformed tag [unique-headings-names:]", 3, 31, "n: x # [unique-headings-names:]"),
      heading("R [unique-headings-names:x]", 5, 29, "## R [unique-headings-names:x]"),
    ],
  },
  // ADR 0015: `[frontmatter:optional]` with an argument, or another word than `optional`, on
  // the standalone line is malformed (reported like the filename line), no switch. Column of
  // the first token that does not fit.
  {
    name: "fail-frontmatter-optional-with-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [warning("Filename comment: malformed tag [frontmatter:optional:x]", 2, 24, "# [frontmatter:optional:x]"), warning("Filename comment: malformed tag [frontmatter:required]", 3, 16, "# [frontmatter:required]")],
  },
  // Spec 2.14 predicate: the level is one digit from 1 to 6. `0` fails it, at the token `0`
  // (column 17: `## A ` is 5 characters, then `[toc:depth:` is 11). `from` and `depth` alike;
  // the bracket stays in the heading text.
  {
    name: "fail-toc-depth-zero",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:depth:0]", 7, 17, "## A [toc:depth:0]"), heading("B [toc:from:0]", 9, 16, "## B [toc:from:0]")],
  },
  // `7` is above the last level.
  {
    name: "fail-toc-depth-seven",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:depth:7]", 7, 17, "## A [toc:depth:7]"), heading("B [toc:from:7]", 9, 16, "## B [toc:from:7]")],
  },
  // Two digits are never a level, even when the number is in range (`10`, `12`).
  {
    name: "fail-toc-depth-two-digits",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:depth:12]", 7, 17, "## A [toc:depth:12]"), heading("B [toc:from:10]", 9, 16, "## B [toc:from:10]")],
  },
  // A leading zero is not a level (`03`, `06`), as for the repeat count (spec 2.10).
  {
    name: "fail-toc-from-leading-zero",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:from:03]", 7, 16, "## A [toc:from:03]"), heading("B [toc:depth:06]", 9, 17, "## B [toc:depth:06]")],
  },
  // An argument word that is not `from` or `depth`: the first token that does not fit.
  {
    name: "fail-toc-unknown-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:x]", 7, 11, "## A [toc:x]"), heading("B [toc:levels:2]", 9, 11, "## B [toc:levels:2]")],
  },
  // `depth` or `from` without a level, with and without the colon: the token after the keyword.
  {
    name: "fail-toc-depth-without-number",
    exitCode: 0,
    status: "ok",
    diagnostics: [heading("A [toc:depth]", 7, 16, "## A [toc:depth]"), heading("B [toc:from]", 9, 15, "## B [toc:from]"), heading("C [toc:depth:]", 11, 17, "## C [toc:depth:]")],
  },
  // Spec 2.14 (`omit` takes no argument): `[toc:omit:3]` and `[toc:omit:x]` do not parse, a closing
  // bracket is expected after `omit`; the first token that does not fit is the `:` after `omit`
  // (column 15: `## A ` is 5 characters, `[toc:omit` 9 more). The bracket stays in the heading text.
  // After a key it is MDTLE-S102 too (not MDTLE-S103), at the word `toc` (columns 15 and 16).
  {
    name: "fail-toc-omit-with-argument",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Field 'title': malformed tag [toc:omit:3]", 2, 15, 'title: "x" # [toc:omit:3]'),
      warning("Field 'author': malformed tag [toc:omit:x]", 3, 16, 'author: "y" # [toc:omit:x]'),
      heading("A [toc:omit:3]", 8, 15, "## A [toc:omit:3]"),
      heading("B [toc:omit:x]", 10, 15, "## B [toc:omit:x]"),
    ],
  },
  // Spec 2.14 "TOC grammar": after a key the grammar alone decides between MDTLE-S102 (the
  // numeric argument fails the predicate) and MDTLE-S103 (a well-formed body tag): these are MDTLE-S102.
  // The position is the first token the frontmatter grammar refuses, the word `toc` right after
  // the `[` (columns 15, 16, 9, 9), as for every frontmatter tag; on a heading it is the level.
  {
    name: "fail-toc-malformed-on-key-line",
    exitCode: 0,
    status: "ok",
    diagnostics: [
      warning("Field 'title': malformed tag [toc:depth:0]", 2, 15, 'title: "x" # [toc:depth:0]'),
      warning("Field 'author': malformed tag [toc:from:7]", 3, 16, 'author: "y" # [toc:from:7]'),
      warning("Field 'n': malformed tag [toc:depth:12]", 4, 9, "n: x # [toc:depth:12]"),
      warning("Field 'm': malformed tag [toc:x]", 5, 9, "m: x # [toc:x]"),
      warning("Field 'p': malformed tag [toc:depth]", 6, 9, "p: x # [toc:depth]"),
      warning("Field 'q': malformed tag [toc:depth:7]", 7, 9, "q: x # [toc:depth:7]"),
      warning("Field 'r': malformed tag [toc:from:03]", 8, 9, "r: x # [toc:from:03]"),
      warning("Field 's': malformed tag [toc:levels:2]", 9, 9, "s: x # [toc:levels:2]"),
    ],
  },
  // Spec 2.14 placement table: the same malformed forms alone on a frontmatter comment line are
  // not reported (only unknown tags are reported there; MDTLE-S102 only on key lines and headings).
  { name: "pass-toc-standalone-malformed-argument", exitCode: 0, status: "ok", diagnostics: [] },
];

describe("MDTLE-S102 malformed-tag (--verify)", { tags: ["MDTLE-S102", "syntax"] }, () => {
  it("is registered in category syntax, warning, phase template", () => {
    expect(createRegistry().byCode.get(CODE)).toMatchObject({
      name: "malformed-tag",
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

  it("fail-toc-malformed-on-key-line: MDTLE-S102 (not MDTLE-S103) per tag, message and line, column aside", async () => {
    const { diagnostics } = await verifyFixture(CODE, "fail-toc-malformed-on-key-line");
    expect(diagnostics.map(({ code, severity, message, line, sourceLine }) => ({ code, severity, message, line, sourceLine }))).toEqual([
      { code: CODE, severity: "warning", message: "Field 'title': malformed tag [toc:depth:0]", line: 2, sourceLine: 'title: "x" # [toc:depth:0]' },
      { code: CODE, severity: "warning", message: "Field 'author': malformed tag [toc:from:7]", line: 3, sourceLine: 'author: "y" # [toc:from:7]' },
      { code: CODE, severity: "warning", message: "Field 'n': malformed tag [toc:depth:12]", line: 4, sourceLine: "n: x # [toc:depth:12]" },
      { code: CODE, severity: "warning", message: "Field 'm': malformed tag [toc:x]", line: 5, sourceLine: "m: x # [toc:x]" },
      { code: CODE, severity: "warning", message: "Field 'p': malformed tag [toc:depth]", line: 6, sourceLine: "p: x # [toc:depth]" },
      { code: CODE, severity: "warning", message: "Field 'q': malformed tag [toc:depth:7]", line: 7, sourceLine: "q: x # [toc:depth:7]" },
      { code: CODE, severity: "warning", message: "Field 'r': malformed tag [toc:from:03]", line: 8, sourceLine: "r: x # [toc:from:03]" },
      { code: CODE, severity: "warning", message: "Field 's': malformed tag [toc:levels:2]", line: 9, sourceLine: "s: x # [toc:levels:2]" },
    ]);
  });
});
