---
id: 0019-numbering-tag
title: A template-wide [numbering:decimal] tag that checks decimal heading numbers, and a compare-numbering option for unique names
status: accepted
date: 2026-11-12
deciders: [owner]
---

# ADR 0019: The `[numbering:decimal]` tag, a heading numbering check

One opt-in template-wide tag, `# [numbering:decimal]` (with the optional `:dot` or `:nodot`,
`:from:N` and `:start:N`), written as a standalone comment line in the template frontmatter, asks
that the target headings from level `from` (default 2) carry decimal numbers by nesting depth
(`1`, `1.1`, `1.1.2`, an optional final dot), every sibling run starting at `start` (default 1;
a `0` part only with `start:0`). A heading tag, `[numbering:skip]` on a template heading, leaves
that heading and its subtree out of the numbering checks. The linter checks the numbers (six
findings, `MDTLE-H108` to `MDTLE-H203`) and checks the numbers written in the template (one template
error, `MDTLE-H204`). It never writes a number. The matcher is unchanged: the template carries the
numbers and still matches on exact text. A new option `[unique-headings-names:compare-numbering]`
makes `MDTLE-H103` compare heading names without the decimal prefix. Additive: a template without
the tags behaves as before. History: specified by phase N1 (docs only); implemented by N2
(grammar), N3 (engine), N4 (rules) and N5 (CLI and docs); `start`, `skip`, the message hints and
the small decisions (change C17, owner decisions of 2026-11-12) were specified by phase F1
(docs only) and implemented by F2 (grammar), F3 (engine) and F4 (rules, `--verify`, docs). The contract is spec 2.15 and 2.11.

## Context

- Mission B asks for numbered headings next to the TOC (ADR 0018). Authors number sections by
  hand (`## 1. Setup`, `### 1.1 Install`) and no tool checks that the numbers stay in order
  after a section is inserted or deleted.
- The proposal (`docs/proposals/toc-and-heading-numbering.md`, not tracked) offered a bare-text
  matching view (option A): inside a numbering scope a heading would be matched on its text
  without the number. That changes what the matcher reads, the first change to the core model,
  and needs level-by-level settling for a per-heading scope (proposal risk R2).
- Owner decisions (1 to 6 of 2026-11-11, plan assumptions 1, 8 to 12, 20; 7 to 10 of 2026-11-12):
  1. tag `[numbering:decimal]`, optional `:dot` / `:nodot` (omitted: the form is not checked),
     optional `:from:N` (default 2: the level-1 title is not numbered);
  2. decimal only, template-wide only, declared as a frontmatter line;
  3. depth counts nesting (a level skip adds one part), resync on the written number;
  4. the matcher is UNCHANGED (option C): the template carries the numbers and matches on exact
     text; the template numbers are checked by the same rules and reported as errors;
  5. `[unique-headings-names:compare-numbering]`, heading suffix and frontmatter line: `MDTLE-H103`
     compares the text without the decimal prefix; the default is unchanged;
  6. all findings are errors, each suppressible per anchor line; codes `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H200` to `MDTLE-H299`.
  7. (7 to 10: change C17, also in spec 2.15) `:start:N` (N 0 to 99, no sign, no leading zero,
     default 1) is the first last part of every sibling run; a `0` number part is valid only
     with `start:0`; the printed tag keeps `from:2` and `start:1` out and prints other values;
     a bad `N` is `MDTLE-S102`;
  8. `[numbering:skip]` on a template heading excludes that heading and its subtree from both
     walks (target and template), without a slot (the idea that a suppressed finding takes no
     slot is not adopted, owner decision: spec 2.15 keeps "a suppressed finding still moves the
     reference");
  9. the small open items are decided in spec 2.15 "Numbering small decisions": m3 (the first
     well-formed numbering line wins), m5 (which `#` lines are headings), m6 (nested
     `compare-numbering` scopes use the key of their own tag), `{number}` under `:dot` and the
     pattern gap after an unnumbered heading;
  10. four message hints (parenthesis, zero part, non-ASCII digits, inline markup) are appended
      to `MDTLE-H108` and `MDTLE-H109`.

- The E2 critical review left four interplay points open for this phase: the TOC entry text and
  slug of a numbered heading, a heading that the TOC omits, the order of fixers, and the
  `--verify` shape.
- Project rules: no tag regex outside `grammar/*.g4` (ADR 0002); a rule author and a test
  author differ; a finding anchors on one target line so `disable-line` works (4.4).

## Decision

- **Tag and placement.** `# [numbering:decimal]` alone on a template frontmatter comment line
  (the family of the filename comment and of `# [unique-headings-names]`), forms
  `decimal`, `decimal:dot`, `decimal:nodot`, each with an optional `:from:N` (one digit, 1 to
  6, a grammar predicate) and an optional `:start:N` (change C17, see "Start"), in this order only. After a key or in mixed comment text it is inert;
  the first well-formed numbering line wins and later ones are ignored silently; on a template heading it is a misplaced tag (`MDTLE-S103`,
  as `[frontmatter:optional]`); a bad argument is malformed (`MDTLE-S102`, standalone line
  `Filename comment:` form); a typo is unknown (`MDTLE-S100`/`MDTLE-S101`). Lexer keywords
  `NUMBERING`, `DECIMAL`, `DOT_WORD` (`DOT` is the `.` token), `NODOT`; parser `fmNumberingTag` in `fmTagBody`, no body
  alternative for `decimal` (change C17 adds one for `skip`, see "Skip"), no new `fmLine` alternative (the line parses as `fmFilenameLine`).
- **Prefix.** One parser reads the number from the stored heading text: a first character
  that is a digit, the first word `part ("." part)* "."?` with `part = [1-9][0-9]*`, and bare
  text after it. No digit first: NONE (missing); a digit first and anything else: BAD
  (malformed). One reader serves the walker, the template check and `compare-numbering`.
- **Walk.** One cause per heading, in this order: missing, malformed, depth, parent,
  sequence, form (the form only with `:dot` or `:nodot`). A stack of numbered ancestors gives
  the depth (nesting, as the TOC depth of 2.14), a heading above `from` empties the stack and
  restarts the numbering, and the walk resyncs on the written last part, so one deleted section
  is one `MDTLE-H202` and a wrong heading does not cascade onto its subtree. Suppression filters
  output only: a suppressed finding still moves the reference.
- **Codes.** `MDTLE-H108` heading-number-missing, `MDTLE-H109` heading-number-malformed, `MDTLE-H200`
  heading-number-depth, `MDTLE-H201` heading-number-parent, `MDTLE-H202` heading-number-sequence,
  `MDTLE-H203` heading-number-form (category `heading`, phase `target`, step `headings`, emitted
  after `MDTLE-H103` and before the TOC findings, target line order, anchored on the heading
  line), and `MDTLE-H204` heading-number-template (category `heading`, phase `template`, a
  template error like `MDTLE-S107`: printed on the template file in a lint run, `--verify` FAIL,
  not suppressible, section `Template heading numbers:`). `MDTLE-H205` to `MDTLE-H299` stay free.
- **Template numbers.** The same walker runs over the template headings of level `from` or
  deeper (template-only headings and pattern headings with their descendants are skipped; a
  pattern heading is an unknown gap for the next sibling). Because the matcher is unchanged
  the template pins the numbers of the headings it names, so the six target findings arise for
  headings the template does not pin: free detail, extras, pattern and repeat instances.
- **`compare-numbering`.** The only argument of `[unique-headings-names]`, in both placements.
  The key of a heading is its folded bare text when the prefix parser gives OK, else its whole
  folded stored text; at every level and whatever `from` says, so it works with or without a
  numbering line. Each scope uses the key of its own tag.
- **Interplay.** (a) The TOC entry text and slug use the raw heading content including the
  number (`[1. Scope](#1-scope)`); no change to 2.14; a finding prints the stored text, never
  the text without its number. (b) A heading omitted from the TOC is still numbered. (c)
  Numbering is report-only: no `--fix-numbering`, so no fixer order and no generic fixed-report
  member; renumbering by hand changes later slugs, the TOC reports and `--fix-toc` repairs it,
  and dead links outside the TOC are not reported. (d) `--verify` prints `Numbering:
[numbering:...]` after `Frontmatter:` and the JSON member `numbering` (string or `null`)
  after `frontmatterOptional`; the heading token `unique-headings-names:compare-numbering`;
  `schemaVersion` stays 1. (e) Fences, HTML comments, setext headings and CRLF follow the
  reader (2.13) and TOC (2.14) conventions.
- **Start (change C17).** `[numbering:decimal(:dot|:nodot)(:from:N)(:start:N)]`, the parts in
  this order only. `N` is an integer 0 to 99 without sign and without a leading zero (as
  `from:N` refuses `from:03`: `start:01` is malformed); `start:1` is the default. The first
  number of EVERY sibling run (every parent, the top run, each restart above `from`) carries the
  last part `N`; each later sibling the previous one plus one; "no sibling yet" is kept apart
  from "last part 0". A `0` number part is valid only with `start:0` (part `0 | [1-9][0-9]*`);
  without `start`, or with any other `start`, the grammar is the old `[1-9][0-9]*`, so existing
  templates are byte for byte as before. It combines with `dot`/`nodot` and `from` without any
  change to them. The printed tag is canonical: `from:2` and `start:1` are never printed, other
  values are, in the order `decimal`, form, `from`, `start` (messages, `--verify` text, JSON
  `numbering`). A bad `N` (out of range, non-digit, empty, leading zero, sign) is `MDTLE-S102`
  like the other malformed numbering forms.
- **Skip (change C17).** `[numbering:skip]` is a heading suffix tag (a new `bodyTagBody`
  alternative); the other placements are `MDTLE-S103` (after a key, alone on a frontmatter line)
  or inert (mixed comment text, a target), a bad argument is `MDTLE-S102`, a template-only heading
  gets `MDTLE-S105`, a second copy `MDTLE-S105`. In the target it is effective like the per-heading
  `[unique-headings-names]` switch (checked, matched, not template-only): the match and every
  target heading in its target section are SKIPPED (not walked: no finding, no slot, not a
  parent, no restart, whatever the level); the rule layer marks them, the walker matches
  nothing. In the template walk the heading and its template descendants are left out like a
  template-only heading and, unlike a `[pattern:...]` heading, it is NO gap. The TOC still lists
  a skipped heading (skip is not `[toc:omit]`), `MDTLE-H103` still compares it, the matcher is
  unchanged, and there is one new `--verify` token `numbering:skip`.
- **Hints and small decisions (change C17).** `MDTLE-H109` gains the hints `1)` (parenthesis) and
  `0.` (zero part without `start:0`), `MDTLE-H108` the hints non-ASCII digits and inline markup
  before the number, each a fixed sentence after `; hint: ` (spec 2.15 "Numbering messages and
  hints"); the template error `MDTLE-H204` carries them as it shares the detail. m3, m5, m6,
  `{number}` and the pattern gap are decided in spec 2.15 "Numbering small decisions"; they are
  no longer gaps.

## Consequences

- Positive: numbering is checked with no change to the matcher, so every existing fixture is
  the parity gate and a template without the tags gives the same findings.
- Positive: one cause per heading and a resync give short, actionable output; every finding
  has an anchor line, so `disable-line` removes that finding (not the follow-on finding of the
  next heading, see the negative points below).
- Positive: one prefix parser and one walker for the target check, the template check and
  `MDTLE-H103`: no drift between them.
- Negative: option C. The template pins the numbers it names: inserting or deleting a matched
  numbered section means editing the template too, and a missing optional section in the
  middle gives one `MDTLE-H202` in a target that the template accepts (worked example 2 of spec
  2.15): numbering and optional or conditional numbered sections do not combine well. Pattern
  headings (`[pattern:"{digits}. {text}"]`) are the way to number instances, or `disable-line`.
- Negative: a heading that starts with a number by nature (`2026 plans`, `3D models`) reads as
  numbered or malformed, with no escape syntax and no per-heading scope; `disable-line` is a
  partial remedy only: it removes the finding of that heading, and a suppressed finding still
  moves the reference, so a follow-on finding on the next heading stays.
- Negative: a heading without a number takes a sibling slot: `## Overview` followed by
  `## 1. Intro` gives `MDTLE-H108` on `Overview` and `MDTLE-H202` on `1. Intro`, and `disable-line` on
  one of them does not remove the other. Decided (owner decision of 2026-11-12, spec 2.15): a
  suppressed finding still moves the reference and the idea of a "no slot" suppression is not
  adopted; `[numbering:skip]` (template heading) or `disable-line` on both headings is the remedy.
- Resolved by change C17: the template could not exempt a heading under the switch (every
  template heading at level `from` or deeper needed a number or a `[pattern:...]` tag, so
  `Appendix` or `References` style headings were not expressible as exact text).
  `[numbering:skip]` exempts a heading and its subtree. Any other template heading at level
  `from` or deeper still needs a number, and `MDTLE-H204` is not suppressible.
- Negative (decided): the printed numbering tag is rebuilt from the settings
  (`numberingTagText`), not copied: lower case, and the defaults `:from:2` and `:start:1` are
  not echoed, so `[numbering:decimal:from:2:start:1]` prints as `[numbering:decimal]`
  (messages, the `--verify` `Numbering:` line and the JSON `numbering` member). The written
  text is not stored.
- Negative: a malformed number on a template-named heading gives two findings for one cause
  (`MDTLE-H001` missing, from the unchanged matcher, and `MDTLE-H109`); they say different things and
  are separately suppressible.
- Negative: a new class of template error (`MDTLE-H204`) in the `heading` range, phase `template`;
  every place that lists the template errors gains a code.
- Negative: the unique-names option has no JSON member in `--verify`.
- Follow-up, done (history): N2 grammar, N2b tests, N3 engine, N3b tests, N4a to N4c rules, N4f
  fixtures, N5 CLI, README, `docs/migration.md` (a template that already writes `[numbering:...]`
  was an unknown or malformed tag before and now activates the rule or is `MDTLE-S102`),
  `docs/architecture.md`, CHANGELOG; the spec 4.3 rows and the pin of
  `tests/consistency/rules.test.ts` (100 codes) came with the rules.

## Alternatives considered

| Option                                                            | Pros                                                     | Cons                                                                                                          | Verdict                          |
| ----------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Template carries the numbers, matcher unchanged (option C)        | No matching change; parity gate is the existing fixtures | Template pins numbers; inserting a section edits the template                                                 | **Chosen** (decision 4)          |
| Bare-text matching view (option A of the proposal)                | `## Scope` matches `## 2. Scope`; sections insert freely | First change to what the matcher reads; per-heading scope needs level-by-level settling; patterns need a rule | Rejected (decision 4)            |
| Numbers by pattern only (`[pattern:"{digits}. Scope"]`, option B) | Works today                                              | Verbose; cannot express the sequence                                                                          | Kept as the way for instances    |
| Template-wide frontmatter line only                               | One place; additive grammar (the filename-line family)   | No per-heading scope                                                                                          | **Chosen** (decision 2)          |
| Per-heading tag with region scope                                 | Number one subtree                                       | Needs the match first; not asked                                                                              | Not built                        |
| Number by level (a part per level)                                | Simple                                                   | A skipped level leaves a hole in the number                                                                   | Rejected: depth counts nesting   |
| Strict sequence (no resync)                                       | Every wrong number reported                              | One deleted section floods the output                                                                         | Rejected: resync on written      |
| Resync on the expected number                                     | Simple                                                   | A deleted section reports every later heading                                                                 | Rejected                         |
| Check the form always (consistent per level)                      | Catches mixed `1.` and `2`                               | Not asked; a default the owner rejected                                                                       | Rejected: `:dot` / `:nodot` only |
| `alpha` and `roman` styles                                        | Appendix letters                                         | Roman and alpha ambiguity (`C.`, `I.`); not asked                                                             | Not built                        |
| `--fix-numbering`                                                 | Renumber in one step                                     | A decision for every inserted or deleted section; changes later slugs; a fixer order against `--fix-toc`      | Rejected: report-only            |
| Strip the number from the TOC entry text and slug                 | Stable anchors across renumbering                        | Differs from the extension's list; no change to 2.14 wanted                                                   | Rejected (decision a)            |
| Exempt TOC-omitted headings from numbering                        | Numbers follow what the TOC shows                        | Numbering would depend on presentation comments                                                               | Rejected (decision b)            |
| `compare-numbering` as the default of `MDTLE-H103`                | One rule for numbered files                              | Changes every existing template with numbered names                                                           | Rejected: opt-in option          |
| `compare-numbering` only inside a numbering scope                 | Tied to the tag                                          | Needs a numbering line and a scope; the owner wants it to work without                                        | Rejected                         |
| One code for the six findings                                     | One row                                                  | One suppression for six causes; less precise                                                                  | Rejected: one per cause          |
| Template numbers as warnings                                      | Template stays usable                                    | Hidden outside `--verify`; the owner asked errors                                                             | Rejected (decision 4)            |

## Research

- `docs/proposals/toc-and-heading-numbering.md` (not tracked): the placement table (4.2), the
  numbering check (5.3), the finding list (section 6), the interplay table (section 7) and the
  fixture outline (section 12).
- Owner decisions of 2026-11-11 and 2026-11-12, recorded above.
- Contract: `docs/spec.md` 2.6, 2.7, 2.10, 2.11, 2.12, 2.13, 2.14, 4.1 to 4.4, 8.3, 8.5; ADR
  0012 (positional matching), ADR 0013 (unique names), ADR 0015 (a frontmatter switch line),
  ADR 0018 (the TOC).
- Code collision check (2026-11-12, before the codes were allocated): `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H200` to `MDTLE-H299`
  appeared only as reserved prose in `docs/spec.md` 4.2 and 2.14 and in this ADR; no rule, test,
  fixture or source file used them. `MDTLE-S100` to `MDTLE-S103` and `MDTLE-H001` exist and are reused.

## Notes

- Spec 2.15 and 2.11 are the normative text. When this ADR and the spec disagree, fix both in
  one change.
- Readings the owner may overturn (the spec states each): a level skip is not itself a
  finding, a number by level (`1.1.1` for an H4 under an H2) is `MDTLE-H200`; a heading above
  `from` restarts the numbering; the `compare-numbering` key reads the prefix at every level;
  `{expected}`, `{parent}` and `{prev}` print in the canonical form (the final dot only under
  `:dot`), `{number}` as written without its final dot (`MDTLE-H203` prints it whole); the JSON `numbering` member follows `frontmatterOptional`.
- Spec 4.3 holds the rows of the seven codes; `pnpm run check:rules` needs a registered rule for
  every row (spec 2.15, 4.3).

## Open points

- A JSON member for the `compare-numbering` option of the template-wide line.
- Per-heading scope and an `alpha` style, if a real template needs them.
- Revisit the bare-text view (option A) if option C proves too noisy for templates with many
  optional numbered sections.
- Whether a template heading below a pattern heading should be checked (today skipped).
- Decided (owner decision of 2026-11-12, kept): a heading without a number takes a sibling slot
  and a suppressed finding still moves the reference, so `disable-line` removes only that
  heading's finding (`## Overview` then `## 1. Intro`: `MDTLE-H108` and `MDTLE-H202`). No longer open.
- Numbering and optional or conditional numbered sections: an absent optional section gives one
  `MDTLE-H202` on the next pinned number (worked example 2); today the answer is patterns or
  `disable-line`. This limitation stays.
- The other known gaps of change C17 (a lost skip match, `compare-numbering` on a skipped heading,
  `start` for every run, skip on the H1, the markup hint) are listed in spec 2.15, "Numbering
  known gaps".
