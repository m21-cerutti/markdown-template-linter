---
title: Upgrade notes
last_updated: 2026-11-12
---

# Upgrade notes

What to check in your templates and documents when you upgrade `md-template-lint`. The move from the
legacy linter and the breaking changes of 0.2.0 are in
[ADR 0014](adr/0014-legacy-behaviour-catalogue.md). The full list of changes is in the
[changelog](../CHANGELOG.md); the contract is [spec.md](spec.md).

## Unreleased: the `[numbering:decimal]` tag

- **A template that uses `[numbering:...]` activates the rule.** A standalone comment line of the template
  frontmatter such as `# [numbering:decimal]`, `# [numbering:decimal:dot]` or
  `# [numbering:decimal:dot:from:3]` makes every target heading of level `from` (default 2) or deeper carry a
  decimal number by nesting depth, checked with the new errors `MDTLE-H108` to `MDTLE-H203` (spec 2.15,
  [ADR 0019](adr/0019-numbering-tag.md)). A template that already wrote the tag (a comment line such as
  `# [numbering:decimal]`, or a literal `[numbering]`; before, an unknown tag `MDTLE-S100` or `MDTLE-S101`) now
  activates the rule and fails targets whose headings are not numbered; a malformed form (`[numbering]`,
  `[numbering:roman]`) is `MDTLE-S102`. Number the headings, or remove the tag. Templates without the tag are unchanged.
- **The template headings carry their numbers.** Matching is still on the exact heading text, so write
  `## 1. Setup` in the template. A wrong or missing number there is the template error `MDTLE-H204` (`--verify`
  lists it under `Template heading numbers:`, the run exits 1). `MDTLE-H204` cannot be suppressed: a directive
  naming it gives `MDTLE-S202`. The tool never writes numbers: there is no fixer, renumber by hand and run
  `mdtl --fix-toc` for the `[toc]` lists.
- **A heading omitted from the TOC is still numbered.** Numbering reads the headings of the file, never the
  list, so `<!-- omit in toc -->` or `[toc:omit]` does not skip a number.
- **Decided behaviour** (owner decision of 2026-11-12, spec 2.15 "Numbering known gaps"): a heading without a
  number takes a sibling slot, so `## Overview` followed by `## 1. Intro` gives `MDTLE-H108` on `Overview` and
  `MDTLE-H202` on `1. Intro`, and `disable-line` removes only that heading's finding, not the follow-on one (put it
  on both). A suppressed finding still moves the reference; the idea of a "no slot" suppression is not adopted.
  The printed tag is rebuilt from its settings (lower case, `:from:2` and `:start:1` not echoed).
- **Known limitation that stays:** an absent optional numbered section gives one `MDTLE-H202` on the next heading:
  numbering and optional sections combine badly, use patterns (`[pattern:"{digits}. {text}"]`) or
  `disable-line`.
- **`:start:N`, `[numbering:skip]` and message hints (change C17).**
  `[numbering:decimal:start:0]` (N 0 to 99) makes every sibling run start at N and is the only form where a
  `0` number part (`0.`, `1.0`) is valid; without it nothing changes. `[numbering:skip]` on a template
  heading leaves that heading and its subtree out of the numbering checks, so a heading such as `Appendix`
  needs no number and takes no slot (the TOC still lists it). `MDTLE-H108` and `MDTLE-H109` messages gain a short
  `; hint: ...` for `1)`, `0.`, non-ASCII digits and inline markup before the number; codes and exit status
  do not change. A template without the new forms keeps its findings.
- **Before change C17, the new forms were unknown or malformed tags.** A template that wrote
  `[numbering:skip]` on a heading got the unknown tag warning `MDTLE-S101` and one that wrote
  `[numbering:decimal:start:N]` the malformed tag warning `MDTLE-S102`; both now take effect, so such a template
  starts to change its numbering checks. The messages `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H204` gain `; hint: ...` for
  the four shapes, which matters only to a script that matches the whole message text.
- **A target heading `## X [numbering:skip]` loses the tag from its stored text.** The tag is peeled like any
  recognized tag and stays inert in a target (it skips nothing); the stored text, and so the matching and the
  `MDTLE-H103` names, read `X`, while the TOC entry keeps the raw content.
- **The number prefix is raw text** for the TOC (`## 1. Scope` is listed as `[1. Scope](#1-scope)`) and for
  `[unique-headings-names]` (`1. Notes` and `2. Notes` are different names).
- **`[unique-headings-names:compare-numbering]`** (on the template-wide line or on a heading) compares the
  headings without their number prefix, so `1. Notes` and `2. Notes` are duplicates. It works with or without a
  `[numbering:...]` line. `--verify` prints it as `Unique heading names: [unique-headings-names:compare-numbering]`
  and as the heading token `unique-headings-names:compare-numbering`.
- **`--verify` JSON** gains the template member `numbering` (a string such as `"decimal:dot:from:3"`, or
  `null`) right after `frontmatterOptional`; `schemaVersion` stays `1`. The text output gains the line
  `Numbering: [numbering:decimal]` only for a template with the tag.

## Unreleased: the `[toc]` tag

- **A template that uses `[toc]` activates the rule.** Any heading with `[toc]`, `[toc:from:N]` or
  `[toc:depth:N]` makes the first list under the matching target heading a table of contents, checked
  with the new errors `MDTLE-H300` to `MDTLE-H307` (spec 2.14, [ADR 0018](adr/0018-toc-tag.md)). A template that
  already wrote `[toc]` (before, an unknown tag `MDTLE-S101`) now fails targets whose list is stale. Fix the
  lists with `mdtl --fix-toc`, or remove the tag. Templates without the tag are unchanged.
- **The omit comment goes on the line above the heading.** `<!-- omit in toc -->` (or
  `<!-- omit from toc -->`) leaves a heading out only when it is alone on the line directly before the
  heading. The trailing form `## Summary <!-- omit in toc -->`, which Markdown All in One also accepts,
  does not omit here: that heading is listed, and its entry text and slug keep the comment. Move the
  comment to its own line above the heading. (`[toc]` is new, so no earlier release read either form;
  this matters only for a file written for the extension.)
- **`[toc:omit]`** on a template heading leaves its matched target heading (every instance of a repeat
  or pattern run) out of every list, with no comment in the target. `## Summary [toc] [toc:omit]` is a
  table of contents that does not list itself.
- **Lists written by Markdown All in One** pass when the `toc:` block of `md-template-lint.yml` holds the
  settings of the extension. The default `levels` is `2..4` here (`1..6` in the extension).
  `.vscode/settings.json` is never read. See [configuration.md](configuration.md).
