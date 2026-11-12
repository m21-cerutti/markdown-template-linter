---
title: Upgrade notes
last_updated: 2026-11-12
---

# Upgrade notes

What to check in your templates and documents when you upgrade `md-template-lint`. The move from the
legacy linter and the breaking changes of 0.2.0 are in
[ADR 0014](adr/0014-legacy-behaviour-catalogue.md). The full list of changes is in the
[changelog](../CHANGELOG.md); the contract is [spec.md](spec.md).

## Unreleased: the `[toc]` tag

- **A template that uses `[toc]` activates the rule.** Any heading with `[toc]`, `[toc:from:N]` or
  `[toc:depth:N]` makes the first list under the matching target heading a table of contents, checked
  with the new errors `MTL630` to `MTL637` (spec 2.14, [ADR 0017](adr/0017-toc-tag.md)). A template that
  already wrote `[toc]` (before, an unknown tag `MTL011`) now fails targets whose list is stale. Fix the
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
