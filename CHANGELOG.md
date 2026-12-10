---
last_updated: 2026-12-10
---

# Changelog

All notable changes to this project are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

<!-- prettier-ignore-start -->
<!-- omit in toc -->
## Summary
<!-- prettier-ignore-end -->

- [Unreleased](#unreleased)
- [\[0.4.0\] - 2026-12-10](#040---2026-12-10)
  - [Changed](#changed)
- [\[0.3.1\] - 2026-12-10](#031---2026-12-10)
  - [Fixed](#fixed)
- [\[0.3.0\] - 2026-11-19](#030---2026-11-19)
  - [Added](#added)
  - [Changed](#changed-1)
  - [Fixed](#fixed-1)
- [\[0.2.3\] - 2026-11-19](#023---2026-11-19)
  - [Added](#added-1)
  - [Changed](#changed-2)
- [\[0.2.1\] - 2026-11-16](#021---2026-11-16)
  - [Changed](#changed-3)
- [\[0.2.0\] - 2026-11-05](#020---2026-11-05)
  - [Added](#added-2)
  - [Changed](#changed-4)
  - [Removed](#removed)
- [\[0.1.0\] - 2026-10-29](#010---2026-10-29)
  - [Added](#added-3)

## Unreleased

## [0.4.0] - 2026-12-10

### Changed

- BREAKING: rule codes use the new format `MDTLE-CTRR`: the prefix `MDTLE-`, a category letter, a
  one-digit type or sub-range and a two-digit rule, for example `MTL613` is now `MDTLE-H103`. The
  prefix is `MDTLE-` and not `MTL-` because `MTL-n` are OpenProject ticket keys. The category order
  is S (syntax), E (engine), P (presence), T (type), N (filename), F (format), B (bounds), I (io), H
  (heading), C (content); findings sort in that order. Content types are `C0` section-wide, `C1`
  general next-block, `C2` table, `C3` list, `C4` to `C9` reserved; the reserved path style is the
  io type `I1` (`MDTLE-I1xx`). The old-to-new mapping is in
  [ADR 0020](docs/adr/0020-rule-code-format.md) and `scripts/renumber-codes.ts`. Update every
  disable directive and every config or tool that names an old code: an old code in a directive
  now gives `MDTLE-S201`, and the `code` field of the JSON output carries the new code.
  Examples of the mapping (old, new): `MTL012` to `MDTLE-S102`, `MTL613` to `MDTLE-H103`,
  `MTL624` to `MDTLE-H204` (never suppressible), `MTL702` to `MDTLE-C201`, `MTL703` to
  `MDTLE-C301`, `MTL913` to `MDTLE-E103`.
- BREAKING: `[content:table]` and `[content:list]` are no longer heading suffix tags. They are
  next-block tag comments, `<!-- [content:table] -->` and `<!-- [content:list] -->`, written on
  one line before the table or list they describe (blank lines and other comments are skipped,
  consecutive tag comments stack, a comment inside a fenced code block is inert; spec 2.6,
  [ADR 0021](docs/adr/0021-next-block-content-tags.md)). The old heading form, for example
  `## Changes [content:table]`, now reports the malformed tag `MDTLE-S102` (and the heading as
  missing, `MDTLE-H001`); there is no migration code. Migration: move the tag from the heading to
  a `<!-- [content:table] -->` comment before the table. New codes: `MDTLE-C101` (tag comment with
  no block after it), `MDTLE-C102` (tag comment before a block of another kind), `MDTLE-S401`
  (unknown tag in a body comment) and `MDTLE-S402` (malformed tag in a body comment). The template
  side and the target side share one line classifier (`src/tags/line-kind.ts`); `MDTLE-C201` and
  `MDTLE-C301` never read a fenced code block. The shipped templates are converted. The extension
  point `[content:table:<modifier>]` is reserved (no modifier is defined).

## [0.3.1] - 2026-12-10

### Fixed

- Upgraded `eslint` to `^10.16.0` and `typescript-eslint` to `^8.75.0` (`minimatch` >= 11.0.1) and
  added a pnpm override `katex` `>=0.18.2` for Dependabot alerts (dev dependencies only, no
  runtime change).

## [0.3.0] - 2026-11-19

### Added

- Opt-in `[toc]` heading tag (`[toc:from:N]`, `[toc:depth:N]`, `[toc:omit]`, spec 2.14, ADR
  0018): the first list after a `[toc]` heading is checked against the headings of the file, in
  the format of the Markdown All in One extension. New error codes `MTL630` to `MTL637` (no
  list, NOT-LINK item, unlisted heading, dead entry, text, order, nesting, repeated entry). A
  template that uses `[toc]` activates the check; templates without it are unchanged. A heading
  is left out by `[toc:omit]` on its template heading or by `<!-- omit in toc -->` alone on the
  line above it; the trailing form at the end of the heading line does not omit (see
  [docs/migration.md](docs/migration.md)).
- `--fix-toc`: before linting, rewrite the list of each `[toc]` section in place (only the list
  lines; line endings, BOM and final newline kept; a second run writes nothing), then lint.
  lint-staged compatible (`md-template-lint --fix-toc --quiet`). Text output prints
  `fixed [toc] lines {start}-{end}`, JSON adds the file member `tocFixed`; `schemaVersion` stays 1.
  `--fix-toc --verify` is `MTL923`; a write failure is the new run error `MTL914` (exit 2).
- `--fix-toc` writes atomically (temp file in the same directory, then rename; a symlink is
  resolved, permission bits are kept).
- `toc:` block in `md-template-lint.yml` (`levels`, `slugifyMode`, `marker`, `indentSize`,
  `orderedList`); `.vscode/settings.json` is never read.
- `--verify` prints the heading rule tokens `toc`, `toc:from:N`, `toc:depth:N` and `toc:omit`.
- Opt-in `[numbering:decimal]` template-wide tag (`:dot`, `:nodot`, `:from:N`, spec 2.15, ADR
  0019): a standalone comment line of the template frontmatter asks that target headings carry
  decimal numbers by nesting depth. New error codes `MTL618` to `MTL623` on the target (no number,
  malformed number, depth, parent, sequence, final dot) and the template error `MTL624` for wrong
  numbers written in the template headings; `MTL624` cannot be suppressed (a directive naming it
  gives `MTL022`). Report-only, no fixer; matching is unchanged. A template that uses the tag
  activates the check; templates without it are unchanged (see
  [docs/migration.md](docs/migration.md)). Known limitations are listed in spec 2.15.
- Option `[unique-headings-names:compare-numbering]` (template-wide or on a heading): the duplicate
  test ignores the number prefix of the headings (spec 2.11).
- `--verify` prints the line `Numbering: [numbering:decimal]` for a template with the tag (the tag
  is rebuilt from its settings: lower case, the defaults `:from:2` and `:start:1` are not echoed), the
  section `Template heading numbers:` for `MTL624`, and the token
  `unique-headings-names:compare-numbering`. The JSON template object gains the member `numbering`
  (a string, or `null`) right after `frontmatterOptional`; `schemaVersion` stays 1.
- Numbering follow-up (spec 2.15, ADR 0019, change C17): the part
  `[numbering:decimal:start:N]` (N 0 to 99, first number of every sibling run; a `0` part only with
  `start:0`), the template heading tag `[numbering:skip]` (the heading and its subtree are left out
  of both numbering checks and take no slot), four hints on `MTL618` and `MTL619` messages (`1)`,
  `0.`, non-ASCII digits, inline markup), the token `numbering:skip` in `--verify`, and decisions
  for the first numbering line, `#` lines, nested `compare-numbering` scopes, `{number}` and
  pattern gaps. The printed tag omits `from:2` and `start:1`. ADR 0018 and ADR 0019 are accepted.

### Changed

- `parseDocument` body lines: a `1)` line, a line with ten or more digits before the `.`, and a
  thematic break such as `* * *` or `- - -` now have `kind` `text` instead of `list-item`. The
  list-item and inline-link reader behind this change (spec 2.13) is internal; it backs the
  `[toc]` check.

### Fixed

- TOC slugs of `slugifyMode: vscode` and `gitlab` now equal the Markdown All in One function
  (checked against it on markdown-it 13.0.2): `vscode` removes `_` and keeps `"` (`%22`);
  `gitlab` removes the product suffix anywhere in the text, with the extension's whitespace and
  `*` rules. Named entities other than the five, full reference links and a few heading text
  edges still differ (spec 2.14, "TOC known differences and gaps"). `--fix-toc` rewrites a TOC
  whose anchors changed.

## [0.2.3] - 2026-11-19

### Added

- Opt-in benchmark script `pnpm run bench` (`scripts/bench.ts`, options `--runs N` and `--json`).
  It times a lint run on five generated workloads (500 files, 2000 files, one file with 5000
  headings, a large template, 200 templates). It is not part of `pnpm test`, CI or the hooks.
  How to run it and compare two runs: the "Performance" section of
  [CONTRIBUTING.md](CONTRIBUTING.md#performance).

### Changed

- Faster lint runs. The diagnostics, their order and the exit codes are unchanged. The gains come
  from five changes:
  - Target files are read ahead of the lint (a window of 16 files). The files are still linted
    one by one, in the same order.
  - The heading match of a template and a target is computed once and shared by the rules that
    need it.
  - The `MTL611` check (heading order in a section) is linear in the number of headings.
  - The sections of a document are built in a single pass.
  - Documents are parsed with ANTLR's faster SLL prediction first. The full parse runs only when
    the first one reports an error, so the error texts are the same.
- Median wall time of one run per workload, before and after (milliseconds; 5 runs of the bench
  after one cold run, Node v24.15.0, 16 CPUs):
  - 500 files, 1 template: 341.4 to 158.1.
  - 2000 files, 1 template: 1348.6 to 512.7.
  - 1 file, 5000 headings: 393.8 to 114.7.
  - Large template (300 fields, 600 headings), 5 files: 617.8 to 128.8.
  - 200 templates, 3 files each: 876.8 to 412.4.
- [ADR 0016](docs/adr/0016-ordered-read-ahead-and-sll-first-parse.md) (ordered read-ahead and
  SLL-first parse) now lists the ANTLR and antlr4ng resources that explain SLL versus LL
  prediction.

## [0.2.1] - 2026-11-16

Maintenance release. There is no change in the rules, the CLI or the syntax. The changes below
touch the tests, the docs and the lint setup of the repository only.

### Changed

#### Tests

- The unit tests are moved from a flat `tests/unit/` into folders that mirror `src/`:
  `tests/unit/engine`, `tests/unit/tags`, `tests/unit/cli`, `tests/unit/scripts` and
  `tests/unit/research`. The test code is unchanged apart from its import paths.

#### Documentation

- The guides (`docs/guides/adding-a-rule.md`, `adding-a-tag.md`, `grammar-and-listeners.md`,
  `testing.md`), `docs/research/yaml-spike.md`, `docs/spec.md` and `tests/INDEX.md` point to the
  new unit test paths.
- `docs/syntax-reference.md` is regenerated. The content is the same: only the Markdown layout
  changes (table alignment, a `prettier-ignore` wrapper around each generated block, no blank
  line after the frontmatter in the examples).

#### Tooling

- The ignore lists of the repository checks are trimmed to what is still needed:
  `.markdownlint-cli2.jsonc` (the removed plan file, `docs/proposals`, `TODO.md` and `IDEA.md`),
  `.prettierignore` (`docs/proposals`) and `.secretlintignore` (`.cortexkit/`, `src/generated/`,
  `tests/fixtures/` and `docs/proposals/`).
- New script `pnpm run lint:md:template` (`node dist/cli.js`): it runs the template linter on
  this repository, using the built CLI.
- In `md-template-lint.yml`, the `index` pair now lints every `INDEX.md` (`**/INDEX.md`, with
  `node_modules/` excluded) instead of the three listed index files.

## [0.2.0] - 2026-11-05

First release of the TypeScript port. It replaces the legacy Python linter and the
PowerShell wrappers (see [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md)).

### Added

#### CLI

- CLI `mdtl` (package bin `mdtl`, with the alias `md-template-lint`) with the options `--config`,
  `--format`, `--quiet`, `--verify`, `--help` and `--version`, and the exit codes `0` clean,
  `1` lint failure or broken template, `2` usage, config or run error.
- `--verify`: parses the templates, prints their schema and the template warnings, and reads no
  target. It needs no config when template paths are given. A template with a template error
  (`MTL017`, `MTL018`, `MTL019`, `MTL030`) fails: `--verify` exits 1 when a template is broken
  or has such an error.
- Lint-staged mode: a list of files as arguments lints those files only; a file that matches no
  pair is skipped silently.

#### Configuration

- Per-project config `md-template-lint.yml`: pairs of template and targets with `include` and
  `exclude` globs, `roots`, `templateRoot`, `aliases`, `approvedPaths` and `onEmpty`.

#### Rules

- Stable rule codes `MTLxxx`, grouped by category (syntax, filename, presence, format, bounds,
  type, heading, content, io, run diagnostics).
- Template rules: `MTL014` (invalid heading pattern), `MTL017` (adjacent headings with the
  same pattern), `MTL018` (optional repeat heading with a `min` tag), `MTL019` (deeper child
  before a shallower one) and `MTL030` (order tag without repeat tag).
- Heading rules: `MTL605` to `MTL609` (pattern missing, pattern mismatch, repeat minimum,
  repeat maximum, repeat order), `MTL611` (heading-order-in-section: the headings of one
  parent are out of template order), `MTL612` (heading-unlisted: a heading the template does
  not list under `[content:subheadings:disallow]`) and `MTL613` to `MTL617` (unique names,
  repeat miss, undeclared sub-heading, extra headings, order key missing).
- Template warnings, shown by `--verify` only and never changing an exit code: `MTL015`
  (heading-tag-conflict: a heading tag has no effect) and `MTL016` (date-format-missing: a
  `date` or `list-of-date` field without `[format:date]` or `[format:elements:date]`).
- Template warning `MTL031` (frontmatter-tag-conflict): a copy of `[frontmatter:optional]`
  that has no effect (a later duplicate line, the tag after a key, or the tag in mixed comment
  text). `--verify` lists it in the section `Conflicting frontmatter tags:`; it never changes
  the exit code.
- `MTL010` warning `Comment line {line}: unknown tag {tag}` for an unknown `[tag]` in a
  standalone comment line of the template frontmatter (for example `# [todo]`). `--verify` only,
  never changes the exit code. There is no escape: write the note without square brackets. See
  "Bracketed words in frontmatter comments" in [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- `MTL601` message hint `found later at line N, out of order` when a sibling with the missing
  text comes later in the target.

#### Syntax

- Template tags on every heading level (H1 to H6).
- Heading patterns with placeholders and formats, for example
  `## Release [pattern:"[{semver}] - {date}"]`.
- Repeat tags `[repeat-rules:same-level]` and order tags `[order:...]`, including
  `[order:first:number|date|semver:...]`.
- Sub-heading tags `[content:subheadings:disallow]` and `[content:subheadings:no-extra]`.
- Tag `[unique-headings-names]`.
- Tag `[frontmatter:optional]`, written as the comment line `# [frontmatter:optional]` in the
  template frontmatter: a target may then omit its frontmatter block. Such a target gets no
  `MTL001` and no field rule; filename, heading and content rules and body disable directives
  still run. A target with frontmatter is checked as before, and an unclosed `---` is still
  `MTL001`. `--verify` prints `Frontmatter: [frontmatter:optional]` and the JSON key
  `frontmatterOptional`. The loader `loadDocument(text, options?)` takes the option
  `frontmatterOptional`. See [ADR 0015](docs/adr/0015-optional-frontmatter.md).

#### Reporting

- Reporters `text` (default), `plain` and `json`, with the offending source line under each
  diagnostic.
- Disable directives in a file: `disable-line`, `disable-next-line`, `disable-file` and
  `begin disable` / `end disable` blocks.

#### Packaging and release

- Packaging, CI and release: a `pnpm run smoke:pack` check of the tarball and a clean install,
  a CI workflow on three operating systems and a release workflow for an `X.Y.Z` tag (no `v` prefix).
- `CONTRIBUTING.md` (fork policy and development guide) and `AI_GUIDELINE.md` are shipped in
  the package.

#### Tooling

- Git hooks for contributors: husky runs lint-staged (prettier, markdownlint, secretlint,
  file-name checks and the template linter itself) and the full tests before a commit, and
  commitlint on the commit message.

#### Documentation

- Doc templates for `CONTRIBUTING.md`, `AI_GUIDELINE.md` and `THIRD_PARTY_NOTICES.md`.
- Docs: the CLI reference (`docs/cli.md`) and the config reference (`docs/configuration.md`)
  are split from the syntax reference, which is now generated; plus `docs/grammar.md` and
  `docs/glossary.md`.

#### Tests

- Test tags per error code: every rule test carries its `MTLxxx` code as a vitest tag, so
  `pnpm exec vitest run --tags-filter MTL101` runs the tests of one rule. A test checks that
  every tag used is declared.

### Changed

#### CLI

- BREAKING: template errors (`MTL017`, `MTL018`, `MTL019`, `MTL030`) are printed on the
  template file in lint runs, not in `--verify` only, and the run exits 1. The targets are
  still linted. See "Headings are matched by position" in
  [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).

#### Configuration

- BREAKING: the global alias file `approved_path.yml` is replaced by the config keys `aliases`
  and `approvedPaths`. See "Aliases and approved paths" in
  [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).

#### Rules

- `MTL610` reports a required heading of level 3 to 6 that is missing in the section of its
  parent. Its second message form is gone with `[presence:exist]`.
- `MTL616` no longer fires for a run of only required exact-text template headings with empty
  text (the template-body line `# [unique-headings-names]`); only `MTL601` reports it.

#### Syntax

- BREAKING: every heading level, H1 to H6, is now checked, and template heading levels are
  matched exactly: a template `## Context` is no longer satisfied by a target `# Context` or
  `### Context`. An untagged H3 to H6 template heading is now required in every target. A
  heading of level 3 to 6 with a template parent matches only inside the matched section of
  that parent (section scope). See "H3 and deeper headings are checked" in
  [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- BREAKING: headings are matched by position, not by search. The template headings of one
  level and scope take the target headings in order. An extra heading before or between
  template headings shifts the match, extras after the last one give the warning `MTL616`, and
  a swapped pair is `MTL601` with a hint. See "Headings are matched by position" in
  [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- BREAKING: `{int}` is renamed `{digits}`. `{int}` is now an unknown placeholder (`MTL014`).
  See "Other changes for heading tags" in [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- BREAKING: order tags `[order:ascending]` and `[order:descending]` compare the heading text,
  not a number inside it. Use `[order:first:number|date|semver:...]` to order by a value. See
  "Other changes for heading tags" in [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- BREAKING: the `{text}` case formats `snakecase`, `camelcase`, `screamcase` and `kebabcase`
  refuse digits-only text and need at least one letter. Use `{digits}` for such text. See
  "Other changes for heading tags" in [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).

### Removed

#### Rules

- Rule `MTL602` (heading-level-missing). The code is reserved and never reused.

#### Syntax

- BREAKING: the `[presence:exist]` tag. Use a heading pattern such as `[pattern:"{text}"]`.
  See "The `exist` presence tag is removed" in [ADR 0014](docs/adr/0014-legacy-behaviour-catalogue.md).
- BREAKING: the `type=<name>` hint in frontmatter comments. A field type is now given by
  a field value equal to the type name or by a bracket such as `[date]`; the text `type=<name>`
  in a comment is plain text. See [spec.md](docs/spec.md), section 2.4.

#### Tooling

- The parity harness, the corpus and the legacy wrappers.
- The `pending-rules.json` allow-list of rules without a test. Every rule now has tests.

## [0.1.0] - 2026-10-29

Virtual release. It stands for the legacy tools that 0.2.0 replaces. They were never tagged or
published.

### Added

- A Python linter that checks one Markdown file against one template: frontmatter fields with
  types and formats, headings, presence and bounds of sections, and file-system checks.
- PowerShell wrappers per project, each with a table of template and target pairs, that called
  the linter once per file.
- A global alias file `approved_path.yml` for the paths a template may read.

[0.4.0]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.3.1...0.4.0
[0.3.1]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.3.0...0.3.1
[0.3.0]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.2.3...0.3.0
[0.2.3]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.2.2...0.2.3
[0.2.1]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.2.0...0.2.1
[0.2.0]: https://github.com/m21-cerutti/markdown-template-linter/compare/0.1.0...0.2.0
[0.1.0]: https://github.com/m21-cerutti/markdown-template-linter/releases/tag/0.1.0
