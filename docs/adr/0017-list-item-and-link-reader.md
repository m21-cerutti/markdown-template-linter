---
id: 0017-list-item-and-link-reader
title: Read list items and one inline link in the grammar, narrow scope, fail closed
status: accepted
date: 2026-11-11
deciders: [owner]
---

# ADR 0017: Narrow list-item and inline-link reader in the grammar, fail closed

The linter reads Markdown lists from instance files with a small reader built in the ANTLR
grammar. It reads bullet items (`-`, `*`, `+`), ordered items (`N.`), their nesting by
indentation, and exactly one inline link of the form `[text](#anchor)` per item. Everything
else becomes a NOT-LINK item node and never throws. The TOC feature of mission B (epic E2) is
built on this node; heading numbering reads headings, not lists. Specified by phase I1 (docs
only); implemented by I2 (grammar and parser); tested by I3; revised by I4 (block split on
marker change, empty anchor, balanced parentheses). The contract is spec 2.13.

## Context

- Mission B adds `[toc]` (a check and a generator compatible with Markdown All in One 3.6.3)
  and `[numbering:decimal]`. `[toc]` must read an existing Markdown list from an instance
  file: its items, their nesting and the link of each item (numbering reads headings only). No
  such reader exists. The lexer only has a whole-line `BODY_LIST_ITEM` token that nothing reads
  (`grammar/MdTemplateLexer.g4`, fragment `F_LIST`).
- The extension writes `- [text](#slug)` rows (or `1. [text](#slug)`), one per heading, nested
  by indentation (2 spaces per level for bullets, 3 for ordered, tabs when the editor uses
  tabs). It finds a TOC by its first item: a `#` link, exactly one link, last inline token.
  The check must accept what the extension writes and refuse what it cannot read with
  confidence (`tmp/research_maio-toc.md` sections 1 and 6).
- Project rule (AGENTS.md, ADR 0002): no tag regex outside `grammar/*.g4`. The grammar is the
  single source of what the tool reads from a Markdown file.
- The reader runs on target files written by people, so any input must give a result. A
  throwing reader would turn a typo in a list into an internal error.
- Owner decision (plan assumption 13, mission B): the inline layer (list items and inline
  links) is built first, in the grammar, under an ADR, failing closed.

## Decision

- **Where.** In the two grammar files, as part of the body region (ADR 0002): list lines and
  their inline content are lexed and parsed there, and a small TypeScript module turns the
  parse into the reader result of spec 2.13. No list or link regex lives outside
  `grammar/*.g4`. The reader adds no tag, no rule and no diagnostic.
- **Scope, read.** Bullet items (`-`, `*`, `+`) and ordered items (`N.`, one to nine digits).
  Nesting by indentation, relative: an item deeper than the previous open item is its child,
  whatever the number of spaces or tabs. A top-level item whose marker kind (`-`, `*`, `+`,
  ordered) differs from the first item of the block starts a new block, as in CommonMark; a
  nested item with another marker stays a child. Per item, exactly one inline link of the
  form `[text](#anchor)` and nothing else on the item line. The anchor may be empty (`(#)`,
  written by the extension for an empty slug) and may hold balanced parentheses
  (`(#foo-(bar))`, written by the `vscode` and `azureDevops` slug modes).
- **Lenient, syntactic.** The reader says what a line looks like, not whether a TOC is right.
  A consumer compares text, anchor, marker kind, ordinal and indentation columns with what it
  regenerates, and does not map the relative `depth` to a heading level.
- **Scope, NOT read (fail closed).** Every other item shape is read as a NOT-LINK item node
  with a reason: a reference link `[text][ref]`, an HTML anchor `<a ...>`, an image link
  `![alt](...)`, several links, a link whose target does not start with `#`, text before or
  after the link, a task-list box `[ ]` or `[x]`, a link with a title, an angle-bracket
  target or an unclosed `(` in the target, an item without a link, an item that continues on a
  following line. Items inside a fenced code block and inside a block quote are not read at all
  (they are not list lines for the reader).
- **Never throws.** Any sequence of lines gives a result. An item that cannot be read as a
  link is a NOT-LINK node. A line that is not an item either continues the item right above
  it (no blank line between; that item becomes NOT-LINK with reason `multi-line`) or ends the
  list; a blank line leaves the list open until the next non-blank line decides (an item
  continues it only if it passes the marker rule first: a depth-0 item with another marker kind
  starts a new block; anything else ends it). The exact rule is spec 2.13 "List blocks". The
  reader never guesses a link: when in doubt it is NOT-LINK, so a later check reports it instead
  of passing it.
- **Output.** A list block is a run of items with line positions; each item carries marker
  kind, ordinal, indentation, depth, parent, raw text, and either the link (text and anchor)
  or the NOT-LINK reason (spec 2.13).
- **Consumers.** The `[toc]` check and generator (E2) read this node; no other consumer
  exists. A NOT-LINK item is the input of the future `entry-not-link` finding; the reader
  itself reports nothing, so ADR 0017 allocates no rule code. Codes `MDTLE-H300` to `MDTLE-H399`
  (TOC) stay for T1. A generator rewrites only `startLine..endLine` of one block.

## Consequences

- Positive: one reader serves the TOC check and the generator round trip, so the two cannot
  disagree on what a list item is.
- Positive: the rule "no tag regex outside the grammar" stays true; the narrow scope keeps the
  grammar change small enough to review and to test exhaustively (I3).
- Positive: fail closed means a list the tool cannot read produces a finding in E2, never a
  false pass and never a crash.
- Negative: valid Markdown the extension itself would read is refused: a TOC with link titles,
  angle-bracket targets or multi-line items is NOT-LINK, and a `N)` line is plain text, not an
  item. Accepted: the extension never writes those.
- Negative: one deliberate deviation from CommonMark list structure (spec 2.13): an indented
  paragraph after a blank line ends the list instead of belonging to the item.
- Negative: known limits (spec 2.13): multi-line HTML comments and raw HTML blocks are not
  tracked (a commented-out list is read as a list), setext headings are not headings, and a
  code span ending in a backslash is cut by the escape rule.
- Changed: the stage-1 fragment `F_LIST` (whole-line `BODY_LIST_ITEM`) uses the fragment
  `F_DIGIT9`, which the reader shares, and the stage-1 rules `B_BREAK` and `DS_BREAK` (token
  `BODY_BREAK`) use the fragment `F_BREAK`, which the reader shares too; they come before
  `B_LIST` and `DS_LIST`. So `1)` lines, lines with ten or more digits and thematic breaks
  (`* * *`, `- - -`) are no longer `BODY_LIST_ITEM` (AST kind `text`). The nine-digit limit is a
  rule of the reader and matches CommonMark. Existing fixtures are unchanged. `[content:list]`
  (`MDTLE-C301`) keeps its own definition and is not touched.
- Follow-up: phases I2 (grammar, parser), I3 (tests); T1 writes the finding codes on top of
  the node.

## Alternatives considered

| Option                                                          | Pros                                  | Cons                                                                   | Verdict                                            |
| --------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------- |
| Narrow reader in the grammar, one inline link, fail closed      | Matches the project rule; small; safe | Refuses valid Markdown the extension never writes                      | **Chosen**                                         |
| Regexes in TypeScript for items and links                       | Fastest to write                      | Forbidden by the project rule (tag regex outside `grammar/*.g4`)       | Rejected                                           |
| Full CommonMark parser (a dependency, or a full inline grammar) | Reads every list the extension reads  | Large dependency or grammar; dozens of edge cases; far beyond the need | Rejected                                           |
| Read lists only through the extension's own output shape        | No new reader                         | Cannot say why a hand-edited list fails; no nesting for the TOC check  | Rejected                                           |
| Best-effort reader (guess the link in odd items)                | Fewer findings                        | A false pass hides a broken TOC                                        | Rejected                                           |
| Support titles, angle brackets and `N)` now                     | Closer to CommonMark                  | The extension never writes them; more grammar and tests for no user    | Rejected (can be added later behind the same node) |

## Research

- `tmp/research_maio-toc.md` (git-ignored): list format, indentation, TOC detection by first
  item, entry text escaping, omit comments (extension 3.6.3, traced from source, not run).
- Contract: `docs/spec.md` 1.1 (line endings), 2.6 (headings, fences), 2.13 (this reader);
  ADR 0002 (grammar structure).
- Code collision check: the reader emits no diagnostic, so no code is used or reserved here.

## Notes

- Spec 2.13 is the normative text. When this ADR and the spec disagree, fix both in one change.
- Review point: after E2, check whether TOC lists written by the extension with `inherit`
  indentation (editor tab size 4) read as expected; relative indentation should cover it.
