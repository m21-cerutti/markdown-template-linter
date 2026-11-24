---
id: 0020-rule-code-format
title: Rule codes become MTL-CTTRR with a category letter and fixed category order
status: accepted
date: 2026-11-24
deciders: [owner]
---

# ADR 0020: The rule code format `MTL-CTTRR`

Every rule code changes from `MTL` plus three digits (old heading code 613) to `MTL-CTTRR`: `C` a category
letter, `TT` two digits for the type or sub-range, `RR` two digits for the rule
(`MTL-H0103`). The categories are always listed and sorted in the order S, E, P, T, N, F, B, I,
H, C. The old-to-new mapping is one table in `scripts/renumber-codes.ts`. Breaking change.

## Context

- The three-digit space was nearly full: content (7xx) had no room for the next-block tag
  family, and the heading range (6xx) had grown to 37 codes with gaps.
- The first digit carried the category but not its name, so a reader had to look it up.
- The content tag refactor (plan `content-tags-refactor`) needs room for content types
  (table, list, paragraph, code, hr, quote, alert, link, path style) and for the target
  errors of a next-block tag comment.

## Decision

1. Format `MTL-CTTRR`, checked by `^MTL-[SEPTNFBIHC]\d{4}$`.
2. Letters: `S` syntax, `E` engine (run diagnostics), `P` presence, `T` type, `N` filename,
   `F` format, `B` bounds, `I` io, `H` heading, `C` content.
3. Category order everywhere (spec 4.2 table, the 4.3 blocks, the sort of the findings of one
   target in `src/runner/template.ts`): S, E, P, T, N, F, B, I, H, C.
4. Mapping policy: an old code `XYZ` becomes the letter of its category, then `0Y`, then `0Z`
   (the old codes are written as their three digits here: 012 to `MTL-S0102`, 913 to
   `MTL-E0103`, 801 to `MTL-I0001`, 613 to `MTL-H0103`, 618 and 619 to `MTL-H0108` and
   `MTL-H0109`, 620 to 624 to `MTL-H0200` to `MTL-H0204`, 630 to 637 to `MTL-H0300` to
   `MTL-H0307`). Content is mapped by hand: 701 to `MTL-C0001`, 704 to `MTL-C0002`, 705 to
   `MTL-C0003`, 702 to `MTL-C0201`, 703 to `MTL-C0301`.
5. The table in `scripts/renumber-codes.ts` is the single source of truth. The script checks
   that the mapping is a bijection, renames codes in text and in file and directory names, and
   `pnpm exec tsx scripts/renumber-codes.ts --check` exits 1 when an old-format code is left.
6. Content types (`TT` of `MTL-C`): `00` section-wide, `01` general next-block, `02` table,
   `03` list, `04` paragraph, `05` code, `06` hr, `07` quote, `08` alert, `09` link, `10` path
   style. Only `00` to `03` hold rules; `04` to `10` are reserved.
7. Reserved ranges: `MTL-C01xx` for next-block target errors (a dangling tag comment, a wrong
   block kind); `MTL-S0400` to `MTL-S0499` for a malformed or unknown tag in a body comment;
   the `path-exists` and `url-exists` rules are io rules, so they take codes in `MTL-I`.
8. A code is still never reused. `MTL-H0204` (the template numbering error) stays not
   suppressible; suppressibility is decided by the category letter.

## Consequences

- Breaking for disable directives (a `disable` directive naming an old three-digit code), for any config
  that names a rule code, and for consumers of the JSON output that match on `code`. An old
  code in a directive gives `MTL-S0201` (unknown rule code).
- No alias or migration layer is shipped. Use `scripts/renumber-codes.ts` as the reference for
  the mapping.
- The category is readable in the code. Adding a rule means taking the next free `RR` in its
  `TT` sub-range and adding a row to the spec 4.3 table.
- Only the released sections of `CHANGELOG.md` keep the old codes, because they quote history.
  Every other document uses the new codes.

## Alternatives considered

| Option                                     | Pros                                         | Cons                                                                                                    | Verdict                            |
| ------------------------------------------ | -------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `MTL-CTTRR`: letter, type, rule            | Category readable; room for types and ranges | Breaking change for directives, config and JSON consumers                                               | **Chosen**                         |
| Keep 3 digits `MTLxyz` and only add ranges | No breaking change                           | Ranges are exhausted (the heading range 601 to 637 is already crowded); no room for sub-ranges or types | Rejected                           |
| Letter plus 3 digits                       | Category readable, shorter                   | No level for a type or sub-range (content types C00 to C10 need one)                                    | Rejected                           |
| Pure numeric 5 digits, no letter           | Short, sortable                              | The category is not readable in the output                                                              | Rejected                           |
| Renumber by hand                           | No script to write                           | Risk of range swap collisions across code, fixtures, tests and docs                                     | Rejected: script with placeholders |
