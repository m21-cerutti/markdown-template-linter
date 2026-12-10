---
id: 0020-rule-code-format
title: Rule codes become MDTLE-CTRR with a category letter and fixed category order
status: accepted
date: 2026-11-24
deciders: [owner]
---

# ADR 0020: The rule code format `MDTLE-CTRR`

Every rule code changes from `MTL` plus three digits (old heading code 613) to `MDTLE-CTRR`: the prefix
`MDTLE-`, `C` a category letter, `T` one digit for the type or sub-range, `RR` two digits for the rule
(`MDTLE-H103`). The categories are always listed and sorted in the order S, E, P, T, N, F, B, I,
H, C. The old-to-new mapping is one table in `scripts/renumber-codes.ts`. Breaking change.

This ADR is unreleased, so it is amended in place: the first draft chose `MTL-CTTRR` (two-digit type), and
the format was then changed to `MDTLE-CTRR` before any release. No new ADR supersedes it.

## Context

- The three-digit space was nearly full: content (7xx) had no room for the next-block tag
  family, and the heading range (6xx) had grown to 37 codes with gaps.
- The first digit carried the category but not its name, so a reader had to look it up.
- The content tag refactor (plan `content-tags-refactor`) needs room for content types
  (table, list, paragraph, code, hr, quote, alert, link) and for the target
  errors of a next-block tag comment.
- The first draft used the prefix `MTL-`. That prefix is too close to the OpenProject ticket keys
  `MTL-n`, so a code and a ticket key could be confused in commits, comments and chat. The prefix
  `MDTLE-` is distinct from them.
- Ten types per category are enough. Content needs four types today and has room for four more
  reserved ones; path style fits the io category better than the content category.

## Decision

1. Format `MDTLE-CTRR`, checked by `^MDTLE-[SEPTNFBIHC]\d{3}$`.
2. Letters: `S` syntax, `E` engine (run diagnostics), `P` presence, `T` type, `N` filename,
   `F` format, `B` bounds, `I` io, `H` heading, `C` content.
3. Category order everywhere (spec 4.2 table, the 4.3 blocks, the sort of the findings of one
   target in `src/runner/template.ts`): S, E, P, T, N, F, B, I, H, C. `CATEGORIES` in
   `src/engine/rule.ts` keeps the run order (and so the "Rule categories" line of the generated
   syntax reference); only the code letters follow S, E, P, T, N, F, B, I, H, C.
   `tests/unit/engine/category-letters.test.ts` ties both together.
4. Mapping policy: an old code `XYZ` becomes the letter of its category, then `Y`, then `0Z`
   (the old codes are written as their three digits here: 012 to `MDTLE-S102`, 913 to
   `MDTLE-E103`, 801 to `MDTLE-I001`, 613 to `MDTLE-H103`, 618 and 619 to `MDTLE-H108` and
   `MDTLE-H109`, 620 to 624 to `MDTLE-H200` to `MDTLE-H204`, 630 to 637 to `MDTLE-H300` to
   `MDTLE-H307`). Content is mapped by hand: 701 to `MDTLE-C001`, 704 to `MDTLE-C002`, 705 to
   `MDTLE-C003`, 702 to `MDTLE-C201`, 703 to `MDTLE-C301`. The interim format `MTL-CTTRR` maps to
   `MDTLE-CTRR` by dropping the leading type digit (`MTL-H0204` to `MDTLE-H204`).
5. The table in `scripts/renumber-codes.ts` is the single source of truth. The script checks
   that the mapping is a bijection, renames codes in text and in file and directory names, and
   `pnpm exec tsx scripts/renumber-codes.ts --check` exits 1 when an old-format code is left.
6. Content types (`T` of `MDTLE-C`): `0` section-wide, `1` general next-block, `2` table,
   `3` list, `4` paragraph, `5` code, `6` hr, `7` quote, `8` alert, `9` link. Only `0` to `3`
   hold rules; `4` to `9` are reserved.
7. Path style is not a content type. It is io type `1`: `MDTLE-I1xx` is reserved for it
   (it was the reserved content type `10` in the first draft). `MDTLE-I0xx` holds the
   `[io:exists]` warnings.
8. Reserved ranges: `MDTLE-C1xx` for next-block target errors (a dangling tag comment, a wrong
   block kind); `MDTLE-S400` to `MDTLE-S499` for a malformed or unknown tag in a body comment;
   the `path-exists` and `url-exists` rules are io rules, so they take codes in `MDTLE-I`.
9. A code is still never reused. `MDTLE-H204` (the template numbering error) stays not
   suppressible; suppressibility is decided by the category letter, except `MDTLE-H204` (a template
   error), which is never suppressible.

## Consequences

- Breaking for disable directives (a `disable` directive naming an old three-digit code), for any config
  that names a rule code, and for consumers of the JSON output that match on `code`. An old
  code in a directive gives `MDTLE-S201` (unknown rule code).
- No alias or migration layer is shipped. Use `scripts/renumber-codes.ts` as the reference for
  the mapping.
- The category is readable in the code, and a code cannot be mistaken for an OpenProject ticket key.
  Adding a rule means taking the next free `RR` in its `T` sub-range and adding a row to the spec 4.3
  table.
- A category holds at most ten types and 100 rules per type.
- Only the released sections of `CHANGELOG.md` keep the old codes, because they quote history.
  Every other document uses the new codes.

## Alternatives considered

| Option                                     | Pros                                                     | Cons                                                                                                    | Verdict                            |
| ------------------------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `MDTLE-CTRR`: prefix, letter, type, rule   | Category readable; room for types; distinct from `MTL-n` | Breaking change for directives, config and JSON consumers                                               | **Chosen**                         |
| `MTL-CTTRR`: first draft, two-digit type   | Room for 100 types per category                          | `MTL-` is too close to the OpenProject ticket keys `MTL-n`; the extra type digit is never needed        | Rejected: amended before release   |
| Keep 3 digits `MTLxyz` and only add ranges | No breaking change                                       | Ranges are exhausted (the heading range 601 to 637 is already crowded); no room for sub-ranges or types | Rejected                           |
| Letter plus 3 digits, no prefix            | Category readable, shorter                               | A bare `H103` is hard to search for and not recognisable as a rule code                                 | Rejected                           |
| Pure numeric 5 digits, no letter           | Short, sortable                                          | The category is not readable in the output                                                              | Rejected                           |
| Renumber by hand                           | No script to write                                       | Risk of range swap collisions across code, fixtures, tests and docs                                     | Rejected: script with placeholders |
