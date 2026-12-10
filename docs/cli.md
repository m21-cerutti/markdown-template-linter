---
title: Command line
last_updated: 2026-11-12
---

# Command line

The commands, flags, exit codes and output formats of `md-template-lint`. The contract is
[spec.md](spec.md) sections 7 and 8; it wins over this page. The configuration file is described in
[configuration.md](configuration.md), the template syntax in [syntax-reference.md](syntax-reference.md).

The package installs two commands that run the same program: `mdtl` and `md-template-lint`. This page
writes `mdtl`. Until the package is published, run it from a built clone: `node dist/cli.js` stands for
`mdtl`.

<!-- prettier-ignore-start -->
<!-- omit in toc -->
## Summary
<!-- prettier-ignore-end -->

- [Synopsis](#synopsis)
- [Flags](#flags)
- [Exit codes](#exit-codes)
- [Full run and file arguments](#full-run-and-file-arguments)
- [`--verify`](#--verify)
- [Heading numbers](#heading-numbers)
- [`--fix-toc`](#--fix-toc)
- [Output](#output)
- [Paths and backslashes](#paths-and-backslashes)
- [Disable directives](#disable-directives)

## Synopsis

```text
mdtl [options] [files...]
mdtl --verify [options] [templates...]
```

Without `--verify` the command lints targets against the templates of the config. With `--verify` it
only checks the syntax of templates.

## Flags

| Flag              | Meaning                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--config <path>` | Config file (also `--config=<path>`). Default: `md-template-lint.yml`, searched in the working directory, then upward.   |
| `--format <name>` | `text` (default), `plain` or `json` (also `--format=<name>`). Any other value is `MDTLE-E202`.                           |
| `--quiet`         | Text formats only: print only failing files, broken templates, template errors and run errors. JSON is always complete.  |
| `--verify`        | Check the template syntax only. No target is read, and the network is not used.                                          |
| `--fix-toc`       | Rewrite the list of each `[toc]` section of the targets, then lint (see [`--fix-toc`](#--fix-toc)). Not with `--verify`. |
| `--version`       | Print the package version and exit 0.                                                                                    |
| `--help`, `-h`    | Print the usage and exit 0.                                                                                              |

- `files...` are the targets to lint (see [Full run and file arguments](#full-run-and-file-arguments)). With `--verify` they are
  the templates to check.
- `--help` and `--version` win over every other argument (`--help` wins over `--version`).
- `--` ends the options; what follows are files.
- A flag that needs a value (`--config`, `--format`) and gets none (nothing follows, the next argument
  starts with `--`, or the value is empty) is `MDTLE-E201`. An unknown option is `MDTLE-E200`. Both exit 2 and print
  a hint. The legacy flags `--pattern`, `--dir`, `--ignore` and `--base-dir` do not exist (see
  [ADR 0014](adr/0014-legacy-behaviour-catalogue.md)).
- `--help` and the text-format `--verify` report end with the line `Template syntax reference: <URL>`, a
  link to [syntax-reference.md](syntax-reference.md).

## Exit codes

| Code | Meaning                                                                                                                                                          |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0`  | No file with errors, no broken template, no template error, no run error. Warnings may exist. Also `--help` and `--version`.                                     |
| `1`  | A target has an error, a template is broken, or a template has a template error (`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`). There is no run error. |
| `2`  | A run error occurred: usage, config, missing root, template or target file, or an unexpected failure of the program. It outranks `1`.                            |

Warnings never change the exit code. A diagnostic that a
[disable directive](syntax-reference.md#disable-directives-target-files-only) suppresses is removed
before anything counts it. The codes are listed in the
[error codes](syntax-reference.md#error-codes) of the syntax reference. Codes are never renumbered or
reused: a script may rely on a code (a change needs a PR discussion and a breaking-change note).

## Full run and file arguments

- **Full run** (no file argument): load the config and run every pair on every root it names.
- **File arguments** (lint-staged mode): each argument is a path relative to the working directory, or
  absolute. A file is a target of a pair when its path relative to the root matches an `include` glob and
  no `exclude` glob. A file that matches no pair is skipped silently. A file that matches a pair but does
  not exist is `MDTLE-E102` (the other files are still linted). The output order does not follow the argument
  order.

```bash
mdtl                                      # every pair of md-template-lint.yml
mdtl docs/adr/0002-second.md              # only this file
mdtl --config tools/md-template-lint.yml  # another config file
mdtl --format json                        # one JSON document on stdout
mdtl --quiet docs/adr/0002-second.md      # failures only
```

## `--verify`

`--verify` parses the templates and prints their schema: each field with its inferred type and rules,
each heading of every level H1 to H6 with its rules, and a section per template problem (unknown,
malformed, misplaced and conflicting tags, invalid heading patterns, date fields without a format tag,
and the template errors). No target is read.

- `mdtl --verify` checks every distinct template of the config.
- `mdtl --verify path/to/a.md` checks those files and needs no config.
- With neither a config nor a template path the run fails with `MDTLE-E203` (exit 2).
- A broken template (`MDTLE-S001` to `MDTLE-S004` on the template) exits 1, and so does a template with a template
  error. A missing template path exits 2.
- The template warnings `MDTLE-S100` to `MDTLE-S106` and `MDTLE-S301` are shown by `--verify` only and never change the exit code.
- A template that carries `# [frontmatter:optional]` (spec [2.12](spec.md#212-optional-frontmatter-frontmatteroptional))
  prints the line `Frontmatter: [frontmatter:optional]` before its table; the JSON template object then has
  `frontmatterOptional: true` (`false` without the tag). A copy of the tag that has no effect is `MDTLE-S301`, listed
  in the section `Conflicting frontmatter tags:`.
- A template that carries `# [numbering:decimal]` (spec [2.15](spec.md#215-heading-numbering-numberingdecimal))
  prints the line `Numbering: [numbering:decimal]` (the tag rebuilt from its settings: lower case, and the
  defaults `:from:2` and `:start:1` are not echoed, so `[numbering:decimal:from:2:start:1]` prints as
  `[numbering:decimal]`; for example `Numbering: [numbering:decimal:dot:from:3]` or
  `Numbering: [numbering:decimal:start:0]`) after `Frontmatter:` and before its table. The JSON template
  object has the member `numbering`, always present, right after `frontmatterOptional`: a string (the same
  rebuilt tag body after `numbering:`, for example `"decimal:dot:from:3"` or `"decimal:start:0"`) or `null` without the tag. Wrong
  numbers written in the template headings are the template error `MDTLE-H204`, listed in the section
  `Template heading numbers:`; the template then fails (exit 1) and its targets are still linted. `MDTLE-H204`
  cannot be suppressed (a directive naming it gives `MDTLE-S202`).

```bash
mdtl --verify
mdtl --verify templates/generic/adr.template.md
```

The heading rules of `--verify` (text and JSON `rules`) end with the token `numbering:skip` (heading tag
`[numbering:skip]`, spec 2.15, change C17; printed once however often it is written, after
`unique-headings-names`), then the TOC tokens `toc`,
`toc:from:N`, `toc:depth:N` and `toc:omit`, the first tag of each form. A heading with `[unique-headings-names:compare-numbering]`
prints the token `unique-headings-names:compare-numbering` (and the template-wide line prints the tag with the
option). `schemaVersion` stays `1`.

## Heading numbers

A template with `# [numbering:decimal]` on a standalone comment line of its frontmatter asks that the target
headings of level 2 and deeper carry decimal numbers by nesting depth (`## 1. Setup`, `### 1.1 Install`). The
forms are `[numbering:decimal]`, `:dot` (every number ends with a dot), `:nodot` (none does) and `:from:N`
(first numbered level, a digit 1 to 6; default 2) and `:start:N` (first number of every sibling run, 0 to 99,
default 1; a `0` part only with `start:0`), for example `[numbering:decimal:dot:from:3:start:0]`. The heading tag
`[numbering:skip]` on a template heading leaves it and its subtree out of the checks (spec 2.15, change C17).
The messages `MDTLE-H108` and `MDTLE-H109` (and `MDTLE-H204`) end with a short `; hint: ...` for `1)`, a `0` part without
`start:0`, non-ASCII digits and inline markup before the number. The
errors are `MDTLE-H108` to `MDTLE-H203` (missing, malformed, depth, parent, sequence, final dot), one per heading, on
the target; `MDTLE-H204` is the template error, and it cannot be suppressed (a directive naming it gives `MDTLE-S202`).
The tool only reports: there is no `--fix-numbering`, so renumber by hand and then run `mdtl --fix-toc` when a
`[toc]` list links the renumbered headings. Known limitations (spec
[2.15](spec.md#215-heading-numbering-numberingdecimal), "Numbering known gaps"): a heading without a number
takes a sibling slot, by decision (`disable-line` removes only that heading's finding, not the follow-on one); an absent
optional numbered section gives one `MDTLE-H202` on the next heading; every template heading at level `from` or
deeper that is not skipped (`[numbering:skip]`) needs a number or a pattern.

## `--fix-toc`

`--fix-toc` rewrites the table of contents of each target whose template has a `[toc]` heading
(spec [2.14](spec.md#214-toc-toc)), then lints the files as they now are. Only the lines of the first
list after the matched heading change; the line endings, a BOM and the final newline stay. A second run
writes nothing. The list is the one the `toc:` block of the config describes (see
[configuration.md](configuration.md)), and headings omitted by `[toc:omit]` or by `<!-- omit in toc -->`
alone on the line above them are left out.

- A section with no list, a list with an item that is not a link, or nothing to list is not rewritten:
  the lint reports it (`MDTLE-H300`, `MDTLE-H301`). The tool never inserts a list.
- The exit code is the one of the lint: a file that is fixed and now passes gives `0`. A file that cannot
  be written is the run error `MDTLE-E104` (exit 2); the other files still run.
- The write is atomic: a temp file in the same directory is renamed over the target, so an interrupted
  run never leaves a half-written file. A symlink is resolved first (the link is kept) and the permission
  bits stay; a hard link is not kept. The replacement is a new file, so owner and ACL are not kept
  (permission bits are). A writable file inside a read-only directory is refused with `MDTLE-E104` (the temp
  file cannot be created), where an in-place write would have succeeded. The temp file is removed on
  failure.
- A blank line followed by another item with the same list marker continues the TOC block. A user list
  right after the TOC with the same marker is part of it: its link items are overwritten and any other
  item makes the fix refuse (`MDTLE-H301`). Use another marker, or put a line of text between the lists.
- The check is lenient (marker, indentation unit, ordinals), the fix is canonical: a list the extension
  wrote under other settings is rewritten once to the `toc:` settings. A loose list becomes tight, and the
  replaced range includes the blank lines inside the block.
- Known quirks, copied on purpose from the extension: the leading headings deeper than the shallowest
  listed level are dropped, and duplicate headings get the slugs `a`, `a-1`, `a-1`, so a written link may
  not resolve. A heading inside a multi-line HTML comment is listed. A heading with a trailing HTML
  comment or directive gets an entry text with a trailing space and a slug ending in `-`.
- `indentSize` below 3 for an ordered list, or below 2 for a bullet list, renders the nested rows
  un-nested although the check passes; it is not validated.
- The `vscode` and `gitlab` slugs are checked against the real extension function. Known differences
  remain (named entities other than the five, full reference links, heading text edges; spec 2.14,
  "TOC known differences and gaps"), and `--fix-toc` writes these anchors.
- Text output prints `fixed [toc] lines {start}-{end}` under each rewritten file (not with `--quiet`).
  JSON adds `tocFixed: [{ "startLine": n, "endLine": n }]` to the file object, after `warnings`.
- `--fix-toc` with `--verify` is `MDTLE-E203` (exit 2).

```bash
mdtl --fix-toc                        # every target of the config
mdtl --fix-toc --quiet CHANGELOG.md   # lint-staged: "*.md": "mdtl --fix-toc --quiet"
```

## Output

`--format` selects one of three reporters:

- `text` (default): the layout with the glyphs `✓ ✗ ⚠ ℹ`. Color is used only on a terminal and only when
  `NO_COLOR` is unset or empty.
- `plain`: the same layout with the words `PASS`, `FAIL`, `INFO`, never colored.
- `json`: one JSON document on stdout and nothing else (run errors are inside it). The keys are
  `schemaVersion`, `tool`, `version`, `mode`, `config`, `results`, `runErrors`, `runWarnings`, `unmatched` and
  `summary` (with `suppressed` and `exitCode`). In `--verify` mode `results` is replaced by `templates`. A
  diagnostic that has a `line` also has `sourceLine`.

Run errors in the text formats go to stderr as `error MDTLE-Exxx: <message>`. Every printed path is relative to
its root and uses `/`. The output order is fixed: roots in declaration order, pairs in config order, files
sorted. A diagnostic that has a line is followed by the text of that line (and a `^` row when it has a
column). The line is sanitized: control and invisible characters are escaped, and it is cut after 100
characters.

Text output of a full run (shortened):

```text
mdtl <version>
Config: md-template-lint.yml
========================

Template: templates/note.template.md
Target:   docs/*.md (1 file(s))

  ✗ docs/note.md
      error MDTLE-C001 Section 'Details': [content:non-empty] section body is empty
        23 | ## Details
      warn  MDTLE-P002 Unknown key 'extra' not present in template
        14 | extra: x

========================
Summary
========================
Total files:  1
Passed:       0
Failed:       1
Warnings:     1 (in 1 file(s))
Suppressed:   7
Templates:    1 checked, 0 broken

Failed files:
  - docs/note.md

========================
```

The `Suppressed:` line appears only when a directive suppressed something. `--quiet` prints no summary.

## Paths and backslashes

Slash and backslash are both accepted in every path argument and in `--config`, on every OS. Absolute paths
work on any drive:

```powershell
mdtl D:\notes\adr\0003-third.md
mdtl "E:/work/project/docs/adr/0004-fourth.md"
mdtl --config C:\tools\md-template-lint.yml D:\notes\adr\0003-third.md
```

A file on another drive than the config is linted only when it lies under a root of a pair (for example a
`roots` entry on `D:`). Otherwise it matches no pair and is not linted; like any other unmatched file it
changes neither the exit code nor the text output, and the JSON report lists it under `unmatched`. The drive
letter is compared ignoring case. On Windows the directories of the root itself are compared ignoring case
too (`c:/notes` and `C:/Notes` are the same root); the part below the root stays case-sensitive, because
globs are case-sensitive on every OS. Paths inside the config file follow the rules of
[configuration.md](configuration.md#path-values).

## Disable directives

A target file silences codes locally with comments such as `<!-- md-template-lint disable-line MDTLE-P002 -->`.
The directive keyword is always `md-template-lint`, whichever command name runs the tool. Verbs, scope, the
list of codes that can be disabled and a complete example are in the
[syntax reference](syntax-reference.md#disable-directives-target-files-only). There is no flag and no config
key that disables a code for a whole run.
