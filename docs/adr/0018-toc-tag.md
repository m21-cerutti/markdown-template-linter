---
id: 0018-toc-tag
title: A [toc] tag that checks and writes a table of contents, compatible with Markdown All in One
status: accepted
date: 2026-11-11
deciders: [owner]
---

# ADR 0018: The `[toc]` tag, a table of contents check and generator

One opt-in tag, `[toc]` (with `[toc:depth:N]`, `[toc:from:N]` and `[toc:omit]`), written on a
template heading, makes the matching target section a table of contents (TOC). The linter checks the
first list of that section against the headings of the file (eight findings, `MDTLE-H300` to
`MDTLE-H307`), and `--fix-toc` rewrites that list. Revised on 2026-11-11 (phase U1, docs only): the
omit comments act only alone on the line above the heading, and `[toc:omit]` omits the target
heading that a template heading matches (decision 6 and 10 below). Both read one list builder whose output is the
output of the VS Code extension Markdown All in One 3.6.3 ("the extension"), so a list written
by either tool passes the check of the other. A new `toc:` block of `md-template-lint.yml`
holds the list settings. Additive: a template without the tag behaves as before. Specified by
phase T1 (docs only); implemented by T2 (grammar), T3 (engine), T4 (rules), T5 (CLI). The
contract is spec 2.14.

## Context

- Mission B asks for a TOC check that does not fight the editor. Authors keep their TOC up to
  date with the extension (on save, or "Update Table of Contents"). A check with its own list
  format would flag every list the extension writes, and a generator with its own format would
  be undone by the extension on the next save.
- The extension is a moving reference. Its source (version 3.6.3) was read, not run
  (`tmp/research_maio-toc.md`, git-ignored). It has two behaviours that are bugs by any
  reading: leading rows deeper than a later row are dropped, and a duplicate slug that
  collides with an earlier suffixed slug is not renumbered (`a`, `a-1`, `a-1`).
- The proposal (`docs/proposals/toc-and-heading-numbering.md`, not tracked) answered several
  questions differently from the owner decisions of 2026-11-11: the TOC lists the whole file
  and not only the TOC section's level range (question 3), the anchor algorithm follows the
  extension and is selectable (question 4), and the tool also WRITES the list (non-goal N1 is
  reversed).
- The reader exists: ADR 0017 and spec 2.13 give the list blocks, the items, the nesting and
  one inline link per item. It is lenient and syntactic: it does not know which block is a TOC
  and does not tie a nesting depth to a heading level.
- The template is the schema: where a TOC must exist is a template property, and the tagged
  heading is the place. Settings that depend on the project (levels, slug mode, marker) are
  not template content and belong to the config.
- Project rules: no tag regex outside `grammar/*.g4` (ADR 0002); a rule author and a test
  author differ; a finding anchors on one target line so `disable-line` works (4.4).
- Owner decisions (2026-11-11, plan assumptions 1 to 7, 11, 12, 21):
  1. tags `[toc]`, `[toc:depth:N]`, `[toc:from:N]`; per heading only, no template-wide switch;
  2. the first list after the heading is the TOC;
  3. check and generator, the generator is `--fix-toc` on the lint command;
  4. a `toc:` config block (`levels` default `2..4`, `slugifyMode` default `github`, `marker`,
     `indentSize`, `orderedList`), `.vscode/settings.json` is not read;
  5. mimic the extension, copy its two quirks on purpose and document them;
  6. omit comments `<!-- omit in toc -->` and `<!-- omit from toc -->`, REVISED 2026-11-11: they
     omit only when alone on the line directly before the heading (the whole line, trailing
     spaces and tabs removed, is exactly one of the two comments, from column 0; a blank line
     breaks it). The trailing form (`## Summary <!-- omit in toc -->`) no longer omits;
  7. all eight findings are errors, each suppressible on its anchor line;
  8. codes `MDTLE-H300` to `MDTLE-H399`, the template side reuses `MDTLE-S102`, `MDTLE-S103`, `MDTLE-S105`;
  9. the reader is consumed as a lenient syntactic reader (below);
  10. NEW 2026-11-11: the template heading tag `[toc:omit]` omits the target heading the template
      heading matches (every instance of a repeat or pattern run) from every TOC of the file; it
      combines with `[toc]` and the other forms (`## Summary [toc] [toc:omit]`); the builder
      receives the omitted-by-tag lines from the check and the generator drivers, computed by
      one helper.

## Decision

- **Tag and placement.** `[toc]`, `[toc:depth:N]` and `[toc:from:N]` (`N` is one digit, 1 to 6)
  and `[toc:omit]` (no argument; `[toc:omit:x]` and `[toc:omit:3]` are malformed, `MDTLE-S102`) as heading suffix tags on a template heading of any level. After a frontmatter key
  the tag is a misplaced body-only tag (`MDTLE-S103`, `Field '{key}'` form, as `[pattern:...]`, one
  per tag); on a standalone frontmatter comment line it is inert and unreported (spec 2.1), also
  when its argument is malformed (`MDTLE-S102` is for key lines and headings only). A bad argument on
  a heading or after a key is malformed (`MDTLE-S102`), a copy that cannot act is a conflict
  (`MDTLE-S105`: a second copy `already set by [toc:omit]`, and any toc tag on a
  `[presence:template-only]` heading). Lexer keywords `TOC`, `DEPTH`, `FROM`, `OMIT`; parser rule
  `bodyTocTag` (with the alternative `TOC COLON OMIT`); `fmTagBody` is
  unchanged. `[toc:omit]` takes the `family()` path of `[toc:depth:N]` after a key, so it needs no
  change in the two bare-tag paths. The `NUMBER` token exists; the digit check (one digit, 1 to 6) is a grammar
  semantic predicate like `repeatCount`, so `[toc:depth:0]` is `MDTLE-S102` even after a key. Today the bare `[toc]` is not known to the frontmatter
  classification (`MDTLE-S100` after a key and on a standalone line), so T2 changes two paths in
  `src/tags/parser.ts`: the bare branch of `classifyFrontmatter` (returns the `wrong-region`
  finding of `[toc]`, which gives `MDTLE-S103` on a key line) and the standalone-line path
  (`FmUniqueNamesLineContext` in `buildFrontmatter`, whose `reportUnknown` drops that finding).
- **Arguments.** `from:N` and `depth:N` replace the first and the last bound of the config
  `levels` range for that TOC. They are not new filters on top of it.
- **List format = the extension's.** `-` bullets (or `N.` with `orderedList`), indentation
  relative to the shallowest listed level, rows `[text](#slug)`, entry text escaped as the
  extension does (`& * < > [ \ ] _` and the backtick are escaped in plain text, code spans,
  emphasis and `strong` kept, links, images and inline HTML dropped), slugs by the selected
  mode, duplicate suffixes `-1`, `-2`, omit (comment alone on the line above, or `[toc:omit]`),
  `levels` default `2..4` (the extension default is `1..6`: a documented difference).
- **Omit rule.** An omitted heading hides that heading only, never its subheadings, and still
  takes part in the slug map. Two ways, usable together: the omit comment alone on the line
  directly before the heading, and the tag `[toc:omit]` on the matching template heading. The
  trailing form omits nothing: like every trailing HTML comment it is dropped from the stored
  heading text (so the heading still matches its template heading, no `MDTLE-H001`) and kept in the
  raw content that entry text and slug are built from (`## Foo <!-- omit in toc -->` has the
  base slug `foo-`); the heading is listed like any other. The builder never reads the template: it receives the omitted-by-tag lines from the
  caller, and the check and `--fix-toc` compute them with one shared helper from the same match.
  A `[toc:omit]` heading with no match omits nothing and gives no finding; a heading with
  `[toc:omit]` alone is not a TOC heading.
- **The two quirks are copied on purpose.** Leading rows that are indented are dropped from the
  list, and a suffixed slug is not registered, so `## A`, `## A`, `## A-1` give `a`, `a-1`,
  `a-1`. Reason: the goal is a list the extension would write, byte for byte; a "fixed" list
  would be rewritten by the extension on every save. Both are stated in the spec as quirks, so
  a later change is a conscious one.
- **One builder, two consumers.** One module builds the expected rows (headings, omit, levels,
  slugs, entry text, relative depth) and one formats them. The check compares the block with
  the rows and `--fix-toc` writes the formatted rows. Slug and entry text are never computed
  anywhere else. This is the guard against drift, the main risk of the feature.
- **The check is lenient where the extension is configurable.** It never reports the marker
  kind, the ordinals or the indentation unit (2 spaces, 3, 4 or tabs all pass); it reports
  text, anchor, order, relative nesting, missing and repeated entries and non-link items. A
  file that the extension wrote with other settings passes. `--fix-toc` writes the canonical
  format of the `toc:` block.
- **Reader consumption.** The block is the first list block that starts after the TOC heading
  and before the next heading. `readListBlocks` is called lazily, only for a target whose
  template has an effective `[toc]`. Entries are compared by text, anchor and relative
  nesting; the reader's `depth` is compared with a depth computed by the same stack algorithm
  over the expected rows, never with a heading level. A NOT-LINK item in the block is the
  finding `MDTLE-H301` and makes `--fix-toc` refuse the block.
- **`--fix-toc`.** Before linting, for each effective TOC of each target: replace only the
  lines `startLine..endLine` of the one selected block by the formatted rows, keep every other
  byte (BOM, line endings, final newline), write only when the text changes, then lint the new
  text. Refused, nothing written, when no list follows the heading or the block holds a
  NOT-LINK item; the lint step of the same run reports why. A second run is a no-op. The flag
  is incompatible with `--verify` (`MDTLE-E203`). Works in file-list mode (lint-staged).
- **Config.** `toc:` block, global, every key optional, strict validation (`MDTLE-E003`,
  `MDTLE-E004`). `.vscode/settings.json` is never read: the project config is the one source and
  a lint result must not depend on an editor setting file that CI does not have.
- **Codes.** `MDTLE-H300` toc-empty, `MDTLE-H301` toc-entry-not-link, `MDTLE-H302` toc-heading-unlisted,
  `MDTLE-H303` toc-entry-dead, `MDTLE-H304` toc-entry-text, `MDTLE-H305` toc-entry-order, `MDTLE-H306`
  toc-entry-depth, `MDTLE-H307` toc-entry-duplicate. Category `heading`, phase `target`, step
  `headings`, emitted after `MDTLE-H103`. `MDTLE-H308` to `MDTLE-H399` stay free.
- **`--verify`.** Heading rule tokens `toc`, `toc:from:N`, `toc:depth:N`, `toc:omit`; no new JSON member
  in verify (the tag has no template-wide form). Lint JSON gains the optional file member
  `tocFixed` when `--fix-toc` rewrote the file. `schemaVersion` stays 1.
- **Not built.** The research gaps stay gaps and are listed in the spec: backslash escapes and
  entities in heading text, named entities other than the five, full reference links, the zola
  slug mode (needs a WASM module), setext headings, `#` lines in multi-line HTML comments,
  tab indentation on write, `plaintext`, `omittedFromToc`, `<!-- no toc -->`.

## Consequences

- Positive: a TOC that the extension keeps up to date is checked without a fight, and CI
  catches a TOC that nobody regenerated; `--fix-toc` repairs it in one step, also as a
  lint-staged task.
- Positive: one builder; the round trip (`--fix-toc`, then check) holds by construction and is
  tested.
- Positive: additive and opt-in. A template without `[toc]` gives the same findings and the
  same JSON as before, except the optional file member `tocFixed` under `--fix-toc`.
- Negative: a moving reference. The extension may change its output; the spec pins 3.6.3 and
  the tests pin the research examples.
- Negative: two copied quirks. A file can be "right" by the extension and surprising: a
  leading deeper heading is missing from the list without a finding.
- Negative: a narrow inline reader for heading text is needed for entry text and slugs
  (emphasis, code spans, links, images, inline HTML, escapes). Edge cases remain gaps (spec
  2.14 "Known differences and gaps").
- Negative: a stale `#` line inside a multi-line HTML comment counts as a heading here and
  not in the extension, and setext headings count there and not here: a list written by the
  extension for such a file can differ.
- Negative: the default `levels` `2..4` differs from the extension default `1..6`; a project
  that uses the extension defaults sets `levels: 1..6`.
- Negative: the omit comment is narrower than the extension's. The extension also accepts the
  trailing form; this tool does not, so such a heading is listed like any other (its stored
  text is still `Summary`, the comment stays in the raw content and the slug). A file that the
  extension updates with a trailing omit comment gives `MDTLE-H302` when its list lacks the heading
  (named by its raw content), and needs the comment moved to its own line above the heading, or
  `[toc:omit]` on the template heading (spec 2.14 "Known differences and gaps").
- Positive: the heading line stays free of an omit comment; the end of a heading line is where
  the disable directives live, and a raw content with extra comments gives surprising entry
  texts and slugs. The line above is unambiguous.
- Negative: a rewritten list loses tab indentation and any marker mix. A directive comment
  cannot sit inside the list (a comment line closes the block, 2.13), so suppressing one
  entry needs a range around the list.
- Follow-up: T2 grammar, T3 engine, T4 rules and fixtures, T5 CLI, README and
  `docs/migration.md`, spec 4.3 rows and the pins of `tests/consistency/rules.test.ts` (the
  4.3 table then holds 8 more codes).

## Alternatives considered

| Option                                                        | Pros                                          | Cons                                                                                                                                                        | Verdict                          |
| ------------------------------------------------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Check and generator, extension-compatible output, `[toc]` tag | One format in editor, CI and hooks            | Copies two quirks; tracks a moving reference                                                                                                                | **Chosen**                       |
| Template-wide switch (`# [toc]` on a frontmatter line)        | One line, no heading needed                   | Needs a location heuristic ("which list?"); a TOC needs a place, and the heading is it                                                                      | Rejected (question 2)            |
| Report-only check, no generator                               | Smaller; no write path                        | A failing check with no fix; the editor extension and the linter would still need to agree                                                                  | Rejected (non-goal N1 reversed)  |
| Own list format and slug rule                                 | No quirks, a cleaner spec                     | Every list the extension writes fails; the extension rewrites ours on save                                                                                  | Rejected                         |
| Fix the two quirks                                            | Better lists                                  | The extension then rewrites them; the check and the editor disagree                                                                                         | Rejected (decision 5)            |
| Read `.vscode/settings.json`                                  | Zero config for a project that already set it | A lint result depends on an editor file that CI lacks; two sources of truth                                                                                 | Rejected (decision 4)            |
| Strict check (marker kind, ordinals and indentation unit)     | The check equals the generator byte for byte  | Flags a list the extension wrote under other settings; many noisy findings                                                                                  | Rejected: lenient check          |
| `markdown-it` as a dependency for entry text and slugs        | Exact extension fidelity, escapes gap closed  | A runtime dependency with transitive packages, for one narrow job                                                                                           | Rejected for now (see Notes)     |
| Marker comments `<!-- toc -->` ... `<!-- tocstop -->`         | Explicit range                                | The extension does not use them; a second convention                                                                                                        | Rejected (proposal N4)           |
| Omit comment: keep the trailing form as the extension does    | Same files as the extension; no moved comment | The end of a heading line is where the disable directives live, and the raw content with extra comments gives surprising entry texts and slugs (`summary-`) | Rejected (2026-11-11)            |
| Omit comment alone on the line above only, plus `[toc:omit]`  | Heading text stays exact; one rule, two ways  | Narrower than the extension: a trailing comment must be moved above the heading                                                                             | **Chosen** (2026-11-11)          |
| Omit by template tag only (no comment)                        | No comment in the target at all               | Cannot omit a heading that the template does not constrain; breaks files written by the extension                                                           | Rejected                         |
| Compare entry text only, never anchors                        | Ignores slug drift between hosts              | A dead link passes; the main point of a TOC check is working anchors                                                                                        | Rejected                         |
| Findings merged (unlisted and dead, order and depth)          | Fewer codes                                   | Less precise anchors; one cause per finding is the project style                                                                                            | Rejected (decision 7: all eight) |

## Research

- `tmp/research_maio-toc.md` (git-ignored): the extension 3.6.3, traced from its source, not
  run: list format, entry text, slug modes, duplicates, levels, omit comments, update logic,
  gaps (backslash escapes, emoji variation selectors).
- `docs/proposals/toc-and-heading-numbering.md` (not tracked): the findings list (section 6),
  the placement table (4.1) and the failure cases (section 12).
- Owner decisions of 2026-11-11, recorded above.
- Contract: `docs/spec.md` 2.6, 2.10, 2.11, 2.12, 2.13, 4.1 to 4.4, 6.3, 7.1, 8.3, 8.5; ADR 0013
  (a per-heading switch on a matched section), ADR 0015 (format), ADR 0017 (the reader).
- Code collision check: `MDTLE-H300` to `MDTLE-H307` appear only in this ADR and in spec 2.13 and
  ADR 0017 as reserved prose; no rule, test or fixture uses them. `MDTLE-S102`, `MDTLE-S103` and
  `MDTLE-S105` exist as template diagnostics.

## Notes

- Spec 2.14 is the normative text. When this ADR and the spec disagree, fix both in one
  change.
- The dependency choice for heading inline text is T3's to confirm: the spec fixes the
  behaviour (a CommonMark subset, markdown-it commonmark reference); adding `markdown-it`
  would need an ADR note and is not assumed. T3 confirmed: no dependency; the subset is a
  hand-written scanner (`src/engine/toc-inline.ts`), the slugs are in `src/engine/toc-slug.ts`
  and the rows builder and formatter in `src/engine/toc.ts`. The `vscode` slug punctuation
  list and the `gitlab` product suffix were first written from memory; phase V1 replaced them
  by the extension source (Markdown All in One master 066996a) after a run against the real
  function on markdown-it 13.0.2 (see spec 2.14 "TOC known differences and gaps").
- The write-failure run code for `--fix-toc` is `MDTLE-E104` (exit 2), allocated by T5 and listed
  in the 4.3 tables.
- Review point after T5: run the extension on a file written by `--fix-toc` and the reverse,
  in a sandbox, to confirm the round trip on a real editor (the research was not executed).
