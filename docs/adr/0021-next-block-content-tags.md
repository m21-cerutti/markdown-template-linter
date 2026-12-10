---
id: 0021-next-block-content-tags
title: The table and list content tags become next-block tag comments
status: accepted
date: 2026-11-24
deciders: [owner]
---

# ADR 0021: Next-block content tags

`[content:table]` and `[content:list]` leave the heading suffix. They are written as a one-line
comment, `<!-- [content:table] -->`, that binds to the NEXT block of the template. The heading
form is removed with no migration code. Breaking change.

## Context

- A heading suffix tag describes a heading and its whole section. It cannot say WHICH block of the
  section is meant, so `## Results [content:table]` is ambiguous when the section holds a table, a
  list and prose, and a template cannot check that a block of the right kind sits where the
  author put it.
- The target check read any line of the section, so the template author had no way to state a
  block, and the template and the target used two definitions of a table row and a list item.
- The content tag refactor (plan `content-tags-refactor`) adds block kinds (table, list,
  paragraph, fence) and later content types; each needs a place in the template, which a heading
  cannot give.

## Decision

1. Tag form: a body HTML comment on ONE line whose WHOLE content is one bracket tag,
   `<!-- [content:table] -->` or `<!-- [content:list] -->`. A multi-line comment, prose around a
   bracket, a trailing comment after other text and a comment inside a fenced code block are never
   tag comments. A comment that starts with `md-template-lint` stays a directive.
2. Binding: the tag binds to the next block of the template. Blank lines, prose comments and
   directive comments are skipped. Consecutive tag comments stack on the same block. Block kinds
   are `table`, `list`, `paragraph` and `fence`; a heading or the end of the file after the tag
   leaves it dangling.
3. One classifier: `src/tags/line-kind.ts` classifies a line (table row, list item, fence, blank,
   text). The template binding (`bindNext` in `src/tags/parser.ts`) and the target rules
   (`MDTLE-C201`, `MDTLE-C301`) both use it. List markers are `-`, `*`, `+`, `N.` and `N)` with any
   decimal digit; whitespace is the Unicode set of the value predicates.
4. New codes: `MDTLE-C101` dangling tag comment, `MDTLE-C102` wrong block kind (target phase,
   reported per target), `MDTLE-S401` unknown tag in a body comment and `MDTLE-S402` malformed tag in
   a body comment (template warnings). `MDTLE-C201` and `MDTLE-C301` check the matched target section
   outside fences, and only for a tag bound to a block of its kind.
5. No migration code: `## T [content:table]` is a malformed heading tag (`MDTLE-S102`), reported with
   `MDTLE-H001` and `MDTLE-H106` at the target. The CHANGELOG states the move: put the tag in a
   comment before the table.
6. Extension point: `[content:table:<modifier>]` is reserved in the grammar. No modifier exists,
   so any modifier is malformed (`MDTLE-S402`) today.

## Consequences

- Breaking for every template that uses `[content:table]` or `[content:list]` on a heading: the
  heading now reports `MDTLE-S102` and no content check runs for it. Update templates before
  upgrading.
- The shipped templates under `templates/` and the test fixtures are converted to the comment
  form. Each tag comment needs a block of its own kind after it in the template, so a template
  section shows an example table or list.
- `MDTLE-C101` and `MDTLE-C102` are reported per target, anchored on the first matched section of
  the tag's template section; a dangling or wrong-kind tag checks nothing else.
- Consequence of the target phase: the `C` letter is suppressible, so a directive in a target can
  hide a dangling or wrong-kind tag defect that comes from the template, and the finding repeats
  once per target. This is accepted for 0.4.0. The alternatives (template-phase `S` codes, or adding
  `MDTLE-C101` and `MDTLE-C102` to the non-suppressible exceptions next to `MDTLE-H204`) are
  recorded as a follow-up.
- A multi-line comment is inert: it does not bind, so it cannot hide a tag by accident and gives
  no finding.
- One classifier means a template block that binds as a list is a list for the target check. The
  target side counts a list item or table row anywhere in the matched section outside fences, not
  only in the bound block.
- Grammar rules `bodyCommentTagEntry` and `bodyCommentTag` carry the comment form;
  `bodyContentTag` keeps the heading content tags only.

## Alternatives considered

| Option                                     | Pros                                | Cons                                                                                    | Verdict    |
| ------------------------------------------ | ----------------------------------- | --------------------------------------------------------------------------------------- | ---------- |
| Next-block tag comment                     | Names the block; one-line; no clash | Breaking change; the template must show an example block                                | **Chosen** |
| Keep the heading suffix                    | No breaking change                  | Cannot name a block; ambiguous in a section with several blocks; no place for new kinds | Rejected   |
| Tag written inside the table or list       | The tag sits on the block           | Alters the rendered Markdown; no equivalent for a paragraph or a fence                  | Rejected   |
| Range markers (`begin` and `end` comments) | Explicit extent of the block        | Two comments per block, mismatched pairs, more codes; the next block is enough          | Rejected   |
