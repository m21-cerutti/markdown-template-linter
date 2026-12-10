---
title: md-template-lint specification
last_updated: 2026-11-12
---

# md-template-lint Specifications

This file is the contract of `md-template-lint`. When the code and this file disagree, fix one
of them in the same change. Terms such as heading, level, scope, run and match are defined in
[grammar.md](grammar.md) and [glossary.md](glossary.md); this file links to them instead of
redefining them.

Conventions in this file:

- Template tags appear only inside inline code or fenced code, so this file is never parsed as
  a template.
- Behaviour is fixed byte for byte (messages, order, defaults) unless a section says
  "changed". Every change has an id: defects D01 to D18 (section 5), assumptions AS1 to AS17
  (section 10), kept quirks Q01 to Q08 and other changes C01 to C17 (section 11). The
  catalogue of D01 to D18 and C01 to C13 is [ADR 0014](adr/0014-legacy-behaviour-catalogue.md);
  the later changes C14 (ADR 0015), C15 (ADR 0018), C16 and C17 (ADR 0019) are in the change
  list of section 11.2.
- `AS<n>` is an assumption, `Q<nn>` a kept quirk, `C<nn>` a change beyond the defect list,
  `DIR<n>` a decision of the disable directives section (4.4).
- Rule codes are `MDTLE-CTRR` (4.2, [ADR 0020](adr/0020-rule-code-format.md)). A code is never reused;
  the one renumbering, from `MTLnnn` to `MDTLE-CTRR`, is recorded in ADR 0020.

<!-- prettier-ignore-start -->
<!-- omit in toc -->
## Summary
<!-- prettier-ignore-end -->

- [1. Model](#1-model)
  - [1.1 What a template is](#11-what-a-template-is)
  - [1.2 YAML loading](#12-yaml-loading)
  - [1.3 Severity](#13-severity)
- [2. Template tags](#2-template-tags)
  - [2.1 Where comments bind (inline comment)](#21-where-comments-bind-inline-comment)
  - [2.2 Presence tags (inline comment)](#22-presence-tags-inline-comment)
  - [2.3 Value tags (inline comment)](#23-value-tags-inline-comment)
  - [2.4 Type hints (inline comment)](#24-type-hints-inline-comment)
  - [2.5 Filename comment (template-wide)](#25-filename-comment-template-wide)
  - [2.6 Heading suffix tags (body sections)](#26-heading-suffix-tags-body-sections)
  - [2.7 Inert, unknown and malformed tags](#27-inert-unknown-and-malformed-tags)
  - [2.8 The `[io:exists]` tag](#28-the-ioexists-tag)
  - [2.9 Field formats (`[format:semver]`, `[format:date]`)](#29-field-formats-formatsemver-formatdate)
  - [2.10 Heading patterns, repeat rules and order](#210-heading-patterns-repeat-rules-and-order)
  - [2.11 Unique heading names (`[unique-headings-names]`)](#211-unique-heading-names-unique-headings-names)
  - [2.12 Optional frontmatter (`[frontmatter:optional]`)](#212-optional-frontmatter-frontmatteroptional)
  - [2.13 List-item and inline-link reader](#213-list-item-and-inline-link-reader)
    - [Line classes](#line-classes)
    - [List blocks](#list-blocks)
    - [Nesting](#nesting)
    - [Item content](#item-content)
    - [Shape of the result](#shape-of-the-result)
  - [2.14 TOC (`[toc]`)](#214-toc-toc)
    - [TOC tag forms and placement](#toc-tag-forms-and-placement)
    - [TOC settings (`toc:` config block)](#toc-settings-toc-config-block)
    - [TOC list builder (the list the extension writes)](#toc-list-builder-the-list-the-extension-writes)
    - [TOC entry text and slugs](#toc-entry-text-and-slugs)
    - [TOC check and findings](#toc-check-and-findings)
    - [TOC generator (`--fix-toc`)](#toc-generator---fix-toc)
    - [TOC output (`--verify`, JSON) and code allocation](#toc-output---verify-json-and-code-allocation)
    - [TOC grammar at spec level and engine contract](#toc-grammar-at-spec-level-and-engine-contract)
    - [TOC known differences and gaps](#toc-known-differences-and-gaps)
    - [TOC worked examples](#toc-worked-examples)
    - [TOC fixtures and tests](#toc-fixtures-and-tests)
    - [TOC why this design](#toc-why-this-design)
  - [2.15 Heading numbering (`[numbering:decimal]`)](#215-heading-numbering-numberingdecimal)
    - [Numbering tag forms and placement](#numbering-tag-forms-and-placement)
    - [Numbering prefix parser](#numbering-prefix-parser)
    - [Numbering check and findings](#numbering-check-and-findings)
    - [Numbering messages and hints (change C17)](#numbering-messages-and-hints-change-c17)
    - [Numbering small decisions (change C17)](#numbering-small-decisions-change-c17)
    - [Numbering skip (`[numbering:skip]`, change C17)](#numbering-skip-numberingskip-change-c17)
    - [Numbering template numbers (`MDTLE-H204`)](#numbering-template-numbers-mdtle-h204)
    - [Numbering and the other rules](#numbering-and-the-other-rules)
    - [Numbering output (`--verify`, JSON) and code allocation](#numbering-output---verify-json-and-code-allocation)
    - [Numbering grammar at spec level and engine contract](#numbering-grammar-at-spec-level-and-engine-contract)
    - [Numbering worked examples](#numbering-worked-examples)
    - [Numbering fixtures and tests](#numbering-fixtures-and-tests)
    - [Numbering known gaps and why this design](#numbering-known-gaps-and-why-this-design)
- [3. Types](#3-types)
  - [3.1 The 17 types](#31-the-17-types)
  - [3.2 Inference order](#32-inference-order)
  - [3.3 Loose inference predicates](#33-loose-inference-predicates)
  - [3.4 The types and their rules](#34-the-types-and-their-rules)
- [4. Lint pipeline and rule codes](#4-lint-pipeline-and-rule-codes)
  - [4.1 Order of checks for one target](#41-order-of-checks-for-one-target)
  - [4.2 Code ranges](#42-code-ranges)
  - [4.3 Code table](#43-code-table)
    - [syntax (`src/rules/syntax.ts`)](#syntax-srcrulessyntaxts)
    - [filename (`src/rules/filename.ts`)](#filename-srcrulesfilenamets)
    - [presence (`src/rules/presence.ts`)](#presence-srcrulespresencets)
    - [format (`src/rules/format.ts`)](#format-srcrulesformatts)
    - [bounds (`src/rules/bounds.ts`)](#bounds-srcrulesboundsts)
    - [type (`src/rules/type.ts`)](#type-srcrulestypets)
    - [heading (`src/rules/heading.ts`)](#heading-srcrulesheadingts)
    - [content (`src/rules/content.ts`)](#content-srcrulescontentts)
    - [io (`src/rules/io.ts`)](#io-srcrulesiots)
    - [run errors (engine, no rule file)](#run-errors-engine-no-rule-file)
    - [Directive warnings (`MDTLE-S200` to `MDTLE-S205`, rows in the `syntax` table above)](#directive-warnings-mdtle-s200-to-mdtle-s205-rows-in-the-syntax-table-above)
  - [4.4 Disable directives in target files](#44-disable-directives-in-target-files)
    - [Forms and syntax (DIR1, DIR2)](#forms-and-syntax-dir1-dir2)
    - [Carriers and where directives are read (DIR3, DIR4)](#carriers-and-where-directives-are-read-dir3-dir4)
    - [Anchors and the coverage rule (DIR5, DIR6, DIR7)](#anchors-and-the-coverage-rule-dir5-dir6-dir7)
    - [Range bookkeeping (DIR8)](#range-bookkeeping-dir8)
    - [Counts, exit codes and reporters (DIR9)](#counts-exit-codes-and-reporters-dir9)
    - [Interactions (DIR10)](#interactions-dir10)
    - [Worked examples](#worked-examples)
- [5. Defect decisions (D01 to D18)](#5-defect-decisions-d01-to-d18)
- [6. Configuration: `md-template-lint.yml`](#6-configuration-md-template-lintyml)
  - [6.1 Discovery](#61-discovery)
  - [6.2 Path values](#62-path-values)
  - [6.3 Schema](#63-schema)
  - [6.4 Globs](#64-globs)
  - [6.5 Multi-root, external root and migration](#65-multi-root-external-root-and-migration)
  - [6.6 Validation errors](#66-validation-errors)
- [7. CLI](#7-cli)
  - [7.1 Synopsis](#71-synopsis)
  - [7.2 Modes](#72-modes)
  - [7.3 `--verify`](#73---verify)
  - [7.4 Empty target sets](#74-empty-target-sets)
  - [7.5 Exit codes](#75-exit-codes)
- [8. Output](#8-output)
  - [8.1 Diagnostic](#81-diagnostic)
  - [8.2 Text format](#82-text-format)
    - [Source excerpt (change C09, AS14)](#source-excerpt-change-c09-as14)
  - [8.3 Verify text output](#83-verify-text-output)
  - [8.4 Ordering](#84-ordering)
  - [8.5 JSON format](#85-json-format)
- [9. Rule categories](#9-rule-categories)
- [10. Assumptions](#10-assumptions)
- [11. Behaviour notes and changes beyond D01 to D18](#11-behaviour-notes-and-changes-beyond-d01-to-d18)
  - [11.1 Kept quirks](#111-kept-quirks)
  - [11.2 Changes beyond D01 to D18](#112-changes-beyond-d01-to-d18)

## 1. Model

### 1.1 What a template is

A template is a Markdown file, and it IS the schema. There is no separate schema file.

- It starts with a YAML frontmatter block. The first line is `---` and the closing line is
  `---`; only spaces or tabs may follow the dashes. A `---` inside a value does not close the
  block.
- Each top-level frontmatter key is a field. The value and the inline comment of the key
  define the field type and its rules.
- The body headings of every level (H1 to H6) define the section rules (change C10). Their
  suffix tags set presence, order, content and sub-heading rules.
- Files are UTF-8. A BOM at the start of the file is ignored.
- Line endings are normalized before parsing: CRLF and a lone CR become LF. The frontmatter
  delimiters, comment binding, heading extraction and section bodies all see LF only (the
  frontmatter pattern matches `\n` only). Messages never contain a CR.

A target is a Markdown file linted against one template. It must have the same frontmatter
shape. A target may omit its frontmatter block only when the template carries the standalone
frontmatter comment line `# [frontmatter:optional]` (2.12, ADR 0015). Tags in a target are inert (2.7), with one exception: recognized trailing heading tags
are stripped from the target heading text before comparison. A target may carry disable
directives, comments that silence rule codes locally (4.4). A template never does.

The template is parsed once per run (defect D05) and is never linted against itself. A
template file that matches the `include` of its own pair is skipped as a target.

### 1.2 YAML loading

The YAML library is `yaml`. Frontmatter is loaded with the `failsafe` schema: every scalar is a
string, and maps and sequences keep their shape. Nothing is coerced: `yes`, `2026-08-10`, `1.0`
and `~` stay strings, never a bool, date, number or null.

- An empty value (`key:`) loads as the empty string.
- With a duplicate key, the last one wins. This is not an error.
- A file without frontmatter is `MDTLE-S001`, invalid YAML is `MDTLE-S002`, and a frontmatter that is
  not a mapping is `MDTLE-S003`. These are parse errors. A file that cannot be read or is not valid
  UTF-8 is `MDTLE-S004`. One exception: a TARGET without a frontmatter block is not `MDTLE-S001` when
  its template carries `# [frontmatter:optional]` (2.12). A `---` block that is never closed
  stays `MDTLE-S001`, and a template without a frontmatter block stays `MDTLE-S001` in every case.
- An empty frontmatter block loads as an empty mapping and is valid.

An "empty value" (used by presence) is the empty or blank string, or an empty list. A mapping is
never empty, even when all its sub-values are empty.

### 1.3 Severity

- `error`: the file fails, exit code 1.
- `warning`: printed, but never changes the exit code. There is no strict mode in v1.

## 2. Template tags

A tag is a bracket token `[family:argument...]`. Tag names and keywords are matched
case-insensitively, with one exception: `[filename:case:<convention>]` is fully case-sensitive,
because `camelCase` and `PascalCase` differ by capitalization alone. The tags are specified in
two ANTLR grammar files: `grammar/MdTemplateLexer.g4` (the lexer, with region modes) and
`grammar/MdTemplateParser.g4` (the parser). No tag regex lives anywhere else.

Three syntaxes carry tags:

| Syntax           | Where                                               | Bound to     | Grammar entry                                  |
| ---------------- | --------------------------------------------------- | ------------ | ---------------------------------------------- |
| Inline comment   | trailing `#` comment on a top-level frontmatter key | that key     | `fmKeyLine` / `fmInlineComment` (family `fm*`) |
| Filename comment | a standalone `#` comment line in the frontmatter    | the template | `fmFilenameLine` (family `fm*`)                |
| Heading suffix   | bracket tags after the text of a heading (H1 to H6) | that heading | `bodyHeading` (family `body*`)                 |

The standalone comment line of the second row carries four template-wide switches, each
alone on its line: `# [filename:case:<convention>]` (2.5), `# [unique-headings-names]` (2.11,
also `# [unique-headings-names:compare-numbering]`), `# [frontmatter:optional]` (2.12, ADR 0015) and `# [numbering:decimal]` (2.15, ADR 0019). The last two parse as `fmFilenameLine` too:
the family keyword and one tag alternative are the only grammar additions (2.12 "Grammar at
spec level", 2.15 "Numbering grammar at spec level").

The parser has two rule families: `fm*` for the frontmatter and `body*` for the body. Lexer
modes decide the region: the `FM*` modes cover the leading `---` block, and the `BODY` and fence
modes cover the rest (ADR 0002). A known tag in the wrong region is a located warning (`MDTLE-S103`,
2.7). The production entry is `document`, which reaches the rules above. The entry rules
`fmTagEntry`, `bodyTagEntry`, `fmInlineCommentEntry`, `fmFilenameLineEntry` and
`bodyHeadingTextEntry` are helpers for tests only. A consistency check must target the
production rules.

Informal grammar (the `grammar/*.g4` files are normative):

```text
tag            = "[" family ":" body "]"            ; body never contains "]"
typeHint       = "[" typeToken "]"                  ; tagBareBracket: one word, no colon (2.4)
hintWord       = "YYYY-MM-DD" | "iso" | "url" | "lien" | "path" | "@" name "/"   ; fmHintWord (2.4)
inlineComment  = (text | tag | typeHint | hintWord)*
filenameLine   = "#" WS "[filename:case:" convention "]" WS EOL
optionalLine   = "#" WS "[frontmatter:optional]" WS EOL ; the switch of 2.12
headingSuffix  = headingText (WS tag)*              ; recognized tags peeled right to left
convention     = "snake_case" | "kebab-case" | "camelCase" | "PascalCase"
patternTag     = "[pattern:" '"' patternText '"' "]" ; heading only, 2.10
patternText    = (escape | any character except '"', "\" and a line end)* ; may contain "]"
escape         = "\" (any character except a line end) ; only \" and \\ are valid (MDTLE-S104)
```

The heading patterns of 2.10 (change C12) bring two exceptions to `tag`:

- The quoted argument of `[pattern:"..."]` may contain `]` and an escaped quote `\"`. The tag
  ends at the first unescaped `"` followed by `]`.
- A family name may contain a dash (`repeat-rules`).

### 2.1 Where comments bind (inline comment)

- A `#` starts a comment only when it is outside single and double quotes AND sits at the start
  of the text or after a space or tab. So `"#ff0000"`, `url#frag` and a `#` glued to a value
  stay in the value.
- The comment binds to the TOP-LEVEL key on the same physical line. It never binds across
  lines.
- A comment on an indented sub-key binds to nothing. A sub-key never shadows a top-level key.
- A comment on a list item is read per item index, but no rule uses it today.
- A whole-line comment binds to no key, except the filename comment (2.5).
- Several tags may share one comment, in any order, mixed with free text. For a tag that can
  appear only once, the first occurrence wins.
- Comments are located by the grammar key-line lexer (`fmKeyLine`) and joined to the keys of
  the `yaml` document by line number ([yaml-spike](research/yaml-spike.md), ADR 0002). This
  tracks backslash-escaped quotes and quoted keys that contain a colon. The `yaml` library
  alone cannot do this job, because it merges consecutive comment lines.
- Field-tag diagnostics (`MDTLE-S100`, `MDTLE-S102`, `MDTLE-S103`) are emitted only for lines that match a
  top-level key of the parsed YAML document. A line that looks like a key but is not a YAML key
  (inside a block scalar or a multi-line value) never gives a field-tag diagnostic.
- Unknown tags on a STANDALONE comment line of the template frontmatter (a whole-line `# ...`
  comment that binds to no key) are reported too. Each unknown `[tag]` on that line, alone or
  mixed with free text (`# [unique-heading-names]`, `# [todo]`, `# note [x]`), gives the
  `MDTLE-S100` warning `Comment line {line}: unknown tag {tag}`.
  - `{line}` is the 1-based line number in the template file. `{tag}` is the bracket text as
    written, rendered like the key-line form.
  - There is one finding per unknown tag, in source order.
  - Known tags on a standalone line keep their meaning and give no unknown warning. The
    filename tag alone on a line (2.5), `[unique-headings-names]` alone on a line (2.11) and
    `[frontmatter:optional]` alone on a line (2.12) are switches; other known tags there stay
    inert.
  - A malformed form alone on the line (`[unique-headings-names:x]`) keeps its `MDTLE-S102`
    behaviour. A malformed or misplaced known-family tag mixed with text
    (`# note [count:min:abc]`) gives no finding. The TOC tags (2.14) are known body-only tags:
    `# [toc]`, `# [toc:depth:3]` and `# [toc:omit]` are inert there, and a malformed `# [toc:x]`
    or `# [toc:omit:3]` is not reported either (`MDTLE-S102` is for key lines and headings only).
  - There is no escape syntax. To keep a note with brackets out of the warning, write it
    without square brackets.
  - This applies to template FRONTMATTER comment lines only: not to the template body text and
    not to target files.
  - Like every `MDTLE-S100`, it is a warning shown by `--verify` alone, and it never changes the
    exit code.

### 2.2 Presence tags (inline comment)

| Tag                             | Meaning                                                                                     | Code         |
| ------------------------------- | ------------------------------------------------------------------------------------------- | ------------ |
| `[presence:required]`           | Value must be non-empty. Same as no presence tag. A missing or empty value is `MDTLE-P001`. | `MDTLE-P001` |
| `[presence:optional]`           | Absent or empty value is fine. No other check runs on an empty value.                       | none         |
| `[presence:conditional:<text>]` | Documentation only. Behaves like optional. `<text>` is any text up to `]`, trimmed.         | none         |

Precedence when several are present: conditional, then optional, then required. A field with
no presence tag is REQUIRED.

```yaml
---
id: "string" # [presence:required] [value:filename]
owner: "string" # [presence:optional]
reviewer: "string" # [presence:conditional:only when the change is risky]
---
```

### 2.3 Value tags (inline comment)

| Tag                              | Applies to                                              | Semantics                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Code(s)                      |
| -------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `[format:constant:<value>]`      | any present field                                       | A scalar value must equal `<value>` (up to `]`, trimmed) as a string. A list or mapping value never matches, so it is always an error (accepted deviation, see Q02).                                                                                                                                                                                                                                                                                                                                 | `MDTLE-F001`                 |
| `[format:snake_case]`            | scalar string value                                     | Must match snake case. Skipped when the value is not a string.                                                                                                                                                                                                                                                                                                                                                                                                                                       | `MDTLE-F002`                 |
| `[format:kebab-case]`            | scalar string value                                     | Must match kebab case. Skipped when the value is not a string.                                                                                                                                                                                                                                                                                                                                                                                                                                       | `MDTLE-F002`                 |
| `[format:elements:snake_case]`   | list value                                              | Every item must match snake case. Skipped when the value is not a list.                                                                                                                                                                                                                                                                                                                                                                                                                              | `MDTLE-F003`                 |
| `[format:elements:kebab-case]`   | list value                                              | Every item must match kebab case. Skipped when the value is not a list.                                                                                                                                                                                                                                                                                                                                                                                                                              | `MDTLE-F003`                 |
| `[format:semver]`                | scalar string value                                     | Must be a semantic version (SemVer 2.0.0, no `v` prefix). Skipped when the value is not a string. See 2.9.                                                                                                                                                                                                                                                                                                                                                                                           | `MDTLE-F006`                 |
| `[format:date]`                  | scalar string value                                     | Must be a calendar-valid `YYYY-MM-DD` date. Silent when the field type `date` already reports the value (`MDTLE-T004`). Skipped when the value is not a string. See 2.9.                                                                                                                                                                                                                                                                                                                             | `MDTLE-F007`                 |
| `[format:elements:semver]`       | list value                                              | Every item must be a semantic version. Skipped when the value is not a list. See 2.9.                                                                                                                                                                                                                                                                                                                                                                                                                | `MDTLE-F008`                 |
| `[format:elements:date]`         | list value                                              | Every item must be a calendar-valid `YYYY-MM-DD` date. Items that the type `list-of-date` already reports (`MDTLE-T103`) are not listed. Skipped when the value is not a list. See 2.9.                                                                                                                                                                                                                                                                                                              | `MDTLE-F009`                 |
| `[format:scheme:<s1>,<s2>,...]`  | `url`, per item of `list-of-url`                        | Allow-list of URL schemes, comma separated, lowercased, case-insensitive. Only a syntactically valid URL is checked (an invalid URL is reported by the type rule). Empty list after trimming means no restriction.                                                                                                                                                                                                                                                                                   | `MDTLE-F004`, `MDTLE-F005`   |
| `[value:filename]`               | any present field                                       | A scalar value must equal the target file name stem (name without the last extension) as a string. A list or mapping value never matches, so it is always an error (accepted deviation, see Q02).                                                                                                                                                                                                                                                                                                    | `MDTLE-N002`                 |
| `[count:min:N]`, `[count:max:N]` | list value                                              | Bounds the LENGTH of a list. `N` is a non-negative integer. No-op on a non-list value.                                                                                                                                                                                                                                                                                                                                                                                                               | `MDTLE-B001`, `MDTLE-B002`   |
| `[range:min:N]`, `[range:max:N]` | any present field, NO type guard                        | Bounds a numeric VALUE. `N` is `-?digits` with an optional `.digits`; an integer bound when no `.`, else a float. A scalar whose trimmed text matches `-?digits(.digits)?` (no exponent) is compared as a number (`MDTLE-B003`, `MDTLE-B004`). On a list, each item that matches is compared on its own (`MDTLE-B005`, `MDTLE-B006`), for ANY list, not only `list-of-int`. Items or scalars that are not numbers, and mappings, are skipped silently (the type rule reports them, no second error). | `MDTLE-B003` to `MDTLE-B006` |
| `[order:ascending]`              | `list-of-date`                                          | Adjacent valid dates must be in non-decreasing order. An ongoing marker sorts after every date. Invalid items are skipped. No-op on any other type.                                                                                                                                                                                                                                                                                                                                                  | `MDTLE-B007`                 |
| `[io:exists]`                    | `path`, `list-of-path`, `url`, `list-of-url` (per item) | Opt-in existence or reachability check. EVERY finding is a warning. See 2.8.                                                                                                                                                                                                                                                                                                                                                                                                                         | `MDTLE-I001` to `MDTLE-I005` |

`[count:...]` bounds the length of a list. `[range:...]` bounds a number. They are never
interchangeable. `[range:...]` ignores the field type: a string field holding `"3"` is
range-checked too. A type hint such as `[int]` only adds the type rule on top.

Case styles used by `[format:...]` and `[filename:case:...]`:

```text
snake_case   ^[a-z0-9]+(_[a-z0-9]+)*$
kebab-case   ^[a-z0-9]+(-[a-z0-9]+)*$
camelCase    ^[a-z][a-zA-Z0-9]*$
PascalCase   ^[A-Z][a-zA-Z0-9]*$
```

(These are value patterns, not tag patterns. They live in `src/engine/values.ts`.)

```yaml
---
slug: "string" # [format:kebab-case] [value:filename]
tags: ["a"] # [count:min:1] [count:max:5] [format:elements:kebab-case]
rating: "3" # [int] [range:min:1] [range:max:5]
homepage: "https://example.org" # [format:scheme:https] [io:exists]
milestones: ["2026-01", "2026-06"] # [order:ascending]
---
```

### 2.4 Type hints (inline comment)

Type hints are not rules. They only choose the field type (section 3). The forms are:

- A single-token bracket `[<name>]`, for example `[date]` or `[list-of-int]`. The
  `[path-alias]` bracket is a hint too.
- The literal text `YYYY-MM-DD` or the word `ISO` (hint: date).
- The words `url` or `lien` (hint: url) and the word `path` (hint: path), matched as whole
  words.
- An alias marker `@<name>/` in the comment (hint: path-alias).
- A field VALUE equal to a type name (`"date"`), or an option list `a | b` (enum).

Colon tags (`[presence:...]`) never act as type hints. The text `type=<name>` in a comment is
plain text: it is not a hint form, it is ignored and it gives no diagnostic. The preferred way
to declare a type is a field value equal to the type name; in a comment, use the bracket
`[<name>]`.

### 2.5 Filename comment (template-wide)

```yaml
---
# [filename:case:snake_case]
id: "string" # [presence:required] [value:filename]
---
```

- Syntax: a standalone comment line in the frontmatter block that holds only this tag,
  `# [filename:case:<convention>]`. The convention is one of `snake_case`, `kebab-case`,
  `camelCase` or `PascalCase`, and it is case-sensitive.
- It binds to no key. The first such line wins.
- It constrains the stem of the target file name. A stem that does not match is the error
  `MDTLE-N001`.
- It is read from the TEMPLATE only. In a target it is inert. The template file name is never
  checked.
- The same tag trailing a `key:` line is inert, and it is not reported as unknown.

### 2.6 Heading suffix tags (body sections)

Syntax: bracket tags that trail the text of a heading line of any level (H1 to H6), separated
by spaces, in any order. Every heading level is read and checked (change C10, ADR 0009).
Headings inside fenced code blocks are ignored. Before C10, only H1 and H2 were read; H3 to H6
lines were plain body text, kept their brackets and gave no tag warning.

```text
## Overview [presence:required] [content:non-empty]

### Background [presence:optional]

### Decision

## Notes [presence:optional]

## Authoring checklist [presence:template-only]
```

How headings are extracted (line pattern, fences, tag peeling, stored text, exact levels,
section body) is defined in
[grammar.md "Heading extraction rules"](grammar.md#heading-extraction-rules).

Levels, parents and scope, and the terms used by the rules below (Parent, Target section,
Scope, Siblings, Sequence, Match of T, Extra, Checked), are defined with their rationale in
[grammar.md "Levels, parents and scope"](grammar.md#levels-parents-and-scope).

Presence tags on a heading:

| Tag                             | Meaning                                                                                                                                                                                                            | Code                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| `[presence:required]`           | The sibling at its position (2.10 "Positional match") must have this exact text. Same as no tag, at every level (an untagged H3 to H6 template heading is REQUIRED).                                               | `MDTLE-H001` (file scope), `MDTLE-H100` (section scope) |
| `[presence:optional]`           | The target may omit it: the position takes the next sibling only when it matches.                                                                                                                                  | none                                                    |
| `[presence:conditional:<text>]` | Documentation only, never enforced. Matches like optional.                                                                                                                                                         | none                                                    |
| `[presence:template-only]`      | Template-only guidance, not a position. A sibling with this text (same level and scope) is an error and is set aside from the run (2.10 step 1). Absent is the silent, correct outcome. No frontmatter equivalent. | `MDTLE-H003`                                            |

Precedence: conditional, template-only, optional, then required (the default).

Why required is the default at every level: one rule for every level is easier to learn than
a default that depends on the level, and a heading written in the template is expected in the
document unless the template says otherwise (`[presence:optional]`).

Dropped tag (breaking, C10 note): `[presence:exist]` (a sibling at the heading's level, any
text) no longer exists.

- `exist` is not a presence keyword, so `[presence:exist]` is a known family with a bad
  argument: a MALFORMED tag, the `--verify` warning `MDTLE-S102` (2.7).
- Like every malformed heading tag, peeling stops at it and the bracket stays in the heading
  text. The heading becomes an ordinary REQUIRED exact-text heading whose text ends with the
  bracket. No target heading has that text, so a lint run reports it missing (`MDTLE-H001` or
  `MDTLE-H100`, for example `Missing required heading: 'Context [presence:exist]'`). The message
  names the tag to migrate.
- In a frontmatter comment the tag gives `MDTLE-S102` too, because no region accepts it (it used
  to be the misplaced `MDTLE-S103`).
- `MDTLE-H002` (heading-level-missing, the old check) is RETIRED: reserved and never reused (4.2).
- Migration: "any heading at this level" is now the pattern `[pattern:"{text}"]` (2.10). The
  text written before the tag is only an author hint (the LABEL of 2.10) and is never
  compared.

Examples:

| Before                                        | After                                                                                                                                                                    |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `# ADR [presence:exist]`                      | `# ADR - Title [pattern:"ADR - {text}"]`, or `# Title [pattern:"{text}"]` for any H1                                                                                     |
| `## Epic A - Title [presence:exist]`          | `## Epic A - Title [pattern:"Epic {char} - {text}"] [repeat-rules:same-level] [order:ascending]` (one heading per epic, epics in letter order; worked example 7 of 2.10) |
| `## Changes [presence:exist] [content:table]` | `## Changes` plus a `<!-- [content:table] -->` comment before a table, when the heading text is fixed (plain required heading)                                           |
| `### Version [presence:exist]`                | `### 0.0.0 [pattern:"{semver}"]`                                                                                                                                         |

One difference: `{text}` refuses a PURELY NUMERIC text (2.10).

- A heading such as `## 2026` needs `{digits}`, `{number}` or `{date:format:year}`.
- A numeric heading with a leading zero (`## 007`) needs `{digits:format:padding:3}` (exactly
  three digits) or `{number}` (which allows leading zeros). The default `{digits}` refuses it
  (no leading zero), and no `{text}` format accepts a digits-only text.

Why the tag was dropped: `exist` was a second matching mechanism (level only, no text) next to
exact text and patterns. `[pattern:"{text}"]` says the same thing with the one mechanism every
heading uses, and a pattern can say more (`ADR - {text}`). Failing loudly (a heading that can
never match) instead of silently ignoring the tag makes every template that used it visible
on the first run after the upgrade.

Exact-level matching affects the codes as follows:

- `MDTLE-H001` fires for a required file-scope exact-text heading that has no match at its
  position (2.10 step 3b). A target heading with the same text at another level is not a
  sibling, so it never satisfies it. The message gains a hint when a sibling with the same
  text comes later in the run: `Missing required heading: 'Alpha' (found later at line 7, out
of order)`. Otherwise the message is unchanged (definition in 2.10 step 3b, example I of
  2.10 worked example 4). A same-text heading at another level never gives the hint.
- `MDTLE-H002` never was a "wrong level" check (it was the check of the dropped `exist` tag). It
  is RETIRED (above; reserved, 4.2). There is no separate "wrong level" code. A target heading
  with the right text at the wrong level is simply not a match: the template heading is
  missing (`MDTLE-H001`, or `MDTLE-H100` in a section), and the target heading is an extra heading
  when it is in the tail of a run (the warning `MDTLE-H106`, or `MDTLE-H102` under
  `[content:subheadings:disallow]`).
- `MDTLE-H003` fires only for a sibling (same level, same scope) with the template-only text.
- `MDTLE-H004`, `MDTLE-H101` and the content rules use the positional match, which is exact-level.
- Fixtures whose expected result changed with C10 (section 9):
  - `tests/fixtures/pairs/MDTLE-H001/fail-same-text-at-other-level-still-matches`: target
    `# Context` against template `## Context`, `## Steps`. Before C10 only `'Steps'` was
    missing; with C10 both `'Context'` and `'Steps'` give `MDTLE-H001`. The case is renamed
    `fail-same-text-at-other-level-does-not-match`.
  - `tests/fixtures/pairs/MDTLE-H003/fail-template-only-heading-at-other-level`: target
    `# Authoring checklist` against template `## Authoring checklist [presence:template-only]`.
    There is no `MDTLE-H003` any more; the case becomes `pass-template-only-heading-at-other-level`.
  - The `tests/fixtures/pairs/MDTLE-H002/` cases were deleted with the retired rule (section 9).

Why exact levels everywhere (ADR 0009): one matching rule for every level, with no exception
to explain. A heading at the wrong level changes the document outline, and the outline is what
a template fixes. Cost: a breaking change for documents that relied on the H1/H2 cross match
(breaking release 0.2.0, migration note, section 9).

Order: the template headings found in the target must appear in the same relative order.
There are two checks, one per scope:

- `MDTLE-H004` (file scope).
  - The list holds every file-scope template heading, in template order, whatever its
    presence mode. A heading with an invalid pattern (`MDTLE-S104`) is left out of this list and
    of the `MDTLE-H101` child lists.
  - The target index of each heading is its positional match (the first instance for a
    repeat heading). A heading without a match is skipped. The list of indices must be
    non-decreasing.
  - The message lists the texts of the file-scope template headings, and the texts of the
    target headings whose level is at most the deepest level of that list. That level is at
    least 2, so a template with H1 and H2 only prints the same lists as before C10.
- `MDTLE-H101` (section scope, new).
  - For each checked template heading P that is matched and not template-only, the list holds
    the direct children of P (the section-scope template headings whose template parent is P),
    in template order, whatever their presence mode. Their matches must be in non-decreasing
    target order.
  - The message lists the texts of those children, and the texts of the target headings
    inside the section of the match of P whose level is at most the deepest level of the
    children. There is at most one finding per P.
  - Why per parent: a reordered sibling group is reported once on its parent, not once per
    heading. A heading moved under another parent is a scope question (`MDTLE-H001`/`MDTLE-H100`),
    not an order one. `MDTLE-H004` keeps the file scope for H1/H2 unchanged.
  - Within one level the positional run is ordered by construction. So `MDTLE-H101` can occur
    only when the child list of P holds a DEEPER child before a SHALLOWER one (`## P`,
    `#### D`, `### S`: both are direct children of P). That template shape is also the
    template error `MDTLE-S109` (2.7, worked example 3 below). `MDTLE-H101` stays a target finding:
    the template is used as written.

In both checks, extra target headings are left out of the order lists (they get `MDTLE-H106` or an
error of their own, grammar.md "Extra"). Missing headings are covered by presence, not by
order. Within one sequence the positional run takes siblings in template order by
construction, so two headings of one level and scope can no longer be out of order. A swapped
pair shows as a missing heading (`MDTLE-H001` with its "found later" hint, `MDTLE-H100`, `MDTLE-H005`) or as
a mismatch (`MDTLE-H006`). `MDTLE-H004` and `MDTLE-H101` only report an order across levels, for example an
H2 matched before the H1 that precedes it in the template. Why: the run already states the
order of one level; the order codes keep the cross-level outline check of C10.

Content tags are all errors, checked on the target only. They are skipped when the template
heading has no match or is not checked, so a missing heading is reported once.

- The section checked is the positional match of the template heading (2.10 "Positional
  match"): the sibling its position took, for every presence mode, and each instance of a
  repeat heading.
- A sibling taken as a mismatch (`MDTLE-H006`) is not a match, so its content is not checked.
- Why: the position is what names a section, so the content rules read the section at that
  position, and a heading that failed its pattern is reported once.

The LABEL of the message:

- Exact-text heading: `Section '{text}'` for a file-scope heading and
  `Section '{parent} > {text}'` for a section-scope heading. `{text}` is the template text,
  equal to the target text, because an exact-text heading matches only its own text.
- Pattern heading (2.10): `Section '{text}' (pattern "{pattern}")` in file scope and
  `Section '{parent} > {text}' (pattern "{pattern}")` in section scope. `{text}` is the text
  of the checked TARGET heading (the match or instance). `{pattern}` is the pattern as written
  between the quotes of its tag, escapes included. Example: `Section 'Epic B - Release'
(pattern "Epic {char} - {text}"): [content:table] no markdown table row found` (worked
  example 7 of 2.10).

`{parent}` is the text of the matched target parent section (the match or instance of the
template parent). Why: the template text of a pattern heading is only an author hint (2.10
LABEL). The target text says WHICH instance failed, and the pattern says which template
heading asked for the content. An exact-text heading needs no pattern: its text is both.

| Tag                     | Rule                                      | Code         |
| ----------------------- | ----------------------------------------- | ------------ |
| `[content:non-empty]`   | Section body must not be blank.           | `MDTLE-C001` |
| `[content:min-lines:N]` | At least `N` non-blank lines in the body. | `MDTLE-C002` |
| `[content:max-lines:N]` | At most `N` non-blank lines in the body.  | `MDTLE-C003` |

`[content:table]` and `[content:list]` are NOT heading suffix tags any more. They are next-block
tag comments (below). The shared line classifier defines what a table row and a list item are.

#### Next-block tag comments (`[content:table]`, `[content:list]`)

Syntax: a one-line HTML comment in the body of the template whose WHOLE content is one bracket
tag, written before the block it describes:

```text
## Changes

<!-- [content:table] -->

| Task | Status |
| ---- | ------ |

## Notes

<!-- [content:list] -->

- A note.
```

| Tag               | Rule on the target                                                                               | Code         |
| ----------------- | ------------------------------------------------------------------------------------------------ | ------------ |
| `[content:table]` | The matched section holds a table row (a line the classifier calls a table row), outside fences. | `MDTLE-C201` |
| `[content:list]`  | The matched section holds a list item (a line the classifier calls a list item), outside fences. | `MDTLE-C301` |

Reserved extension point: `[content:table:<modifier>]` (and `[content:list:<modifier>]`) keeps its
place in the grammar. No modifier is defined, so any modifier is a malformed tag today
(`MDTLE-S402`).

Binding (the comment binds to the NEXT block of the template):

- Blank lines between the comment and the block are skipped. A comment with no blank line binds to
  the very next line.
- Consecutive tag comments stack on the same block: none of them is dangling.
- A comment is a tag comment only if its WHOLE content is brackets and it is a single line. Prose
  around a bracket (`<!-- see [content:table] -->`) is inert, and a multi-line comment is never a
  tag comment. A comment that follows other text on its line (`- item <!-- [content:table] -->`) is
  inert too.
- A comment that starts with `md-template-lint` stays a directive (4.4), never a tag comment.
- Prose comments and directive comments between a tag comment and its block are transparent: they
  are skipped when binding.
- A comment inside a fenced code block is inert: it is no tag and gives no finding. Fences are
  backtick and tilde fences; a closing fence may be longer than the opening one; an unclosed fence
  runs to the end of the file.
- The block kinds are `table` (consecutive table rows), `list` (consecutive list items),
  `paragraph` (consecutive other text lines) and `fence` (one whole fenced block, markers included).
  A heading is not a block.

The shared line classifier (`src/tags/line-kind.ts`) is the ONE definition of a line, used by the
template binding and by the target rules, so a template block that binds as a list is a list for
the target check:

- Whitespace is the Unicode set of the value predicates (not `String.trim`): U+0009 to U+000D,
  U+001C to U+0020, U+0085, U+00A0, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F and
  U+3000.
- A table row, trimmed, starts and ends with `|` and has 2 or more characters (a separator row
  counts, a lone `|` does not).
- A list item starts, after whitespace, with a `-`, `*` or `+` marker or with digits and `.` or `)`
  (`1.`, `1)`, any number of decimal digits of category Nd), and the marker is followed by
  whitespace. A marker alone at the end of the line is not an item.
- A line inside a fence is `fence`, whatever it looks like.
- It does not use the list-item and inline-link reader of 2.13 and differs from it on purpose; the
  reader does not change `MDTLE-C301`.

Errors:

| Code         | When                                                                                                                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `MDTLE-C101` | Dangling tag comment: the next thing is a heading, the end of the section or the end of the file.                                        |
| `MDTLE-C102` | Wrong block kind: `[content:table]` before a list, a fence or a paragraph, or `[content:list]` before a table, a fence or a paragraph.   |
| `MDTLE-S401` | Unknown tag in a body comment, `<!-- [nope:x] -->` (template warning; the heading form is `MDTLE-S101`).                                 |
| `MDTLE-S402` | Malformed tag in a body comment, `<!-- [content:nope] -->` or `<!-- [content] -->` (template warning; the heading form is `MDTLE-S102`). |

- `MDTLE-C101` and `MDTLE-C102` are target-phase errors, reported per target file (once per tag,
  anchored on the first matched section of the tag's template section). A tag that is dangling or
  of the wrong kind checks nothing else: no `MDTLE-C201` or `MDTLE-C301` for it.
- `MDTLE-C201` and `MDTLE-C301` read the matched TARGET section, not the bound block: a list item or
  table row anywhere in the section body counts, outside fences, as the section holds one.
  A tag never scans a fence, so rows or items inside a fenced block (tilde, 4-backtick or unclosed)
  of the target do not satisfy it.
- The heading form is no longer a content tag, with no migration code: `## T [content:table]` and
  `## T [content:list]` are a MALFORMED heading tag (`MDTLE-S102`, like `## T [content:nope]`).
  Peeling stops at the bracket and it stays in the heading text, so a lint run also reports the
  heading missing: `MDTLE-S102`, then `MDTLE-H001` (missing required heading) and `MDTLE-H106` (the
  target heading `T` is an extra), as pinned in
  `tests/integration/content-next-block-comment.test.ts`. Migration: move the tag from the heading
  to a `<!-- [content:table] -->` comment before the table.
- In a frontmatter comment, `[content:table]` is still a known tag in the wrong region: the
  warning `MDTLE-S103` (misplaced tag).

If a heading carries several `min-lines` (or `max-lines`) tags, the first (leftmost) one is
used. A malformed `N` (for example `[content:min-lines:abc]`) is only an `MDTLE-S102` warning and
never gives `MDTLE-C002` or `MDTLE-C003`.

The old `<!-- [rule] required -->` HTML comment has no effect. It is inert prose.

Sub-heading tag (change C10, ADR 0009):

| Tag                              | Rule                                                                                                                          | Code         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `[content:subheadings:disallow]` | No target heading inside the matched section may be a heading the template does not list (whole subtree, every deeper level). | `MDTLE-H102` |

- Default without the tag: a target heading that no template heading lists is ALLOWED, at
  every level, as before (extra headings never were an error), as long as it sits after the
  last position of its sequence. An extra heading before or between template headings shifts
  the run (grammar.md "Extra", C10). An extra in the tail of a run is reported by the warning
  `MDTLE-H106` (grammar.md "Extra").
- The error opt-outs are this tag and `[content:subheadings:no-extra]` (`MDTLE-H105`, below).
  Where either gives an error for a heading, that error replaces the warning for it.
- There is no `allow` tag: a listed descendant cannot re-allow its own subtree, and one tag
  keeps the model small (the rejected alternative is in ADR 0009).
- Where: a template heading D of any level. Grammar: one more alternative of the existing
  `bodyContentTag` (`content` family, keywords `subheadings` and `disallow`). A bare
  `[content:subheadings]` or another argument is malformed (`MDTLE-S102`). In a frontmatter
  comment it is misplaced (`MDTLE-S103`). Written twice on one heading, it counts once.
- Effective when D is checked (above), has a match M and is not `[presence:template-only]`.
  An absent optional or conditional D has no effect. A template-only D has no effect and gets
  the template warning `MDTLE-S105` (2.7). The region of D is the target section of M: every
  target heading inside it, at every deeper level (the whole subtree, not only direct
  children).
- Listed: a target heading X in the region of D is listed when some checked template heading E
  in the subtree of D, not `[presence:template-only]`, has the level of X, has the text of X
  and has X in its scope.
  - Listing compares level and text only. A second target heading with the text of a listed
    heading is listed too; duplicates are not the concern of this tag.
  - A heading with a listed text at another level is NOT listed.
  - For a pattern heading E (2.10), "has the text of X" means "the text of X matches the
    pattern of E".
- Unlisted: X is unlisted when it is in the region of at least one effective D and is not
  listed for that D.
- Reported: `MDTLE-H102` is reported for an unlisted X only when no target ancestor of X (its
  target parent, that heading's parent, and so on) is itself unlisted.
  - So the topmost unlisted heading of a subtree is reported, and its descendants are not.
  - A listed heading does not reset the rule: an unlisted heading below a listed one is
    reported.
  - There is at most one `MDTLE-H102` per target heading. `{parent}` is the text of M for the
    innermost D for which X is unlisted: the message names the nearest tag the author wrote
    above X.
  - When two tagged template headings share one match across scopes, the first in template
    order owns the tie.
- A target heading that gets `MDTLE-H006` (a sibling that a pattern position took as a mismatch,
  2.10) never also gets `MDTLE-H102`. Like the `MDTLE-H003` case below, it still counts as unlisted for
  the topmost rule.
- A target heading that gets `MDTLE-H003` (the first sibling with the text of a checked
  `[presence:template-only]` template heading, 2.10 step 1) never also gets `MDTLE-H102`. This also
  holds outside the subtree of the tagged heading D. It still counts as unlisted for the
  topmost rule, so its descendants are not reported either.
- Listing is not matching. It reads levels and texts (or patterns), not positions, so a listed
  heading can still be extra in the positional run (a second `### Added`). That case is the
  concern of `[content:subheadings:no-extra]` below.
- Anchor: the line of the unlisted target heading (DIR5). So `disable-line MDTLE-H102` or
  `disable-next-line MDTLE-H102` silences one heading, and `disable-file MDTLE-H102` the whole file.
- Order and presence ignore the tag. `MDTLE-H004` and `MDTLE-H101` look only at template headings and
  their matches; an unlisted heading never changes an order result.

Why the whole subtree: the need is "nothing else under this heading" (a changelog release must
not hold a stray H3 or H4). With direct children only, every listed child would have to repeat
the tag. Reporting only the topmost unlisted heading gives one finding per stray block instead
of one per line. Allowing extras by default keeps every existing template valid without edits
and leaves documents free to add detail; the `MDTLE-H106` warning still shows each extra of a run.

Second sub-heading tag (ADR 0012):

| Tag                              | Rule                                                                                                                                      | Code         |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| `[content:subheadings:no-extra]` | Every direct target child of the matched section must be taken by a position of the template children (no extra and no undeclared child). | `MDTLE-H105` |

- Default without the tag: off. Extra headings stay allowed, with the `MDTLE-H106` warning
  (grammar.md "Extra"). A direct child that gets `MDTLE-H105` gets no `MDTLE-H106`.
- Where: a template heading D of any level. Grammar: one more alternative of
  `bodyContentTag`, `SUBHEADINGS COLON NO_EXTRA`, with the `TAG_STRICT` keyword `NO_EXTRA`
  (`no-extra`, case-insensitive). `[content:subheadings:no-extras]` or another argument is
  malformed (`MDTLE-S102`). In a frontmatter comment it is misplaced (`MDTLE-S103`). Written twice on
  one heading, it counts once. It may sit next to `[content:subheadings:disallow]` on one
  heading; both then apply.
- Effective like the disallow tag: D is checked, has a match M (each instance of a repeat
  heading) and is not `[presence:template-only]`. Otherwise it has no effect, and gets
  `MDTLE-S105` with the reason `the heading is [presence:template-only]` (2.7).
- Region: the DIRECT target children of M, that is the target headings inside the target
  section of M whose target parent is M (grammar.md "Parent"), at any level.
- Declared: a direct child X is declared when a position of a sequence of the template
  children of D (the template headings whose template parent is D, any level) took X, as a
  match or as a mismatch (`MDTLE-H006`).
- Reported: `MDTLE-H105` for each direct child X that is not declared, in file order. An X that
  gets `MDTLE-H003`, `MDTLE-H102` or `MDTLE-H104` is skipped: one heading gets one finding, and those
  codes say more. So the extras of the runs of D (the tails) are reported, and so is every
  direct child at a level where D has no template child. A deeper heading is never reported
  by D: it is the concern of the child that contains it (tag that child too).
- `{parent}` is the text of M. The anchor is the line of X (DIR5), and the finding is
  suppressible (DIR6).
- Order and presence ignore the tag, as for the disallow tag.

How the two tags differ (both are kept):

|                                                     | `[content:subheadings:disallow]` (`MDTLE-H102`)                                               | `[content:subheadings:no-extra]` (`MDTLE-H105`)   |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| Region                                              | whole subtree of M, every deeper level                                                        | direct target children of M only                  |
| A heading passes when                               | some template heading of D's subtree lists its level and text (or pattern), anywhere in scope | a position of D's children took it in the run     |
| Duplicate of a declared text (a second `### Added`) | listed, no `MDTLE-H102` (an extra in the tail: warning `MDTLE-H106`)                          | extra in the tail, `MDTLE-H105` (no `MDTLE-H106`) |
| Reported                                            | the topmost unlisted heading of each stray block                                              | each direct child not taken                       |

Why both: the disallow tag answers "only these kinds of heading below". The no-extra tag
answers "exactly the declared outline, nothing after it", which the positional run can state
and the listing rule cannot. Keeping both leaves every existing disallow template unchanged,
and each tag stays one plain sentence. A merged tag with a `subtree` / `direct` option would
need two readings of one tag for the same gain.

Worked example 1, exact-level mismatch (file `notes/guide.md`). Template:

<!-- prettier-ignore -->
```yaml
---
title: "string"
---

# Guide

## Context

### Decision
```

Target (line numbers on the left are not part of the file):

```text
1  ---
2  title: Setup guide
3  ---
4
5  # Guide
6
7  # Context
8
9  ### Decision
```

- Level-1 run: the sequence `# Guide` over the level-1 siblings, lines 5 and 7. `# Guide`
  takes line 5; line 7 `# Context` is in the tail, an extra heading: allowed, listed by one
  `MDTLE-H106` warning anchored on line 7.
- `## Context` (file scope, required): the level-2 run has no sibling (`# Context` is level
  1), so nothing is left for its position. `MDTLE-H001`, no anchor, and no "found later" hint
  (line 7 is level 1, not a sibling). Old behaviour (before C10): `# Context` matched and
  there was no finding.
- `### Decision` (section scope, parent `## Context`): the parent has no match, so it is not
  checked (no `MDTLE-H100`).
- `MDTLE-H004`: `Guide` has index 0, `Context` has no match and is skipped: no finding.
- Expected text output:

```text
  ✗ notes/guide.md
      error MDTLE-H001 Heading: Missing required heading: 'Context'
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H1 after the template headings: ['Context']
        7 | # Context
```

- Variant: lines 7 and 9 become `## Context` and `#### Decision`. `## Context` takes line 7;
  the level-1 run has no tail. `### Decision` is checked in the section of line 7: its
  level-3 run has no sibling (`#### Decision` is level 4): `MDTLE-H100`, anchored on the parent
  line 7. `#### Decision` is not in any run (the template has no level-4 heading under
  `## Context`): free detail, no `MDTLE-H106`, allowed without the disallow tag. Expected:

```text
  ✗ notes/guide.md
      error MDTLE-H100 Heading: Section 'Context': missing required heading 'Decision' (H3)
        7 | ## Context
```

Worked example 2, `[content:subheadings:disallow]` (file `CHANGELOG.md`). Template:

<!-- prettier-ignore -->
```yaml
---
version: "string"
---

# Changelog

## Unreleased [content:subheadings:disallow]

### Added [presence:optional]

<!-- [content:list] -->

- Item.

### Fixed [presence:optional]

<!-- [content:list] -->

- Item.

## Notes [presence:optional]
```

Target:

```text
1  ---
2  version: 1.2.0
3  ---
4
5  # Changelog
6
7  ## Unreleased
8
9  ### Added
10
11 - New flag.
12
13 #### Details
14
15 Text.
16
17 ### Misc
18
19 #### Sub
20
21 - Item.
22
23 ## Fixed
24
25 - Old bug.
```

- Positional runs. Level 2: the sequence `## Unreleased`, `## Notes` over the siblings
  lines 7 and 23: `## Unreleased` takes line 7; `## Notes` (optional) does not match line 23
  `## Fixed` and takes nothing; line 23 is in the tail (extra, allowed): `MDTLE-H106` lists it.
  Level 3 in the section of line 7: the sequence `### Added`, `### Fixed` over lines 9 and
  17: `### Added` takes line 9; `### Fixed` (optional) does not match `### Misc` and takes
  nothing; line 17 is in the tail, extra. Level 4 has no template heading, so lines 13 and
  19 are in no run (no tail, no `MDTLE-H106`).
- Region of `## Unreleased`: lines 7 to 22 (the next level-2 heading is line 23).
- Line 9 `### Added`: listed (template `### Added`, level 3, same text, in scope). It is
  also the match of `### Added`, so its `[content:list]` body (lines 10 to 16) is checked
  and holds `- New flag.`: no finding.
- Line 13 `#### Details`: no level-4 template heading under `## Unreleased`, so unlisted. Its
  ancestor `### Added` is listed, so it is the topmost unlisted heading: `MDTLE-H102`.
- Line 17 `### Misc`: unlisted, topmost: `MDTLE-H102`. The error replaces the `MDTLE-H106` warning
  for line 17, so the level-3 run of line 7 gives no `MDTLE-H106` (its list is empty). Line 19
  `#### Sub`: unlisted, but its ancestor `### Misc` is unlisted: not reported.
- Line 23 `## Fixed`: outside the region (level 2 ends it). Same text as `### Fixed` but
  another level: not a match of `### Fixed` (optional, absent: no finding) and allowed as an
  extra level-2 heading: the level-2 run gives `MDTLE-H106` `Heading: 1 extra heading(s) at
level H2 after the template headings: ['Fixed']`, anchored on line 23.
- Expected text output (errors, then the warning, in emission order, 4.3 "heading"):

```text
  ✗ CHANGELOG.md
      error MDTLE-H102 Heading: Section 'Unreleased': heading 'Details' at level H4 is not in the template [content:subheadings:disallow]
        13 | #### Details
      error MDTLE-H102 Heading: Section 'Unreleased': heading 'Misc' at level H3 is not in the template [content:subheadings:disallow]
        17 | ### Misc
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H2 after the template headings: ['Fixed']
        23 | ## Fixed
```

- Variant, exact level under the tag: line 9 becomes `#### Added`. It is level 4, so it is not
  listed (`### Added` is level 3): `MDTLE-H102` for `'Added' at level H4` on line 9. Line 13
  `#### Details` is still reported: its parent is the nearest heading before it with a lower
  level, which is `## Unreleased` (line 7), not line 9 (same level). Three errors: lines 9,
  13 and 17. Line 19 stays unreported (its parent, line 17, is unlisted). The `MDTLE-H106`
  warning for line 23 stays.
- Variant, suppression: `<!-- md-template-lint disable-line MDTLE-H102 -->` at the end of line 17
  removes the second error (`Suppressed:   1`). Line 17 still gets no `MDTLE-H106`: which code
  reports a heading is decided before suppression, which only filters the output (4.1 step
  8, DIR10).
- Variant, no tag: without `[content:subheadings:disallow]` there is no error and the file
  passes (`✓ CHANGELOG.md`) with two warnings: `MDTLE-H106` `Heading: Section 'Unreleased': 1
extra heading(s) at level H3 after the template headings: ['Misc']` on line 17, then the
  `MDTLE-H106` for line 23 (the level-3 sequence ends at `### Fixed`, which comes before
  `## Notes` in the template, 4.3 emission order).
- Variant, no-extra instead of disallow: template line `## Unreleased
[content:subheadings:no-extra]`. The direct target children of line 7 are lines 9 and 17
  (the target parent of line 13 is line 9, of line 19 is line 17). Line 9 was taken by
  `### Added`; line 17 was taken by no position: one error, which replaces the `MDTLE-H106` for
  line 17; lines 13 and 19 are not reported:

```text
  ✗ CHANGELOG.md
      error MDTLE-H105 Heading: Section 'Unreleased': heading 'Misc' at level H3 is not declared at this position [content:subheadings:no-extra]
        17 | ### Misc
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H2 after the template headings: ['Fixed']
        23 | ## Fixed
```

- Variant, a duplicate group: under the no-extra tag, line 17 reads `### Added`. The
  level-3 run: `### Added` takes line 9, `### Fixed` does not match line 17, so line 17 is
  extra: `MDTLE-H105` for `'Added' at level H3` on line 17, no `MDTLE-H106` for it (line 19 is not a
  direct child of line 7). Under the disallow tag the same target gives no error for line 17
  (its level and text are listed), so the warning `MDTLE-H106` `Heading: Section 'Unreleased': 1
extra heading(s) at level H3 after the template headings: ['Added']` lists it; line 19
  `#### Sub` is now the topmost unlisted heading of its block (its parent, line 17, is
  listed): `MDTLE-H102` on lines 13 and 19. The `MDTLE-H106` for line 23 stays in both.
- Variant, template-only: `## Authoring checklist [presence:template-only] [content:subheadings:disallow]`
  gives the `--verify` warning `MDTLE-S105` `Heading 'Authoring checklist': tag
[content:subheadings:disallow] has no effect (the heading is [presence:template-only])`
  (a template warning: a lint run does not print it, 2.7).

Worked example 3, a child order conflict (`MDTLE-S109` and `MDTLE-H101`). Config
`md-template-lint.yml` with one pair, template `templates/guide.template.md`, include
`notes/*.md`, no description. Template:

```text
1  ---
2  title: "string"
3  ---
4
5  # Guide
6
7  ## Setup
8
9  #### Details
10
11 ### Steps
```

Target `notes/guide.md`:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## Setup
8
9  ### Steps
10
11 #### Details
```

- Template parents: line 9 `#### Details` has parent `## Setup` (line 7, the nearest lower
  level before it); line 11 `### Steps` has parent `## Setup` too (line 9 is level 4, not
  lower). Both are section-scope direct children of `## Setup`, the deeper one first:
  `MDTLE-S109` on line 11, column 1, `{prev}` `Details`, `{prevLine}` 9, `{parent}` `Setup`.
- Lint phase, template as written. `# Guide` takes line 5, `## Setup` takes line 7. In the
  section of line 7 (lines 7 to 11): the level-3 run takes line 9 for `### Steps`, the
  level-4 run takes line 11 for `#### Details` (line 11 lies inside the section of line 7).
  `MDTLE-H101` for `## Setup`: the children in template order are `Details`, `Steps`, their
  matches lines 11 and 9, decreasing. Template list `['Details', 'Steps']`; target list: the
  headings inside the section of line 7 at level 4 or less, `['Steps', 'Details']`. No tail,
  no other finding.
- Expected output of `md-template-lint --format plain` (exit 1):

```text
md-template-lint 1.0.0
Config: md-template-lint.yml
========================

Template: templates/guide.template.md
Target:   notes/*.md (1 file(s))

  FAIL templates/guide.template.md (template)
      error MDTLE-S109 Heading 'Steps' (H3): comes after the deeper child 'Details' (H4, line 9) under 'Setup'
        11 | ### Steps
           | ^
  FAIL notes/guide.md
      error MDTLE-H101 Heading: Section 'Setup': heading order mismatch: template order ['Details', 'Steps'] vs target order ['Steps', 'Details']
        7 | ## Setup

========================
Summary
========================
Total files:  1
Passed:       0
Failed:       1
Warnings:     0 (in 0 file(s))
Templates:    1 checked, 0 broken

Failed templates:
  - templates/guide.template.md

Failed files:
  - notes/guide.md

========================
```

- `--verify` of the same template: `FAIL templates/guide.template.md`, the table, then the
  section (8.3):

```text
Child headings out of level order:
  - Heading 'Steps' (H3): comes after the deeper child 'Details' (H4, line 9) under 'Setup' (line 11, column 1)
      11 | ### Steps
         | ^
```

with `Errors:       1` in the summary, exit 1.

- Variant, fixed template: lines 9 and 11 swapped (`### Steps`, then `#### Details`, now a
  child of `### Steps`): no `MDTLE-S109`; `#### Details` is checked in the section of target
  line 9 and takes line 11, no `MDTLE-H101`: `PASS notes/guide.md`, `All files passed!`, exit 0.

### 2.7 Inert, unknown and malformed tags

- The old marker `[rule]` is inert and never reported.
- An UNKNOWN tag is a bracket that looks like a tag (only letters, digits, `_`, `:`, `-`) but
  is not a known tag, not `[rule]` and not a known type token (the 17 type names of section 3).
  It gives the warning `MDTLE-S100` on a field and `MDTLE-S101` on a heading, and is otherwise ignored.
  Brackets in prose (`['a', 'b']`) are not tag attempts.
- On a heading, only the single leftover trailing bracket is considered for `MDTLE-S101`.
- A MALFORMED tag is a tag of a known family with a bad argument (`[count:min:abc]`,
  `[filename:case:Snake]`, an unterminated `[presence:`). It gives the warning `MDTLE-S102` with
  line and column. It used to be reported as unknown (`MDTLE-S100`/`MDTLE-S101`); the code is new, the
  severity is the same. The dropped `[presence:exist]` is such a tag (2.6 "Dropped tag").
- A MISPLACED tag is a known, well-formed tag in the wrong region: a heading-only tag written
  in a frontmatter comment, or the reverse. It gives the warning `MDTLE-S103` with line and column
  and has no effect on linting. It is neither unknown nor malformed. New code (change C05);
  such tags used to be ignored.
- Heading tags are read on every level (change C10). A bracket on an H3 to H6 template line is
  peeled and gives `MDTLE-S101` to `MDTLE-S103` exactly like on H1 and H2. Before C10, H3 to H6 lines
  were not read: their brackets stayed text and gave no warning.
- A TAG CONFLICT is a known, well-formed heading tag that cannot have any effect on its
  heading. It gives the warning `MDTLE-S105` with the line and column of the tag, has no effect on
  linting and is never suppressible (DIR6). New code (change C10). The message is
  `Heading '{text}': tag {tag} has no effect ({reason})`, with `{tag}` as written. The reasons
  defined today (one per case; later epics add theirs, section 9):
  - `[content:subheadings:disallow]` or `[content:subheadings:no-extra]` on a
    `[presence:template-only]` heading: reason `the heading is [presence:template-only]`. Why:
    a template-only heading never has a match in a valid target, so the tag can never apply,
    and a silent no-op would hide an authoring mistake.
  - `[unique-headings-names]` (2.11, also with the option `compare-numbering`) on a
    `[presence:template-only]` heading: same reason and rationale (the tag has no region). One
    warning per tag as written.
  - Heading patterns (2.10, change C12) add two reasons, with the same rationale: the tag can
    never apply, so the author is told. The tag is ignored, the heading keeps its other tags,
    and the position is the first tag of the ignored kind. A heading whose pattern is invalid
    (`MDTLE-S104`) gets no `MDTLE-S105` for its pattern, repeat or order tags (one cause, one warning).
    The reasons:
    - `[pattern:...]`, `[repeat-rules:...]` or `[order:...]` on a `[presence:template-only]`
      heading: reason `the heading is [presence:template-only]`. The heading stays
      template-only by text.
    - `[repeat-rules:...]` or `[order:...]` on a heading without a `[pattern:...]` tag: reason
      `the heading has no [pattern:...]`. An order tag there gets this warning only, never
      `MDTLE-S300`: the missing pattern is the first cause.

    Three former reasons no longer exist. The reason for these tags on an `exist` heading is
    gone because the tag is dropped (2.6). `the pattern has no orderable placeholder` is gone
    because an order tag now reads the heading text, not placeholder values, so every repeat
    heading can be ordered (2.10). An order tag on a pattern heading without a repeat tag
    (reason `the heading has no [repeat-rules:...]`) is now the template ERROR `MDTLE-S300`
    (below).

  - The TOC tags (2.14, change C15; the tags parse and are reported since phase T2, the TOC
    findings `MDTLE-H300` to `MDTLE-H307` are registered since phases T4a to T4c; the form `[toc:omit]` is added by change C15,
    phases U1 to U2) add three reasons: `[toc]`, `[toc:from:N]`, `[toc:depth:N]` or `[toc:omit]`
    on a `[presence:template-only]` heading (`the heading is
[presence:template-only]`); a later copy of a form already written on the heading
    (`already set by {first}`, also `already set by [toc:omit]`); and the later tag of a
    `from`/`depth` pair whose `from` is larger than its `depth` (`from {n} is below depth
{m}`). A TOC tag (bare `[toc]` and `[toc:omit]` included) after a frontmatter key is `MDTLE-S103`
    (`Field '{key}': tag {tag} is not valid in frontmatter`), one per tag; on a standalone
    frontmatter comment line it is inert and not reported (2.1). The bare `[toc]` is a known
    body-only tag, never `MDTLE-S100` (2.14 "TOC grammar at spec level").
  - The heading tag `[numbering:skip]` (2.15, change C17) adds two
    reasons: `[numbering:skip]` on a `[presence:template-only]` heading (`the heading is
[presence:template-only]`), and a later copy on one heading (`already set by
[numbering:skip]`). After a frontmatter key it is `MDTLE-S103`
    (`Field '{key}': tag [numbering:skip] is not valid in frontmatter`), and alone on a
    standalone frontmatter comment line it is `MDTLE-S103` too (`Filename comment: tag
[numbering:skip] is not valid in frontmatter`; unlike `[toc]`, which is inert there, because
    the numbering family owns that line shape); in mixed comment text it is inert.
- An INVALID PATTERN is an unknown placeholder, an unknown format option, a bad escape or
  another invalid pattern in a `[pattern:"..."]` tag. It gives the warning `MDTLE-S104` with the
  line and column of the offending part and is never suppressible (DIR6). New code (change
  C12). Reasons and rationale are in 2.10. A heading whose pattern is invalid gets no
  `MDTLE-S105`, no `MDTLE-S107`, no `MDTLE-S108` and no `MDTLE-S300`, and it is left out of every `MDTLE-S109`
  child list. As a PARENT it still gets `MDTLE-S109` (below).
- A DUPLICATE PATTERN is two ADJACENT positions of one template sequence that are pattern or
  exact-text headings with the same pattern. The sequence is the one of grammar.md
  "Sequence" (same level, same scope), taken from the template without the target-dependent
  "checked" filter, as in 2.10. An exact-text heading is the literal pattern of its text, so
  `## Notes` twice in a row, or `## Notes` next to `## [pattern:"Notes"]`, count. It gives the
  ERROR `MDTLE-S107` (heading-pattern-duplicate) on the later heading, with its template line and
  the column of the `[` of its pattern tag (the first character of its text for an exact-text
  heading). It is never suppressible (DIR6) and is a TEMPLATE ERROR (below). New code.
  Definition and rationale are in 2.10.
- A CONTRADICTORY MINIMUM is a repeat heading (2.10) whose presence is `[presence:optional]`
  and that carries an explicit `[repeat-rules:same-level:min:N]` (`N` is 1 or more by the
  grammar). It gives the ERROR `MDTLE-S108` (heading-optional-min-conflict) with the template line
  of the heading and the column of the `[` of that `min` tag. It is never suppressible (DIR6)
  and is a TEMPLATE ERROR (below). New code. Definition and rationale are in 2.10 "Repeat
  rules".
- A CHILD ORDER CONFLICT is a template heading P whose CHILD LIST holds a heading after a
  DEEPER one (a higher level number). The child list is the section-scope template headings
  whose template parent is P, in template order: the list of `MDTLE-H101` (2.6 "Order"). It gives
  the ERROR `MDTLE-S109` (heading-child-order-conflict). New code. In detail:
  - P is any template heading that is not `[presence:template-only]` (the descendants of a
    template-only heading are never checked, 2.6). The template phase has no target, so
    "checked" plays no other part.
  - A P whose own pattern is invalid (`MDTLE-S104`) gets `MDTLE-S109` too, so such a template reports
    both codes. Why: the child order is a property of the outline under P, not of the pattern
    of P, and fixing the pattern alone must not reveal a second template mistake one run
    later.
  - The child list leaves out `[presence:template-only]` children (they never match) and
    children whose pattern is invalid (`MDTLE-S104`; they are not positions).
  - A child C is OFFENDING when some earlier child of the list has a higher level than C.
    There is ONE `MDTLE-S109` per P, on the FIRST offending child C in template order. `{prev}` is
    the first earlier child (in template order) with a higher level than C.
  - Position: the template line of C, column 1, because the level (written by the `#` marks)
    is the problem. `{text}` and `{prev}` are template texts or labels (2.10), `{n}` and `{m}`
    the levels of C and of `{prev}`, `{prevLine}` the template line of `{prev}`, `{parent}`
    the text or label of P.
  - Severity ERROR, category `syntax`, phase `template`, a TEMPLATE ERROR (below). In a lint
    run it is printed on the template file with exit 1, and the targets are still linted. In
    `--verify` the template FAILS, exit 1, section `Child headings out of level order:` (8.3).
    Never suppressible (DIR6).

  Only this shape lets `MDTLE-H101` fire (2.6 "Order"): within one level the run is ordered, and a
  shallower heading after a deeper one under P is a direct child of P only when the template
  skips a level. The template is used as written in a lint run, so a target in the natural
  outline order (the shallower heading, then the deeper one inside it) gets `MDTLE-H101`. Why: a
  child list that climbs back up a level says "this deeper heading comes first, outside the
  shallower one", which a document almost never means (the deeper heading was meant inside the
  shallower one, or a level is mistyped). The author learns it once from the template instead
  of from `MDTLE-H101` on every target. There is one finding per P, as for `MDTLE-H101`, because the
  cause is the outline under P. Column 1, because no tag is at fault. See worked example 3 of
  2.6.

- An ORDER WITHOUT REPEAT is an `[order:...]` tag (any form, 2.10 "Order") on a PATTERN
  HEADING (2.10: an effective, valid pattern, not `[presence:template-only]`) that has no
  `[repeat-rules:...]` tag of any of the three kinds. It gives the ERROR `MDTLE-S300`
  (heading-order-without-repeat). New code; it replaces the `MDTLE-S105` reason
  `the heading has no [repeat-rules:...]`. In detail:
  - The order tag is the effective one (the first of its kind, 2.10). There is one finding per
    heading. A heading without a pattern, a template-only heading and a heading with an
    invalid pattern get their `MDTLE-S105` or `MDTLE-S104` instead, never `MDTLE-S300` (one cause, one
    finding).
  - Position: the template line of the heading, and the column of the `[` of the order tag.
    `{text}` is the label (2.10), `{tag}` the order tag as written.
  - Severity ERROR, category `syntax`, phase `template`, a TEMPLATE ERROR (below). In a lint
    run it is printed on the template file with exit 1, and the targets are still linted. In
    `--verify` the template FAILS, exit 1, section `Order tags without repeat:` (8.3). Never
    suppressible (DIR6).
  - In a lint run the template is used as written. The heading is a single (not repeat)
    position that takes one sibling, so the order tag compares nothing and has no effect.

  Why: an order compares the instances of one repeat set. An order tag without a repeat tag
  says "these headings are ordered" while the template allows one heading only. The author
  almost always forgot the repeat tag (worked example 7 J of 2.10), and the targets then show
  the would-be instances as extras. It is an error, not the former `MDTLE-S105` warning, because
  the template cannot state what its author meant (the reason `MDTLE-S107`, `MDTLE-S108` and `MDTLE-S109`
  are errors), and a warning stays invisible outside `--verify`.

- A TEMPLATE HEADING NUMBER ERROR (change C16, 2.15) is a number written in a template heading
  that the numbering walker rejects, under a template-wide `# [numbering:decimal]` line. It
  gives the ERROR `MDTLE-H204` (heading-number-template): phase `template`, template line of the
  heading and the column of its text, one per template heading, never suppressible (DIR6), a
  TEMPLATE ERROR (below). The messages, the headings that take part and the section
  `Template heading numbers:` of `--verify` are in 2.15 "Numbering template numbers". The
  numbering tag itself adds no `MDTLE-S105` reason: it has no heading form (a heading copy is
  `MDTLE-S103`, 2.15).
- TEMPLATE ERRORS are `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` and (change C16) `MDTLE-H204`:
  template-phase diagnostics of severity error that do not make the template broken (it
  parses, and its schema is known). Wherever this spec lists the template errors as `MDTLE-S107`,
  `MDTLE-S108`, `MDTLE-S109` and `MDTLE-S300` (7.5, 8.2, 8.3, 8.5, DIR6), `MDTLE-H204` is meant too; the
  places that name a code, a section or a status carry it explicitly. They act in BOTH modes:
  - In a lint run each one is printed as an error on the TEMPLATE file, in the block of every
    pair that uses it, before its targets (8.2), and makes the run exit 1 (7.5). The targets
    are still linted with the template as written (the greedy steps of 2.10, the tags as they
    are).
  - In `--verify` the template FAILS with exit 1 (7.3). Its table and sections are still
    printed.
  - Why: a template error means the template cannot state what its author meant, so every run
    must stop CI, not only a `--verify` step that a project may not run. Linting the targets
    anyway keeps their own findings visible (the template can be read, unlike a broken one,
    which skips its targets). There is one finding per template, not one per target, because
    the cause is in the template. They are not suppressible, because the template carries no
    directives (DIR4).
- A MISSING DATE FORMAT is a template field of type `date` without a `[format:date]` tag, or of
  type `list-of-date` without a `[format:elements:date]` tag. It gives the warning `MDTLE-S106` on
  the template key line, column 1. It has no effect on linting (the default date shapes of 3.3
  apply) and is never suppressible (DIR6). New code (change C11). Details and rationale are in
  2.9.
- A FRONTMATTER TAG CONFLICT is a well-formed `[frontmatter:optional]` (2.12) that has no
  effect: a later standalone comment line (the first one stays effective), the tag after a
  `key:` or the tag beside other comment text. It gives the warning `MDTLE-S301` with the line and
  column of the tag's `[`, has no effect on linting and is never suppressible (DIR6). New code
  (change C14, ADR 0015). One finding per such tag, in source order. The messages (rule
  `frontmatter-tag-conflict`, `src/rules/syntax.ts`) are:
  - a duplicate standalone line: `Comment line {line}: tag [frontmatter:optional] has no effect (already set on line {first})`, `{first}` the line of the first standalone line;
  - the tag after a key: `Field '{key}': tag [frontmatter:optional] has no effect (it must be alone on its comment line)`;
  - the tag in mixed comment text (`# note [frontmatter:optional]`): `Comment line {line}: tag [frontmatter:optional] has no effect (it must be alone on its comment line)`.

  The tag is printed as the code writes it in the message (`[frontmatter:optional]`, lower
  case) whatever the case in the template. Why a warning and not silence (as for the filename
  and unique-names tags on a key line): the author opted in to a file-level switch, and a
  switch that silently does nothing hides the mistake. A tag in a heading is `MDTLE-S103`, a
  malformed one `MDTLE-S102`, a typo `MDTLE-S100`; none of them is `MDTLE-S301`.

- Template WARNINGS (unknown, malformed, misplaced and conflicting tags, invalid patterns,
  missing date formats, conflicting frontmatter tags: `MDTLE-S100` to `MDTLE-S106` and `MDTLE-S301`) are
  shown by `--verify` alone. A lint run does
  not print them, and they change neither its findings nor its exit code. Template ERRORS
  (`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`, `MDTLE-H204`) are shown by both modes (above).
- The parser layer reports only a region, a reason (unknown, malformed, wrong-region), a
  location and the subject. The rule file `src/rules/syntax.ts` owns the code, the severity
  and the message text (ADR 0002).
- Tags in a target file are inert. Only trailing heading tags are stripped (2.6). Disable
  directives (4.4) are comments, not tags.

### 2.8 The `[io:exists]` tag

This is the only tag that touches the file system or the network. It is opt-in, written in the
template only, and checked on targets only. EVERY finding is a warning and never changes the
exit code. It is a no-op on other types.

Each item is checked on its own; a list contributes one check per non-blank string item:

1. A value shaped `@<name>/<rest>` (name `[A-Za-z0-9_-]+`): `<name>` is looked up in the config
   `aliases`. When approved, the path is joined and tested for existence (`MDTLE-I002` when
   missing). When not approved: `MDTLE-I001`, not checked. Aliases are never guessed.
2. An absolute value (drive letter, or a leading `/` or `\`) is never probed directly. If it
   lies inside one of the config `approvedPaths`, it is tested like a relative path (`MDTLE-I004`).
   Otherwise it is `MDTLE-I003` (skipped).
3. Anything else is relative. It is resolved against the ROOT of the pair that matched the
   target (changed, D11) and tested (`MDTLE-I004`).
   - Accepted residual: relative values and alias rests are NOT contained. A `..` segment may
     leave the pair root or the alias root, so `approvedPaths` only restricts absolute values.
     The result is only a warning that tells whether a file exists.
   - The printed text keeps `..` unfolded. The existence probe and the `approvedPaths`
     containment test use the same lexically folded path. So on POSIX, a symlinked segment
     before `..` can resolve differently from a physical resolution (accepted).
   - A root prefix inside an alias rest (`@a//etc/x`) is stripped and joined under the alias
     root.
4. A URL is probed with HTTP HEAD and a 5 second timeout, retried once with GET if HEAD fails.
   A 2xx or 3xx status is reachable and silent. Anything else (other status, timeout, DNS
   failure, refused connection, any exception) is `MDTLE-I005` with a reason of at most 60
   characters. The body is never read. The probe never throws.
   Network policy (changed, SSRF hardening, C07):
   - Only `http:` and `https:` are probed. Any other scheme is refused before any I/O
     (`unsupported scheme`). User info in the URL is stripped and no cookie or auth header is sent.
   - Redirects are never followed; a 3xx status counts as reachable.
   - Loopback, 0.0.0.0/8, link-local (169.254.0.0/16, fe80::/10), cloud metadata, multicast and
     reserved ranges, IPv4-mapped IPv6 and numeric host spellings are refused (`blocked address`).
     RFC 1918, 100.64.0.0/10 and fc00::/7 are refused unless config `allowPrivateNetworks` is
     `true` (AS8). The RESOLVED address is checked at connect time (DNS rebinding).
   - Each URL is probed once per run; a run is capped at 100 distinct URLs (`url budget exceeded`).
   - Reasons come from a fixed vocabulary: `HTTP <status>`, `timeout`, `DNS failure`,
     `connection refused`, `blocked address`, `unsupported scheme`, `invalid URL`,
     `url budget exceeded`, `request failed`. Remote text is never echoed.

   Trust boundary: the config file is trusted. Its `template`, `templateRoot`, `roots`, `aliases`
   and `approvedPaths` accept `~`, absolute paths and `..`. Document values only feed existence
   checks (a warning), never reads. Symlinked target files are followed and read; directory
   symlinks are not traversed. On Windows a UNC path in any config path value triggers SMB/NTLM
   authentication to that host.

Existence tests swallow every OS error and treat it as "does not exist". No network access
happens unless a template uses `[io:exists]` on a url type.

### 2.9 Field formats (`[format:semver]`, `[format:date]`)

Four inline-comment tags of the `format` family constrain the shape of a frontmatter value
(change C11, ADR 0010, AS16). They bind to a top-level key like every inline-comment tag
(2.1). On a heading they are misplaced tags (`MDTLE-S103`, 2.7).

Tag grammar (informal; `grammar/*.g4` is normative):

```text
fieldFormat    = "[format:" shape "]"
elementsFormat = "[format:elements:" shape "]"
shape          = "semver" | "date"           ; case-insensitive, like every format keyword
```

A bad argument (`[format:dates]`, `[format:elements:semvers]`) is a malformed tag (`MDTLE-S102`,
2.7), as for any known family. Why: one family holds every value shape. The `elements:` form
already exists for case styles (`MDTLE-F003`), so a list rule reads the same for every shape.

Terms (defined here, used in 2.9, 3.4 and the `shape` rows of 4.3):

- SEMVER: a semantic version of SemVer 2.0.0. Value pattern (not a tag pattern; it lives in
  `src/engine/values.ts` like the case styles of 2.3):

  ```text
  semver = num "." num "." num ("-" pre ("." pre)*)? ("+" build ("." build)*)?
  num    = "0" | [1-9] [0-9]*                    ; no leading zero
  pre    = num | [0-9]* [A-Za-z-] [0-9A-Za-z-]*  ; a numeric part has no leading zero
  build  = [0-9A-Za-z-]+
  ```

  No `v` prefix: `v1.2.0` is not a SEMVER. ASCII digits and letters only (C06). Why: the
  published SemVer 2.0.0 grammar is the one unambiguous definition, and its FAQ states that
  `v1.2.3` is not a semantic version; a `v` is a tag name convention.

- ISO DATE: a value of shape `YYYY-MM-DD` (`^\d{4}-\d{2}-\d{2}$`) that names a real calendar
  date, year 1 or later, by the calendar test of the type `date` (3.4: `2025-02-29`,
  `2026-13-40` and year `0000` fail). The ongoing marker and the other three shapes of 3.3 are
  not ISO dates. Why: one sortable, unambiguous shape, the one changelogs and frontmatter
  dates use.
- DEFAULT DATE PARSING: what the type `date` accepts today (the 3.3 shapes and the ongoing
  marker, with the 3.4 calendar test). The format of a field decides how its value is PARSED.
  With `[format:date]` (`[format:elements:date]` for list items) only an ISO DATE is accepted.
  Without it the default date parsing applies, and `--verify` says so (`MDTLE-S106`).

Both predicates test the exact text of the value, without trimming (AS16).

- A value with leading or trailing whitespace is not a SEMVER and not an ISO DATE, so
  `1.2.0` with a space around it gives `MDTLE-F006`. Only a quoted YAML string can carry such
  whitespace; the YAML loader already strips an unquoted scalar.
- A padded date on a `date` field still passes the default date parsing (the type `date`
  trims, C06), so `[format:date]` reports it as `MDTLE-F007`: a real date in the wrong shape.
- Why: a format tag states the exact shape the author wants. Silently accepting padding would
  hide the very drift the tag exists to catch.
- A message prints the value as loaded.

Checks (field step `shape`, the last step of 4.1 step 3). They run only on a present,
non-empty value:

- `[format:semver]`: a scalar string value that is not a SEMVER is `MDTLE-F006`. A list or a
  mapping is skipped (the type rule reports the shape).
- `[format:date]`: a scalar string value that is not an ISO DATE. When the field type is
  `date`, `MDTLE-F007` fires only if the value passes the default date parsing (`2026-10`, `2026`,
  `31/12/2026`, `present`); a value that fails it is `MDTLE-T004` (type rule) and gets no `MDTLE-F007`.
  For every other field type (`string`, `enum`, ...) the value gets `MDTLE-F007`, because no type
  rule checks dates there. A list or a mapping is skipped.
- `[format:elements:semver]`: on a list value, one `MDTLE-F008` listing every item that is not a
  SEMVER (`{pylist}` form, Q02). Items are tested as their text (as `MDTLE-F003`), so a nested list
  or mapping is listed. Skipped when the value is not a list.
- `[format:elements:date]`: on a list value, one `MDTLE-F009` listing every item that is not an
  ISO DATE, except, when the field type is `list-of-date`, the items that fail the default
  date parsing (`MDTLE-T103` lists those). Skipped when the value is not a list.
- Type mismatch edge cases: a `list-of-date` field with `[format:date]` and a scalar value
  gives `MDTLE-T103` (type) and `MDTLE-F007` (the "every other field type" rule above). A `date`
  field with `[format:elements:date]` and a list value gives `MDTLE-T004` (type) and `MDTLE-F009`
  (every item that is not an ISO DATE, since the type rule lists no items). The shape step
  never looks at the field type, except to defer to the default date parsing above.
- The scalar shape tags are one kind: of `[format:semver]` and `[format:date]` on one field,
  the first wins (2.1). The two elements shape tags are one kind too. Shape tags and case
  tags (`[format:snake_case]`, `[format:elements:kebab-case]`) are separate kinds: both run.
- No other interaction: the type rules and `[order:ascending]` (`MDTLE-B007`) keep the default
  date parsing, their codes and messages are unchanged.

Why one problem gives one error: a value that is no date at all keeps its type error
(`MDTLE-T004`, `MDTLE-T103`, same code and message, so targets that failed before fail the same way).
The format code adds only what the type cannot say: a real date in the wrong shape.
Why this step order: `shape` comes after the existing steps. Appending keeps the position and
the emission order of every existing code, and the type finding (the root problem) prints
before the format detail.

`MDTLE-S106` (template side, phase `template`) fires for every template field whose inferred type
(3.2) is `date` and whose inline comment has no effective `[format:date]` tag (the first tag of
its kind counts), and for every field whose type is `list-of-date` and whose comment has no
effective `[format:elements:date]` tag.

- One warning per field. `{tag}` is the missing tag.
- Position: the template key line (the last occurrence for a duplicate key, Q06), column 1.
- Shown by `--verify` only (section `Date fields without format:`, 8.3). It never changes the
  exit code (7.3) and is never suppressible (DIR6).
- A scalar tag on a `list-of-date` field (or the reverse) does not count: the target side
  skips it (above), so the template side warns.
- Why: the warning is about the template, so it is reported once per template, not once per
  target. It is a warning, not an error, because the default parsing is the long-standing
  behaviour and existing templates keep working. It cannot be suppressed, because a template
  carries no directives (DIR4).

Worked example 1, list fields with an elements format (target lint). Template
`release.template.md`:

<!-- prettier-ignore -->
```yaml
---
version: "1.0.0" # [format:semver]
released: 2026-01-01 # [presence:required] [format:date]
supported: ["1.0.0"] # [format:elements:semver]
milestones: ["2026-01-01"] # [format:elements:date]
---

# Release
```

Inferred types (3.2, no hint in the comments): `version` `string`, `released` `date`,
`supported` `list` (its item is not date-like, url-like or path-like), `milestones`
`list-of-date`. Target `notes/release.md` (line numbers on the left are not part of the file):

```text
1  ---
2  version: v1.2
3  released: 2026-1-5
4  supported: [1.2.0, 1.1.x, 2.0.0-rc.1]
5  milestones: [2026-01-15, 2026-02, 2026-13-01, present]
6  ---
7
8  # Release
```

- Line 2: `v1.2` has a `v` prefix and two parts: not a SEMVER, `MDTLE-F006`. Type `string`
  passes.
- Line 3: `2026-1-5` fails the default date parsing (no zero padding, 3.4): `MDTLE-T004` from the
  type step; `MDTLE-F007` stays silent (one problem, one error).
- Line 4: `1.2.0` and `2.0.0-rc.1` are SEMVERs, `1.1.x` is not: one `MDTLE-F008`. Type `list`
  passes.
- Line 5: `2026-01-15` is an ISO DATE. `2026-13-01` fails the default parsing: `MDTLE-T103` lists
  it and `MDTLE-F009` does not. `2026-02` and `present` pass the default parsing but are not ISO
  dates: `MDTLE-F009` lists them. Type step first, then `shape`.
- Expected text output (errors in emission order, field by field in template order):

```text
  ✗ notes/release.md
      error MDTLE-F006 Field 'version': value 'v1.2' is not a semantic version [format:semver]
        2 | version: v1.2
      error MDTLE-T004 Field 'released' (type=date): value is not a valid calendar date in an accepted format (YYYY-MM-DD / YYYY-MM / YYYY / DD/MM/YYYY / present / présent)
        3 | released: 2026-1-5
      error MDTLE-F008 Field 'supported': list contains entries not matching [format:elements:semver]: ['1.1.x']
        4 | supported: [1.2.0, 1.1.x, 2.0.0-rc.1]
      error MDTLE-T103 Field 'milestones' (type=list-of-date): list contains invalid date entries (expected a real calendar date in YYYY-MM-DD / YYYY-MM / YYYY / DD/MM/YYYY / present / présent): ['2026-13-01']
        5 | milestones: [2026-01-15, 2026-02, 2026-13-01, present]
      error MDTLE-F009 Field 'milestones': list contains entries not matching [format:elements:date]: ['2026-02', 'present']
        5 | milestones: [2026-01-15, 2026-02, 2026-13-01, present]
```

- Variant, valid versions: line 2 `version: 1.2.0` and line 4
  `supported: [1.2.0, 1.1.0, 2.0.0-rc.1]`: `MDTLE-F006` and `MDTLE-F008` disappear.
  `version: 1.2.0+build.7` passes; `version: 01.2.0` (leading zero) is `MDTLE-F006`.
- Variant, a real date in another shape: line 3 `released: 2026-01`. The default parsing
  accepts it, so no `MDTLE-T004`; it is not an ISO date:
  `error MDTLE-F007 Field 'released': value '2026-01' is not a YYYY-MM-DD date [format:date]`,
  excerpt row `3 | released: 2026-01`. `released: present` gives the same `MDTLE-F007` with
  `'present'`. `released: 2026-02-30` gives `MDTLE-T004` only.
- Variant, a non-date type: template `due: "string" # [format:date]` (type `string`).
  Target `due: soon` and target `due: 2026-02-30` both give `MDTLE-F007` (no type rule checks a
  date on a `string` field).
- Variant, suppression: line 3 `released: 2026-01 # md-template-lint disable-line MDTLE-F007`
  removes the finding (`Suppressed:   1`); `MDTLE-F007` anchors on the key line (DIR5).
- Variant, wrong tag form: the template has `milestones: ["2026-01-01"] # [format:date]`.
  The target value is a list, so `[format:date]` is skipped: no `MDTLE-F009`; `MDTLE-T103` still lists
  `2026-13-01`. `--verify` gives `MDTLE-S106` for `milestones` (`no [format:elements:date]`).

Worked example 2, a date field without format (`--verify`). Template `release.template.md`:

```text
1  ---
2  version: "1.0.0" # [format:semver]
3  released: 2026-01-01 # [presence:required]
4  history: ["2025-12-01"] # [presence:optional] [format:date]
5  ---
6
7  # Release notes
```

- Line 2: type `string`, not a date field: no `MDTLE-S106`.
- Line 3: type `date` (the value is date-like, 3.2), no `[format:date]`: `MDTLE-S106`.
- Line 4: type `list-of-date`; `[format:date]` is the scalar tag and `[format:elements:date]`
  is missing: `MDTLE-S106` naming the elements tag.
- Expected output of `md-template-lint --verify --format plain release.template.md` (exit
  0, warnings never fail; `<version>` is the package version):

```text
md-template-lint <version>
Config: (none)
Template syntax reference: https://github.com/m21-cerutti/markdown-template-linter/blob/main/docs/syntax-reference.md
========================

  PASS release.template.md
Field     Type          Rules
-----------------------------
version   string        presence:required, format:semver
released  date          presence:required
history   list-of-date  presence:optional, format:date

Headings:
  # Release notes (presence:required)

Date fields without format:
  - Field 'released' (type=date): no [format:date], default date formats apply (line 3, column 1)
      3 | released: 2026-01-01 # [presence:required]
        | ^
  - Field 'history' (type=list-of-date): no [format:elements:date], default date formats apply (line 4, column 1)
      4 | history: ["2025-12-01"] # [presence:optional] [format:date]
        | ^

========================
Summary
========================
Templates:    1 checked, 0 broken
Warnings:     2

All templates passed!
========================
```

- Variant, formats added: line 3 gains `[format:date]` and line 4 reads
  `history: ["2025-12-01"] # [presence:optional] [format:elements:date]`: no warning and no
  `Date fields without format:` section; the `Rules` column shows `format:date` and
  `format:elements:date`, and the summary shows `Warnings:     0`.
- Variant, normal lint run with line 3 unchanged: no `MDTLE-S106` is printed (template warnings
  show in `--verify` only, 2.7), and a target `released: 2026-10` passes (default date
  parsing).
- Variant, a target directive naming the code (`<!-- md-template-lint disable-file MDTLE-S106
-->`): `MDTLE-S202` (not suppressible, DIR6). DIR2 counts a code as known once its rule is
  registered, whatever the 4.3 table says; a code whose rule is not registered yet gives
  `MDTLE-S201` instead.

### 2.10 Heading patterns, repeat rules and order

Three heading suffix tags let one template heading stand for target headings whose text varies
(a release heading `## [1.2.0] - 2026-03-01`), repeat it, and order the repeats (change C12,
ADR 0011, AS17). Every template heading, with or without these tags, is matched by the
positional run of this section (ADR 0012; grammar.md "Match of T"). The decisions behind this
section are recorded in ADR 0011, ADR 0012 and AS17.

- The tags are body tags (2.6). In a frontmatter comment they are misplaced (`MDTLE-S103`, 2.7).
- Every heading level is checked (C10), and untagged H3 to H6 children stay required.
- Extra headings (the tail of a run, 2.6) stay allowed, and the extras of each run are listed
  by the warning `MDTLE-H106`, unless `[content:subheadings:disallow]` or
  `[content:subheadings:no-extra]` gives an error for them (2.6).

Tag grammar (informal; `grammar/*.g4` is normative):

```text
patternTag = "[pattern:" '"' patternText '"' "]"        ; patternText and escape: section 2
repeatTag  = "[repeat-rules:same-level" (":" bound ":" N)? "]"
bound      = "min" | "max"
N          = [1-9] [0-9]*                               ; 1 or more, ASCII digits
orderTag   = "[order:" ("first:" orderBy ":")? direction "]"
orderBy    = "number" | "date" | "semver"
direction  = "ascending" | "descending"
```

- Keywords are case-insensitive, as every tag keyword (section 2), placeholder names and
  format names included (`{SemVer}` is `{semver}`, `{semver:FORMAT:Major-Minor}` is
  `{semver:format:major-minor}`). The literal text of a pattern is case-sensitive.
- Malformed forms (`MDTLE-S102`, 2.7; the bracket stays in the heading text):
  - `[pattern:Release]` (no quotes);
  - an unclosed quote: `[pattern:"x]`, or `[pattern:"x\"]` where the only quote is escaped;
  - text between the closing `"` and `]`;
  - `[repeat-rules:same-level:min:0]`, `[repeat-rules:same-level:max]`,
    `[repeat-rules:other-level]`;
  - `[order:sideways]`, and the order forms `[order:first]`, `[order:first:number]`,
    `[order:first:version:ascending]`, `[order:last:number:ascending]`,
    `[order:first:number:up]`, `[order:first:date:descending:x]`.

  Why `N` is 1 or more: a minimum of 0 is what `[presence:optional]` already says (below), and
  a maximum of 0 contradicts a heading that must be present.

- `[order:ascending]` keeps its frontmatter meaning on a key line (`MDTLE-B007`, 2.3). On a
  heading it is the order tag of this section. `[order:descending]`, every `[order:first:...]`
  form, `[pattern:...]` and `[repeat-rules:...]` in a frontmatter comment are misplaced
  (`MDTLE-S103`).
- The first tag of a kind wins (as in 2.1). The kinds are `pattern`, `order` (all eight order
  forms are one kind), and three repeat kinds: `[repeat-rules:same-level]`, the `min` form and
  the `max` form.
- Escapes: inside the quotes, `\"` is a literal `"` and `\\` a literal `\`. The argument ends
  at the first `"` that is not escaped. A backslash followed by any other character is an
  invalid escape (`MDTLE-S104`, below); the lexer still pairs it with that character, so `\x`
  never ends the argument. Why: a backslash escape is the convention of every quoted string in
  Markdown tooling. Defining `\\` keeps a heading with a literal backslash writable. Refusing
  other pairs leaves room for later escapes. So a pattern can contain `"`.

Terms (defined here, used in 2.6, 2.7, 4.3, DIR5 and section 9):

- PATTERN: the text between the quotes after the escapes above, read left to right.
  - `{{` is a literal `{` and `}}` a literal `}`.
  - `{name}`, `{name:format:fmt}` or `{name:format:fmt:arg}` is a placeholder: a `{`, then any
    characters except `{` and `}`, then `}`. Its inner shape is checked below.
  - Every other character is literal text. So `{{semver}}` is the literal text `{semver}`.
  - No `v` prefix is implied: a project that writes `v1.2.0` uses `v{semver}`.
  - The PIECES of a pattern are its placeholders and its literal runs (the longest runs of
    literal characters between placeholders), left to right.
- PLACEHOLDERS. The vocabulary is fixed: `{text}`, `{number}`, `{digits}`, `{semver}`,
  `{date}`, `{char}`. There is no regular-expression placeholder. `{digits}` replaces the
  former `{int}` (breaking, pre-release): `{int}` is now an unknown placeholder (`MDTLE-S104`). The
  value of a placeholder is the exact text it covers. `{name:format:<fmt>}` restricts the
  value to one FORMAT of a fixed table, and `{name:format:<fmt>:<arg>}` gives the format its
  ARGUMENT. No option, or the option that names the default format, means the default.
  Placeholder shape (informal; names are matched case-insensitively, like every keyword):

  ```text
  placeholder = "{" name (":" "format" ":" fmt (":" arg)?)? "}"
  name, fmt   = one or more characters except "{", "}" and ":"
  arg         = one or more characters except "{", "}" and ":"
  ```

  Two formats take an argument and need it: `padding:N` of `{digits}` and `precision:N` of
  `{number}`. Every other format takes none. The argument of those two is ASCII digits, 1 or
  more, with no leading zero. Any other argument text is a wrong argument, `MDTLE-S104` (INVALID
  PATTERN below). The formats:

  | Placeholder | Default format                                       | Other formats (`{name:format:<fmt>}`, `{name:format:<fmt>:<arg>}`)            |
  | ----------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- |
  | `{text}`    | `human`                                              | `snakecase`, `camelcase`, `screamcase`, `kebabcase`, `lowercase`, `uppercase` |
  | `{number}`  | `decimal`                                            | `scientific`, `precision:N`                                                   |
  | `{digits}`  | unnamed (cannot be written): digits, no leading zero | `signed`, `hex`, `uid`, `padding:N`                                           |
  | `{semver}`  | `full`                                               | `core`, `major-minor`                                                         |
  | `{date}`    | `full`                                               | `year-month`, `year`                                                          |
  | `{char}`    | none (no format may be written)                      | none                                                                          |

  LETTER classes (used by `{char}` and the `{text}` case formats): a LETTER is a
  Unicode code point of the general category Letter: `Lu` (UPPERCASE), `Ll` (LOWERCASE),
  `Lt` (titlecase), `Lm` and `Lo` (CASELESS letters, for example CJK). `D` is an ASCII digit
  (C06).

  NUMERIC TEXT (a value pattern, used by `{text}` and by the FIRST NUMBER of "Order" below):
  `-?D+(\.D+)?([eE][+-]?D+)?`, `D` an ASCII digit (C06): an optional `-`, digits (leading
  zeros allowed), an optional `.` followed by digits, an optional exponent. A value is PURELY
  NUMERIC when its whole text is a NUMERIC TEXT: `1`, `007`, `1.5`, `-2`, `1e5`, `1.5E-3`
  are; `1.2.0`, `v1`, `1.`, `.5`, `+1`, `1e`, `2026-10`, ` 1` are not.

  Each format, what it accepts and what it rejects (the whole value, never trimmed):

  - `{text}` / `human` (default): one or more characters, any (spaces included), except a
    PURELY NUMERIC value. Accepts `Release notes`, `1.2.0`, `v1`, `Épique`, `my_heading`;
    rejects the empty text, `2026`, `1.5`, `-3`, `1e5`.
  - The four `{text}` CASE formats (Unicode letters, and never digits only). A WORD
    is one or more characters of the format's word set. Each value holds at least one
    LETTER, so a digits-only value (`2026`, `2026_10`) is no case-format value.
  - `{text:format:snakecase}`: words joined by single `_`; word set: `Ll`, `Lm`, `Lo` and
    `D`. Accepts `my_heading`, `step_2`, `2_step`, `épique_été`, `данные_2`; rejects
    `2026`, `2026_10`, `My_heading`, `my-heading`, `my__heading`, `_x`, `my heading`.
  - `{text:format:camelcase}`: a first character in `Ll`, `Lm` or `Lo`, then characters in
    `Ll`, `Lu`, `Lm`, `Lo` or `D`. Accepts `myHeading`, `heading`, `step2`, `étéChaud`;
    rejects `MyHeading`, `my_heading`, `2step`, `2026`, `my heading`.
  - `{text:format:screamcase}`: words joined by single `_`; word set: `Lu`, `Lm`, `Lo` and
    `D`. Accepts `MY_HEADING`, `STEP_2`, `ÉTÉ_2`; rejects `2026`, `My_Heading`,
    `MY-HEADING`, `MY__HEADING`, `my_heading`.
  - `{text:format:kebabcase}`: words joined by single `-`; word set as `snakecase`. Accepts
    `my-heading`, `step-2`, `été-chaud`; rejects `2026`, `my_heading`, `My-heading`,
    `my--heading`, `-x`.
  - `{text:format:lowercase}`: one or more characters, at least one LETTER, and no
    `Lu` or `Lt` letter; any other character is allowed (spaces, digits, punctuation).
    Accepts `release notes`, `étape 2`, `v1.2 notes`; rejects `Release notes`, `2026`,
    `-`, the empty text.
  - `{text:format:uppercase}`: one or more characters, at least one LETTER, and no
    `Ll` or `Lt` letter; any other character is allowed. Accepts `RELEASE NOTES`,
    `ÉTAPE 2`, `V1.2 NOTES`; rejects `Release`, `2026`, the empty text.
  - `{number}` / `decimal` (default): `-?D+(\.D+)?`, leading zeros allowed. Accepts
    `0`, `10`, `007`, `01.5`, `1.5`, `0.25`, `-1.5`; rejects `+1`, `1.`, `.5`, `1e5`, `1,5`,
    `1 000`.
  - `{number:format:scientific}`: a `decimal` value as mantissa (leading zeros allowed),
    then an optional exponent `[eE][+-]?D+`. Accepts `1e5`, `01e5`, `1.5E-3`,
    `-2e+10`, `1.5`, `7`; rejects `1e`, `e5`, `1.5e-`, `1e5.0`, `+1e5`.
  - `{number:format:precision:N}`: `-?D+\.D{N}`, EXACTLY `N` decimals, leading zeros
    allowed, no exponent. `precision:2` accepts `1.50`, `01.00`, `-0.25`; rejects `1.5`,
    `1.500`, `1`, `1.50e0`.
  - `{digits}` (default; the former `{int}`): `0|[1-9]D*`, digits only, no sign, no
    leading zero except the single digit `0`. Accepts `0`, `7`, `42`, `2026`; rejects `-1`,
    `+1`, `07`, `1.0`, `1e3`.
  - `{digits:format:signed}`: `[+-]?(0|[1-9]D*)`, the default with an optional `+` or
    `-`. Accepts `42`, `+42`, `-7`, `0`; rejects `+07`, `--1`, `+`, `1.0`.
  - `{digits:format:hex}`: `[0-9A-Fa-f]+`, one or more hexadecimal digits of either
    case, leading zeros allowed, no `0x` prefix, no sign. Accepts `ff`, `0A3F`, `007`, `7`;
    rejects `0x1f`, `g1`, `-1`, the empty text.
  - `{digits:format:uid}`: `[A-Za-z0-9]+` holding at least one ASCII letter AND at
    least one ASCII digit (a user identifier). Accepts `U42`, `a1b2`, `42U`, `user7`; rejects
    `42`, `abc`, `U-42`, `U 42`, `É1`.
  - `{digits:format:padding:N}`: EXACTLY `N` ASCII digits, leading zeros allowed, no
    sign. `padding:3` accepts `007`, `042`, `123`; rejects `7`, `0007`, `-07`, `1234`.
  - `{semver}` / `full` (default): a SEMVER (2.9). `core`: `num.num.num` without pre-release
    or build (`1.2.0`); `major-minor`: `num.num` (`1.2`); `num` as in 2.9 (no leading zero).
  - `{date}` / `full` (default): an ISO DATE (2.9), `YYYY-MM-DD` and a real calendar date.
    `year-month`: `YYYY-MM`, month `01` to `12`, year `0001` or later (`2026-10`); `year`:
    `YYYY`, `0001` or later (`2026`).
  - `{char}`: exactly one Unicode code point of the general category Letter (`Lu`, `Ll`, `Lt`,
    `Lm`, `Lo`). Accepts `A`, `b`, `É`, `ß`, `ж`; rejects `1`, `_`, `AB`, the empty text, and a
    letter followed by a combining mark (two code points).

  Why these placeholders:

  - `{semver}` and `{date}` reuse the field-format predicates of 2.9, so a version or a date
    means the same in frontmatter and in headings.
  - `{digits}` covers numbered headings (`Step {digits}`), and its name says what it accepts
    (`{int}` suggested a sign it never took). `signed`, `hex` (hash-like ids), `uid` (ids such
    as `U42`) and `padding:N` (fixed-width numbers such as `007`) extend it.
  - `{number}` covers decimal values (`Version 1.5`, `-1.5`, `007`), with `scientific` for
    measured values (`1.5E-3`) and `precision:N` for a fixed number of decimals (`1.50`).
  - `{text}` covers a free part (`{semver} - {text}`). By refusing a purely numeric value, it
    keeps a number from passing as prose (example A below). Its case formats name the usual
    identifier styles, plus `lowercase` and `uppercase` for prose in one case, so an
    identifier-like heading part is checked by its shape.
  - `{char}` covers one-letter ids (`Epic {char} - {text}`).
  - The case formats accept every Unicode letter (headings are prose in any language,
    `épique_été`) and need at least one letter, so a number never passes as a case-format
    value (`2026` needs `{digits}`, `{number}` or `{date:format:year}`). The field case styles
    of 2.3 stay ASCII and unchanged.
  - `{digits}` refuses leading zeros, so `07` and `7` are not two spellings of one number.
    `{number}` allows them, because a measured or padded value is written as it is, and
    `padding:N` states an exact width.
  - An argument is written as one more `:` part (`{digits:format:padding:3}`), so the
    placeholder keeps one shape, and the argument is a plain number checked by `MDTLE-S104`.
  - The format table is fixed, one row per placeholder, so a template cannot invent a shape
    the linter does not know. `major-minor`, `year-month` and `year` are the short forms that
    changelogs and roadmaps use; `core` is a release without a pre-release tag.
  - `1.2.0` is not purely numeric (two dots), so it is a `{text}` value.

- INVALID PATTERN (`MDTLE-S104`): the first problem from the left, one warning per tag. Inside one
  placeholder the checks run in the order below (name, shape, format, argument):
  - an unknown placeholder name (`{version}`, `{}`, and `{int}`): reason
    `unknown placeholder {version}` (the placeholder as written), column of its `{`;
  - a placeholder with a colon that is not one of the forms `name:format:fmt` and
    `name:format:fmt:arg` with every part non-empty (`{semver:major-minor}`,
    `{semver:format:}`, `{digits:format:padding:}`, `{digits:format:padding:3:4}`): reason
    `malformed placeholder {semver:major-minor}`, column of its `{`;
  - a format that the table does not allow for that placeholder (`{semver:format:patch}`,
    `{digits:format:full}`, `{digits:format:decimal}`, `{text:format:upper}`,
    `{text:format:full}`, `{number:format:hex}`, `{char:format:upper}`): reason `unknown
format patch for {semver}`, column of its `{` (a default format name is allowed only
    for its own placeholder: `full` for `{semver}` and `{date}`, `human` for `{text}`,
    `decimal` for `{number}`; the default of `{digits}` has no name);
  - a format ARGUMENT problem, column of its `{`: a format that needs an argument
    written without one (`{digits:format:padding}`, `{number:format:precision}`): reason
    `format padding of {digits} needs an argument`; an argument that is not `[1-9][0-9]*`
    (`{digits:format:padding:0}`, `padding:03`, `padding:x`): reason `bad argument 0 for
format padding of {digits}` (the argument as written); an argument on a format that
    takes none (`{date:format:year:month}`, `{digits:format:hex:2}`): reason `format year of
{date} takes no argument`;
  - an unmatched brace: a `{` with no `}` before the next `{` or the end, or a `}` that is
    neither `}}` nor the end of a placeholder: reason `unmatched '{'` or `unmatched '}'`,
    column of that brace;
  - two placeholders with no literal text between them (`{digits}{text}`): reason `adjacent
placeholders {digits}{text}`, column of the second `{`;
  - a backslash followed by a character other than `"` and `\` (`\n`, `\{`): reason
    `invalid escape \n`, column of the backslash;
  - an empty pattern (`[pattern:""]`): reason `empty pattern`, column of the tag's `[`.

  The tag is still recognized and peeled, so the heading text stays clean. But the heading is
  not checked and is not a position (2.6). It gets no `MDTLE-S105` (2.7), no `MDTLE-S107`, no `MDTLE-S108`
  (below) and no `MDTLE-S300` (2.7). It is left out of every `MDTLE-S109` child list, but as a parent
  it still gets `MDTLE-S109` (2.7). It is a template warning (`--verify` alone, 2.7) and never
  suppressible (DIR6). Why: `MDTLE-S102` is for a tag whose shape is wrong (the bracket stays
  text), while `MDTLE-S104` names the exact problem inside a well-formed tag. A pattern that
  cannot be read matches nothing, and reporting a missing heading on every target would
  repeat one template mistake per file (the same reason `MDTLE-S106` is template-side).
  Adjacent placeholders are refused because their split is a guess (`{digits}{digits}` on
  `123`).

- MATCH: a pattern matches a target heading when its WHOLE stored heading text (2.6, as
  extracted) can be cut into consecutive parts, one per piece. A literal part equals its
  literal text; a placeholder part is a value of its placeholder (and format).
  - Nothing is trimmed (as in 2.9): a space in the pattern must be in the heading, and a value
    with a stray space is no value.
  - When several cuts exist, each placeholder, from left to right, takes the shortest part for
    which the rest still matches.
  - Every pattern matches the WHOLE heading text.
  - Why: anchoring to the whole text makes a pattern state the whole heading, and a fixed
    tie-break makes the cut, and so every placeholder value, deterministic.
- FAILING PIECE (named by `MDTLE-H006`), for a heading text the pattern does not match. Pieces 1 to
  k MATCH A HEAD of the text when some prefix of the text (the whole text when k is the number
  of pieces) can be cut into k parts, part i matching piece i. The failing piece is the piece
  k for the smallest k whose pieces 1 to k match no head.
  - It is printed as the placeholder as written, format and argument included (`{semver}`,
    `{semver:format:major-minor}`, `{digits:format:padding:3}`), or as its literal text in
    single quotes (`'['`, `' - '`).
  - Examples: `1.2 - 2026-10-01` against `{semver} - {date}` fails at `{semver}` (no prefix is
    a SEMVER). `[Unreleased]` against `[{semver}] - {date}` fails at `{semver}` (`[` matches,
    no SEMVER follows). `12a` against `{digits}` fails at `{digits}` (the last piece must
    cover the whole rest). `Item 7` against `Item {digits:format:padding:3}` fails at
    `{digits:format:padding:3}`.
  - Why: the user needs the part to fix, and "the first piece that cannot be satisfied" is
    deterministic and cheap (one left-to-right pass with the cuts above).
- PATTERN HEADING: a template heading with an effective `[pattern:"..."]` tag (valid, and not
  ignored by `MDTLE-S105`). Its own text, after peeling, is a LABEL. The label names the heading in
  `--verify`, in the template lists of `MDTLE-H004` and `MDTLE-H101`, and in the `heading` member of
  `MDTLE-H005`, `MDTLE-H007` and `MDTLE-H008` (8.1; an empty label gives `""` there). It is never compared
  and may be empty. Why: the pattern lives in a tag, so the heading text stays readable prose
  (`## Release`). A heading whose pattern tag is ignored by `MDTLE-S105` is an exact-text heading.
- Kinds of position (grammar.md "Sequence"). The EXIST position of the dropped `exist` tag is
  gone (2.6).
  - A LITERAL position is an exact-text heading, or a pattern heading whose pattern has no
    placeholder. An exact-text heading matches a sibling whose text equals its text, exact and
    case-sensitive: it is the literal pattern of its text.
  - A PLACEHOLDER position is a pattern heading whose pattern has at least one placeholder.
  - A REPEAT position, also called a REPEAT HEADING, is a pattern heading (literal or
    placeholder) with at least one effective `[repeat-rules:...]` tag (any of the three
    kinds).

Positional match (ADR 0012). The run is computed once per sequence and scope:

- in file scope, once per level, over the siblings of that level in the whole file;
- in section scope, once per level and per match or instance M of the template parent, over
  the siblings of that level inside the target section of M.

Steps:

1. Set aside. Take the siblings in file order. For each checked `[presence:template-only]`
   template heading U of this level and scope (file scope, or the same template parent), every
   sibling whose text equals the text of U is SET ASIDE: it takes no part in steps 2 to 4. The
   first of them, in file order, gets `MDTLE-H003` (one per U, as before). Why: a template-only
   heading must not appear at all, so where it appears is not a position question. Setting it
   aside reports it once and does not shift the run.
2. Positions. The positions of the sequence, in template order. A cursor starts at the first
   sibling that is not set aside. "The next sibling" is the sibling at the cursor. "Taking" it
   moves the cursor to the following sibling that is not set aside. "No sibling is left" means
   the cursor is past the last sibling.
3. For each position, in order, by kind:
   a. Retired: this step was the EXIST position of the dropped `exist` tag (`MDTLE-H002`,
   retired). The letters b to d keep their names so references stay valid.
   b. LITERAL, no repeat tag: if the next sibling matches, take it: the match. Else take
   nothing. Required: missing, `MDTLE-H001` (exact text, file scope), the first form of `MDTLE-H100`
   (exact text, section scope) or `MDTLE-H005` (pattern heading). Optional or conditional: no
   finding. HINT of `MDTLE-H001`: when some sibling from the cursor onward (not set aside, in file
   order) has exactly the text of the heading, the message names the line of the first such
   sibling: `Missing required heading: '{text}' (found later at line {line}, out of order)`.
   That sibling is later taken by another position or stays in the tail (then `MDTLE-H106` or
   another tail code still reports it, grammar.md "Extra"); the hint changes no match. A
   same-text sibling before the cursor (taken by an earlier position, example B) gives no
   hint. `MDTLE-H100` and `MDTLE-H005` keep their messages.
   c. PLACEHOLDER, no repeat tag: if the next sibling matches, take it: the match. Else, when
   no sibling is left: required `MDTLE-H005`, optional or conditional silent. Else (a sibling
   is left and does not match): required: take it as a MISMATCH, `MDTLE-H006` on it, and the
   heading has no match; optional or conditional: take nothing.
   d. REPEAT:
   1. Lead: if the next sibling does not match, the position is a placeholder position,
      it is required and a sibling is left: take that sibling as a mismatch (`MDTLE-H006`).
   2. Run: then take every next sibling that matches, until one does not match or no
      sibling is left. They are the INSTANCES, in file order; `n` is their number (0 or
      more). The instances of one run are the REPEAT SET of T in this scope (one per
      scope, so one per parent match or instance in section scope).
   3. Count: with an explicit `min` tag and `n` below it, `MDTLE-H007` (also when `n` is 0;
      then it replaces `MDTLE-H005`). Else, when `n` is 0, the position is required and step
      1 took nothing: `MDTLE-H005`. With an explicit `max` tag and `n` above it, `MDTLE-H008`. The
      `max` bound never stops the run: every matching sibling is an instance.
   4. Order: with an effective `[order:...]` tag, at most one `MDTLE-H009` (two or more
      instances with an order key) and, for the `first:` forms, at most one `MDTLE-H107`
      (an instance without key; "Order" below).
4. Tail. The siblings from the cursor onward are the tail: extra headings (2.6). For each
   repeat position T of the sequence, in template order, the tail siblings whose text
   matches T's pattern and that no earlier repeat position of the sequence already lists
   are listed in ONE `MDTLE-H104` (heading-repeat-miss) for T and this scope; no finding when the
   list is empty. Every other tail sibling, except one that gets `MDTLE-H105`
   (`[content:subheadings:no-extra]`) or `MDTLE-H102` (`[content:subheadings:disallow]`), or
   that lies inside a stray block whose topmost unlisted heading gets `MDTLE-H102` (2.6), is
   listed in ONE warning `MDTLE-H106` (heading-extra) for this run (this sequence and this
   scope: once per level in file scope, once per level and per parent match or instance in
   section scope), in file order, anchored on the first listed sibling; no finding when the
   list is empty. A run whose template headings are all REQUIRED
   exact-text headings with EMPTY text (the template-body line `# [unique-headings-names]`, 2.11)
   gives no `MDTLE-H106`; its `MDTLE-H001` stays the only finding. An optional, conditional or
   template-only heading (`## [presence:optional]`) or a pattern heading keeps its `MDTLE-H106` even
   when its text is empty after the tags are peeled (it has no `MDTLE-H001`). A tail sibling that gets `MDTLE-H103`
   (`[unique-headings-names]`) stays in this list (2.11 "Interplay", the `MDTLE-H106` overlap).
   `MDTLE-H106` does not list a heading that another run of the same level, which overlaps this one
   (a file-scope run and a section-scope run), takes as a match, takes as a mismatch (`MDTLE-H006`)
   or sets aside (step 1, `MDTLE-H003`): such a heading belongs to that run and is not an extra of
   this one. Pinned by `pass-heading-taken-by-an-overlapping-run-is-not-extra`,
   `pass-heading-set-aside-by-an-overlapping-run-is-not-extra` and
   `pass-heading-taken-as-mismatch-by-an-overlapping-run-is-not-extra` in
   `tests/target/heading/MDTLE-H106-heading-extra.test.ts`.

Consequences:

- A sibling that matches the current position is always taken by it (an instance, or the
  match). A later position never takes it away: an exact-text heading does not keep its text
  from an earlier pattern position (example B below).
- The run has no gaps and the cursor never goes back: no position is retried and no
  alternative split is searched (greedy first-fit). Extra headings exist only after the last
  taken sibling.
- Only a REQUIRED PLACEHOLDER position takes a sibling it does not match. Why: a placeholder
  position stands for a heading whose text varies, so a heading at that place is read as a
  malformed instance and is named with its failing piece (`MDTLE-H006`, example A). A literal
  position names one exact heading, so a different heading at its place is another heading,
  and the literal one is missing (example E). An optional position never takes what it does
  not match.
- `MDTLE-H006` fires only when the position has a sibling. With no sibling left, presence speaks
  (`MDTLE-H005`, or `MDTLE-H007` with an explicit `min`).
- A mismatch is not a match: it gets no content check and no sub-heading check, no
  section-scope descendants are checked under it, and it is left out of the order lists (one
  cause, one finding).

Presence of a pattern heading (a required pattern heading needs a heading at its position):

| Presence tag of T                                   | No sibling left, or (literal pattern) the next sibling differs                                                                                            | Next sibling does not match (placeholder pattern) |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| none or `[presence:required]`                       | `MDTLE-H005`, no anchor, in file and section scope (`MDTLE-H007` instead with an explicit `min` on a repeat heading)                                      | `MDTLE-H006` on that sibling, which is taken      |
| `[presence:optional]`, `[presence:conditional:...]` | no finding (`MDTLE-H007` with an explicit `min` on a repeat heading; with `[presence:optional]` that combination is also the template error `MDTLE-S108`) | no finding, nothing taken                         |
| `[presence:template-only]`                          | not a pattern heading: the pattern, repeat and order tags are ignored (`MDTLE-S105`, 2.7)                                                                 | same                                              |

A pattern heading never gives `MDTLE-H001` or `MDTLE-H100`: `MDTLE-H005` replaces them. Like `MDTLE-H001`,
`MDTLE-H005` has no anchor, so only `disable-file MDTLE-H005` silences it, also in section scope.
Why: one code says "no heading of this shape at its place", and a missing heading has no line
of its own.

Repeat rules:

- Defaults: presence defaults to required (2.6). The minimum of a repeat heading defaults to 1
  when it is required, and to 0 when it is optional or conditional. This default is the
  presence rule itself, so it never gives `MDTLE-H007`. An explicit `min` tag overrides it and
  then decides alone, also at zero instances (`MDTLE-H007` replaces `MDTLE-H005`). There is no default
  maximum.
- `MDTLE-S108` heading-optional-min-conflict (template phase) fires for a repeat heading whose
  presence (2.6 precedence) is `[presence:optional]` and that has an effective explicit `min`
  tag (the first of its kind). A repeat heading has an effective pattern and an effective
  repeat tag, so a heading whose pattern is invalid (`MDTLE-S104`) or whose repeat tag `MDTLE-S105`
  ignores is not one.
  - One finding per heading, at the template line of the heading and the column of the `[`
    of that `min` tag. `{tag}` is the `min` tag as written, `{min}` its `N`.
  - Severity ERROR, category `syntax`, a TEMPLATE ERROR like `MDTLE-S107` (2.7). In a lint run it
    is printed on the template file with exit 1, and the targets are still linted. In
    `--verify` the template FAILS, exit 1, section `Optional headings with a minimum:` (8.3).
    Never suppressible (DIR6).
  - In a lint run the tags apply as written: the `min` decides alone (`MDTLE-H007`, also at zero
    instances), as the presence table above says.
  - `[presence:conditional:...]` with a `min` is NOT `MDTLE-S108`.
  - Why: `[presence:optional]` says "the heading may be absent" (a minimum of 0), and a `min`
    of 1 or more says "at least N". The template states two minimums, and the intent of the
    author is unknown. If the `min` won silently, the mistake would stay hidden. It is an
    error, not an `MDTLE-S105` warning, because the conflict changes what the run reports (zero
    instances fail), the same reason `MDTLE-S107` is an error. The fix is one tag: drop
    `[presence:optional]` (at least N) or drop the `min` (none or more). A conditional heading
    is documentation only (2.6) and reads "when the condition holds, at least N", which is
    not a contradiction (AS17).
- Every instance is a match for the rules on T: its content tags (2.6), its
  `[content:subheadings:disallow]` and `[content:subheadings:no-extra]`, and its
  section-scope descendants, which are checked once per instance, in the target section of
  that instance (`{parent}` is the instance text, `MDTLE-H100` and `MDTLE-H101` anchor on the
  instance line). The first instance is the match of T for `MDTLE-H004` and `MDTLE-H101`.
- Bounds: `n` below an explicit `min` is `MDTLE-H007`, anchored on the first instance (no
  anchor when `n` is 0); `n` above `max` is `MDTLE-H008`, anchored on the instance number
  `max + 1`. A `min` above the `max` gives no template warning: every target then gets
  `MDTLE-H007`, `MDTLE-H008` or both, which shows the mistake. Why: one tag per bound keeps each tag
  standalone (no orphan bound), and counting every matching sibling and reporting once keeps
  one finding per cause.
- `MDTLE-H104` (heading-repeat-miss): one finding per repeat set that has matching siblings in the
  tail (step 4). It lists them in file order (`{pylist}`) and is anchored on the first listed
  sibling. A tail sibling is listed under the first repeat heading of the sequence, in
  template order, whose pattern it matches, so it is listed once.
  - Why: `[repeat-rules:same-level]` states that the repeats form one consecutive run. A
    heading of that shape after the run ended (a stray heading broke the run) is a repeat out
    of its place, not an allowed extra.
  - It is distinct from `MDTLE-H006`: `MDTLE-H006` is a heading at a position that has the wrong
    shape, `MDTLE-H104` a heading with the right shape at the wrong place.
  - A tail sibling that matches no pattern stays an allowed extra, listed by the warning
    `MDTLE-H106` (step 4). So a typo in the LAST heading of a run (no later instance to raise
    `MDTLE-H104`) is still shown. `MDTLE-H104` stays an error for the tail siblings it lists, and
    they are left out of the `MDTLE-H106` list.

Order (opt-in; the order key reads the heading text, not placeholder values):

- Forms, on a repeat heading. An order tag on a heading without a pattern is `MDTLE-S105`; on a
  pattern heading without a repeat tag it is the template error `MDTLE-S300` (2.7). The forms:
  `[order:ascending]`, `[order:descending]`, `[order:first:number:ascending]`,
  `[order:first:number:descending]`, `[order:first:date:ascending]`,
  `[order:first:date:descending]`, `[order:first:semver:ascending]`,
  `[order:first:semver:descending]`. `{tag}` below is the effective order tag in this
  canonical lowercase spelling.
- ORDER KEY of an instance:
  - `[order:ascending]` / `[order:descending]`: its WHOLE stored heading text (2.6),
    compared as strings in plain UTF-16 code-unit order, case-sensitive and locale
    independent (the order of 8.4). So `Epic A - Setup` is below `Epic B - Release`,
    `Step 10` below `Step 9`, `B` below `a`. Every instance has this key.
  - `[order:first:number:...]`: the value of its FIRST NUMBER, compared numerically (`9` is
    below `10`, `-1.5` below `1e0`). The FIRST NUMBER is found by a scan from the left: the
    first ASCII digit of the text starts it; it extends to the longest NUMERIC TEXT
    (placeholders above) from that digit, and a `-` right before that digit belongs to it
    when the character before the `-` is not a letter or digit, or when the `-` is the first
    character. So `Step 10 - Deploy` gives 10, `v1.5.2` gives 1.5, `Temp -3` gives -3,
    `Epic-2` gives 2, `1e5 runs` gives 100000, `2026-10-01` gives 2026, and `Intro` has no
    first number. The value is the decimal number the text denotes, compared as an IEEE
    double (C06 "Numbers").
  - `[order:first:date:...]`: its FIRST DATE, compared chronologically: the leftmost
    substring of 10 characters that is an ISO DATE (2.9: `YYYY-MM-DD`, a real calendar
    date), with no ASCII digit right before or right after it. A shape that fails the
    calendar test is skipped and the scan goes on. So `[1.2.0] - 2026-03-01` gives
    2026-03-01, `Sprint 2026-02-30 / 2026-03-02` gives 2026-03-02, `2026-10` has none.
  - `[order:first:semver:...]`: its FIRST SEMVER, compared by SemVer 2.0.0
    precedence (semver.org, section 11: major, minor and patch numerically, a pre-release
    below its release, pre-release identifiers compared one by one, build metadata
    ignored, so `1.0.0+a` and `1.0.0+b` are equal keys). The FIRST SEMVER is found by a scan
    from the left: a candidate starts at an ASCII digit that has no ASCII digit and no `.`
    right before it; the candidate is the LONGEST prefix from there that is a SEMVER (2.9);
    it is kept when no ASCII digit follows it, else (or when no prefix is a SEMVER) the scan
    goes on at the next start. So `[1.10.0] - 2026-04-01` gives 1.10.0, `v2.0.0-rc.1` gives
    2.0.0-rc.1, `1.2.0 - 2026-03-01` gives 1.2.0, and `Release 1.2`, `Version 10` and
    `Intro` have none.
  - Versions: the string order puts `1.10.0` below `1.9.0` and the first number of
    `1.10.0` is the text `1.10` (value 1.1), so neither orders versions; a changelog orders
    its releases by version (`[order:first:semver:descending]`) or by date
    (`[order:first:date:descending]`), whichever its headings carry (worked example 1).
- An instance without key (`first:` forms only) takes no part in the pairs below and is
  reported by `MDTLE-H107`.
- The adjacent pairs of one repeat set: consecutive instances, in file order, among the
  instances that have a key. With `ascending` a pair is out of order when the later key is
  lower than the earlier one, with `descending` when it is higher. Equal keys pass. There is
  ONE `MDTLE-H009` per repeat set with at least one pair out of order. It is anchored on the later
  instance of the FIRST pair out of order. `{text}` is the text of that instance, `{prev}` the
  text of the earlier instance, `{count}` the number of pairs out of order in the set.
- `MDTLE-H107` heading-order-key-missing: ONE finding per repeat set (at any `n` of 1 or more)
  whose `first:` order tag finds no key in at least one instance. It is anchored on the first
  such instance. `{count}` is the number of such instances, `{pylist}` their texts in file
  order, `{kind}` `number`, `date` or `semver` (the keyword of the form), and `{placeholder}`
  `{number}`, `{date}` or `{semver}` (the message recommends a pattern that requires the key).
  Severity error, category `heading`, step `headings`, suppressible (DIR6).
- Why these forms: the order must be predictable from the text (`Epic A` before `Epic B`),
  and the numeric, date and version orders fix what string order gets wrong (`Step 9` before
  `Step 10`, dates inside other text, `1.9.0` before `1.10.0`). Scanning the text keeps the
  order tag independent of the placeholders of the pattern, so one rule works for any
  pattern.
- Why `MDTLE-H107` is its own code: a heading without the key cannot be placed. That is a
  different cause, with a different fix (tighten the pattern), than a pair out of order. So it
  has its own code and its own suppression, and `MDTLE-H009` keeps its "one per set, pairs only"
  meaning. One finding per set, like `MDTLE-H009`, keeps a pattern that admits keyless headings to
  one line.
- Why one finding per set: a single misplaced release does not flood the output, while the
  first pair and the count say where to start and how much is wrong.

Duplicate pattern (`MDTLE-S107`, template phase):

- Template sequence: for each level and scope of the template alone (the file-scope headings
  of one level; the headings of one level with one template parent), the template headings
  in template order, without the `[presence:template-only]` headings and the headings with
  an invalid pattern (`MDTLE-S104`). It is the sequence of 2.6 without the target-dependent
  "checked" filter.
- Compared members: pattern headings and exact-text headings. The pattern of an exact-text
  heading is the literal pattern of its stored text (one literal piece, grammar.md "Match of
  T"). A heading whose pattern tag `MDTLE-S105` ignores is an exact-text heading. Every member of
  a template sequence is compared (the dropped `exist` tag, never compared, is gone).
- Two ADJACENT compared members of a template sequence with the SAME PATTERN give one
  `MDTLE-S107` on the later one. Same pattern means the same list of pieces:
  - a literal piece is equal by its text after escapes and brace escapes (case-sensitive);
  - a placeholder is equal by name and format, case-insensitively, where no format equals the
    default format name of the placeholder (`full`, `human`, `decimal`; `{digits}` has no
    default name), and by argument (compared as written; a valid argument has no leading
    zero, so equal text is equal value).

  So `{semver}` and `{SemVer:format:full}` are the same, `{text}` and `{text:format:human}`
  too, and `{digits:format:padding:3}` and `{Digits:format:PADDING:3}`.
  `{digits:format:padding:3}` and `{digits:format:padding:4}` are not, nor `{semver}` and
  `v{semver}`. `## Notes` and `## [pattern:"Notes"]` are the same; `## Notes` and `## notes`
  are not. Three in a row give two findings (second and third). Presence and repeat tags play
  no part.

- Position: the template line of the later heading; the column of the `[` of its pattern
  tag for a pattern heading, of the first character of its text for an exact-text heading.
  `{prev}` is the label (pattern heading) or text (exact-text heading) of the earlier
  heading, `{prevLine}` its template line. Message: the first form of 4.3 when the later
  heading is a pattern heading (`{pattern}` as written in its tag), the second form
  (`matches the same headings as the previous heading`) when it is an exact-text heading.
- Severity ERROR, category `syntax`, phase `template`: a TEMPLATE ERROR (2.7). In a lint run
  it is printed on the template file and makes the run exit 1, while the targets are still
  linted (7.5, 8.2, worked example 5). In `--verify` it is listed in the section
  `Duplicate patterns:` (8.3) and makes the template FAIL, exit 1 (7.3), without making it
  broken. Never suppressible (DIR6: the template carries no directives).
- Why: in a greedy run the second of two identical patterns only takes what the first leaves.
  After a repeat it can never match. After a single heading the template says "two headings
  of one shape", which `[repeat-rules:same-level:min:2]` says without ambiguity. It is an
  error (not a warning) because the template cannot express what its author meant. It is
  template-side because it is a property of the template, reported once and not once per
  target. Exact-text headings are compared too, because positional matching treats
  `## Notes` as the literal pattern `"Notes"`. Two required `## Notes` in a row ask for two
  such headings, which is a repeat that
  `## Notes [pattern:"Notes"] [repeat-rules:same-level:min:2]` states plainly. The same holds
  for an exact-text heading next to the literal pattern of its text.

Interplay with the other heading rules:

- `MDTLE-H001`, `MDTLE-H003`, `MDTLE-H004`, `MDTLE-H100`, `MDTLE-H101`: the index of T in an order list is its match
  (the first instance); mismatches, set-aside siblings and the tail never change an order
  result.
- `MDTLE-H003`: step 1; the sibling that gets `MDTLE-H003` (the first match of the template-only
  text) is never also `MDTLE-H006`, `MDTLE-H104` or `MDTLE-H105`. A second set-aside sibling with the
  same text gets no `MDTLE-H003`; it stays set aside (no position, not in the tail) and is
  subject only to `MDTLE-H102`, like any other heading (AS17 (j)).
- `MDTLE-H102`: instances and tail siblings whose text matches a pattern of D's subtree are
  listed (2.6); a mismatch (`MDTLE-H006`) is not listed, so it is not also `MDTLE-H102`, but it still
  counts as unlisted for the topmost rule.
  `[content:subheadings:disallow]` on a repeat heading applies inside every instance.
- `MDTLE-H105`: a mismatch counts as declared (it was taken); a tail sibling listed by `MDTLE-H104`
  is not also `MDTLE-H105`.
- `MDTLE-H106` (heading-extra, warning): one per run with a non-empty
  list. Each tail sibling of a run gets exactly one of: `MDTLE-H104` (it matches a repeat
  pattern of the sequence; error), `MDTLE-H105` (a direct child of a no-extra match; error),
  `MDTLE-H102` (unlisted under a disallow tag, topmost; error), nothing of its own because its
  topmost unlisted ancestor has `MDTLE-H102`, or a place in the `MDTLE-H106` list. So the warning
  lists only the tail headings no error names, and a run whose whole tail is named by errors
  gives no `MDTLE-H106`. A run of only required exact-text template headings with EMPTY text never gives `MDTLE-H106` (step 4). Set-aside siblings (`MDTLE-H003`) and mismatches (`MDTLE-H006`) are not in the
  tail. Which code reports a tail sibling is decided before suppression: a suppressed
  `MDTLE-H102`, `MDTLE-H104` or `MDTLE-H105` does not add that heading to the `MDTLE-H106` list (4.1 step 8).
  A heading named by a `MDTLE-H001` hint that stays in the tail is still listed by `MDTLE-H106`:
  `MDTLE-H001` has no anchor, the warning gives the line (example I).
- `MDTLE-H001` hint: computed in step 3b from the siblings of the run; it never changes a
  match, a tail or an order list.
- Emission order (4.3): findings about T sort by T's template line, then code, then target
  line. `MDTLE-H106` is about the LAST position of its sequence (the template heading after
  which the tail lies); warnings print after errors (4.1).

Worked example 1, a changelog (file `CHANGELOG.md`). Template (line numbers on the left are
not part of the file):

```text
1  ---
2  version: "string"
3  ---
4
5  # Changelog
6
7  ## Unreleased [presence:optional]
8
9  ## Release [pattern:"[{semver}] - {date}"] [repeat-rules:same-level] [order:descending]
10
11 ### Added [presence:optional]
12
13 <!-- [content:list] -->
14
15 - Item.
```

Target:

```text
1  ---
2  version: 1.2.0
3  ---
4
5  # Changelog
6
7  ## Unreleased
8
9  ## [1.2.0] - 2026-03-01
10
11 ### Added
12
13 - New flag.
14
15 ## [1.0.0] - 2026-01-10
16
17 ### Added
18
19 First release.
20
21 ## [1.1.0] - 2026-02-01
22
23 ## 0.9.0 - 2025-12-01
24
25 ## [0.8.0] - 2025-11-01
```

- Level 1: `# Changelog` takes line 5.
- Level 2 (file scope): sequence `## Unreleased`, `## Release`; siblings lines 7, 9, 15, 21,
  23, 25. `## Unreleased` (literal, optional) matches line 7 and takes it. `## Release`
  (repeat, placeholder, required): line 9 matches, so step 3d1 takes nothing; the run takes
  lines 9, 15 and 21 (they match `[{semver}] - {date}`) and stops at line 23, which has no
  `[`. `n` is 3, no bound tag: no count finding. The tail is lines 23 and 25.
- Order keys (`[order:descending]`: the whole texts): line 9
  `[1.2.0] - 2026-03-01`, line 15 `[1.0.0] - 2026-01-10`, line 21 `[1.1.0] - 2026-02-01`.
  Pair 9-15 descends (`2` above `0` at the fourth character); pair 15-21 rises (`1` above
  `0` there): one pair out of order, one `MDTLE-H009` on line 21, `{prev}` the text of line 15,
  `{count}` 1.
- Tail: line 25 matches the pattern of `## Release`: `MDTLE-H104` listing it, anchored on line 25. Line 23 matches no pattern: an allowed extra, listed by the warning `MDTLE-H106` of the
  level-2 run, anchored on line 23 (the typo that broke the run shows twice: as the extra
  itself and through the `MDTLE-H104` after it).
- `### Added` is checked once per instance. Instance line 9 (section lines 9 to 14): its
  level-3 run takes line 11, whose body holds `- New flag.`: no finding. Instance line 15
  (section lines 15 to 20): `### Added` takes line 17, whose body (lines 18 to 20) has no
  list item: `MDTLE-C301`, label `Section '[1.0.0] - 2026-01-10 > Added'`, anchored on line 17.
  Instance line 21 (section lines 21 to 22): no level-3 sibling, optional: no finding.
- `MDTLE-H004`: `Changelog` (line 5), `Unreleased` (line 7), `Release` (first instance, line 9)
  are in order: no finding.
- Expected text output (errors in emission order: step 5 sorted by template line then code,
  then step 6; then the warning):

```text
  ✗ CHANGELOG.md
      error MDTLE-H009 Heading: heading '[1.1.0] - 2026-02-01' is not in descending order after '[1.0.0] - 2026-01-10', 1 pair(s) out of order [order:descending]
        21 | ## [1.1.0] - 2026-02-01
      error MDTLE-H104 Heading: 1 heading(s) match [pattern:"[{semver}] - {date}"] after the end of its run [repeat-rules:same-level]: ['[0.8.0] - 2025-11-01']
        25 | ## [0.8.0] - 2025-11-01
      error MDTLE-C301 Section '[1.0.0] - 2026-01-10 > Added': [content:list] no markdown list item found
        17 | ### Added
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H2 after the template headings: ['0.9.0 - 2025-12-01']
        23 | ## 0.9.0 - 2025-12-01
```

- Variant, typo fixed: line 23 reads `## [0.9.0] - 2025-12-01`. The run takes lines 9, 15,
  21, 23 and 25 (`n` 5), the tail is empty: no `MDTLE-H104`, no `MDTLE-H106`. Pairs 21-23 and 23-25 descend, so
  `MDTLE-H009` stays the same (`1 pair(s)`), and `MDTLE-C301` stays.
- Variant, maximum: template line 9 gains `[repeat-rules:same-level:max:2]`. Three
  instances: `MDTLE-H008` `Heading: 3 heading(s) match [pattern:"[{semver}] - {date}"], maximum
is 2`, anchored on the third instance (line 21), printed before the `MDTLE-H009` line (same
  template heading, codes in order).
- Variant, minimum: replace `max:2` by `[repeat-rules:same-level:min:4]`: `MDTLE-H007` `Heading: 3
heading(s) match [pattern:"[{semver}] - {date}"], minimum is 4`, anchored on line 9,
  printed first.
- Variant, no release: target lines 8 to 25 removed. `## Unreleased` takes line 7; no
  sibling is left for `## Release`: `MDTLE-H005` `Heading: missing required heading matching
[pattern:"[{semver}] - {date}"] (H2)`, no excerpt (no anchor);
  `<!-- md-template-lint disable-file MDTLE-H005 -->` silences it. With `[presence:optional]` on
  template line 9 there is no finding. With `[repeat-rules:same-level:min:4]` added (with or
  without `[presence:optional]`): `MDTLE-H007` `Heading: 0 heading(s) match
[pattern:"[{semver}] - {date}"], minimum is 4`, no anchor, and no `MDTLE-H005`. With
  `[presence:optional]` the template also has the template error `MDTLE-S108` (printed on the
  template file, exit 1; worked example 5).
- Variant, bracketed `Unreleased`: target line 7 reads `## [Unreleased]`. `## Unreleased`
  (literal, optional) does not match and takes nothing. `## Release` is required and line 7
  does not match: step 3d1 takes it as a mismatch, `MDTLE-H006` `Heading: heading
'[Unreleased]' does not match [pattern:"[{semver}] - {date}"] at {semver}` on line 7,
  printed first; the run then takes lines 9, 15 and 21 as before.
- Variant, required group: template line 11 without `[presence:optional]`. Instance line 21
  has no level-3 sibling: `MDTLE-H100` `Heading: Section '[1.1.0] - 2026-02-01': missing required
heading 'Added' (H3)`, anchored on line 21, printed after `MDTLE-H104` (template line 11 comes
  after line 9).
- Variant, suppression: `<!-- md-template-lint disable-line MDTLE-H104 -->` at the end of target
  line 25 (heading extraction drops it, 2.6) removes that finding (`Suppressed:   1`).
- Variant, no order tag: without `[order:descending]` there is no `MDTLE-H009`.
- Variant, order by date: `[order:first:date:descending]` instead. First dates:
  line 9 2026-03-01, line 15 2026-01-10, line 21 2026-02-01; pair 15-21 rises: the same
  `MDTLE-H009` on line 21, ending in `[order:first:date:descending]`. Every instance has a
  date, so no `MDTLE-H107`.
- Variant, order by version: `[order:first:semver:descending]` instead. First
  SEMVERs: line 9 1.2.0, line 15 1.0.0, line 21 1.1.0; pair 9-15 descends, pair 15-21 rises:
  the same `MDTLE-H009` on line 21 (`1 pair(s)`), ending in `[order:first:semver:descending]`.
  Every instance has a version, so no `MDTLE-H107`. A changelog may use this form or the date
  form: with a release `[1.10.0] - 2026-04-01` above `[1.9.0] - 2026-03-15`,
  `[order:descending]` reports a pair out of order (`[1.1` is below `[1.9` as strings) while
  both the version order (1.10.0 above 1.9.0) and the date order pass.
- Variant, content on the release heading (the content label): template line 9 gains
  `[content:non-empty]`. Instance line 21 (section lines 21 to 22, line 22 blank) has an
  empty body: `MDTLE-C001` `Section '[1.1.0] - 2026-02-01' (pattern "[{semver}] - {date}"):
[content:non-empty] section body is empty`, anchored on line 21; instances 9 and 15 have
  text in their bodies.

Worked example 2, template warnings (`--verify`). Template `changelog.template.md`:

```text
1  ---
2  version: "string"
3  ---
4
5  # Changelog
6
7  ## Unreleased [presence:optional] [order:ascending]
8
9  ## Release [pattern:"[{version}] - {date}"] [repeat-rules:same-level]
10
11 ### Added [presence:optional]
12
13 <!-- [content:list] -->
14
15 - Item.
```

- Line 7: `[order:ascending]` on a heading without pattern: `MDTLE-S105`, column 35 (the `[` of
  the tag).
- Line 9: `{version}` is not a placeholder: `MDTLE-S104`, column 23 (its `{`). No `MDTLE-S105` for
  `[repeat-rules:same-level]` (one cause, one warning). In a lint run `## Release` and its
  `### Added` are not checked, and `## Release` is not a position.
- The two sections of the `--verify` output (8.3; the rest follows worked example 2 of 2.9):

```text
Invalid patterns:
  - Heading 'Release': invalid pattern [pattern:"[{version}] - {date}"] (unknown placeholder {version}) (line 9, column 23)
      9 | ## Release [pattern:"[{version}] - {date}"] [repeat-rules:same-level]
        |                       ^

Conflicting tags:
  - Heading 'Unreleased': tag [order:ascending] has no effect (the heading has no [pattern:...]) (line 7, column 35)
      7 | ## Unreleased [presence:optional] [order:ascending]
        |                                   ^
```

- Variant, fixed: line 9 reads `[{semver}] - {date}` and line 7 drops `[order:ascending]`: no
  warning, and the `Headings:` list shows `  ## Release (presence:required,
pattern:"[{semver}] - {date}", repeat-rules:same-level)`.
- Variant, a format: line 9 reads `[pattern:"[{semver:format:patch}] - {date}"]`:
  `MDTLE-S104` with the reason `unknown format patch for {semver}`, column 23.
- Variant, an escape: `## Quote [pattern:"Say \"{text}\""]` matches `## Say "hi"`;
  `## Quote [pattern:"a\tb"]` is `MDTLE-S104` `invalid escape \t`, column 21 (the backslash).

Worked example 3, a duplicate pattern (`--verify`). Template `versions.template.md`:

```text
1  ---
2  title: "string"
3  ---
4
5  ## [pattern:"{semver}"] [repeat-rules:same-level]
6
7  ## Hotfix [pattern:"{semver}"] [presence:optional]
```

- Level-2 template sequence: line 5, line 7; both pattern headings, same pattern `{semver}`:
  `MDTLE-S107` on line 7, column 11 (the `[` of `[pattern:`), `{prev}` the empty label of line 5.
- Expected output of `md-template-lint --verify --format plain versions.template.md` (exit
  1; `<version>` is the package version):

```text
md-template-lint <version>
Config: (none)
Template syntax reference: https://github.com/m21-cerutti/markdown-template-linter/blob/main/docs/syntax-reference.md
========================

  FAIL versions.template.md
Field  Type    Rules
--------------------
title  string  presence:required

Headings:
  ##  (presence:required, pattern:"{semver}", repeat-rules:same-level)
  ## Hotfix (presence:optional, pattern:"{semver}")

Duplicate patterns:
  - Heading 'Hotfix': same pattern [pattern:"{semver}"] as the previous heading '' (line 5) (line 7, column 11)
      7 | ## Hotfix [pattern:"{semver}"] [presence:optional]
        |           ^

========================
Summary
========================
Templates:    1 checked, 0 broken
Errors:       1
Warnings:     0

========================
```

- In a lint run the template is used as written: for target headings `## 1.2.0` and
  `## 1.1.0` the repeat heading takes both and `## Hotfix` (optional) takes nothing: no
  target finding, but the same `MDTLE-S107` is printed on the template file and the run exits 1
  (worked example 5; example G below shows the clean form).

Worked example 4, positional cases (examples A to I). Every template has the
frontmatter `title: "string"` (lines 1 to 3), a blank line 4 and its headings on lines 5, 7
and 9; every target has `title: x` (lines 1 to 3), a blank line 4 and its headings on lines
5, 7 and 9 (file `notes/a.md`). All headings are H2, so file scope, one level-2 run.

- A. Template `## [pattern:"{text}"]`, `## [pattern:"{number}"]`; target `## 1` (line 5),
  `## tata` (line 7). Position 1 (`{text}`, required): `1` is purely numeric, not a `{text}`
  value, so it is taken as a mismatch. Position 2 (`{number}`, required): `tata` is not a
  number, taken as a mismatch. Both are reported:

```text
  ✗ notes/a.md
      error MDTLE-H006 Heading: heading '1' does not match [pattern:"{text}"] at {text}
        5 | ## 1
      error MDTLE-H006 Heading: heading 'tata' does not match [pattern:"{number}"] at {number}
        7 | ## tata
```

- B. Template `## [pattern:"{text}"] [presence:optional]`, `## toto`; target `## toto` (line
  5). Position 1 matches line 5 and takes it (a matching sibling is always taken). Position
  2 (literal, required): no sibling left:

```text
  ✗ notes/a.md
      error MDTLE-H001 Heading: Missing required heading: 'toto'
```

- C. Template `## [pattern:"{text}"]`, `## toto [presence:optional]`; target `## toto`.
  Position 1 takes line 5; position 2 is optional, no sibling left: no finding,
  `✓ notes/a.md`.
- D. Template `## [pattern:"toto"]`, `## [pattern:"{text}"]`; target `## toto`. Position 1
  (literal pattern) takes line 5; position 2 (required) has no sibling left (patterns differ,
  so no `MDTLE-S107`):

```text
  ✗ notes/a.md
      error MDTLE-H005 Heading: missing required heading matching [pattern:"{text}"] (H2)
```

- E. Template `## Unreleased [presence:required]`,
  `## Release [pattern:"{semver} - {date}"] [repeat-rules:same-level]`.
  - Target `## 1.2.0 - 2026-10-01` (line 5), `## 1.1.0 - 2026-09-01` (line 7). Position 1
    (literal) does not match line 5 and takes nothing: missing. Position 2 runs over lines 5
    and 7 (`n` 2):

```text
  ✗ notes/a.md
      error MDTLE-H001 Heading: Missing required heading: 'Unreleased'
```

- Target `## 1.2 - 2026-10-01` (line 5), `## 1.1.0 - 2026-09-01` (line 7). `Unreleased` is
  missing as above. Position 2 is required and line 5 fails at `{semver}` (`1.2` has two
  parts): taken as a mismatch (step 3d1); the run then takes line 7 (`n` 1):

```text
  ✗ notes/a.md
      error MDTLE-H001 Heading: Missing required heading: 'Unreleased'
      error MDTLE-H006 Heading: heading '1.2 - 2026-10-01' does not match [pattern:"{semver} - {date}"] at {semver}
        5 | ## 1.2 - 2026-10-01
```

- F. Template `## [pattern:"{semver:format:major-minor} - {date}"]`; target
  `## 1.2 - 2026-10-01`: `1.2` is a `major-minor` value, `2026-10-01` an ISO DATE: no finding.
  With target `## 1.2.0 - 2026-10-01` it is a mismatch: the prefix `1.2` is a `major-minor`
  value, but `.0` does not start with `' - '`, so the failing piece is the literal:
  `MDTLE-H006` `Heading: heading '1.2.0 - 2026-10-01' does not match
[pattern:"{semver:format:major-minor} - {date}"] at ' - '`, line 5.
- G. Template `## [pattern:"{semver}"] [repeat-rules:same-level]`,
  `## Hotfix [pattern:"hotfix {semver}"] [presence:optional]`.
  - Target `## 1.2.0` (line 5), `## 1.1.0` (line 7): the repeat heading takes both; `Hotfix`
    (optional) has no sibling left: no finding. With `[pattern:"{semver}"]` on both
    headings the target result is the same, but the template has `MDTLE-S107` (worked examples
    3 and 5: `--verify` FAIL; a lint run prints it on the template file and exits 1).
  - Target `## 1.2.0` (line 5), `## hotfix 1.1.1` (line 7), `## 1.1.0` (line 9): the run
    takes line 5 and stops at line 7; `Hotfix` takes line 7; line 9 is in the tail and
    matches `{semver}`:

```text
  ✗ notes/a.md
      error MDTLE-H104 Heading: 1 heading(s) match [pattern:"{semver}"] after the end of its run [repeat-rules:same-level]: ['1.1.0']
        9 | ## 1.1.0
```

- Target `## 1.2.0`, `## 1.1.1-hotfix`: `1.1.1-hotfix` is a SEMVER (pre-release
  `hotfix`), so the repeat heading takes it as an instance; `Hotfix` takes nothing.
- H. Template `## [pattern:"{text}"] [repeat-rules:same-level]`, `## Notes [presence:optional]`;
  target `## Intro` (line 5), `## Notes` (line 7). `Notes` is a `{text}` value, so the run
  takes both lines; position 2 (optional) has no sibling left: no finding. An exact-text
  heading later in the template does not take a heading away from an earlier pattern.
- I (the `MDTLE-H001` hint). Template `## Alpha`, `## Beta`; target `## Beta` (line 5),
  `## Alpha` (line 7). Position 1 (`Alpha`, literal, required): line 5 does not match, so
  it takes nothing and is missing; line 7, from the cursor onward, has the text `Alpha`:
  the `MDTLE-H001` message gets the hint. Position 2 (`Beta`) takes line 5. Line 7 is in the
  tail: `MDTLE-H106`, anchored on line 7. `MDTLE-H004`: `Alpha` has no match and is skipped, no
  finding. `MDTLE-H001` has no anchor and no excerpt; the warning quotes line 7:

```text
  ✗ notes/a.md
      error MDTLE-H001 Heading: Missing required heading: 'Alpha' (found later at line 7, out of order)
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H2 after the template headings: ['Alpha']
        7 | ## Alpha
```

Worked example 5, template errors in a lint run (`MDTLE-S107` with an exact-text pair, and
`MDTLE-S108`). Config `md-template-lint.yml` with one pair, template
`templates/versions.template.md`, include `notes/*.md`, no description. Template:

```text
1  ---
2  title: "string"
3  ---
4
5  ## Notes
6
7  ## Notes [presence:optional]
8
9  ## Release [pattern:"{semver}"] [repeat-rules:same-level:min:2] [presence:optional]
```

Target `notes/a.md`:

```text
1  ---
2  title: x
3  ---
4
5  ## Notes
6
7  ## 1.2.0
8
9  ## 1.1.0
```

- Template phase. Level-2 template sequence: lines 5, 7, 9. Lines 5 and 7 are adjacent
  exact-text headings with the same text `Notes`: `MDTLE-S107` on line 7, column 4 (the `N` of
  its text), second message form, `{prev}` `Notes`, `{prevLine}` 5. Lines 7 and 9: `Notes`
  and `{semver}` differ. Line 9 is a repeat heading, presence `[presence:optional]`, with
  the explicit `[repeat-rules:same-level:min:2]` starting at column 33: `MDTLE-S108`.
- Lint phase, template as written. Level-2 run over lines 5, 7, 9: position 1 (`Notes`,
  required) takes line 5; position 2 (`Notes`, optional) does not match line 7 and takes
  nothing; position 3 (repeat, `{semver}`) takes lines 7 and 9 (`n` 2, not below `min` 2:
  no `MDTLE-H007`). The tail is empty. The target passes.
- Expected output of `md-template-lint --format plain` (exit 1, from the template errors
  alone; the `pretty` form has `✗` and `✓` in place of `FAIL` and `PASS`):

```text
md-template-lint 1.0.0
Config: md-template-lint.yml
========================

Template: templates/versions.template.md
Target:   notes/*.md (1 file(s))

  FAIL templates/versions.template.md (template)
      error MDTLE-S107 Heading 'Notes': matches the same headings as the previous heading 'Notes' (line 5)
        7 | ## Notes [presence:optional]
          |    ^
      error MDTLE-S108 Heading 'Release': tag [repeat-rules:same-level:min:2] contradicts [presence:optional] (a minimum of 2 requires the heading)
        9 | ## Release [pattern:"{semver}"] [repeat-rules:same-level:min:2] [presence:optional]
          |                                 ^
  PASS notes/a.md

========================
Summary
========================
Total files:  1
Passed:       1
Failed:       0
Warnings:     0 (in 0 file(s))
Templates:    1 checked, 0 broken

Failed templates:
  - templates/versions.template.md

========================
```

- No `All files passed!` line (a template failed, 8.2). The template is not broken: its
  target is linted and counted. `--quiet` prints the `FAIL ... (template)` line with its
  two errors and excerpts, and nothing for `notes/a.md`.
- Variant, target line 9 removed: the repeat takes line 7 only (`n` 1): the target also
  fails with `MDTLE-H007` `Heading: 1 heading(s) match [pattern:"{semver}"], minimum is 2`,
  anchored on line 7, printed under `FAIL notes/a.md` after the template block; `Failed:
1`, and `Failed files:` follows `Failed templates:`.
- Variant, fixed template: line 7 removed (or its text changed) and `[presence:optional]`
  dropped from line 9: no template error, `All files passed!`, exit 0.
- `--verify` of the same template: `FAIL templates/versions.template.md`, then the table,
  the section `Duplicate patterns:` with the `MDTLE-S107` item and the section `Optional headings
with a minimum:` with the `MDTLE-S108` item (8.3), `Errors:       2`, exit 1.

Worked example 6, the extra warning and its interplay (`MDTLE-H106` with `MDTLE-H102`, `MDTLE-H104` and
`MDTLE-H105`; file `CHANGELOG.md`). Template:

```text
1  ---
2  version: "string"
3  ---
4
5  # Changelog
6
7  ## Unreleased [presence:optional] [content:subheadings:disallow]
8
9  ### Added [presence:optional]
10
11 ## Release [pattern:"[{semver}] - {date}"] [repeat-rules:same-level] [content:subheadings:no-extra]
12
13 ### Added [presence:optional]
```

Target:

```text
1  ---
2  version: 1.2.0
3  ---
4
5  # Changelog
6
7  ## Unreleased
8
9  ### Added
10
11 ### Added
12
13 ### Misc
14
15 ## [1.2.0] - 2026-03-01
16
17 ### Added
18
19 ### Notes
20
21 ## 1.1.0 - 2026-02-01
22
23 ## [1.0.0] - 2026-01-10
24
25 ## Links
```

- Level 1: `# Changelog` takes line 5, no tail.
- Level 2 (file scope): siblings lines 7, 15, 21, 23, 25. `## Unreleased` (literal,
  optional) takes line 7. `## Release` (repeat, required) takes line 15 and stops at line 21
  (no `[`): `n` 1. Tail: lines 21, 23, 25. Line 23 matches the release pattern: `MDTLE-H104`,
  anchored on line 23. Lines 21 and 25 get no error (they are outside every sub-heading tag
  region): one `MDTLE-H106` lists both, anchored on line 21.
- Level 3 in the section of line 7 (lines 7 to 14): siblings lines 9, 11, 13. `### Added`
  takes line 9; tail lines 11 and 13. Under `[content:subheadings:disallow]` line 11
  (`### Added`, level and text listed) gets no `MDTLE-H102`; line 13 `### Misc` is unlisted and
  topmost: `MDTLE-H102`, which replaces its warning. One `MDTLE-H106` lists line 11 only, anchored
  on line 11.
- Level 3 in the section of the instance line 15 (lines 15 to 20): siblings lines 17, 19.
  `### Added` takes line 17; tail line 19. Under `[content:subheadings:no-extra]` line 19 is
  a direct child of line 15 taken by no position: `MDTLE-H105`, which replaces its warning. The
  `MDTLE-H106` list is empty: no warning for this run.
- `MDTLE-H004`: `Changelog` (line 5), `Unreleased` (line 7), `Release` (line 15) are in order.
- Emission order: errors by template line, then code: `MDTLE-H102` (tagged heading, template line
  7), `MDTLE-H104` and `MDTLE-H105` (template line 11); then the warnings by the template line of the
  last position of their sequence: `### Added` (template line 9) before `## Release`
  (template line 11).

```text
  ✗ CHANGELOG.md
      error MDTLE-H102 Heading: Section 'Unreleased': heading 'Misc' at level H3 is not in the template [content:subheadings:disallow]
        13 | ### Misc
      error MDTLE-H104 Heading: 1 heading(s) match [pattern:"[{semver}] - {date}"] after the end of its run [repeat-rules:same-level]: ['[1.0.0] - 2026-01-10']
        23 | ## [1.0.0] - 2026-01-10
      error MDTLE-H105 Heading: Section '[1.2.0] - 2026-03-01': heading 'Notes' at level H3 is not declared at this position [content:subheadings:no-extra]
        19 | ### Notes
      warn  MDTLE-H106 Heading: Section 'Unreleased': 1 extra heading(s) at level H3 after the template headings: ['Added']
        11 | ### Added
      warn  MDTLE-H106 Heading: 2 extra heading(s) at level H2 after the template headings: ['1.1.0 - 2026-02-01', 'Links']
        21 | ## 1.1.0 - 2026-02-01
```

- Variant, suppression: `<!-- md-template-lint disable-line MDTLE-H106 -->` at the end of line
  21 removes the whole level-2 warning (one diagnostic, both headings; `Suppressed:   1`);
  the same directive on line 25 removes nothing (line 25 is not the anchor).
- Variant, no no-extra tag: without `[content:subheadings:no-extra]` on template line 11,
  line 19 gets no `MDTLE-H105`; the run of the instance line 15 then gives `MDTLE-H106` `Heading:
Section '[1.2.0] - 2026-03-01': 1 extra heading(s) at level H3 after the template
headings: ['Notes']`, anchored on line 19, printed last (its last position, `### Added`
  on template line 13, comes after template line 11).
- Variant, no repeat match in the tail: line 23 reads `## Links 2`. No `MDTLE-H104`; the level-2
  warning lists `['1.1.0 - 2026-02-01', 'Links 2', 'Links']`, `3 extra heading(s)`.

Worked example 7, examples J and K (`{char}`, string order, the content label,
`[order:first:number:...]` and `MDTLE-H107`, with the `MDTLE-S300` variant of J and the `semver`
variant of K). Frontmatter, blank line 4 and file `notes/a.md` as in worked example 4.

- J. Template line 5: `## Epic A - Title [pattern:"Epic {char} - {text}"]
[repeat-rules:same-level] [order:ascending]`, then on lines 7 to 9 the comment
  `<!-- [content:table] -->`, a blank line and a table row `| Task | Status |` (`Epic A - Title`
  is the LABEL, an author hint). Target:

```text
1  ---
2  title: x
3  ---
4
5  ## Epic A - Setup
6
7  | Task | Status |
8
9  ## Epic B - Release
10
11 Ship it.
```

The run takes lines 5 and 9 (`A` and `B` are `{char}` values, `Setup` and `Release`
`{text}` values). Order: `Epic A - Setup` is below `Epic B - Release` (`A` below `B`):
ascending, no `MDTLE-H009`. Content per instance: line 5 (section lines 5 to 8) has the table
row on line 7; line 9 (section lines 9 to 11) has none:

```text
  ✗ notes/a.md
      error MDTLE-C201 Section 'Epic B - Release' (pattern "Epic {char} - {text}"): [content:table] no markdown table row found
        9 | ## Epic B - Release
```

- Variant, line 9 reads `## Epic 2 - Release`: `2` is not a `{char}` value, so the run
  takes line 5 only and line 9 is in the tail; it matches no repeat pattern, so it is not
  `MDTLE-H104` but an extra: the file passes with the warning `MDTLE-H106` `Heading: 1 extra
heading(s) at level H2 after the template headings: ['Epic 2 - Release']` on line 9, and
  no content check reads line 9.
- Variant, without `[repeat-rules:same-level]` (template line 5 `## Epic A - Title
[pattern:"Epic {char} - {text}"] [order:ascending]`, the table comment and row unchanged): the order
  tag on a pattern heading without repeat tag is the template error `MDTLE-S300` (2.7), at
  column 52 (the `[` of `[order:ascending]`: `## ` is 3 characters, the label 14, a space,
  the pattern tag 32 on columns 19 to 50, a space). In a lint run with a config pair
  (template `templates/epics.template.md`, include `notes/*.md`) it is printed on the
  template file and the run exits 1; the target is still linted: the heading (now a
  single placeholder position) takes line 5, whose section has a table row, and line 9 is
  in the tail: it matches the pattern, but no repeat position exists, so it is no
  `MDTLE-H104`, only an extra (`MDTLE-H106`). The order tag compares nothing. Pair block of the
  `plain` output (the summary lists the template under `Failed templates:`):

```text
  FAIL templates/epics.template.md (template)
      error MDTLE-S300 Heading 'Epic A - Title': tag [order:ascending] needs [repeat-rules:same-level] (an order compares the repeats of one heading)
        5 | ## Epic A - Title [pattern:"Epic {char} - {text}"] [order:ascending]
          |                                                    ^
  PASS notes/a.md
      warn  MDTLE-H106 Heading: 1 extra heading(s) at level H2 after the template headings: ['Epic B - Release']
        9 | ## Epic B - Release
```

`--verify` of that template: `FAIL`, section `Order tags without repeat:` (8.3), exit 1.
An epic list needs the repeat tag.

- K. Template line 5: `## Step [pattern:"Step {text}"] [repeat-rules:same-level]
[order:first:number:ascending]`. Target headings: line 5 `## Step 1 - Install`, line 7
  `## Step 10 - Deploy`, line 9 `## Step 9 - Test`, line 11 `## Step four - Review`. All four
  match (`{text}` takes `1 - Install`, and so on; none is purely numeric). First numbers 1,
  10, 9 and none. Pairs among the keyed instances: 1-10 rises, 10-9 falls: one `MDTLE-H009` on
  line 9. Line 11 has no number: one `MDTLE-H107`. Both are about template line 5, so they sort
  by code:

```text
  ✗ notes/a.md
      error MDTLE-H009 Heading: heading 'Step 9 - Test' is not in ascending order after 'Step 10 - Deploy', 1 pair(s) out of order [order:first:number:ascending]
        9 | ## Step 9 - Test
      error MDTLE-H107 Heading: 1 heading(s) have no number to order by [order:first:number:ascending], use a [pattern:...] with {number}: ['Step four - Review']
        11 | ## Step four - Review
```

- Variant, `[order:ascending]` instead: the whole texts are compared; `Step 1 - Install`,
  `Step 10 - Deploy`, `Step 9 - Test`, `Step four - Review` are in ascending string order
  (a space is below `0`, `1` below `9`, `9` below `f`): no finding at all. This is the
  reason for the `first:number` form.
- Variant, the pattern advice followed: `[pattern:"Step {digits} - {text}"]` (or
  `{number}`, which the message names; both reject `four`). Line 11 no
  longer matches, so the run ends at line 9 and line 11 is an extra (`MDTLE-H106` warning);
  no instance lacks a number, so no `MDTLE-H107`; the `MDTLE-H009` on line 9 stays.
- Variant, `[order:first:semver:ascending]` instead: no heading holds a SEMVER
  (`1`, `10` and `9` have one part), so no instance has a key: no pair, no `MDTLE-H009`, and
  one `MDTLE-H107` `Heading: 4 heading(s) have no semver to order by
[order:first:semver:ascending], use a [pattern:...] with {semver}: ['Step 1 - Install',
'Step 10 - Deploy', 'Step 9 - Test', 'Step four - Review']`, anchored on line 5.

### 2.11 Unique heading names (`[unique-headings-names]`)

One opt-in tag, written in two places, asks that no two target headings of one scope share a
name (ADR 0013). Every other heading rule is unchanged by it. The bracket is a known tag: it is
peeled from a heading text, and it is read as the template-wide switch on a standalone
frontmatter line. The rule is `MDTLE-H103` (heading-unique-names); it also adds an `MDTLE-S105` reason
and a `--verify` output. Its fixtures are listed in section 9.

There are two switches and one tag, spelled `[unique-headings-names]`. The plural `headings`
is part of the name; keywords are case-insensitive (section 2).

OPTION `compare-numbering` (change C16, ADR 0019, 2.15): the tag takes one optional argument,
`[unique-headings-names:compare-numbering]`, in both placements (the template-wide line
`# [unique-headings-names:compare-numbering]` and the heading suffix
`## Section [unique-headings-names:compare-numbering]`). With the option the duplicate test
compares the heading texts WITHOUT their decimal number prefix (below); without it the tag is
exactly as before: `1. Notes` and `2. Notes` are different stored texts, so existing templates
behave as today. The option works with or without a `[numbering:...]` line (2.15): it reads the
prefix with the prefix parser of 2.15, at every level and whatever `from` says, because a name
is a property of the text and not of the numbering configuration (one exception, change C17:
the part `0` is read as a number only when the effective numbering line says `start:0`, so
without that line `0. Notes` is a BAD prefix and the key is the whole text, as before). The option belongs to the
tag that carries it, so a scope compares with the key of its own tag. Written twice on one
heading, or twice as a template-wide line, the FIRST copy decides (the first tag of a kind, 2.1;
`[unique-headings-names]` followed by `[unique-headings-names:compare-numbering]` is the plain
form). The argument is the only one the tag takes: `[unique-headings-names:x]` and
`[unique-headings-names:compare-numbering:x]` stay malformed (`MDTLE-S102`). The column of the
finding is the first token the grammar refuses: for `[unique-headings-names:x]` and
`[unique-headings-names:]` it is the token after the `:` (`x`, or the closing `]`), one column
later than before change C16, because the `:` now fits (it can start `:compare-numbering`); for
`[unique-headings-names:compare-numbering:x]` it is the second `:`.

- TEMPLATE-WIDE switch: a standalone comment line in the template FRONTMATTER that holds only
  this tag, `# [unique-headings-names]`, in the placement family of the filename comment
  (2.5). It binds to no key. Written on several lines, it counts once. Its SCOPE is the whole
  target: every target heading of the file.
- PER-HEADING switch: a heading suffix tag (2.6) on a template heading D of any level,
  `## Section [unique-headings-names]`. Written twice on one heading, it counts once. Its
  SCOPE is the REGION of each match M of D (each instance for a repeat heading, 2.10): the
  heading M itself and every target heading inside the target section of M (grammar.md "Target
  section": up to the next target heading of M's level or lower), at every deeper level.
- Effective as `[content:subheadings:disallow]` (2.6): D is checked, has a match M and is not
  `[presence:template-only]`. An absent optional or conditional D, a D that is not checked
  (a missing or unchecked parent, an invalid pattern, `MDTLE-S104`) and a sibling taken as a
  mismatch (`MDTLE-H006`, no match) give no region. A template-only D: no effect and the
  template warning `MDTLE-S105` with the reason `the heading is [presence:template-only]` (2.7).
- Both switches together: the template-wide scope contains every region, so a per-heading tag
  with the same option as the template-wide line adds nothing (no warning; the findings are
  those of the template-wide switch alone). A per-heading tag with a different option (a region
  with `compare-numbering` under a plain template-wide switch, or the reverse) still tests its
  own keys and can add pairs, see "Overlapping scopes" below.

Placement cases (one answer per case):

| Written as                                                                                             | Where                             | Result                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------ | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `# [unique-headings-names]` alone on a line                                                            | template frontmatter              | template-wide switch                                                                                                                                                                                                                                                                                                                                                                            |
| `[unique-headings-names]` after a heading text                                                         | template body, any level          | per-heading switch on that heading                                                                                                                                                                                                                                                                                                                                                              |
| `title: "x" # [unique-headings-names]`                                                                 | template frontmatter key line     | inert, not reported (as the filename tag on a key line, 2.5)                                                                                                                                                                                                                                                                                                                                    |
| `# note [unique-headings-names]` (other text or tags on the line)                                      | template frontmatter comment line | inert, not reported (a known tag, so no unknown warning; only a line holding the tag alone is the switch, as 2.5)                                                                                                                                                                                                                                                                               |
| `# [unique-headings-names]`                                                                            | template BODY                     | an H1 heading with EMPTY text carrying the per-heading tag, not the switch; a required exact-text heading that no normal target has, so every lint run reports `Missing required heading: ''` (`MDTLE-H001`) and the author sees the mistake; `MDTLE-H106` is silent for a run of only required exact-text template headings with empty text, so `MDTLE-H001` is the only finding (2.10 step 4) |
| `[unique-headings-names:x]`, `[unique-headings-names:]`, `[unique-headings-names:compare-numbering:x]` | anywhere                          | malformed (`MDTLE-S102`, a known family with an unknown argument; on a heading the bracket stays in the text)                                                                                                                                                                                                                                                                                   |
| `# [unique-headings-names:compare-numbering]` alone on a line                                          | template frontmatter              | template-wide switch with the option `compare-numbering` (2.15)                                                                                                                                                                                                                                                                                                                                 |
| `## Section [unique-headings-names:compare-numbering]`                                                 | template body, any level          | per-heading switch with the option, on that heading                                                                                                                                                                                                                                                                                                                                             |
| `title: "x" # [unique-headings-names:compare-numbering]`                                               | template frontmatter key line     | inert, not reported (as the plain form)                                                                                                                                                                                                                                                                                                                                                         |
| `# [unique-headings-names:compare-numbering]`                                                          | template BODY                     | as the plain form: an H1 with EMPTY text carrying the per-heading tag, `Missing required heading: ''` (`MDTLE-H001`) on every lint run                                                                                                                                                                                                                                                          |
| `[unique-heading-names]` (typo)                                                                        | a key line or a heading           | unknown tag (`MDTLE-S100` / `MDTLE-S101`); on a standalone frontmatter comment line, `MDTLE-S100` `Comment line {line}: unknown tag {tag}` (2.1)                                                                                                                                                                                                                                                |
| any form                                                                                               | a target file                     | inert (tags in a target are inert, 2.7; on a target heading the recognized tag is peeled from the text, 2.6)                                                                                                                                                                                                                                                                                    |

DUPLICATE: two target headings X and Y of one scope are duplicates when their stored heading
texts are equal after FOLDING. The stored text is the text of 2.6: recognized trailing tags
peeled, and a trailing HTML comment such as a disable directive dropped.

- FOLDING is the JavaScript `String.prototype.toLowerCase()` of the whole text (the Unicode
  default lowercase mapping, locale independent), then plain code-unit equality.
- Nothing else is normalized: no trimming beyond heading extraction, no whitespace
  collapsing, no Unicode normalization (NFC and NFD spellings of one letter differ), no full
  case folding.
- Levels play no part: `# Notes`, `## notes` and `#### NOTES` are duplicates.
- Examples: `Notes`, `NOTES` and `notes` are equal; `Étape 2` and `ÉTAPE 2` are equal;
  `Straße` and `STRASSE` differ; `Notes` and `Notes:` differ.
- Headings inside fenced code are not headings (2.6) and never take part.
- With the option `compare-numbering` the compared text, the KEY, is the stored text without
  its decimal number prefix, then folded as above. The prefix parser of 2.15 decides: when it
  gives OK (a number word and bare text), the key is the folded BARE text; when it gives NONE
  or BAD, the key is the whole folded stored text, as without the option. So `1. Notes`,
  `2. Notes` and `Notes` are all one name, `1)Notes` (BAD) is its own name and `2026 plans`
  reads as the number 2026 with the bare text `plans`. The stored text printed in the
  finding is never stripped.

Finding (`MDTLE-H103` heading-unique-names):

- In one scope (the whole file, or one region), take the target headings in file order. The
  FIRST heading of each folded text is allowed. Every LATER heading with that folded text
  gets one `MDTLE-H103`, anchored on its own line (DIR5), naming the line of the first one:
  `Heading: duplicate heading name '{text}' (first at line {line})`, `{text}` the stored text
  of the later heading as written (not folded), `{line}` the target line of the first
  heading. Three headings `Notes` give two findings, both naming the first line.
- Overlapping scopes. Target sections are nested or disjoint, so the regions are too, and
  the template-wide scope contains them all. A heading X gets at most ONE `MDTLE-H103`: it is
  reported when some scope that contains X holds an earlier heading with the same KEY as X, the
  key being computed with the option of THAT scope's own tag (the first template-wide line for
  the file, the first `[unique-headings-names]` tag of the heading D for a region; change C17,
  decision m6 of 2.15); `{line}` is the line of the EARLIEST such heading over all those
  scopes. So a template-wide scope without the option and a region with it (or the reverse)
  can give different pairs, and neither hides the other's.
  Two disjoint regions (two sibling sections, two instances of a repeat heading) never see
  each other.
- Severity error, category `heading`, rule file `src/rules/heading.ts`, phase `target`, step
  `headings` (4.1 step 5). Suppressible (category H, DIR6): `disable-line MDTLE-H103` on the
  later heading, `disable-next-line MDTLE-H103` on the line before it, a `disable` /
  `begin disable` range over it, or `disable-file MDTLE-H103`.
- Emission order: inside step 5, after every other heading finding (after `MDTLE-H004`), except the
  numbering findings `MDTLE-H108` to `MDTLE-H203` (2.15) and the TOC findings `MDTLE-H300` to `MDTLE-H307`
  (2.14), which follow it in that order, each in target line order. Rationale: the finding is about target text, not about one template
  heading, and appending keeps the order of every existing code unchanged.
- JSON and the `heading` member (8.1): the text of the later heading; as for the other
  heading codes, the anchor is internal and is not emitted as `line` (8.1, DIR5); its
  source line (8.1, the text excerpt) is the later heading line, and like every anchor-only
  finding it has no JSON `sourceLine` (8.5).
- The template itself is never linted against itself (1.1): two template headings with one
  text under the template-wide switch are not reported by the template; a complete target
  then fails `MDTLE-H103` (use the per-heading switch on the right subtree, below).

Interplay (one decision per case). Principle: the rule is ADDITIVE. Adding the tag adds
`MDTLE-H103` findings and changes nothing else: no match, no run, no tail, no extra list, no order
list and no other finding is affected. `MDTLE-H103` reads only the extracted target headings,
their lines and the regions. Why: a name is a property of the text, while the other heading
codes are properties of the outline. Keeping them apart keeps each rule one sentence and makes
the tag safe to add to an existing template.

- `[repeat-rules:same-level]` (2.10). A heading repeated BY DESIGN (`### Added` under each
  release) is a duplicate name by the definition above. Decision: the template-wide switch
  reports it (every `### Added` after the first, each naming the first one); it makes no
  exception for repeats, because a name is a name and an exception would need a second
  definition of "duplicate". The scope that avoids the false positives is the PER-HEADING
  switch on the repeat heading itself (`## Release [pattern:"..."] [repeat-rules:same-level]
[unique-headings-names]`): each instance is its own region, so `### Added` once per
  release passes and a second `### Added` inside ONE release is reported (worked example
  3). Known limit, accepted: with that placement two instances with the same text (two
  `## [1.2.0] - 2026-03-01`) are in different regions and are not reported; a tag on the
  parent (`# Changelog`, or the template-wide switch) reports them, and then the groups
  too.
- `[content:subheadings:disallow]` (`MDTLE-H102`) and `[content:subheadings:no-extra]`
  (`MDTLE-H105`). Independent: a heading may get `MDTLE-H102` or `MDTLE-H105` and also `MDTLE-H103` (one says
  "not in the template" or "not at this position", the other "this name is taken"; one fix,
  removing the duplicate, clears both). The listing rule of `MDTLE-H102` still lists a second
  heading with a listed text (2.6 "Listed": "duplicates are not this tag's concern"); this
  tag is the one whose concern they are.
- H1 title. No exception: an H1 is a target heading like any other, so under the
  template-wide switch `# Guide` and a later `## Guide` are duplicates (the `## Guide` is
  reported). On an H1 template heading (file scope) the per-heading region is the section of
  its match, up to the next H1.
- Pattern headings (2.10). The rule compares the stored TARGET texts, never a pattern or a
  LABEL: two instances `## Step 1` and `## step 1` of `[pattern:"{text}"]
[repeat-rules:same-level]` are duplicates in one scope; two template pattern headings with one pattern are `MDTLE-S107`'s concern, not this
  rule's.
- Template-only headings (`[presence:template-only]`). Template headings never take part
  (only target headings are compared), so a template-only heading, which is not in a valid
  target, is unaffected. A target heading with a template-only text (`MDTLE-H003`, set aside, 2.10
  step 1) is still a target heading: it is compared like any other, and may get `MDTLE-H103` too.
- Extra headings (`MDTLE-H106`, grammar.md "Extra"). Decision: independent, both reported. A
  duplicate in the tail of a run stays in the `MDTLE-H106` warning list AND gets the error
  `MDTLE-H103`; `MDTLE-H103` is not one of the errors that take a heading out of that list
  (`MDTLE-H102`, `MDTLE-H104`, `MDTLE-H105`, 2.10 step 4, unchanged). Rationale: those three are outline
  findings about the tail position itself; `MDTLE-H103` is not, and keeping the list unchanged
  is the additive principle above (worked example 3 shows both lines).
- Mismatches (`MDTLE-H006`), `MDTLE-H104` tail headings, missing headings. A mismatch and a tail
  heading are target headings and are compared; a missing template heading has no target
  heading and plays no part.
- Disable directives (4.4). A directive on a heading line is an HTML comment that heading
  extraction drops, so it never changes the compared text. Suppression filters the output
  only (4.1 step 8): a suppressed later duplicate still counts as an occurrence, and the
  first heading of a text stays the first whether or not other findings are suppressed. A
  directive on the FIRST heading removes nothing (the first heading has no `MDTLE-H103`).

`--verify` output (8.3, 8.5):

- The per-heading rule token is `unique-headings-names`, the tag body as written without
  brackets, like every heading token of 8.3 (`content:subheadings:disallow`,
  `repeat-rules:same-level`); it prints LAST in the heading's rules list, after
  `content:subheadings:no-extra`. The token `heading:unique-names` was considered and
  rejected: no 8.3 token differs from its tag body.
- The template-wide switch prints the line `Unique heading names: [unique-headings-names]`
  right after the `Filename:` line (or in its place when the template has none), followed by
  the blank line before the table, as the `Filename:` line is. With the option the line reads
  `Unique heading names: [unique-headings-names:compare-numbering]` (the tag as written, lower
  case), and the per-heading token reads `unique-headings-names:compare-numbering` (the tag
  body, as every 8.3 token; change C16).
- JSON verify: each template gains `uniqueHeadingNames` (boolean, always present, `false`
  without the switch) right after `filenameCase`; additive, `schemaVersion` stays 1. It stays a
  boolean with the option: the option is carried by the text line and the heading token only
  (known gap, 2.15).

Grammar at spec level (these names are normative; `grammar/*.g4` stays normative for the
shape):

- Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT` only: the keyword token
  `UNIQUE_HEADINGS_NAMES : 'unique-headings-names' ;` (case-insensitive by the grammar option,
  like `REPEAT_RULES` and `NO_EXTRA`).
- The plain tag has NO colon and no argument (one optional argument since change C16, below). It is the third exception to `tag` of section 2, after
  the quoted pattern argument and the dashed family: `uniqueNamesTag = "[unique-headings-names]"`.
  Stage 1 still reads it as a bare bracket (`tagBareBracket`); stage 2 accepts that exact name
  (any case) as a known tag, with no tag regex outside `grammar/*.g4`.
- Parser `grammar/MdTemplateParser.g4`:
  - `tagFamily` gains `UNIQUE_HEADINGS_NAMES`.
  - `bodyTagBody` gains the alternative `bodyUniqueNamesTag : UNIQUE_HEADINGS_NAMES ;`.
  - The template-wide line is the parser rule `fmUniqueNamesLine`, an `fmLine` alternative
    like `fmFilenameLine`: `FM_LINE_HASH WS? tagBareBracket WS? NL`, placed before
    `fmCommentLine`. Every standalone `# [word]` line parses there, and only the name
    `unique-headings-names` makes it the switch.
  - `fmUniqueNamesTag` is the `fmTagBody` alternative that keeps the tag inert after a key.
- AST kind `unique-names`, in both regions. After a key it is an inert tag, like the filename
  tag.
- The template-wide switch is `uniqueHeadingNames: boolean` on `Frontmatter` and on the loaded
  document model.
- There is no `TAG_TEXT` keyword: stage 1 keeps the bracket as a bare bracket, and the stage-2
  parse of it decides.
- A standalone `# [unique-headings-names:x]` is malformed (`MDTLE-S102`), like the filename line.
- The option (change C16, N2): lexer keyword `COMPARE_NUMBERING : 'compare-numbering' ;`
  (mode `TAG_STRICT`, case-insensitive). The tag then HAS a colon form, so `uniqueNamesTag =
"[unique-headings-names]" / "[unique-headings-names:compare-numbering]"`. In the body
  `bodyUniqueNamesTag : UNIQUE_HEADINGS_NAMES (COLON COMPARE_NUMBERING)? ;` (no new
  `bodyTagBody` alternative). In the frontmatter the colon form is not a bare bracket, so a
  standalone `# [unique-headings-names:compare-numbering]` parses as `fmFilenameLine` and its
  family decides (as `[frontmatter:optional]`, 2.12); `fmUniqueNamesTag` gets the optional
  argument (inert after a key). The AST kind `unique-names` carries `compareNumbering`; the
  template-wide switch keeps `uniqueHeadingNames: boolean` and gains
  `uniqueHeadingNamesCompareNumbering: boolean` on `Frontmatter` and on the model. A bad
  argument is malformed (`MDTLE-S102`) in both regions. The pins of 2.15 do not move for this
  option (one lexer keyword, no new family, no new alternative).

Worked example 1, the template-wide switch (file `notes/guide.md`). Template
`templates/guide.template.md`:

```text
1  ---
2  # [unique-headings-names]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## Setup
9
10 ## Usage
```

Target:

```text
1  ---
2  title: Setup guide
3  ---
4
5  # Guide
6
7  ## Setup
8
9  ### Steps
10
11 ## Usage
12
13 ### Steps
14
15 ### setup
```

- Positional runs: `# Guide` takes line 5; `## Setup` takes line 7, `## Usage` line 11. The
  template has no H3, so lines 9, 13 and 15 are in no run: free detail, no `MDTLE-H106`.
- Scope: the whole file, headings in file order: `Guide` (5), `Setup` (7), `Steps` (9),
  `Usage` (11), `Steps` (13), `setup` (15). Line 13 folds to `steps`, first seen on line 9:
  `MDTLE-H103`. Line 15 folds to `setup`, first seen on line 7 (another level): `MDTLE-H103`.
- Expected text output (exit 1):

```text
  ✗ notes/guide.md
      error MDTLE-H103 Heading: duplicate heading name 'Steps' (first at line 9)
        13 | ### Steps
      error MDTLE-H103 Heading: duplicate heading name 'setup' (first at line 7)
        15 | ### setup
```

- Variant, H1 title: line 15 reads `### Guide`: `MDTLE-H103` `Heading: duplicate heading name
'Guide' (first at line 5)` on line 15 (the H1 is not exempt).
- Variant, suppression: line 13 reads `### Steps <!-- md-template-lint disable-line MDTLE-H103 -->`.
  The text stays `Steps`; the finding of line 13 is removed (`Suppressed:   1`), the one of
  line 15 stays.
  A fourth heading `### Steps` on line 17 would still name line 9, not line 13.
- Variant, no switch: line 2 removed: no finding, `✓ notes/guide.md`.

Worked example 2, the per-heading switch: a duplicate outside the region is allowed. Template:

```text
1  ---
2  title: "string"
3  ---
4
5  # Guide
6
7  ## Setup
8
9  ## Usage [unique-headings-names]
```

Target `notes/guide.md`:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## Setup
8
9  ### Notes
10
11 ## Usage
12
13 ### Notes
14
15 #### Details
16
17 ### NOTES
```

- `## Usage` takes line 11; its region is lines 11 to 17 (no later heading of level 2 or
  lower): `Usage` (11), `Notes` (13), `Details` (15), `NOTES` (17).
- Line 13 has the text of line 9, but line 9 is outside the region: allowed. Line 17 folds to
  `notes`, first seen in the region on line 13: `MDTLE-H103`, naming line 13 (not line 9).
- Expected text output:

```text
  ✗ notes/guide.md
      error MDTLE-H103 Heading: duplicate heading name 'NOTES' (first at line 13)
        17 | ### NOTES
```

- Variant, the template-wide switch instead (line 2 `# [unique-headings-names]`, tag removed
  from `## Usage`): lines 13 and 17 are both reported, each `(first at line 9)`.
- Variant, the tagged heading is missing: target lines 11 to 17 removed. `## Usage` has no
  match, so no region and no `MDTLE-H103`; only `MDTLE-H001` `Missing required heading: 'Usage'`.
- Variant, template-only: `## Usage [presence:template-only] [unique-headings-names]` gives the
  `--verify` warning `MDTLE-S105` `Heading 'Usage': tag [unique-headings-names] has no effect (the
heading is [presence:template-only])`, and no `MDTLE-H103` in a lint run.

Worked example 3, a repeat heading (file `CHANGELOG.md`; `MDTLE-H103` next to `MDTLE-H106`).
Template:

```text
1  ---
2  version: "string"
3  ---
4
5  # Changelog
6
7  ## Release [pattern:"[{semver}] - {date}"] [repeat-rules:same-level] [unique-headings-names]
8
9  ### Added [presence:optional]
10
11 ### Fixed [presence:optional]
```

Target:

```text
1  ---
2  version: 1.2.0
3  ---
4
5  # Changelog
6
7  ## [1.2.0] - 2026-03-01
8
9  ### Added
10
11 ### Fixed
12
13 ## [1.1.0] - 2026-02-01
14
15 ### Added
16
17 ### Added
```

- Level 2: the repeat takes lines 7 and 13 (`n` 2). Regions: instance line 7 (lines 7 to 12)
  and instance line 13 (lines 13 to 17), disjoint.
- Instance 7: `### Added` takes line 9, `### Fixed` line 11; no duplicate in lines 7 to 12.
- Instance 13: `### Added` takes line 15; `### Fixed` (optional) does not match line 17 and
  takes nothing; line 17 is in the tail: the warning `MDTLE-H106`. In the region, line 17 folds
  to `added`, first seen on line 15: `MDTLE-H103`. Line 15 against line 9: other region, allowed.
- Expected text output (errors, then warnings, 4.1):

```text
  ✗ CHANGELOG.md
      error MDTLE-H103 Heading: duplicate heading name 'Added' (first at line 15)
        17 | ### Added
      warn  MDTLE-H106 Heading: Section '[1.1.0] - 2026-02-01': 1 extra heading(s) at level H3 after the template headings: ['Added']
        17 | ### Added
```

- Variant, the template-wide switch instead (line 2 `# [unique-headings-names]` before
  `version:`, tag removed from line 7): every repeated group is a duplicate: line 15
  `(first at line 9)` and line 17 `(first at line 9)`, plus the same `MDTLE-H106`. This is the
  false positive the per-heading placement avoids.
- Variant, no-extra: line 7 also carries `[content:subheadings:no-extra]`. Line 17 gets
  `MDTLE-H105` (which replaces its `MDTLE-H106`, 2.6) AND `MDTLE-H103`; two errors, `MDTLE-H105` first
  (`MDTLE-H103` comes after every other heading finding; the TOC findings of 2.14 follow it).
- Variant, a duplicate release: line 13 reads `## [1.2.0] - 2026-03-01`. Both instances are
  still taken, each its own region: no `MDTLE-H103` for line 13 (known limit above); with the
  template-wide switch line 13 is reported `(first at line 7)`.

Worked example 4, the option `compare-numbering` (change C16; file `notes/guide.md`; the
numbers are text of the template, as 2.15 says). Template `templates/guide.template.md`:

```text
1  ---
2  # [unique-headings-names:compare-numbering]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Notes
9
10 ## 2. Notes
```

Target (the same outline):

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## 1. Notes
8
9  ## 2. Notes
```

- Scope: the whole file. Keys: `Guide`, `notes` (line 7, prefix `1.` removed), `notes` (line 9,
  prefix `2.` removed). Line 9 repeats the key of line 7: `MDTLE-H103`, with the stored text.

```text
  ✗ notes/guide.md
      error MDTLE-H103 Heading: duplicate heading name '2. Notes' (first at line 7)
        9 | ## 2. Notes
```

- Variant, no option (template line 2 `# [unique-headings-names]`): the stored texts `1. Notes` and
  `2. Notes` differ, no finding (the default, unchanged).
- Variant, no numbering line: the template of this example has none, so the option works with or
  without `[numbering:...]`.
- Variant, line 9 reads `## Notes`: the key `notes` again, `MDTLE-H103` `duplicate heading name
'Notes' (first at line 7)`. Variant, line 9 reads `## 2)Notes`: BAD prefix, the key is the
  whole text `2)notes`: no finding.

Fixtures (pair fixtures `tests/fixtures/pairs/MDTLE-H103/<case>/template.md` and `target.md`,
template fixtures under `tests/fixtures/templates/MDTLE-S105/`, test
`tests/target/heading/MDTLE-H103-heading-unique-names.test.ts`; written by another author than the
rule, AGENTS.md "Independent tests"):

- `fail-template-wide-duplicate-at-another-level` (worked example 1);
- `fail-template-wide-case-insensitive-duplicate` (`Notes` and `NOTES`, `Étape` and `ÉTAPE`);
- `fail-template-wide-h1-title-repeated-as-h2` (H1 variant of worked example 1);
- `fail-three-duplicates-give-two-findings-naming-the-first`;
- `fail-per-heading-duplicate-inside-the-region` (worked example 2);
- `fail-per-heading-region-includes-the-tagged-heading` (a child with the text of M);
- `fail-repeat-instance-duplicate-group` (worked example 3, with its `MDTLE-H106`);
- `fail-template-wide-reports-repeated-groups` (template-wide variant of worked example 3);
- `fail-duplicate-also-gets-mdtle-h105-under-no-extra` (no-extra variant of worked example 3);
- `fail-duplicate-also-gets-mdtle-h102-under-disallow`;
- `fail-pattern-instances-with-the-same-text`;
- `fail-nested-tagged-regions-give-one-finding-naming-the-outermost-first`;
- `pass-per-heading-duplicate-outside-the-region-is-allowed`;
- `pass-repeat-instances-each-their-own-region` (worked example 3 without line 17);
- `pass-no-switch-duplicates-allowed`;
- `pass-differs-after-folding` (`Straße` and `STRASSE`, `Notes` and `Notes:`);
- `pass-heading-in-fenced-code-is-not-compared`;
- `pass-absent-optional-tagged-heading-has-no-effect`;
- `pass-template-only-tagged-heading-has-no-effect`;
- `pass-tag-on-a-key-line-is-inert`;
- `pass-disable-line-on-the-later-duplicate` (and one each for `disable-next-line`,
  `begin disable` / `end disable` and `disable-file`);
- template fixture
  `tests/fixtures/templates/MDTLE-S105/fail-template-only-with-unique-headings-names.md`;
- option `compare-numbering` (change C16; pair fixtures under `tests/fixtures/pairs/MDTLE-H103/`,
  template fixtures under `tests/fixtures/templates/MDTLE-S102/`, listed with the numbering tests in
  2.15): `fail-compare-numbering-heading-numbers-differ` (worked example 4),
  `fail-compare-numbering-bare-text-equals-unnumbered-heading` (`1. Notes` and `Notes`),
  `fail-compare-numbering-frontmatter-line-with-numbering-line`, `fail-compare-numbering-without-numbering-line`,
  `fail-compare-numbering-region-only` (the option on a heading, a duplicate outside the region
  is allowed), `pass-without-option-numbers-make-names-differ` (the default, unchanged),
  `pass-compare-numbering-bad-prefix-keeps-whole-text` (`1)Notes` and `Notes`),
  `pass-compare-numbering-different-bare-text`; templates `fail-unique-names-unknown-option`,
  `fail-unique-names-option-with-extra-argument`,
  `pass-unique-names-compare-numbering-heading` and `-frontmatter`.

Why this design:

- One tag in two places answers both needs: a document whose headings must all differ
  (template-wide, one line in the frontmatter, the place of the other template-wide tag), and
  a section whose subtree must not repeat itself while the outline repeats it by design
  (per-heading, the instances of a repeat heading).
- Case-insensitive, because `Notes` and `NOTES` read as one name to a reader and to most
  anchor generators.
- One finding per later heading, on its own line, because each later heading is a separate
  fix and a separate suppression. Naming the first line tells which heading to keep.
- Error, not warning, because the author opted in.
- The code `MDTLE-H103` was reserved for this rule (4.2). Its row is in 4.3, and it is listed in
  DIR6.

### 2.12 Optional frontmatter (`[frontmatter:optional]`)

One opt-in template tag, written as a standalone comment line in the template frontmatter,
lets a target omit its frontmatter block (ADR 0015, change C14). Why: a file such as a
`README.md` or a `TODO.md` usually has no frontmatter, and could not be linted for its name,
headings and content. Every other rule is unchanged by it. The rule `MDTLE-S301` reports a copy of
the tag that has no effect. Its fixtures are listed below.

The switch is `# [frontmatter:optional]`: a comment line of the template frontmatter block that
holds only this tag, in the placement family of the filename comment (2.5) and of
`# [unique-headings-names]` (2.11). It binds to no key. It may sit anywhere in the block, before
or after the keys and the other comments. Written on several lines, the first line is the
switch and every later line is `MDTLE-S301`. Keywords are case-insensitive (section 2), so
`# [FRONTMATTER:OPTIONAL]` is the same switch.

The comment on the opening delimiter (`--- # [frontmatter:optional]`) is NOT accepted. Only
spaces or tabs may follow the dashes of an opening delimiter (1.1), so such a line is body
text, the template has no frontmatter block and is `MDTLE-S001`. Accepting it would change what
opens frontmatter, in templates and in targets, and would not be additive (ADR 0015).

Placement cases (one answer per case):

| Written as                                                                   | Where                             | Result                                                                                                                                                                              |
| ---------------------------------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `# [frontmatter:optional]` alone on a line                                   | template frontmatter              | the switch (the first such line)                                                                                                                                                    |
| a second or later `# [frontmatter:optional]` alone on a line                 | template frontmatter              | the first line stays effective; the later line gives `MDTLE-S301` `Comment line {line}: tag [frontmatter:optional] has no effect (already set on line {first})`, one per later line |
| `title: "x" # [frontmatter:optional]`                                        | template frontmatter key line     | inert; `MDTLE-S301` `Field 'title': tag [frontmatter:optional] has no effect (it must be alone on its comment line)`                                                                |
| `# note [frontmatter:optional]` (other text or tags on the line)             | template frontmatter comment line | inert; `MDTLE-S301` `Comment line {line}: tag [frontmatter:optional] has no effect (it must be alone on its comment line)`                                                          |
| `## Notes [frontmatter:optional]`                                            | template BODY, a heading          | inert; `MDTLE-S103` `Heading 'Notes [frontmatter:optional]': tag [frontmatter:optional] is not valid in a heading` (the tag is frontmatter-only, 2.7)                               |
| `# [frontmatter:optional:x]`, `# [frontmatter:required]` alone on a line     | template frontmatter              | malformed; `MDTLE-S102` `Filename comment: malformed tag {tag}` (the message of the standalone line, as `# [filename:case:bogus]`); no switch                                       |
| `# [frontmater:optional]` (typo)                                             | template frontmatter              | unknown tag; `MDTLE-S100` `Comment line {line}: unknown tag {tag}` (2.1); no switch                                                                                                 |
| any form                                                                     | a target file                     | inert (tags in a target are inert, 2.7); a target never carries the switch, and no `MDTLE-S301` is reported for it                                                                  |
| the tag, in a template without a frontmatter block (for example in its body) | template                          | the tag cannot be written: the template is broken, `MDTLE-S001` (the loader of a template never takes the option below)                                                             |

Behaviour matrix (the target, for a template that carries the switch unless said otherwise):

| Target                                              | Result                                                                                                                                                                                                                                                                                |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| no frontmatter block                                | No `MDTLE-S001`. No field rule runs (4.1 step 3): no `MDTLE-P001` even for a required field, and no `MDTLE-N002`. No unknown key is found (`MDTLE-P002`, nothing to find). Filename case (`MDTLE-N001`), heading and content rules and body disable directives run as for any target. |
| frontmatter block                                   | Checked exactly as without the switch (the template fields, 4.1 step 3, and the unknown keys, step 4).                                                                                                                                                                                |
| frontmatter block, YAML invalid or not a mapping    | `MDTLE-S002` or `MDTLE-S003`, as without the switch.                                                                                                                                                                                                                                  |
| `---` opened and never closed                       | `MDTLE-S001`, as without the switch: a half-written block is an authoring error, not an absent block.                                                                                                                                                                                 |
| empty file, or a body without the template headings | Every required template heading is `MDTLE-H001`, one per heading (a body-only target is a target like any other).                                                                                                                                                                     |
| no frontmatter block, template WITHOUT the switch   | `MDTLE-S001` `Parse error: File must have YAML frontmatter (---...---)`, as today.                                                                                                                                                                                                    |

Engine contract (the code is the detail; this is the part that is stable):

- The loader of a parsed text takes an optional parameter:
  `loadDocument(text, options?: { frontmatterOptional?: boolean })`
  (`src/engine/load.ts`, exported by `src/index.ts`). Without the option, or with `false`, it
  behaves as before: no frontmatter block is `frontmatter-missing` (`MDTLE-S001`). With the option
  and no frontmatter block that is not unclosed, it returns a body-only model: no fields, no
  filename tag, the sections and the findings and directives of the body.
- Only the target path passes the option, from the flag of the parsed template
  (`lintTarget`, `src/engine/pipeline.ts`). The template path (`checkTemplate`) and the file
  loader never pass it, so a template without a frontmatter block stays broken (`MDTLE-S001`).
- In the target steps of 4.1, step 3 (the template fields) is skipped when the target has no
  frontmatter block; it is reachable only through the option above. Steps 2, 4 (silent: the
  target has no keys), 5, 6, 7 and 8 run as for any target.
- The switch is `frontmatterOptional: boolean` on the template `Frontmatter` and on the loaded
  document model (true when a well-formed standalone line exists; false in a body-only target
  model). It is printed by `--verify` (8.3, 8.5).

`--verify` output (8.3, 8.5):

- The template-wide switch prints the line `Frontmatter: [frontmatter:optional]` right after
  `Unique heading names:` (or after `Filename:`, or first when neither is printed), followed by
  the one blank line before the table, as the other two lines are.
- The warning section `Conflicting frontmatter tags:` lists the `MDTLE-S301` findings with line and
  column and the template excerpt, after `Date fields without format:` and before the error
  sections (`src/cli/verify-report.ts`).
- JSON verify: each template gains `frontmatterOptional` (boolean, always present, `false`
  without the switch) right after `uniqueHeadingNames`; additive, `schemaVersion` stays 1.

Grammar at spec level (these names are normative; `grammar/*.g4` stays normative for the
shape):

- Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT` only: the keyword token
  `FRONTMATTER : 'frontmatter' ;` (case-insensitive by the grammar option, like
  `REPEAT_RULES`). The word `optional` is the existing token `OPTIONAL`.
- The tag has the shape of section 2: `frontmatterTag = "[frontmatter:optional]"`.
- Parser `grammar/MdTemplateParser.g4`:
  - `tagFamily` gains `FRONTMATTER`.
  - `fmTagBody` gains the alternative `fmFrontmatterTag : FRONTMATTER COLON OPTIONAL ;`.
  - There is NO new `fmLine` alternative: a standalone `# [frontmatter:optional]` already
    parses as `fmFilenameLine` (`FM_LINE_HASH WS? tagCandidate WS? NL`), and the family of the
    candidate decides what the line is (the filename switch, or this switch).
  - `bodyTagBody` has no alternative for it: in a heading the tag is the wrong region
    (`MDTLE-S103`).
- AST kind `frontmatter-optional`, frontmatter only (`FRONTMATTER_KIND_SET`); after a key it is
  an inert tag, like the filename tag. The visitor is `src/tags/visitors/frontmatter.ts`.
- The switch is `frontmatterOptional: boolean` on `Frontmatter` and on the loaded document
  model; `Frontmatter.optionalTags` holds every well-formed copy of the tag (placement
  `alone`, `key` or `mixed`, with its position) for `MDTLE-S301`.
- A standalone `# [frontmatter:optional:x]` is malformed (`MDTLE-S102`), like the filename line.

Worked example 1, a target without frontmatter (file `notes/guide.md`, a pair of the config
with `include: notes/*.md`). Template:

```text
1  ---
2  # [frontmatter:optional]
3  title: "string" # [presence:required]
4  ---
5
6  # Guide
7
8  ## Context
9
10 ## Usage
```

Target:

```text
1  # Guide
2
3  ## Usage
4
5  Run the tool.
```

- No frontmatter block: no `MDTLE-S001`, and the required `title` is not checked (no `MDTLE-P001`).
- Headings: `# Guide` and `## Usage` match; `## Context` has no match.
- Expected text output (exit 1):

```text
  FAIL notes/guide.md
      error MDTLE-H001 Heading: Missing required heading: 'Context'
```

- Variant, the target adds `Context`: `## Context` between lines 1 and 3 gives no finding at
  all: `PASS notes/guide.md`.
- Variant, the target has a block without `title` (`---`, `author: x`, `---` before line 1):
  checked as without the switch, `MDTLE-P001` `Field 'title': required but empty or missing`.
- Variant, no switch: template line 2 removed: the target gets `MDTLE-S001` with the text `Parse error: File must have YAML frontmatter (---...---)` and no other diagnostic.
- Variant, empty target: `MDTLE-H001` for `Guide`, `Context` and `Usage` (a body-only target is
  a target like any other; this is intended).
- Variant, template line 2 written as `title: "string" # [frontmatter:optional]` instead:
  the tag is inert after a key, so the switch is not set and the target is `MDTLE-S001`; `--verify` prints the `MDTLE-S301` warning `Field 'title': tag [frontmatter:optional] has no effect (it must be alone on its comment line)`.

Fixtures (template fixtures under `tests/fixtures/templates/<code>/`, test
`tests/syntax/syntax/MDTLE-S301-frontmatter-tag-conflict.test.ts`; pair fixtures
`tests/fixtures/optional-frontmatter/<case>/template.md` and `target.md`, test
`tests/unit/engine/optional-frontmatter.test.ts`; CLI fixtures
`tests/fixtures/cli/schema-pass-frontmatter-optional` and
`schema-fail-frontmatter-tag-conflict`):

- `MDTLE-S301`: `pass-single-standalone-line`, `pass-standalone-line-after-other-comments`,
  `pass-tag-uppercase`, `fail-duplicate-standalone-line`, `fail-tag-after-key`,
  `fail-tag-on-mixed-comment-line`, `fail-three-lines-two-findings`;
- other codes: `MDTLE-S102/fail-frontmatter-optional-with-argument`,
  `MDTLE-S103/fail-frontmatter-optional-in-heading`, `MDTLE-S100/fail-frontmatter-optional-typo`,
  `MDTLE-S001/fail-template-without-frontmatter-with-optional-tag-in-body`;
- pairs: `pass-target-without-frontmatter`, `pass-target-with-frontmatter`,
  `pass-body-directive-without-frontmatter`, `fail-target-with-frontmatter-missing-required-field`,
  `fail-target-with-invalid-frontmatter-value`, `fail-target-without-frontmatter-heading-missing`,
  `fail-target-without-frontmatter-content-rule`,
  `fail-target-without-frontmatter-filename-case`, `fail-unclosed-frontmatter`,
  `fail-invalid-yaml-frontmatter`, `fail-untagged-template-target-without-frontmatter`,
  `fail-empty-target`.

Why this design:

- A standalone comment line is the one placement that is additive: it parses as a line that
  already exists (`fmFilenameLine`), so a template without the tag, and every target, keep
  their findings.
- Skipping the template fields, not only the missing values, is required: an empty field map
  would still give `MDTLE-P001` for each required field.
- The filename check (`MDTLE-N001`) still runs, because it reads the file name, not the
  frontmatter. `MDTLE-N002` (`[value:filename]`) is a field rule and does not run.
- An unclosed `---` keeps `MDTLE-S001`: the author started a block.
- The warning `MDTLE-S301` exists because a misplaced switch would otherwise silently do nothing.

### 2.13 List-item and inline-link reader

Specified by phase I1 (ADR 0017), implemented by phase I2 (grammar and parser), tested by
phase I3, revised by phase I4. It is the reader that the `[toc]` tag (check and generator) reads
its input from: the items of an existing Markdown list, their nesting and one inline link per
item. Heading numbering reads headings, not lists, and does not use it. It is not a tag, has
no template syntax, and reports nothing. Its rules are written in `grammar/*.g4` like every
other read of a Markdown file (section 2, ADR 0002); no list or link regex lives anywhere else.

It is a LENIENT SYNTACTIC reader, not a validity oracle: it says what a line looks like, not
whether the list is a correct table of contents. Link text accepts anything except `[`, `]`,
`\` and `` ` `` outside escapes and code spans, and the anchor is not checked against any
slug. A consumer compares what it reads with what it regenerates: text, anchor, marker kind,
ordinal and indentation columns (`indent`). It must not rely on `depth` versus heading level:
`depth` is relative to the items above, not to a heading level.

What the reader READS, exactly:

- Bullet items: a marker `-`, `*` or `+`.
- Ordered items: a marker of one to nine digits followed by `.` (`1.`, `12.`, `007.`).
- Nesting by indentation, relative (no fixed unit): see "Nesting" below.
- One inline link per item, of the form `[text](#anchor)` and nothing else on the item line
  (see "Item content").

What the reader does NOT read (fail closed). Each of these is read as a NOT-LINK item (a
node with a reason, never an error), or is not an item at all:

- reference links `[text][ref]` and `[text][]` (reason `reference-link`; a shortcut `[text]`
  alone is `no-link`);
- HTML anchors `<a ...>` (`html-anchor`);
- image links `![alt](...)` (`image`);
- several links in one item (`multiple-links`);
- a well-formed link whose target does not start with `#`, such as `(https://x.test)` or
  `(a.md)` (`external-target`);
- text before or after the link, including emphasis around it (`surrounding-text`);
- a task-list box `[ ]`, `[x]` or `[X]` at the start of the item, with or without a link after
  it (`task-box`; it wins over `no-link`, so a lone `- [x]` is `task-box`);
- a link with a title `(#a "t")`, an angle-bracket target `(<#a>)`, a leading space
  `( #a)`, an empty target `()`, an unclosed `(` in the target `(#a(b)`, or any other link
  shape outside the form above (`unsupported-link`). An empty anchor `(#)` is read: it is a
  LINK with anchor `""` (the extension writes it for a heading whose slug is empty, such as
  `## 🚀`). Balanced parentheses in the target are read (`(#foo-(bar))`, anchor `foo-(bar)`),
  as in CommonMark;
- an item with no link: its `raw` is empty (`- ` with a trailing space) or holds no `](`
  (`no-link`). An empty link text is not this case: `[](#a)` is a LINK node with empty
  `text`;
- an item that continues on the next line (`multi-line`);
- markers other than the four forms above (`N)` and ten or more digits are plain text, not
  items);
- items inside a fenced code block (2.6) and lines of a block quote (`>`): not read at all.

The input is the body of a file (frontmatter excluded) after the normalization of 1.1: LF
only, no BOM. A CRLF file and its LF copy give the same result; `raw` never holds a CR.
Lines are numbered as the engine numbers them (1-based file lines).

#### Line classes

Outside a fence, a body line has exactly one class, the first that holds:

1. FENCE: an opening or closing fence of 2.6 (up to three leading spaces, three or more
   backticks or tildes; the closing rule of 2.6 applies). Lines between them are not read; an
   unclosed fence runs to the end of the file.
2. BLANK: only spaces and tabs.
3. HEADING: the heading line pattern of 2.6.
4. THEMATIC BREAK: up to three columns of indentation, then three or more of one of `-`, `*`,
   `_`, with only spaces and tabs between them and after them (`---`, `* * *`).
5. QUOTE: up to three columns of indentation, then `>`.
6. COMMENT: up to three columns of indentation, then `<!--`.
7. ITEM: indentation (spaces and tabs), a marker (above), then one or more spaces or tabs,
   then the rest of the line (possibly empty). A marker not followed by a space or tab
   (`-`, `-x`, `1.x`) is not an item.
8. TEXT: any other non-blank line.

Indentation is measured in columns: a space is one column, a tab advances to the next
multiple of four.

Known limits:

- As for headings in 2.6 ("`#` lines inside a multi-line HTML comment still count"): COMMENT is
  only a line that starts with `<!--`. The reader does not track where a multi-line comment
  ends, nor raw HTML blocks, so each later line of such a comment or block is classified by its
  own shape, and an item on it is read as an item. A commented-out list is read as a list; a
  consumer treats its list selection as fail-open for that case (it may pick such a block).
- Setext headings (a text line underlined with `===` or `---`) are not headings in this tool:
  a HEADING line (class 3) is a `#` line only (grammar.md "Heading extraction rules"), so the
  underline is a THEMATIC BREAK or TEXT line here. The extension lists them in its TOC; the TOC
  epic (E2) documents the difference.
- A backslash escape pairs with the next character before code spans are paired, so a code
  span whose text ends with a backslash (`` `a\` ``) is cut: the closing backtick is read as
  escaped. CommonMark has no escapes inside code spans. The opening run then is a literal (or
  pairs with a later run of the same length), so the item can read differently from
  CommonMark when a `[` or `]` follows. The extension does not write that shape.

#### List blocks

A list block is the run of lines read as one list. The reader's result for a file is the
sequence of its list blocks in line order.

- A block starts at an ITEM line with at most three columns of indentation when no block is
  open. (An ITEM-shaped line with four or more columns of indentation outside a block is
  TEXT.)
- While a block is open, the next line decides:
  - ITEM that would be top-level (depth 0, see "Nesting") and whose marker kind differs from
    the first item of the block: the block closes and this item starts a new block. The four
    marker kinds are `-`, `*`, `+` and ordered (`N.`); each bullet character is its own kind
    (CommonMark). An item with another marker at depth 1 or more stays a child in the block;
  - any other ITEM, at any indentation: it joins the block, also after BLANK lines (a loose
    list is one block; an item after a BLANK line passes the same marker rule first);
  - TEXT directly after an ITEM or after a continuation line (no BLANK between): a
    continuation line. It joins the block; the item it continues becomes NOT-LINK with reason
    `multi-line`, and that item's `endLine` is this line;
  - BLANK: the block stays open, pending;
  - anything else (a FENCE, HEADING, THEMATIC BREAK, QUOTE or COMMENT line; or a TEXT line
    after a BLANK): the block closes.
- The end of the file closes the block.
- `endLine` of a block is the line of its last ITEM or continuation line; trailing BLANK
  lines are not part of it. So the list ends at the first BLANK line followed by anything that
  is not an ITEM, and at the first heading, fence, thematic break, quote or comment line.
- One known deviation from CommonMark, kept on purpose to stay small and consistent with the
  list shape that Markdown All in One writes: a TEXT line, even an indented paragraph, after a
  BLANK line ends the block instead of belonging to the last item.
- A block is the unit a consumer rewrites: a `--fix-toc` style generator replaces only the
  lines `startLine` to `endLine` of one block, so a marker change splits what it replaces.

List selection. The reader does not know which block is a table of contents. A consumer picks
the first block that starts after the target heading and before the next heading; a HEADING
line always ends a block (class 3), so no block spans two sections.

Cost. `readListBlocks` lexes and parses again, on each call, the body lines that are not in a
fence or a heading (fence and heading lines come from stage 1). A consumer calls it lazily
(only for a target whose template has a `[toc]` tag) and walks `parent` iteratively, not
recursively: `depth` can be as large as the number of lines.

#### Nesting

Each block keeps a stack of open items. For a new item with indentation `w` (in columns):

1. Pop the stack while its top has an indentation greater than `w`.
2. If the stack is now empty: the item is at depth 0, parent none. (An item less indented
   than the first item of the block is a top-level item; there is no finding.)
3. Else if the top has indentation equal to `w`: a sibling. Pop it; the parent is the new
   top (or none); the depth is the stack size after the pop.
4. Else (the top is less indented): a child of the top; depth is the stack size.
5. Push the item.

No fixed indentation unit is assumed: 2 spaces, 3 spaces, 4 spaces, or one tab per level all
read the same, and one extra space makes a child. Spaces and tabs mix by columns.

#### Item content

`raw` is the text after the marker and the run of spaces or tabs that follows it, with
trailing spaces and tabs removed, from the first line of the item only. The item is a LINK
node only when `raw` is exactly one link:

```text
link       = "[" linkText "](#" anchor ")"
linkText   = (escape | codeSpan | linkChar)*     ; may be empty
escape     = "\" (any character)                  ; opaque, kept as written
codeSpan   = a backtick run, text, the next backtick run of the same length (same line);
             opaque, may contain "[" and "]"; an unmatched backtick run is a literal
             part of linkText (the one exception to linkChar)
linkChar   = any character except "[", "]", "\" and "`"
anchor     = (anchorChar | "(" anchor ")")*        ; stored without the "#"; may be empty
anchorChar = any character except space, tab, "(", ")", "<", ">" and "\"
```

Parentheses in the anchor must be balanced (CommonMark): the target ends at the first `)`
that closes no `(` of the target. The extension's `vscode` and `azureDevops` slug modes keep
`( ) ! ' * ~` unescaped, so anchors such as `foo-(bar)` occur. An unclosed `(` makes no plain
link (`unsupported-link`); an extra `)` ends the link early, and the rest is text
(`surrounding-text`), as in CommonMark.

`text` and `anchor` are stored as written: escapes and code spans are kept in `text`, the
anchor is neither percent-decoded nor case-folded. Anything else is a NOT-LINK item. Two
terms: a PLAIN LINK is `[linkText](target)` with `linkText` as in the grammar above and
`target` one or more characters, none of them a space, tab, `<`, `>` or `\`, its parentheses
balanced as above; "outside code spans and escapes" means the scan skips escapes and code
spans. The reason is the first of these that holds, in this order:

1. `multi-line`: the item has a continuation line (List blocks).
2. `unreadable`: the reader grammar reported a syntax error on the item line. The grammar
   accepts every line, so this means a grammar bug; the reader fails closed instead of reading
   a recovered tree (`raw` is still the text of the line as defined above).
3. `task-box`: `raw` starts with `[ ]`, `[x]` or `[X]` followed by a space, a tab or the end of
   `raw` (so `[x](#a)` is not a task box: it is a link with text `x`).
4. `html-anchor`: outside code spans and escapes, `<a` followed by a space, tab or `>` (any
   case).
5. `image`: outside code spans and escapes, `![`.
6. `reference-link`: outside code spans and escapes, `]` directly followed by `[`.
7. `multiple-links`: two or more `](` outside code spans and escapes.
8. `external-target`: `raw` is exactly one plain link and its target does not start with `#`.
9. `surrounding-text`: `raw` contains one plain link and other text before or after it.
10. `unsupported-link`: `raw` contains `](` and none of the above holds (a title, `<...>`, a
    leading space, an empty target, an unclosed `(` in the target, an unbalanced bracket).
11. `no-link`: everything else.

A `raw` that is exactly one plain link whose target starts with `#` (the target `#` alone
included: empty anchor), on a line read without a syntax error, is the LINK case, so the
rules above (from reason 3) never see it. The reason is information for the message of a
later finding; a consumer branches on LINK or NOT-LINK, never on the reason.

#### Shape of the result

```text
ListBlock
  startLine: number        1-based line of the first item
  endLine: number          1-based line of the last item or continuation line
  items: ListItem[]        flat, in line order

ListItem                   (LinkItem | NotLinkItem)
  line: number             1-based line of the marker
  endLine: number          line, or the last continuation line
  column: number           1-based column of the marker (a tab counts as one)
  marker: "-" | "*" | "+" | "."
  ordinal: number | null   N for an ordered item ("." marker), else null
  indent: number           columns, tabs to the next multiple of four
  depth: number            0 for a top-level item
  parent: number | null    index of the parent in items, null at depth 0
  raw: string              as defined above, never holds a CR
  kind: "link" | "not-link"

LinkItem     (kind "link")      text: string, anchor: string (may be empty)
NotLinkItem  (kind "not-link")  reason: "multi-line" | "unreadable" | "task-box"
                                      | "html-anchor" | "image"
                                      | "reference-link" | "multiple-links"
                                      | "external-target" | "surrounding-text"
                                      | "unsupported-link" | "no-link"
```

Module and member names are the choice of phase I2; this shape is the contract. The reader
never throws: any input gives a (possibly empty) sequence of blocks. It does not know which
list is a table of contents; a consumer picks a block by its position relative to headings
("List selection" above; the TOC rules of phase T1 say the rest).

Worked example, two-space nesting with a dedent to an in-between column:

<!-- prettier-ignore -->
```markdown
- [A](#a)
  - [B](#b)
      - [C](#c)
  - [D](#d)
- [E](#e)
```

One block, lines 1 to 5. Items: A (indent 0, depth 0), B (indent 2, depth 1, parent A), C
(indent 6, depth 2, parent B), D (indent 2, depth 1, parent A: C is popped, B is the equal
sibling), E (indent 0, depth 0). With a tab before B and D instead of two spaces, the depths
are the same. The line `1. [A](#a)` is an ordered item, marker `.`, ordinal 1.

Marker change: in `- [A](#a)`, `* [B](#b)`, `1. [C](#c)` (three lines, no indentation) each
line starts its own block. In `- [A](#a)`, `  1. [B](#b)`, `- [C](#c)` the ordered item is a
child of A, and the three items form one block.

Item lines and their result (each line is the whole item):

| Item line                       | Result                       |
| ------------------------------- | ---------------------------- |
| `- [A](#a)`                     | link, text `A`, anchor `a`   |
| `+ [A \[x\]](#a)`               | link, text `A \[x\]`         |
| `- [A][r]`                      | not-link, `reference-link`   |
| `- <a href="#a">A</a>`          | not-link, `html-anchor`      |
| `- ![A](#a)`                    | not-link, `image`            |
| `- [A](#a) [B](#b)`             | not-link, `multiple-links`   |
| `- [A](https://x.test)`         | not-link, `external-target`  |
| `- see [A](#a)`                 | not-link, `surrounding-text` |
| `- **[A](#a)**`                 | not-link, `surrounding-text` |
| `- [ ] [A](#a)`                 | not-link, `task-box`         |
| `- [A](#a "title")`             | not-link, `unsupported-link` |
| `- [A](<#a>)`                   | not-link, `unsupported-link` |
| `- [A](#)`                      | link, text `A`, anchor empty |
| `- [A](#foo-(bar))`             | link, anchor `foo-(bar)`     |
| `- [A](#a(b)`                   | not-link, `unsupported-link` |
| `- [A](#a)b)`                   | not-link, `surrounding-text` |
| `- [A]( #a)`                    | not-link, `unsupported-link` |
| `- [A](a.md)`                   | not-link, `external-target`  |
| `- [x]` and `- [ ]`             | not-link, `task-box`         |
| `- [ ] [x]`                     | not-link, `task-box`         |
| `- [A](#a) [x]`                 | not-link, `surrounding-text` |
| `- done [x]`                    | not-link, `no-link`          |
| `- [x](#a)`                     | link, text `x`, anchor `a`   |
| `- [](#a)`                      | link, text empty, anchor `a` |
| `- A` and `- ` (trailing space) | not-link, `no-link`          |
| `- [A](#a)` then `more`         | not-link, `multi-line`       |
| `1) [A](#a)`                    | not an item (TEXT)           |

Diagnostics and codes. The reader emits no diagnostic and allocates no rule code. The
findings built on it (a list item that is not a link, an empty list, and so on) get their
codes in phase T1 (`MDTLE-H300` to `MDTLE-H399`, TOC).

The stage-1 lexer and this reader. The stage-1 body rule `B_LIST` (fragment `F_LIST`, AST
kind `list-item`) lexes a whole line as `BODY_LIST_ITEM` when it has any indentation, a marker
`-`, `*`, `+` or one to nine digits and `.` (fragment `F_DIGIT9`), one or more spaces or tabs,
and the rest of the line. The rule `B_BREAK` (fragment `F_BREAK`, token `BODY_BREAK`, AST kind
`text`) comes first, so a thematic break of line class 4 (`* * *`, `- - -`, indented up to
three columns) is not a list line; a deeper `    - - -` is a list line, and an ITEM with raw
`- -` here. The reader's LIST_* modes use the same two fragments for the marker digits and the
break, so stage 1 and the reader agree on these lines. A `1)` line and a line with ten or more
digits before the `.` are TEXT in both. The nine-digit limit is a rule of this reader; it
matches CommonMark's limit of nine digits. The limit of three columns for the first item of a
block is a rule of the reader, not of the lexer. A last line with no final LF is read: the
parser adds the missing final LF before lexing (the input contract of the lexer is that the
text ends with LF).

`[content:list]` (`MDTLE-C301`, section 2.6 next-block tag comments, `src/tags/line-kind.ts` `isListItem`)
keeps its own definition and does not use this reader: it accepts `N)` and any number of
decimal digits, needs no link and no list structure, and counts any line of the section body.
That differs from this section on purpose. The reader does not touch `MDTLE-C301` or `isListItem`.

Rationale. Narrow on purpose: the extension writes exactly this shape, so a check and a
generator need nothing more, and a list the tool cannot read with confidence must show up as
a finding later, not as a pass or a crash. A flat item list with depth and parent is the
smallest result from which the TOC check (order, relative nesting, one link per entry) can be
computed.

### 2.14 TOC (`[toc]`)

One opt-in tag, written on a template heading, makes the target section that heading matches a
TABLE OF CONTENTS (TOC): a nested list of links to the headings of the file (ADR 0018, change
C15). The tool CHECKS that list (eight findings, `MDTLE-H300` to `MDTLE-H307`) and can WRITE it
(`--fix-toc`, 7.1). Both read one list builder, and the list it builds is the list that the VS
Code extension Markdown All in One 3.6.3 ("the extension") writes for the same headings, so a
list written by either tool passes the check of the other, when the `toc:` block (6.3) holds
the settings of the extension. Every other rule is unchanged by the tag. The list is read with
the reader of 2.13.

Status: specified by phase T1 (docs only), implemented by T2 (grammar), T3 (engine), T4
(rules and fixtures) and T5 (CLI). T4a registered `MDTLE-H300` to `MDTLE-H302`, T4b `MDTLE-H303` and
`MDTLE-H304`, and T4c `MDTLE-H305` to `MDTLE-H307`: all eight findings are registered and have their rows
in 4.3. Facts about the extension come from `tmp/research_maio-toc.md` (git-ignored; the
source of 3.6.3 was read, not run). A point the research does not settle is marked KNOWN GAP
with what is implemented, and the points are collected in "TOC known differences and gaps".

Revision of the omit rule (owner decision 2026-11-11, phase U1 docs only, code U2, tests U2b;
ADR 0018): the omit comments now act only ALONE on the line directly before the heading, never at
the end of the heading line, and the new template tag `[toc:omit]` omits the target heading that a
template heading matches. Both are described in "TOC list builder" (OMIT) and "TOC tag forms and
placement".

Terms:

- TOC HEADING: a template heading D that carries a `[toc]`, `[toc:from:N]` or `[toc:depth:N]`
  tag. Its MATCH M is the target heading that D takes by the positional match of 2.10; each
  instance of a repeat heading is its own M. The TOC of M is the list checked and written for M.
  A heading with `[toc:omit]` alone is not a TOC heading: the tag only hides the target heading
  (below).
- OMITTED-BY-TAG HEADING: a target heading that is the match M of a template heading D that
  carries `[toc:omit]` (for a `[repeat]` or pattern heading, every instance of the run). It is
  not listed in any TOC of the file. The OMITTED-BY-TAG SET of a target is the set of the lines
  of these target headings.
- HEADINGS OF THE FILE: the target headings of 2.6 and `grammar.md` "Heading extraction rules",
  in file order, whatever their level: ATX lines `#` to `######` at column 0 followed by a
  space or a tab, outside fenced code. The frontmatter is not part of the body. The whole file
  is meant, not the section of M.
- RAW CONTENT of a heading (the text the entry text and the slug are made from): the heading
  line without its leading `#` run and the spaces and tabs after it; trailing spaces and tabs
  removed; then ONE closing sequence removed (spaces or tabs, one or more `#`, spaces or tabs,
  up to the end of the line: `## Foo ##` gives `Foo`, `## C#` stays `C#`). Nothing else is
  removed: a trailing HTML comment, a recognized tag and emphasis stay in the raw content (the
  extension has no notion of tags, and the stored text of 2.6 is not used here). `{heading}`
  and `{pylist}` of the messages below print raw contents.
- ROW: one expected list line, built from one listed heading: indentation, marker, one space,
  `[text](#slug)`.
- ENTRY: a LINK item of the selected list block (2.13).

#### TOC tag forms and placement

Four forms, keywords case-insensitive (section 2), `N` is a single digit from 1 to 6:

| Form            | Meaning                                                                                                                         |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `[toc]`         | The heading is a TOC heading; the level range is the one of the config                                                          |
| `[toc:from:N]`  | TOC heading; the FIRST listed level is `N` (replaces the start of `levels`)                                                     |
| `[toc:depth:N]` | TOC heading; the LAST listed level is `N` (replaces the end of `levels`)                                                        |
| `[toc:omit]`    | The target heading this template heading matches is not listed in any TOC of the file; no argument; not a TOC heading by itself |

Meaning of the arguments: the effective range of a TOC is `start..end`, where `start` is the
`from` argument if written, else the first number of the config `levels` (default `2..4`, 6.3),
and `end` is the `depth` argument if written, else the second number of `levels`. So with the
defaults `[toc:depth:3]` lists levels 2 to 3 and `[toc:from:3]` lists levels 3 to 4. A range
whose `start` is larger than its `end` (for example `[toc:from:5]` with the default end 4)
lists nothing; no diagnostic (the extension does the same). Both arguments in one heading
(`[toc:from:2] [toc:depth:3]`) are two tags, in any order. The name `depth` is a LEVEL (the
deepest heading level listed), not a nesting depth.

`[toc:omit]` has the same effect as the omit comment alone on the line above the target heading
(OMIT in "TOC list builder"): the target heading is not listed in ANY TOC of the file, whatever
its level, and it still takes part in the slug map; its subheadings stay listed. The target
heading is the one that the template heading D matches by the positional match of 2.10, and for a
`[repeat]` or pattern heading every instance of the run. It may be combined with `[toc]` and the
other `[toc:...]` forms on one heading: `## Summary [toc] [toc:omit]` is a TOC heading that does
not list itself. Writing the comment above the target heading too is allowed and gives no finding
(the heading is omitted once). A template heading with `[toc:omit]` that has no match in the
target (an absent optional heading, a heading that is not checked, a sibling taken as a mismatch,
`MDTLE-H006`) omits nothing and gives no finding of its own.

There is no template-wide switch: a TOC needs a place, and the tagged heading is the place
(proposal question 2). The TOC is the FIRST list block that starts after M and before the next
heading of the file, of any level (2.13 "List blocks": "List selection"); `<!-- no toc -->`
(an extension marker) is not read, and a list that comes after a later heading is not the TOC.

Placement cases (one answer per case):

| Written as                                                                                                                                                                 | Where                               | Result                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `## Summary [toc]`                                                                                                                                                         | template body, any level            | TOC heading; its match M gets the TOC check                                                                                                                                                                       |
| `[toc:from:2]`, `[toc:depth:3]`, or both, after a heading text                                                                                                             | template body heading               | TOC heading with that bound (each bound once)                                                                                                                                                                     |
| `[toc] [toc:depth:3]` (the bare form with a bound)                                                                                                                         | template body heading               | one TOC heading; the bare form adds nothing and gives no warning                                                                                                                                                  |
| a second copy of one form (`[toc:depth:2] [toc:depth:3]`, `[toc] [toc]`)                                                                                                   | template body heading               | the first copy stays; the later copy gives `MDTLE-S105` (reason below); one warning per later copy                                                                                                                |
| `[toc:from:4]` and `[toc:depth:2]` on one heading (`from` below `depth`)                                                                                                   | template body heading               | the LATER of the two tags gives `MDTLE-S105` (reason below) and is ignored; the earlier one stays                                                                                                                 |
| `[toc]` on a `[presence:template-only]` heading                                                                                                                            | template body                       | no effect; `MDTLE-S105` with the reason `the heading is [presence:template-only]` (2.7)                                                                                                                           |
| `[toc]` on two headings                                                                                                                                                    | template body                       | each heading is its own TOC, checked on its own match                                                                                                                                                             |
| `## Setup [toc:omit]`                                                                                                                                                      | template body, any level            | the target heading matched by it (every instance of a repeat or pattern run) is not listed in any TOC of the file; it is not a TOC heading; it still takes part in the slug map                                   |
| `## Summary [toc] [toc:omit]` (also with `[toc:from:N]`, `[toc:depth:N]`)                                                                                                  | template body heading               | a TOC heading that omits itself; `[toc:omit]` combines with every other form, in any order                                                                                                                        |
| `[toc:omit] [toc:omit]`                                                                                                                                                    | template body heading               | the first copy stays; the later copy gives `MDTLE-S105` with the reason `already set by [toc:omit]`; one warning per later copy                                                                                   |
| `[toc:omit]` on a `[presence:template-only]` heading                                                                                                                       | template body                       | no effect; `MDTLE-S105` with the reason `the heading is [presence:template-only]` (as the other toc forms: this reason wins)                                                                                      |
| `[toc:omit]` on a heading with no match in the target                                                                                                                      | template body                       | nothing is omitted, no finding                                                                                                                                                                                    |
| omit comment above the target heading AND `[toc:omit]` on its template heading                                                                                             | template and target                 | allowed, no finding: the heading is omitted once                                                                                                                                                                  |
| `# [toc]` alone on a line, `# [toc:depth:3]` alone on a line, `# [toc:omit]` alone on a line                                                                               | template frontmatter                | inert, not reported (a known tag that is not a switch on a standalone comment line, 2.1)                                                                                                                          |
| `title: "x" # [toc]`, `title: "x" # [toc:depth:3]`, `title: "x" # [toc:omit]`                                                                                              | template frontmatter key line       | misplaced body-only tag (as `[pattern:...]`, 2.10): `MDTLE-S103` `Field 'title': tag [toc] is not valid in frontmatter`, one per tag; no effect                                                                   |
| `# note [toc]` (other text or tags on the line)                                                                                                                            | template frontmatter comment line   | inert, not reported (as the other standalone-line tags, 2.5, 2.11)                                                                                                                                                |
| `[toc:x]`, `[toc:depth]`, `[toc:depth:0]`, `[toc:depth:7]`, `[toc:depth:12]`, `[toc:from:03]`, `[toc:levels:2]`, `[toc:omit:x]`, `[toc:omit:3]` (`omit` takes no argument) | heading, or after a frontmatter key | malformed (`MDTLE-S102`); on a heading the bracket stays in the text (peeling stops, 2.6) and the position is the level token; after a key it is the first token the frontmatter grammar refuses (the word `toc`) |
| the same malformed forms                                                                                                                                                   | standalone frontmatter comment line | not reported (only unknown tags are reported there, `MDTLE-S102` only on key lines and headings, 2.1); inert                                                                                                      |
| `[tocs]`, `[table-of-contents]` (typo or other spelling)                                                                                                                   | key line, comment line or heading   | unknown tag (`MDTLE-S100` / `MDTLE-S101`)                                                                                                                                                                         |
| any form                                                                                                                                                                   | a target file                       | inert; on a target heading the recognized tag is peeled from the stored text (2.6), but the raw content (above) keeps it: do not write tags in target headings                                                    |

The `MDTLE-S105` message is `Heading '{text}': tag {tag} has no effect ({reason})` (2.7), `{tag}` as
written, template line and column of the tag. The reasons added by this tag: `the heading is
[presence:template-only]` (every form, `[toc:omit]` included); `already set by {first}`
(`{first}` the earlier tag of the same form as written: `already set by [toc:omit]` for a second
`[toc:omit]`); `from {n} is below depth {m}` (`{n}` and `{m}` the two arguments, for the later
tag of the pair `from`/`depth` when `n` is larger than `m`; `omit` has no argument and takes no
part in it). Precedence: the pair is the FIRST `from` and the FIRST `depth` of the heading, so a
later copy of a form gets `already set by {first}` only and never `from {n} is below depth
{m}`. On a `[presence:template-only]` heading every toc tag gets the template-only reason only,
also a second copy.

A TOC heading is EFFECTIVE like `[unique-headings-names]` (2.11): D is checked, has a match M,
and is not `[presence:template-only]`. An absent optional or conditional D, a D that is not
checked (a missing or unchecked parent, an invalid pattern `MDTLE-S104`) and a sibling taken as a
mismatch (`MDTLE-H006`) have no M and give no TOC finding. A missing TOC section is `MDTLE-H001` or
`MDTLE-H100` as for any heading, never a TOC finding.

#### TOC settings (`toc:` config block)

The list depends on settings of the project, not of the template: the global `toc:` block of
`md-template-lint.yml` (6.3, same names and defaults as the extension where one exists).
`.vscode/settings.json` is NOT read, by any command. Every key is optional; with no `toc:` block
all defaults apply.

| Key           | Type                                                                    | Default                                        | Extension setting                                               |
| ------------- | ----------------------------------------------------------------------- | ---------------------------------------------- | --------------------------------------------------------------- |
| `levels`      | string `A..B`, `A` and `B` in 1 to 6, `A` at most `B`                   | `2..4`                                         | `toc.levels` (default there `1..6`, a documented difference)    |
| `slugifyMode` | `github`, `azureDevops`, `bitbucket-cloud`, `gitea`, `gitlab`, `vscode` | `github`                                       | `toc.slugifyMode` (`zola` is not supported)                     |
| `marker`      | `-`, `*` or `+` (quote `"*"` in YAML)                                   | `-`                                            | `toc.unorderedList.marker`                                      |
| `indentSize`  | integer 1 to 8, spaces per level                                        | `2` for a bullet list, `3` for an ordered list | `list.indentationSize` (`adaptive`; `inherit` is not supported) |
| `orderedList` | boolean                                                                 | `false`                                        | `toc.orderedList`                                               |

Validation (6.6): an unknown key under `toc` is `MDTLE-E003` (`toc.leveles: unknown key
'leveles'`); a wrong type or value is `MDTLE-E004` (`toc.levels: expected a range 'A..B' with 1 <=
A <= B <= 6, got '5..2'`, `toc.marker: expected one of -, *, +, got '#'`, `toc.slugifyMode:
expected one of github, azureDevops, bitbucket-cloud, gitea, gitlab, vscode, got 'zola'`,
`toc.indentSize: expected an integer from 1 to 8`, `toc.orderedList: expected a boolean`);
`toc:` itself must be a mapping. The extension silently keeps its last good `levels` value on a
bad one and falls back to `github` on an unknown mode; this tool reports a config error
instead (the run stops, exit 2, 6.6). The settings are resolved once per run, defaults filled,
and one object is given to the check and to `--fix-toc`.

#### TOC list builder (the list the extension writes)

One module builds the ROWS of a TOC from the headings of the file and the settings of the TOC
(effective range, `marker`, `indentSize`, `orderedList`, `slugifyMode`), and one formats rows to
text. The check compares the block with the rows; `--fix-toc` writes the formatted rows. Slugs
and entry text are computed nowhere else (drift between check and generator is the main
risk, ADR 0018).

Builder input (contract of change C15, owner decision 3, phase U1): the headings of the file,
the effective range, the settings, AND the OMITTED-BY-TAG LINES (the lines of the target headings
omitted by `[toc:omit]`, a set of line numbers, empty when the template has no `[toc:omit]`). The
builder does not know the template: it never matches headings and never reads a tag. The set
comes from the CALLER, the check driver and the `--fix-toc` driver, which compute it from the
template/target match (2.10) with ONE shared helper, so the check and the generator agree by
construction. The helper takes the matched template headings of the target and returns the lines
of the target headings matched by a template heading that carries `[toc:omit]`, every instance
of a repeat or pattern run included. A template heading with `[toc:omit]` and no matched heading
adds nothing and gives no finding. The set does not depend on the TOC: the same set is given to
every TOC of the file. Steps:

1. HEADINGS. Take the headings of the file in file order. For each one compute its raw content,
   its level, its line and its OMIT flag (below).
2. SLUGS. Compute the slug of EVERY heading, listed or not (TOC heading, omitted headings and
   headings outside the range included), with the duplicate rule (below).
3. LISTED SET. Keep the headings whose level is in the effective range and whose omit flag is
   false. The omit flag of a heading is true when the omit comment is alone on the line above it
   (below) OR its line is in the omitted-by-tag lines. The TOC heading M itself is listed like
   any other heading: to leave it out, write `[toc:omit]` on its template heading (as in
   `## Summary [toc] [toc:omit]`) or the omit comment alone on the line above it (this
   specification's own `Summary` does the latter). Proposal question 3 ("only after the TOC") is replaced: the listed
   set is the whole file.
4. RELATIVE LEVELS. `startDepth` is the smallest level in the listed set (the extension writes
   `max(levels start, that level)`, and no listed heading is above the start); the relative
   level of a heading is `level - startDepth`. A skipped level is not normalised: `## A`
   then `#### C` puts C two units deep.
5. LEADING ROWS (quirk Q-T1, copied on purpose): while the first row has a relative level above
   0, drop it. After `#### X`, `## A`, the list starts at A and X is not listed; X is not
   "unlisted" either (it is not in the rows).
6. FORMAT. Row text is `{indent}{marker} [{text}](#{slug})`. A bullet list uses the `marker`
   key. An ordered list (`orderedList: true`) uses `N.`: a counter per relative level, `1.` for
   the first row of a level; a row resets the counters of every deeper level (so `1.`, `   1.`,
   `   2.`, `2.` for `# A`, `## B`, `## C`, `# D`). The indentation is the unit repeated
   `relative level` times, the unit being `indentSize` spaces (default 2 for a bullet list,
   3 for an ordered list; never a tab). In an ordered list, each ancestor whose counter has
   `d` digits, `d` at least 2, adds `d - 1` extra spaces to the indentation of its descendants
   (KNOWN GAP: the research states the effect, not the amount; this is the implemented
   reading). The text always ends with one line end and is empty when there are no rows.

Slug rule, for the duplicates (all modes), a map from slug to count, empty at the start of each
build: for each heading in file order, in this order, compute the base slug; if the map has no
entry, the heading gets the base slug and the entry is set to 0; else the entry is increased by 1
and the heading gets `{base}-{entry}`. The suffixed slug is NOT registered (quirk Q-T2, copied on
purpose): `## A`, `## A`, `## A-1` give `a`, `a-1`, `a-1` (the third heading's base slug `a-1`
finds no entry). The map is filled by every heading of the file, omitted and unlisted ones too.

OMIT (applies to every level; it hides that heading only, never its subheadings; the heading
still takes part in the slug map): a heading is omitted when ONE of these holds (owner decision
1, 2026-11-11, change C15, phase U1; both ways may be used together, the heading is omitted once):

- COMMENT ABOVE: the line directly before the heading, whole, with trailing spaces and tabs
  removed, IS exactly one of the two comments `<!-- omit in toc -->` or `<!-- omit from toc -->`,
  starting at column 0 (single spaces, lower case; KNOWN GAP: the research gives the words, not
  other spacings or cases, so only these two strings are read). The comment is alone on its line.
  A blank line between the comment and the heading breaks it; so does any other text or an
  indent before the comment, or another line between them;
- TAG: the heading is in the omitted-by-tag lines (builder input above), that is, a template
  heading with `[toc:omit]` matches it.

The TRAILING form does NOT omit: `## Summary <!-- omit in toc -->` (with any spaces before the
comment) is an ordinary heading, listed like any other. Like every trailing HTML comment (a
disable directive, 4.4, included) the comment is dropped from the STORED heading text (2.6), so
the heading still matches its template heading (`Summary`, no `MDTLE-H001`); it stays in the RAW
content, which is what the entry text and the slug are built from, so the base slug is
`summary-`, as for `## Foo <!-- omit in toc -->` (`foo-`, see the KNOWN GAPS list and worked
example 4). The same holds for every trailing comment of any kind, so no ordering advice between
a directive and an omit comment is needed. `markdown.extension.toc.omittedFromToc` and the
`plaintext` mode of the extension are not supported.

Why the trailing form was dropped: the end of a heading line is where the disable directives
live, a heading's raw content with extra comments gives surprising entry texts and slugs, and
the line above is unambiguous (ADR 0018).

#### TOC entry text and slugs

The ENTRY TEXT of a heading is its raw content read as inline Markdown, then written back by
the rule below. The SLUG is made from the same inline reading. The reference is markdown-it in
the `commonmark` preset, no plugins. The scanner implements the subset below and nothing else
(the dependency choice is T3's, ADR 0018 Notes). It parses the raw content with NO link
reference definitions (so `[foo]` and `[foo][bar]` are plain text); the extension passes the
references of the whole document, a confirmed KNOWN GAP (see "TOC known differences and gaps"):

1. a backslash before an ASCII punctuation character: the character is TEXT, the backslash is
   dropped; any other backslash is TEXT;
2. code spans: a backtick run of length `n` closed by the next run of exactly `n`; the content
   is as CommonMark gives it; an unmatched run is TEXT;
3. autolinks `<scheme:...>` and `<email>`: a link whose text is the address;
4. inline HTML (open tag, closing tag, comment, processing instruction, declaration, CDATA, as
   CommonMark defines them): dropped;
5. inline images `![alt](dest "title")`: dropped, the alt text too;
6. inline links `[text](dest "title")`: the text is kept (and read recursively), the link markup
   is dropped; `[text]` and `[text][ref]` without an inline destination are TEXT;
7. emphasis: `*` and `_` delimiter runs resolved by the CommonMark delimiter algorithm
   (left- and right-flanking runs, the intraword rule of `_`, the multiple-of-3 rule) into
   emphasis and strong tokens whose markup is kept as written; an unresolved delimiter
   character is TEXT;
8. entities: numeric (`&#35;`, `&#x23;`) and the named `&amp;`, `&lt;`, `&gt;`, `&quot;`,
   `&apos;` are decoded to TEXT; every other named entity stays literal text (confirmed KNOWN GAP:
   the extension decodes all of them, see "TOC known differences and gaps");
9. everything else is TEXT. `~~x~~` is not strikethrough and `:smile:` is not an emoji (the
   engine has no such plugin); a Unicode emoji is a TEXT character.

ENTRY TEXT: concatenate, in order, for each token: TEXT: the characters `& * < > [ \ ] _` and
the backtick, each preceded by a backslash, every other character as is; code span: the
backtick run, the content, the backtick run, unescaped; emphasis and strong: their markup;
link markup (open and close): nothing; image and inline HTML: nothing; a line break would be a
space (a heading has none). `## A & B` gives `A \& B`; `## Foo_bar` gives `Foo\_bar`;
``## Use `foo_bar` and *em* `` gives ``Use `foo_bar` and *em* ``. Decoded entities and
backslash-escaped characters are TEXT and are escaped with the rule (KNOWN GAP, one flag for
both: the research does not settle whether markdown-it gives them as `text`, which the
extension escapes, or as a `text_special` token, which it does not; `\*` gives `\*` here).

PLAIN TEXT (the slug input for the `github` and `gitlab` modes): TEXT characters unescaped,
code span content without the backticks, the text inside links and emphasis; images and inline
HTML contribute nothing. Slug modes (`slugifyMode`; an unknown mode is a config error, so the
extension's fall-back to `github` does not exist here):

- `github` (default): PLAIN TEXT; remove every character that is not a letter (`\p{L}`), a mark
  (`\p{M}`), a decimal digit (`\p{Nd}`), a letter number (`\p{Nl}`), a connector punctuation
  (`\p{Pc}`, which holds `_`), `-` or a space; lower-case; every space becomes `-`. No trimming
  and no collapsing: `## A & B` gives `a--b`, ``## Use `foo_bar` `` gives `use-foo_bar`,
  `## 🚀 Launch` gives `-launch`, `## 1. Scope` gives `1-scope`, `## C#` gives `c`.
- `gitlab`: PLAIN TEXT; trim `[ \t\r\n\f\v]`; lower-case; drop EVERY product suffix, anywhere in
  the text (global, not anchored), matched by the extension's own pattern
  `/[ \t\r\n\f\v]*\**\((?:core|starter|premium|ultimate)(?:[ \t\r\n\f\v]+only)?\)\**/g`: optional
  whitespace, optional `*` run, `(core)`, `(starter)`, `(premium)` or `(ultimate)` with an optional
  `only` after one or more whitespace characters, optional `*` run (`## (core) things` gives
  `-things`, `## Feature (core) in the middle` gives `feature-in-the-middle`); remove characters
  as `github`; spaces to `-`; collapse each run of `-` to one; a slug of digits only becomes
  `anchor-<digits>`. This follows the extension on purpose, not GitLab: GitLab server-side
  behaviour since 17.0 differs (comrak, `Gitlab::HeadingSlug`: no dash collapse, no trim, no
  `anchor-` rule, no product suffix rule), so a TOC in this mode matches the extension and not
  GitLab 17.0 or later for headings with `--`, `-`, edge spaces or digits only.
- `gitea`: the RAW CONTENT without inline reading; remove leading and trailing runs of
  characters that are neither a letter (`\p{L}`) nor a number (`\p{N}`); turn every other such
  run into `-`; lower-case.
- `vscode`: the concatenation of the `.content` of every token (TEXT, code span content, an
  image's alt text and an inline HTML tag as written included); trim; lower-case; each run of
  whitespace to `-`; remove the ASCII and CJK punctuation list of `slugify.ts` of 3.6.3 (30 ASCII
  characters: `] [ ! ' # $ % & ( ) * + , . / : ; < = > ? @ \ ^ _ { | } ~` and the backtick, so `_` is
  removed and `"` is kept, where `encodeURI` gives `%22`; plus the 46 CJK characters of that file);
  strip leading and trailing `-`; `encodeURI`. The list and the `gitlab` suffix pattern are copied
  from that source (Markdown All in One master 066996a; `slugify.ts` last changed in 895dfe3; no
  `v3.6.3` git tag exists) and were checked against the real function run on markdown-it 13.0.2:
  the hand corpus and the sweep of single ASCII and CJK characters agree for both modes, except
  for the KNOWN GAPS listed in "TOC known differences and gaps".
- `azureDevops`: the RAW CONTENT; trim; lower-case; each `\p{Zs}` to `-`; if the slug starts
  with a digit, every UTF-8 byte is percent-encoded in upper-case hex, else `encodeURIComponent`.
- `bitbucket-cloud`: `markdown-header-` followed by the `github` slug with each run of `-`
  collapsed to one.
- `zola` is not supported (it needs the extension's WASM module): a config error.

Anchors are compared as written (no percent-decoding, no case folding).

#### TOC check and findings

For each effective TOC heading D and each match M, the check runs these steps. The settings of
`toc:` and the arguments of D give the effective range. Nothing runs for a target whose template
has no effective `[toc]` (the reader is called lazily, 2.13 "Cost").

1. ROWS. Build the rows E of M (above), giving the builder the omitted-by-tag lines of the
   target, computed by the shared helper of "TOC list builder" from the match that the check
   already holds.
2. BLOCK. Select the first list block that starts after M and before the next heading of the
   file (2.13). None: `MDTLE-H300` when E is not empty (a file with nothing to list needs no list),
   then stop for this TOC.
3. NOT-LINK ITEMS. Each NOT-LINK item of the block (any reason) gets `MDTLE-H301`, and takes no
   part in the next steps (it lists nothing). The reason is not in the message.
4. PAIRING. Group the LINK items (the entries) by anchor and the rows by slug. For one anchor,
   the j-th entry in line order pairs with the j-th row in order (so the entries `a`, `a-1`,
   `a-1` pair with the rows of the quirk Q-T2); an entry past the last row of its anchor is a
   REPEAT; an entry whose anchor no row has is DEAD. A dead entry pairs with nothing: its
   heading may also be unlisted.
5. Findings, with `{label}` as in the 4.3 content table (`Section '{text}'` for a file-scope M,
   `Section '{parent} > {text}'` for a section-scope M, with the pattern suffix of a pattern
   heading), `{text}` the entry text and `{anchor}` the anchor as written (2.13), `{heading}` a
   raw content, `{pylist}` the bracket form of 3.4:
   - UNLISTED: the rows without a paired entry, in row order: `MDTLE-H302`, one per TOC.
   - DEAD: each dead entry: `MDTLE-H303`.
   - TEXT: each paired entry whose text differs from the row text (string equality): `MDTLE-H304`.
   - ORDER: take the paired entries in line order and their row indices; each adjacent pair
     whose second index is smaller is out of order; one finding per TOC for the first such pair
     (`{text}` the later entry, `{prev}` the earlier), `{count}` the number of such pairs:
     `MDTLE-H305`.
   - DEPTH: compute the expected depth of every row with the nesting algorithm of 2.13 applied
     to the relative levels of the rows (a stack of open relative levels: pop while the top is
     larger than or equal to the new level; the depth is the stack size; push the new level), and
     compare it with the reader `depth` of each paired entry:
     `MDTLE-H306`, `{k}` the entry depth and `{d}` the expected depth, both counted from 0. The
     reader `depth` is never compared with a heading level, and the indentation unit does not
     matter.
   - REPEAT: each repeated entry: `MDTLE-H307`, `{heading}` the heading of the last row of that
     anchor.

The check is LENIENT where the extension is configurable: it never reports the marker kind
(`-`, `*`, `+`, `N.`), the ordinals, the indentation unit (2, 3 or 4 spaces, or a tab) or the
entry text of a heading whose settings differ in a way the text does not show. A list that the
extension wrote under other settings passes; `--fix-toc` writes the canonical format of the
`toc:` block. A list with a top-level marker change is two blocks (2.13): only the first block
is the TOC, so the headings of the rest are unlisted.

Findings (severity error, category `heading`, `src/rules/heading.ts`, phase `target`, step
`headings`, message prefix `Heading: ` as for every code of that category; all suppressible,
DIR6). Messages below are without the prefix, as in 4.3:

| Code         | Name                 | Message                                                                                  | Anchor (DIR5)                       |
| ------------ | -------------------- | ---------------------------------------------------------------------------------------- | ----------------------------------- |
| `MDTLE-H300` | toc-empty            | `{label}: [toc] no table of contents entries found`                                      | the line of M                       |
| `MDTLE-H301` | toc-entry-not-link   | `{label}: [toc] list item is not a link to a heading`                                    | the first line of the item          |
| `MDTLE-H302` | toc-heading-unlisted | `{label}: [toc] {count} heading(s) not listed: {pylist}`                                 | the line of M                       |
| `MDTLE-H303` | toc-entry-dead       | `{label}: [toc] entry '{text}' links to '#{anchor}', no listed heading has this anchor`  | the first line of the item          |
| `MDTLE-H304` | toc-entry-text       | `{label}: [toc] entry '{text}' differs from heading '{heading}'`                         | the first line of the item          |
| `MDTLE-H305` | toc-entry-order      | `{label}: [toc] entry '{text}' is not in document order after '{prev}', {count} pair(s)` | the first line of the later entry   |
| `MDTLE-H306` | toc-entry-depth      | `{label}: [toc] entry '{text}' is nested at depth {k}, heading is at depth {d}`          | the first line of the item          |
| `MDTLE-H307` | toc-entry-duplicate  | `{label}: [toc] heading '{heading}' is listed twice`                                     | the first line of the repeated item |

- One finding per cause where a cause has many members (`MDTLE-H302`, `MDTLE-H305`); one per line where
  the line is the fault (`MDTLE-H301`, `MDTLE-H303`, `MDTLE-H304`, `MDTLE-H306`, `MDTLE-H307`). All are errors: the
  author opted in with the tag.
- The `heading` member of a diagnostic (8.1, 8.5) is the stored text of M for all eight codes.
  Every anchor is a target line, so `disable-line`, `disable-next-line`, a range and
  `disable-file` all work. A directive comment cannot sit INSIDE the list (a comment line closes
  the block, and a trailing comment makes the item `surrounding-text`, 2.13): put `MDTLE-H300` and
  `MDTLE-H302` on the TOC heading line and wrap the whole list in a `begin disable` / `end disable`
  range that starts before the first item and ends after the last.
- Interplay: the findings are independent of each other and of every other heading and content
  code (one cause can give two findings: a dead entry also leaves its heading unlisted; a
  missing parent row makes the children `MDTLE-H306`). `[content:list]` (`MDTLE-C301`) and the other
  content tags on the TOC section still run, with their own definition of a list (2.13 last
  paragraph). `MDTLE-H106` extras, `MDTLE-H103` duplicates and the heading codes are not affected. A
  disable directive filters output only (4.1 step 8): the rows and the pairing do not depend on
  it.
- Emission order: inside step 5 of 4.1, after every other heading finding, after `MDTLE-H103` and after the numbering findings `MDTLE-H108` to `MDTLE-H203` (2.15);
  TOCs by the template line of D, then instance order; inside one TOC by anchor line, then by
  code (the findings anchored on M come first). The eight rules are registered separately, and
  the pipeline appends unanchored findings in registry order (code order), so T4 orders them
  with the side-table sort of `docs/architecture.md` (the order mechanism listed there), not by
  registry order.
- `{pylist}` of `MDTLE-H302` lists the raw contents; `{count}` is their number.

#### TOC generator (`--fix-toc`)

`md-template-lint --fix-toc` (7.1) rewrites TOC lists, then lints, in one run. For each target
file of the run (a full run or a file list, as the lint), whose template has an effective
`[toc]`:

1. Parse the target and match the headings as the lint does. A target that does not parse
   (`MDTLE-S001` to `MDTLE-S004`), a broken template, and a D without a match are left alone.
2. For each M of each effective TOC heading, build the rows and select the block as the check
   does (same builder, same selection, and the same omitted-by-tag lines from the same helper,
   computed from the match of step 1; so a `[toc:omit]` heading is left out of the rewritten
   list exactly as the check expects).
3. REFUSE, writing nothing for that TOC, when: no block is selected (no list after M before the
   next heading: the generator never inserts a TOC), the block holds a NOT-LINK item (its text is
   not a TOC: a list of prose items is not overwritten), or the rows are empty. The lint step of
   the same run reports the cause (`MDTLE-H300`, `MDTLE-H301`).
4. Otherwise the new text of the block is the formatted rows, lines joined by the line ending
   of the file (the first line ending found in the file, else LF). If it equals the block text
   (compared after the normalization of 1.1), nothing is written for that TOC: a second run is
   a NO-OP, byte for byte.
5. Replace only the lines `startLine` to `endLine` of the block, without the line ending of
   `endLine`; every other byte stays: BOM, the line endings of the other lines, the final newline
   or its absence. With several TOCs, apply the replacements from the last to the first, on
   the text that was read.
6. Write the file only if some TOC changed, then lint the new text as the file now is. The write
   is ATOMIC: the text goes to a temp file in the directory of the real target (a symlink is
   resolved first, so the link is kept) and is renamed over it, the temp file is removed on any
   failure (`MDTLE-E104`), a read-only target is refused as before, and the permission bits are kept
   (a hard link is not: the path becomes a new file). The replacement is a new file, so owner and
   ACL are not kept (permission bits are). A writable file inside a read-only directory is refused
   with `MDTLE-E104` (the temp file cannot be created), where an in-place write would have succeeded.

Behaviour: the exit code is that of the lint step; a file that is fixed and now passes gives 0.
The flag changes files in place, so it is meant for a developer and for lint-staged:
`"*.md": "md-template-lint --fix-toc --quiet"` rewrites the staged files, and lint-staged adds
the changes to the commit (a behaviour of lint-staged, not of this tool). `--fix-toc` with
`--verify` is `MDTLE-E203` (`--fix-toc cannot be used with --verify`); no target is read then. A
write failure is a run error (`MDTLE-E104`, allocated by T5, exit 2, ADR 0018); the
other files are still processed (D14). Output: the text format prints, under the file line and
before its diagnostics, one row `fixed [toc] lines {start}-{end}` per rewritten TOC (the line
range of the new list in the written file, 1-based); `--quiet` does not print it; the JSON
format adds the optional member `tocFixed` to the file object, right after `warnings`: an array
of `{ "startLine": n, "endLine": n }`, present only when at least one TOC was rewritten.
`schemaVersion` stays 1.

Round trip (a gate of T5): after `--fix-toc`, the check of the same file has no `MDTLE-H300` to
`MDTLE-H307` finding for a TOC that was rewritten. For a TOC that `--fix-toc` refused (no block, a
NOT-LINK item, or empty expected rows) the file is left as it is and the lint step may still
report any TOC finding that applies, `MDTLE-H300` to `MDTLE-H307`: for example `MDTLE-H300` for no block,
`MDTLE-H301` for a NOT-LINK item together with `MDTLE-H302` for the heading that item leaves unlisted
(example 1, seventh variant), `MDTLE-H303` per dead entry. A second `--fix-toc` writes nothing. Conversely a list that the extension wrote with the settings of the block is a
fixed point of `--fix-toc`.

Known limits of the generator (documented on purpose, none is validated or refused):

- BLOCK EXTENT. A blank line followed by another item of the SAME list marker continues the block
  (2.13). A user list right after the TOC with the same marker is therefore part of the TOC block:
  the generator replaces it, and the check pairs its link items by anchor (the generator overwrites
  those anchors) while a non-link item gives `MDTLE-H301` and makes `--fix-toc` refuse the block. Use
  another marker for that list, or put a line of text between the two lists.
- CANONICAL, NOT MINIMAL. The check is lenient (marker, indentation unit, ordinals, 2.14 "TOC
  check"), the generator is canonical: a list that the extension wrote under other settings passes
  the check and is rewritten by `--fix-toc` to the `toc:` block (one-time churn; set `toc:` to the
  settings of the project to avoid it). A loose list becomes tight, and the replaced range
  (`startLine` to `endLine`) includes the blank lines inside the block.
- ENTRY SOURCE. A heading inside a multi-line HTML comment is a heading of the builder and is
  written into the list. A heading with a trailing HTML comment or directive gets an entry text with
  a trailing space and a slug ending in `-` (the inline HTML contributes nothing, so the space before
  it stays).
- `indentSize` below the content offset of the list (an ordered list: at least 3, a bullet list: at
  least 2) renders the nested rows un-nested for a Markdown reader although the check passes (it
  compares the reader `depth`, 2.13). Validation (6.6) accepts 1 to 8; no cross check is added.
- QUIRKS COPIED. The quirks Q-T1 (the leading rows deeper than the shallowest listed level, before its first row, are dropped) and
  Q-T2 (the duplicate-slug collision `a`, `a-1`, `a-1`) are copied from the extension on purpose, so
  the extension and `--fix-toc` write the same file. The generator can therefore write a link that
  does not resolve in the rendered page.
- SLUG SOURCES. The punctuation set of the `vscode` mode and the suffix pattern of the `gitlab`
  mode (2.14 "TOC list builder") are copied from the extension source and checked against its
  real function (markdown-it 13.0.2); the differences left are the KNOWN GAPS below (named
  entities, full reference links, heading text extraction edges).
- `gitlab` MODE VS GITLAB. GitLab server-side behaviour since 17.0 differs from the extension's
  `gitlab` mode (comrak, no dash collapse, `Gitlab::HeadingSlug`). The mode follows the
  extension on purpose.

Interplay with heading numbering (2.15, ADR 0019, decided by phase N1; no change to this section).
The TOC entry text and the slug are built from the RAW content, which keeps the number prefix of
a numbered heading: `## 1. Scope` is listed as `[1. Scope](#1-scope)`, and every `{heading}` of a
TOC finding is a raw content as before. A heading omitted from the TOC (the omit comment or
`[toc:omit]`) is still numbered: numbering reads the headings of the file, never the list.
Numbering has no fixer, so there is no fixer order, no second write per file and no generic
member in the fixed report (`tocFixed` stays the only one). Renumbering by hand changes the slugs
of the later numbered headings: the TOC then gives `MDTLE-H303` and `MDTLE-H304` and `--fix-toc`
rewrites it; a link to such a heading from outside the TOC is not read, and a dead one there is
not reported.

#### TOC output (`--verify`, JSON) and code allocation

- `--verify` heading rule tokens (8.3): the tag body in its canonical lower-case form, the first
  tag of each form, printed last in the rules list, after `unique-headings-names`, in this
  order: `toc`, `toc:from:N`, `toc:depth:N`, `toc:omit` (an ignored copy and a malformed tag
  still print as written, as the patterns of 2.10). The sections `Malformed tags:`, `Misplaced tags:` and
  `Conflicting tags:` hold the `MDTLE-S102`, `MDTLE-S103` and `MDTLE-S105` items; no new section.
- JSON verify (8.5): no new template member. The tag has no template-wide form, so the heading
  `rules` array, which carries the tokens above, is the whole output. A lint JSON file object
  may carry the member `tocFixed` (above). Decision: member names are `tocFixed` and nothing
  else.
- Codes: `MDTLE-H300` to `MDTLE-H307` as above, in the `heading` range (4.2). `MDTLE-H308` to `MDTLE-H399` stay
  free, kept for the TOC. `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H200` to `MDTLE-H299` are kept for heading numbering and are not used
  here. `MDTLE-S102`, `MDTLE-S103` and `MDTLE-S105` exist as template diagnostics and are reused; the
  codes `MDTLE-H300` to `MDTLE-H307` were confirmed free in the code table, the rule files and the
  tests before they were allocated.

#### TOC grammar at spec level and engine contract

Names are normative; `grammar/*.g4` stays normative for the shape.

- Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT` only: the keyword tokens `TOC : 'toc' ;`,
  `DEPTH : 'depth' ;`, `FROM : 'from' ;` and (change C15, phase U2) `OMIT : 'omit' ;`, appended
  as a lexer rule after `FROM` (case-insensitive by the grammar option; no other tag form uses
  the word `omit`). The argument of `from` and `depth` is the existing `NUMBER` token; `omit` has
  none. The digit check is a grammar semantic predicate in the
  parser, like `repeatCount : {this.startsWithNonZero()}? NUMBER` (2.10), not a visitor check:
  a visitor cannot produce a malformed finding, and after a frontmatter key the grammar alone
  decides between `MDTLE-S102` (malformed) and `MDTLE-S103` (well-formed but misplaced). The predicate
  accepts exactly one digit from 1 to 6; `0`, `7`, `12` and `03` fail it and are a malformed tag.
  The position of the finding: on a heading, the level token; after a frontmatter key, the first
  token the frontmatter grammar refuses, as for every other frontmatter tag (`rejected()` in
  `src/tags/parser.ts`), which for `[toc:depth:0]` is the word `toc` right after the `[`.
- Parser `grammar/MdTemplateParser.g4`: `tagFamily` gains `TOC`; `bodyTagBody` gains the heading
  tag rule `bodyTocTag : TOC (COLON (DEPTH | FROM) COLON tocLevel)? ;` with
  `tocLevel : {this.isTocLevel()}? NUMBER ;` (predicate name is T2's choice), which covers `[toc]`,
  `[toc:depth:N]` and `[toc:from:N]` on heading lines only. `fmTagBody` stays unchanged: it is
  the grammar of the inert key-line tags and gets no toc rule. Change C15 (phase U2) gives
  `bodyTocTag` the alternative `TOC COLON OMIT`, so the rule reads `TOC (COLON (DEPTH | FROM)
COLON tocLevel | COLON OMIT)?`. `[toc:omit:x]` and `[toc:omit:3]` do not parse (a closing
  bracket is expected after `omit`): a malformed tag, `MDTLE-S102`, at the level token of a heading
  and at the word `toc` after a frontmatter key.
- Bare `[toc]` in frontmatter (decision of the second fix round of T1, implemented by T2). Before
  T2 the bare `[toc]` was NOT known to the frontmatter classification: after a key it became an unknown tag
  (`MDTLE-S100`), and alone on a standalone comment line it went through `reportUnknown`
  (`MDTLE-S100`). `[toc:depth:N]` and `[toc:from:N]` take the `family()` path once `tagFamily` gains
  `TOC` (the line above), and need nothing else. `[toc:omit]` and a malformed `[toc:omit:x]` take
  that same `family()` path (they have a colon, so `tagFamily` `TOC` reaches them; path decision
  of change C15): after a key the well-formed `[toc:omit]` is `wrong-region` (`MDTLE-S103`) and the
  malformed one is `MDTLE-S102`; alone on a standalone comment line the `wrong-region` and the
  `malformed` findings are dropped by `reportUnknown` (inert, unreported). Only the bare `[toc]`
  needed the two bare-tag paths below, so `omit` needs no change in `src/tags/parser.ts`: the
  grammar, the AST form and the visitor are enough. T2 changed exactly two bare-tag paths in `src/tags/parser.ts` so that bare `[toc]` is
  a KNOWN body-only tag:
  - the bare branch of `ParseSession.classifyFrontmatter` (`shape.kind === "bare"`): it calls
    `frontmatterTag`, which rejects `[toc]` with a finding of reason `wrong-region` (the body
    grammar accepts it, `rejected()`); the branch must return that finding and keep mapping
    every other non-tag result (reason `malformed`, that is an unknown word) to the unknown
    finding. On a key line `buildComment` then reports the `wrong-region` finding as `MDTLE-S103`
    with the `Field '{key}'` message form (as `[pattern:...]`, 2.10), one per tag;
  - the standalone-line path: the `FmUniqueNamesLineContext` branch of `buildFrontmatter`
    (`# [word]` alone) and its local `reportUnknown`. The branch calls `classifyFrontmatter` and
    `reportUnknown` keeps only findings of reason `unknown`, so with the change above the
    `wrong-region` finding of `# [toc]` is dropped there: the line is a plain comment line,
    inert and unreported, as the other known non-switch body-only tags (2.1). T2 adds no
    special case to it and pins it with the pass fixtures below; the mixed-text path
    (`# note [toc]`, `FmCommentLineContext`) reaches `reportUnknown` the same way.
  - A malformed `[toc:...]` on a standalone comment line is not reported either: only unknown
    tags are reported there, `MDTLE-S102` only on key lines and headings (`# [toc:x]` goes through
    `family()` to `frontmatterTag`, and the `malformed` finding is dropped by `reportUnknown`).
- AST kind `toc` (body kind only), carrying the form (`bare`, `from`, `depth`, and since change
  C15 `omit`) and the level (none for `bare` and `omit`); visitor in its own family file of
  `src/tags/visitors/`, registered in `visitors/index.ts`. No tag regex outside the grammar.
- The heading carries the parsed TOC tags; the engine derives per template heading the
  effective range arguments (first copy of each form) and the `MDTLE-S105` reasons. The `omit` form
  takes no part in the range arguments (`tocBounds` ignores it) and a heading that carries only
  `omit` is not a TOC heading (2.14 "Terms"); the `MDTLE-S105` reasons use the first copy of the
  form `omit` as written.
- The omitted-by-tag lines (change C15, phase U2): ONE helper in the engine, given the matched
  template headings of a target, returns the set of target heading lines matched by a template
  heading with `[toc:omit]`; the TOC check and `--fix-toc` both call it and give its result to
  the rows builder (2.14 "TOC list builder", builder input). The helper is called only for a
  target whose template has an effective `[toc]`.
- Engine modules (names are T3's choice): the settings reader of `toc:` (defaults, `MDTLE-E003`,
  `MDTLE-E004`), the inline scanner, the slugger, the rows builder, the formatter, the block
  selector. The check (T4) and the generator (T5) import the rows builder and the formatter;
  neither computes a slug or an entry text. No file is read from `.vscode/`.
- The reader is called lazily and walks `parent` iteratively (2.13 "Cost").

#### TOC known differences and gaps

Differences from the extension (all documented, none is a bug of this tool):

- Defaults: `levels` is `2..4` here, `1..6` there. Quirks: the two copied on purpose, Q-T1
  (leading deeper rows dropped) and Q-T2 (`a`, `a-1`, `a-1`).
- Headings: setext headings (text underlined by `===` or `---`) are not headings here (2.13,
  `grammar.md`), but the extension lists them; a `#` line inside a multi-line HTML comment is a
  heading here (2.6, "Known limitation, kept on purpose") and is blanked there; this tool reads
  an ATX heading at column 0 only and needs text after the `#` run (the extension reads up to
  three leading spaces and an empty heading). A list written by the extension for such a file
  differs from the rows built here: dead entries (`MDTLE-H303`) and unlisted headings (`MDTLE-H302`).
- Not supported: `toc.plaintext`, `toc.omittedFromToc`, `<!-- no toc -->`, `toc.updateOnSave`
  and the CodeLens (an editor feature), `orderedList.marker` set to `one`, `list.indentationSize`
  `inherit`, tab indentation on write (the check accepts tabs), the `zola` slug mode. Several
  lists: the extension rewrites every list that looks like the TOC, this tool one list per `[toc]`
  heading.
- Settings that fail: a bad `levels` or an unknown mode is a config error here, silently ignored
  there.
- Omit comment: the extension also accepts the TRAILING form, a comment at the end of the
  heading line (`## Summary <!-- omit in toc -->`); this tool does not (the end of a heading
  line is where the disable directives live, and the raw content with extra comments gives
  surprising entry texts and slugs, ADR 0018). For this tool that heading is listed like any
  other; its stored text is `Summary` (the comment is dropped, 2.6), so it still matches its
  template heading, and its raw content `Summary <!-- omit in toc -->` has the base slug
  `summary-`. A file that the extension updates with a trailing omit comment therefore gives
  `MDTLE-H302` (the list lacks the heading, which is named by its raw content), or the entry the
  extension wrote is read as an ordinary entry of that heading. Fix: move the comment to its
  own line directly above the heading, or write `[toc:omit]` on the template heading.
  `[toc:omit]` has no counterpart in the extension.

KNOWN GAPS (the research does not settle them; the implemented reading is given where the point
appears): backslash escapes and entities in heading text (`text` or `text_special`); named
entities other than the five; the extra spaces of an ordered list with two-digit counters; other spacings
and cases of the omit comment; whether the extension removes an omit comment from the heading
text before slugging (implemented: not removed, so `## Foo <!-- omit in toc -->` has the base
slug `foo-` and takes part in the duplicate map under that slug; since a trailing comment no
longer omits, this holds for every trailing comment, and for the extension's own trailing form
only as a documented difference); emoji variation selectors
(U+FE0F, category `Mn`): by the `github` rule they are kept (`\p{M}`) and are not tested.

Slug differences CONFIRMED against the real extension function (markdown-it 13.0.2, `commonmark`
preset; the `vscode` and `gitlab` modes only; not implemented, accepted):

- NAMED ENTITIES. The extension decodes every HTML5 named entity (`&AMP;` too); here only
  `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&apos;` are decoded, and only in the lower-case spelling. `Copyright &copy; 2024` gives `copyright-%C2%A9-2024`
  (`vscode`) and `copyright-2024` (`gitlab`) in the extension, `copyright-copy-2024` here;
  `&eacute;t&eacute;` gives `%C3%A9t%C3%A9` and `été`, here `eacuteteacute`; `a&nbsp;b` gives
  `a-b` (`vscode`) and `ab` (`gitlab`), here `anbspb`; `&AMP; upper` gives `upper` (`vscode`) and
  `-upper` (`gitlab`), here `amp-upper`.
- FULL REFERENCE LINKS. The extension passes the references of the whole document to the inline
  parser: with `[id]: http://x` in the file, `[ref][id]` has the text `ref` and `![img][id]`
  has the alt `img` (`vscode`) or nothing (`gitlab`). Here no definition is resolved: `[ref][id]`
  stays text and gives `refid`, `![img][id]` gives `imgid`. Without a definition both agree.
- HEADING TEXT EXTRACTION. For a line that is a heading to markdown-it, `## ##` and `## #` have an
  empty content (here `##` and `#`), and an indented heading (`  # Foo`, `   ## Foo ##`) has the
  content `Foo` (here `# Foo` and `## Foo`). Setext headings are not compared.

#### TOC worked examples

Worked example 1, the check and `--fix-toc` (default settings). Template
`templates/guide.template.md`:

```text
1  ---
2  title: "string"
3  ---
4
5  # Guide
6
7  ## Summary [toc]
8
9  ## Setup
10
11 ### Install
12
13 ## Usage `run`
```

Target `docs/guide.md`:

```text
1  ---
2  title: Guide
3  ---
4
5  # Guide
6
7  <!-- omit in toc -->
8  ## Summary
9
10 - [Setup](#setup)
11   - [Install](#install)
12 - [Usage `run`](#usage-run)
13
14 ## Setup
15
16 ### Install
17
18 ## Usage `run`
```

- Headings of the file: lines 5, 8, 14, 16 and 18. Range `2..4`; the line 8 heading is omitted
  (the comment alone on line 7, directly before it; its stored text is `Summary`, so it matches
  the template); the H1 is outside the range. Listed set: Setup (H2), Install (H3), Usage `run`
  (H2). `startDepth` 2, relative levels 0, 1, 0. Slugs `setup`, `install`, `usage-run`; entry
  texts `Setup`, `Install`, ``Usage `run` ``. Rows: the three lines 10 to 12. No finding: `PASS
docs/guide.md`.
- Variants of the list, each alone (`plain` format, errors anchored as in the table above):
  - line 11 deleted: `MDTLE-H302` `Heading: Section 'Summary': [toc] 1 heading(s) not listed:
['Install']`, anchor line 8;
  - line 10 `- [Setup](#setpu)`: `MDTLE-H302` for `['Setup']` (anchor line 8) and `MDTLE-H303` `entry
'Setup' links to '#setpu', no listed heading has this anchor` (anchor line 10), in that order;
  - line 11 without its two spaces: `MDTLE-H306` `entry 'Install' is nested at depth 0, heading is at
depth 1` (line 11);
  - lines 10 to 12 in the order Usage, Setup, Install (Install indented): `MDTLE-H305` `entry
'Setup' is not in document order after 'Usage `run`', 1 pair(s)` (line 11);
  - line 10 `- [Set up](#setup)`: `MDTLE-H304` `entry 'Set up' differs from heading 'Setup'` (line 10);
  - the line `- [Setup](#setup)` added after line 12: `MDTLE-H307` `heading 'Setup' is listed twice`
    (line 13);
  - line 12 `- Usage run`: `MDTLE-H301` (line 12) and `MDTLE-H302` for ``['Usage `run`']`` (line 8);
  - the whole list deleted: `MDTLE-H300` `Section 'Summary': [toc] no table of contents entries found`
    (line 8).
- `--fix-toc` on the first, second, third, fourth, fifth and sixth variants rewrites its block
  to the three rows above (lines 10 to 12 of the written file), and lints the result: `PASS`. The
  block read is `startLine` 10 to `endLine` 11 in the first variant (line 11 deleted, two lines),
  10 to 12 in the second to fifth, and 10 to 13 in the sixth (one line added). On the seventh and eighth it writes nothing (a NOT-LINK item, no
  list) and the lint step reports the findings above. A second `--fix-toc` on the first six
  writes nothing.
- The omit comment must be ALONE on its line, directly before the heading. With the trailing
  form `## Summary <!-- omit in toc -->` (and no comment line) does not omit: the heading still
  matches the template (its stored text is `Summary`, no `MDTLE-H001`) and is listed, so the list
  of lines 10 to 12 lacks it and `MDTLE-H302` reports `['Summary <!-- omit in toc -->']`, the raw
  content (see worked example 4). With a blank line between the comment and the heading, the
  heading is not omitted either: it is listed and `MDTLE-H302` reports `['Summary']`.
- A list with a `*` marker and a four-space indent for Install, or a tab, passes the check
  (lenient), and `--fix-toc` rewrites it to the canonical `-` and two spaces.

Worked example 2, the two quirks (levels `2..4`, headings only):

```text
## A
## A
## A-1
```

Slugs `a`, `a-1`, `a-1` (the suffixed slug of the second heading is not registered), rows
`- [A](#a)`, `- [A](#a-1)`, `- [A-1](#a-1)`. The entries pair by anchor and by position, so the
list passes with no `MDTLE-H307`. With `#### X` before `## A` (and `## A` listed), X has relative
level 2 and is the first row: it is dropped, the list is `- [A](#a)` and no finding names X.

Worked example 3, entry text and slugs (`github`, from the research, traced by reading the
extension, not run):

| Heading line                                                                | Entry text                            | Slug                            |
| --------------------------------------------------------------------------- | ------------------------------------- | ------------------------------- |
| `## A & B`                                                                  | `A \& B`                              | `a--b`                          |
| `## Foo_bar`                                                                | `Foo\_bar`                            | `foo_bar`                       |
| ``## Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b> ##`` | ``Use `foo_bar` and *em* link  bold`` | `use-foo_bar-and-em-link--bold` |
| `## 🚀 Launch`                                                              | `🚀 Launch`                           | `-launch`                       |
| `## 1. Scope`                                                               | `1. Scope`                            | `1-scope`                       |
| `## C#`                                                                     | `C#`                                  | `c`                             |
| `## 🚀`                                                                     | `🚀`                                  | empty (the row is `[🚀](#)`)    |

Ordered example (`orderedList: true`, `levels: 1..6`, from the research): `# A`, `## B`, `## C`,
`# D` give `1. [A](#a)`, `   1. [B](#b)`, `   2. [C](#c)`, `2. [D](#d)`: the child indent is 3
spaces.

Worked example 4, the TOC heading that lists itself and the omit forms (default settings, owner
example of 2026-11-11). Template:

```text
1  ---
2  title: "string"
3  ---
4
5  # Guide
6
7  ## Summary [toc]
8
9  ## Setup
10
11 ## Usage
```

Target, passing (the TOC heading is listed like any other heading):

```text
1  ---
2  title: Guide
3  ---
4
5  # Guide
6
7  ## Summary
8
9  - [Summary](#summary)
10 - [Setup](#setup)
11 - [Usage](#usage)
12
13 ## Setup
14
15 ## Usage
```

- Headings of the file: lines 5, 7, 13 and 15. Range `2..4`: Summary, Setup, Usage are listed
  (H2), the H1 is outside the range. Rows `- [Summary](#summary)`, `- [Setup](#setup)`,
  `- [Usage](#usage)` are the lines 9 to 11. No finding.
- The same target with the comment alone on the line above the heading (`<!-- omit in toc -->`
  on line 7, `## Summary` on line 8, the list `- [Setup](#setup)` and `- [Usage](#usage)` on
  lines 10 and 11; `## Setup` and `## Usage` stay on lines 13 and 15, the extra comment line
  cancels the removed `Summary` row): Summary is omitted, the rows are Setup and Usage. No
  finding.
- The same target with the trailing form `## Summary <!-- omit in toc -->` on line 7 (the
  comment omits nothing) and the list `- [Setup](#setup)` and `- [Usage](#usage)` on lines 9 and
  10 (`## Setup` on line 12, `## Usage` on line 14): the stored text of the heading is `Summary`
  (the trailing comment is dropped, 2.6), so it matches the template heading `Summary` and there
  is no `MDTLE-H001`. The heading is listed like any other: its raw content is `Summary <!-- omit in
toc -->` and its base slug is `summary-` (the KNOWN GAP reading). The list lacks it:
  `MDTLE-H302` `Heading: Section 'Summary': [toc] 1 heading(s) not listed: ['Summary <!-- omit in
toc -->']`, anchor line 7. With the list of the first target (the entry `- [Summary](#summary)`
  too) the entry is dead, because the heading's slug is `summary-`: `MDTLE-H303` `entry 'Summary'
links to '#summary', no listed heading has this anchor` and the same `MDTLE-H302`. The spec does
  not derive the list text that would make this heading pass; `--fix-toc` writes the rows of
  the builder.
- The template `## Summary [toc] [toc:omit]` with the plain target `## Summary` (no comment) and
  the list `- [Setup](#setup)` and `- [Usage](#usage)`: no finding. The tag omits the target
  heading that the template heading matches; the heading still takes part in the slug map. With
  the list of the first target (Summary listed) the entry `Summary` is dead: `MDTLE-H303` `entry
'Summary' links to '#summary', no listed heading has this anchor`, and `MDTLE-H302` is not given
  (no row is missing).
- `--fix-toc` rewrites the list of each variant to its rows, from the same builder and the same
  omitted-by-tag lines as the check, so a second run writes nothing.

#### TOC fixtures and tests

The contract of the TOC tests, written in phases T2b, T3b, T4f, U2b and T5b (the agent that
writes a test is not the one that wrote the code). Pair fixtures use the default settings; a case that needs other settings is a unit test
or a CLI fixture with its own config. Names are `pass-<what is true>` and `fail-<what goes
wrong>`; every code has at least one of each.

- Revision C15 (phase U1): the pair fixtures written before it put the omit comment at the END of
  the heading line (`## Summary <!-- omit in toc -->`, also with a disable directive before it).
  That form no longer omits, so phase U2b rewrites every such target to the line-above form
  (`<!-- omit in toc -->` alone on the line before `## Summary`, a disable directive stays at
  the end of the heading line) and re-pins the line numbers of the expected findings.
- Pair fixtures `tests/fixtures/pairs/<CODE>/<case>/template.md` and `target.md`, tests
  `tests/target/heading/<CODE>-<name>.test.ts`:
  - `MDTLE-H300`: `pass-list-after-heading`, `pass-list-written-by-extension`,
    `pass-nothing-to-list` (every heading omitted, by comment above or by `[toc:omit]`, or out
    of range, no list), `fail-no-list`,
    `fail-list-after-next-heading`, `fail-list-only-in-fence`, `fail-list-before-heading`;
  - `MDTLE-H301`: `pass-all-items-links`, `pass-nested-links`, `fail-text-item`,
    `fail-reference-link-item`, `fail-external-link-item`, `fail-task-box-item`,
    `fail-multi-line-item`;
  - `MDTLE-H302`: `pass-all-listed`, `pass-deeper-than-range-not-listed`, `pass-omitted-heading`
    (both omit comments, alone on the line above), `pass-omitted-by-comment-above` (the
    owner example: `<!-- omit in toc -->` above the TOC heading, list `Setup`, `Usage`),
    `pass-omitted-by-template-tag` (template `## Summary [toc] [toc:omit]`, plain `## Summary`
    in the target, list `Setup`, `Usage`; see also the two cases that follow), `pass-omitted-by-template-tag-on-repeat-run` (a `[toc:omit]` on a `[repeat]` heading, every instance left out), `pass-omitted-by-comment-and-template-tag` (the comment and the tag on one heading,
    no finding), `pass-heading-lists-itself` (template `## Summary [toc]`, the list holds
    `Summary`, `Setup`, `Usage`; the owner example), `pass-heading-in-fence`,
    `pass-depth-argument`, `pass-from-argument`, `pass-leading-deeper-row-dropped` (Q-T1),
    `fail-heading-missing`, `fail-several-missing-one-finding`, `fail-toc-heading-not-omitted`,
    `fail-dead-entry-leaves-heading-unlisted`, `fail-trailing-omit-comment-does-not-omit` (a
    heading `### Hidden <!-- omit in toc -->` is listed, its stored text is `Hidden` and it
    still matches; the list lacks it, so `MDTLE-H302` names the raw content
    `Hidden <!-- omit in toc -->`), `fail-omit-comment-after-blank-line` (a blank line
    between the comment and the heading breaks the omit: `MDTLE-H302` names the plain raw
    content);
  - `MDTLE-H303`: `pass-code-span-and-emoji-slug`, `pass-duplicate-suffix-anchors` (Q-T2),
    `pass-numbered-heading-slug`, `fail-anchor-typo`, `fail-entry-for-omitted-heading` (comment
    above), `fail-entry-for-heading-omitted-by-tag` (the entry `Summary` for a heading omitted
    by `[toc:omit]`), `fail-entry-for-heading-out-of-range`;
  - `MDTLE-H304`: `pass-escaped-text` (`A \& B`, `Foo\_bar`), `pass-code-span-and-emphasis`,
    `pass-link-image-and-html-dropped`, `fail-renamed-heading`, `fail-unescaped-ampersand`,
    `fail-image-text-kept`;
  - `MDTLE-H305`: `pass-document-order`, `fail-two-entries-swapped`, `fail-reversed-list`
    (the count of pairs);
  - `MDTLE-H306`: `pass-two-space-nesting`, `pass-tab-nesting`, `pass-four-space-nesting`,
    `pass-skipped-level`, `fail-flat-list`, `fail-child-too-deep`;
  - `MDTLE-H307`: `pass-same-name-twice-each-once`, `fail-heading-listed-twice`,
    `fail-third-entry-for-two-same-slugs`.
  - Common: a target where `D` has no match gives no TOC finding (only `MDTLE-H001`); a trailing
    omit comment on the TOC heading (`## Summary <!-- omit in toc -->`) does not stop the match
    (its stored text is `Summary`): the heading is listed and the usual findings apply; a
    `[toc:omit]` template heading with no match omits nothing and
    gives no finding; two `[toc]`
    headings; `[toc:depth:N]` and `[toc:from:N]`; `disable-line` on the TOC heading
    (`MDTLE-H300`, `MDTLE-H302`) and a `begin disable` range around the list (`MDTLE-H303`); CRLF input.
- Template fixtures `tests/fixtures/templates/<CODE>/<case>.md`, tests under `tests/syntax/`:
  - `MDTLE-S102`: `fail-toc-depth-zero`, `fail-toc-depth-seven`, `fail-toc-depth-two-digits`,
    `fail-toc-from-leading-zero`, `fail-toc-unknown-argument`, `fail-toc-depth-without-number`
    (on a heading), `fail-toc-malformed-on-key-line` (after a frontmatter key, with a numeric
    argument such as `[toc:depth:0]`, which pins the predicate: it is `MDTLE-S102`, not `MDTLE-S103`),
    `fail-toc-omit-with-argument` (`[toc:omit:x]` and `[toc:omit:3]` on a heading, and after a
    key);
  - `MDTLE-S103`: `fail-toc-after-frontmatter-key` (bare `[toc]` after a key, one finding per tag,
    also with `[toc:depth:3]`), `fail-toc-omit-after-frontmatter-key` (`[toc:omit]` after a
    key, the `Field '{key}'` form), `pass-toc-standalone-frontmatter-line` (`# [toc]`, inert),
    `pass-toc-standalone-with-argument` (`# [toc:depth:3]`, inert),
    `pass-toc-in-mixed-comment-line` (`# note [toc]`, inert), `pass-toc-omit-standalone`
    (`# [toc:omit]` alone on a line, inert);
  - `MDTLE-S102` pass: `pass-toc-standalone-malformed-argument` (`# [toc:x]` and `# [toc:omit:3]` on
    a standalone comment line are not reported);
  - `MDTLE-S100` pass: `pass-toc-bare-is-known` (no `MDTLE-S100` for a bare `[toc]` anywhere in the
    frontmatter);
  - `MDTLE-S105`: `fail-toc-on-template-only-heading`, `fail-toc-second-copy-of-form`,
    `fail-toc-from-below-depth`, `fail-toc-omit-second-copy` (`[toc:omit] [toc:omit]`, reason
    `already set by [toc:omit]`), `fail-toc-omit-on-template-only-heading` (reason `the heading is
[presence:template-only]`, also for a second copy); `pass-toc-omit-forms` (`[toc:omit]`
    alone, with `[toc]`, with `[toc:from:N]` and `[toc:depth:N]`, in both orders: no finding);
  - `MDTLE-S101`: `fail-toc-typo`; plus a pass case for the four forms (`pass-toc-forms` gains
    `[toc:omit]`), the case-insensitive spelling and `# note [toc]` (inert).
- Unit tests (`tests/unit/`): the settings reader (defaults, each `MDTLE-E003` and `MDTLE-E004` case of
  "TOC settings"); the inline scanner (a table of the 9 rules and the examples above); entry text
  (the escape set, code spans, emphasis, links, images, HTML); the slugger (a table per mode,
  including `a--b`, `-launch`, `1-scope`, `use-foo_bar`); the duplicate map (`a`, `a-1`, `a-1`);
  omit (both comments alone on the line above, the trailing form that does NOT omit with any
  number of spaces before the comment, a blank line between, an indented comment, text before the
  comment, another trailing comment, the omitted-by-tag lines through the builder input and
  the helper that computes them from a match, with a repeat run and with no match); levels and arguments (`2..4`, `from`, `depth`, empty range); the rows builder
  (relative levels, Q-T1, skipped levels); the formatter (each marker, `indentSize`, ordered
  counters and resets, two-digit counters, the empty list); the pairing (anchor groups,
  repeat, dead); the expected-depth stack against the reader on the formatter output; the block
  selection (first block, next heading ends it, a list in a fence, a marker change).
- Round trip (`tests/unit/`): for each heading set of the fixtures, `check(format(build(h)))`
  has no finding and the reader reads the formatted text back as the rows; `--fix-toc` is a
  fixed point.
- CLI fixtures `tests/fixtures/cli/fix-toc-<case>` (output compared in `plain` and `json`):
  rewrite, second run no-op (file bytes and mtime unchanged), refused for a NOT-LINK item,
  refused for no list, a file with CRLF, a file with a BOM, no final newline, two `[toc]`
  headings in one file, file-list mode (lint-staged), `--fix-toc --verify` (`MDTLE-E203`),
  `tocFixed` in JSON and the `fixed [toc] lines` row in text, `--quiet`, a `.vscode/settings.json`
  with other settings that changes nothing, a `toc:` block with each key, a config error per
  key; `--verify` of a template with `[toc]`, `[toc:from:2]`, `[toc:depth:3]` (text token order
  and JSON `rules`, `[toc:omit]` printed after `toc:depth:N`), with a pin that the verify JSON
  template keys are unchanged; `--fix-toc` with a `[toc:omit]` heading (the list leaves it out and
  the check passes) and with an omit comment above a heading.

#### TOC why this design

- The extension is the reference because authors already use it; a second format would make
  the editor and the linter fight on every save. The check is lenient on what the extension
  makes configurable (marker, ordinals, indent unit) and strict on what a reader sees (text,
  anchor, order, nesting, missing and repeated entries).
- One list builder for the check and the generator, because the two disagreeing is the main
  risk: a check that rejects what the generator writes is a loop.
- Compare reader `depth` against a depth computed by the same algorithm over the expected rows,
  because the reader does not know heading levels (2.13) and a skipped level makes the unit
  count differ from the nesting.
- The generator never inserts a list and refuses a block with a NOT-LINK item, so a prose list
  after the heading is never overwritten; the author writes the first list (or the extension
  creates it) and the tool keeps it right.
- Findings are errors and per cause, as the other heading codes, so `disable-line` works.
- The two quirks are copied so that the extension and `--fix-toc` produce the same file.

### 2.15 Heading numbering (`[numbering:decimal]`)

One opt-in template-wide tag, written as a standalone comment line in the template frontmatter,
asks that the target headings carry decimal numbers by nesting depth: `## 1. Setup`, `### 1.1
Install`, `### 1.2 Configure`, `## 2. Usage` (ADR 0019, change C16). The tool CHECKS the numbers
(six target findings, `MDTLE-H108` to `MDTLE-H203`) and checks the numbers written in the TEMPLATE
(one template error, `MDTLE-H204`). It never WRITES them: numbering is report-only (below). The
matcher is UNCHANGED (option C of the proposal): the template carries the numbers and still
matches a heading on its exact text, so numbering adds findings and changes no match, run, tail,
extra list or order list. Every other rule is unchanged by the tag.

Status: IMPLEMENTED, the base tag (`decimal`, `dot`, `nodot`, `from:N`) and change C17. History:
specified by phase N1 (docs only), implemented by N2 (grammar), N3 (engine), N4 (rules and
fixtures; N4a registered `MDTLE-H108` and `MDTLE-H109`, N4b `MDTLE-H200` to `MDTLE-H202`, N4c `MDTLE-H203` and
`MDTLE-H204`) and N5 (CLI and docs). Change C17 (owner decisions of 2026-11-12, plan Epic F) adds, in
this section only, specified by phase F1 (docs only) and implemented by F2 (grammar), F3 (engine)
and F4 (rules, `--verify`, docs): the part `:start:N`, the heading tag `[numbering:skip]`, the
hints of the messages `MDTLE-H108` and `MDTLE-H109`, the decisions of "Numbering small decisions" and the
nested `compare-numbering` rule of 2.11. The test phases of C17 (F2b, F3b, F4f) are the ones that
pin it. The 4.3 table holds the rows of the seven codes (the table is read by `pnpm run check:rules`, which
needs a registered rule per row). The allocation is in "Numbering output (`--verify`, JSON) and
code allocation"; the known limitations are in "Numbering known gaps and why this design".

Terms:

- NUMBERED HEADING: a target heading whose level is `from` or deeper (`from` is the argument
  of the tag, default 2). A heading above `from` is not numbered and is never checked; with the
  default the H1 title is not numbered.
- HEADINGS OF THE FILE: the target headings of 2.6 and `grammar.md` "Heading extraction rules",
  in file order: ATX lines at column 0, outside fenced code. Setext headings are not headings
  (2.13, as for the TOC); a `#` line inside a multi-line HTML comment is a heading (2.6, "Known
  limitation, kept on purpose"); line endings are already normalized to LF (1.1).
- STORED TEXT of a heading: the text of 2.6 (recognized trailing tags peeled, a trailing HTML
  comment such as a disable directive dropped, no leading or trailing blanks). The number prefix
  is read from the stored text. Every message prints the stored text as written, never the text
  without its number.
- PREFIX, NUMBER, PARTS: see "Numbering prefix parser". The PARTS of `1.2.3` are 1, 2 and 3; a
  final dot is not a part.
- SIBLING RUN: the numbered headings that share one parent (or, at the top, one scope: the
  headings between two headings of level below `from`), in file order. Their last parts count
  up from START.
- START (change C17): the argument `N` of `:start:N`, 0 to 99, default 1: the last part that
  the FIRST heading of every sibling run must carry. Every later sibling carries the previous
  last part plus one.
- SKIPPED HEADING (change C17): a target heading that the tag `[numbering:skip]` of its
  template heading excludes, with its whole subtree, from the walk (below). It is not checked,
  takes no slot in a sibling run and is not a parent.
- DEPTH of a heading: its number of numbered ancestors plus one (nesting, not level).
- REFERENCE number of a heading: the number the walker gives it for its children and for the
  next sibling (below). It is the expected number, corrected where the written one was wrong.
- CANONICAL form of a number the tool computes: its parts joined by `.`, plus a final `.` when
  the tag says `:dot`. A number the author wrote is printed as written.

#### Numbering tag forms and placement

The tag has two placements: the template-wide switch, a standalone comment line of the template
frontmatter, in the family of the filename comment (2.5) and of `# [unique-headings-names]`
(2.11), which binds to no key; and (change C17) the heading tag `[numbering:skip]`, a suffix of
a template heading. Keywords are case-insensitive (section 2). The forms of the switch (the
parts come in this order only, each optional part at most once):

| Form                                           | Meaning                                                                                                                                   |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `[numbering:decimal]`                          | Decimal numbering from level 2, every sibling run starting at 1; the final dot is not checked                                             |
| `[numbering:decimal:dot]`                      | Every number must end with a dot (`1.`, `1.1.`)                                                                                           |
| `[numbering:decimal:nodot]`                    | No number may end with a dot (`1`, `1.1`)                                                                                                 |
| `[numbering:decimal:from:N]`                   | Numbering starts at level `N` (a single digit 1 to 6); the levels above are not numbered                                                  |
| `[numbering:decimal:start:N]` (C17)            | Every sibling run starts at `N` (an integer 0 to 99, default 1); a number part `0` is valid only with `start:0`                           |
| `[numbering:decimal:dot:from:N:start:N]` (C17) | All three parts; `:nodot` likewise; `dot`/`nodot` and `from` may each be left out, the order is `decimal`, `dot`/`nodot`, `from`, `start` |
| `[numbering:skip]` (C17)                       | On a template heading: that heading and its subtree are left out of the numbering walks and take no slot (below)                          |

There is no other style (`alpha`, `roman`) in this release and no per-heading numbering scope
(a tag on a template heading numbering its region is not built). The arguments of the switch
are `decimal` (the style), then `dot` or `nodot` (the FORM, omitted means the form is not
checked), then `from:N`, then `start:N`. The heading form of any switch argument
(`[numbering:decimal...]` on a heading) is a misplaced tag (below); `skip` is the only heading
form.

`start:N` (change C17, owner decision A). `N` is an integer from 0 to 99 written in decimal
digits: no sign (`+1` and `-1` are malformed), no fraction, no exponent, and NO leading zero,
exactly as `from:N` refuses `from:03` (`start:0` is the only form that begins with `0`;
`start:00`, `start:01`, `start:05`, `start:100` and `start:-1` are malformed). `start:1` is
the default and means the same as no `start` part. The check is a grammar semantic predicate
like `numberingLevel` (a new `numberingStart`), so it holds after a key and on a standalone line
as well as anywhere else the grammar reads the tag. A bad `N` (out of range, a non-digit, an
empty argument, a leading zero) is `MDTLE-S102`, the malformed row of the placement table below.

`start` changes only the numbers the walker EXPECTS; it adds no finding of its own and never
changes the other parts of the tag:

- Every sibling run starts at `N`: the first numbered heading under any parent carries the last
  part `N` (the number of its parent, a dot, `N`), and every later sibling carries the previous
  last part plus one. This holds for every level and every parent, the top run included, and a
  heading above `from` restarts the run at `N`.
- A number part `0` is valid ONLY with `start:0`. Without a `start` part or with any other value
  (`start:1` included), a `0` part is BAD (`MDTLE-H109`, the hint of "Numbering messages and hints")
  exactly as before change C17, so a template without `start:0` behaves byte for byte as it did.
  With `start:0` the parts are `part = 0 | [1-9][0-9]*` (still no leading zero: `00` and `01` are
  BAD).
- It combines with the FORM without change: the canonical expected number is the parts joined by
  `.`, plus a final `.` under `:dot`. It combines with `from` without change: `from` picks the
  first numbered level, `start` the first last part of every run.
- Sequences. With `start:0`, `from:2`, no form: H2 headings carry `0`, `1`, `2` ...; the children
  of the H2 `0` carry `0.0`, `0.1`, `0.2`, the children of `1` carry `1.0`, `1.1`, and so on.
  With `start:0:dot`: `0.`, `1.`, `2.` at the top; `0.0.`, `0.1.`; `1.0.`. With `start:5`: `5`,
  `6`, `7`; `5.5`, `5.6`; `6.5`. With `from:3:start:0`: each H2 restarts, its H3 children
  carry `0`, `1`, `2` (a heading above `from` restarts the run), and the H4 children of the H3
  `1` carry `1.0`, `1.1`.
- A run that has no previous sibling is described by "is the first of its siblings, expected
  `N`" (`MDTLE-H202`); the walker keeps "no sibling yet" apart from "the last part is 0".

The CANONICAL printed form of the tag (change C17, owner decision A, the rule of
`numberingTagText`): `[numbering:decimal` + `:dot` or `:nodot` if written + `:from:N` unless `N`
is 2 + `:start:N` unless `N` is 1 + `]`, lower case. So `[numbering:decimal:from:2:start:1]` prints
as `[numbering:decimal]`, `[numbering:decimal:dot:from:3:start:0]` as itself; the written text of the tag is not stored. It
applies to `{tag}` in every message (`MDTLE-H109`, `MDTLE-H203`, the `MDTLE-H204` details), to the `--verify`
line `Numbering: [numbering:decimal:start:0]` and to the JSON member `numbering`
(`"decimal:start:0"`, `"decimal:dot:from:3:start:0"`).

Placement cases (one answer per case):

| Written as                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Where                                 | Result                                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `# [numbering:decimal]` alone on a line (any form above)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | template frontmatter                  | the switch (the first such line); scope: every target heading of the file of level `from` or deeper                                                                                                                                                    |
| a second or later numbering line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | template frontmatter                  | the FIRST WELL-FORMED line is the switch and a later numbering line is ignored without a diagnostic; see "Numbering small decisions", m3 (decided, no longer a gap)                                                                                    |
| `title: "x" # [numbering:decimal]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | template frontmatter key line         | inert, not reported (as the filename tag on a key line, 2.5, and `[unique-headings-names]`, 2.11)                                                                                                                                                      |
| `# note [numbering:decimal]` (other text or tags on the line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | template frontmatter comment line     | inert, not reported (only a line holding the tag alone is the switch)                                                                                                                                                                                  |
| `## Setup [numbering:decimal]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | template BODY, a heading of any level | inert; `MDTLE-S103` `Heading 'Setup [numbering:decimal]': tag [numbering:decimal] is not valid in a heading` (the tag is frontmatter-only, 2.7; the label keeps the bracket, as `[frontmatter:optional]` in 2.12); no per-heading numbering exists     |
| `# [numbering:decimal]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | template BODY                         | the same case on an H1 whose text is the bracket: `MDTLE-S103`, and a required exact-text heading that no target has, so every lint run also reports `Missing required heading: '[numbering:decimal]'` (`MDTLE-H001`) and the author sees the mistake  |
| `[numbering]`, `[numbering:]`, `[numbering:roman]`, `[numbering:alpha]`, `[numbering:decimal:x]`, `[numbering:decimal:from:0]`, `[numbering:decimal:from:7]`, `[numbering:decimal:from:03]`, `[numbering:decimal:from:12]`, `[numbering:decimal:dot:nodot]`, `[numbering:decimal:from:3:dot]` (wrong order), `[numbering:decimal:start:100]`, `[numbering:decimal:start:-1]`, `[numbering:decimal:start:+1]`, `[numbering:decimal:start:00]`, `[numbering:decimal:start:01]`, `[numbering:decimal:start:x]`, `[numbering:decimal:start:1.5]`, `[numbering:decimal:start:]`, `[numbering:decimal:start]`, `[numbering:decimal:start:0:from:3]` (wrong order), `[numbering:decimal:start:0:dot]` (wrong order), `[numbering:decimal:start:1:start:2]` (twice), `[numbering:skip:x]`, `[numbering:skip:]` | a key line or a heading               | malformed (`MDTLE-S102`, a known family with a bad argument): `Field '{key}': malformed tag {tag}` or `Heading '{text}': malformed tag {tag}`; the bracket stays in a heading text                                                                     |
| the same malformed forms alone on a line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | template frontmatter                  | malformed; `MDTLE-S102` `Filename comment: malformed tag {tag}` (the message of the standalone line, as `# [filename:case:bogus]`); no switch                                                                                                          |
| `## Appendix [numbering:skip]` (change C17)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | template BODY, a heading of any level | the SKIP heading: the target heading M that it matches (every instance of a pattern or repeat heading) and the target headings inside the target section of M are skipped; see "Numbering skip" below                                                  |
| `[numbering:skip]` twice on one heading                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | template BODY, a heading              | the first copy stays; the later copy gives `MDTLE-S105` with the reason `already set by [numbering:skip]`; one warning per later copy (as `[toc:omit]`, 2.14)                                                                                          |
| `[numbering:skip]` on a `[presence:template-only]` heading                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | template BODY                         | no effect; `MDTLE-S105` with the reason `the heading is [presence:template-only]` (2.7). The template walk skips a template-only heading and its descendants anyway, so only the TARGET side is unchanged: a set-aside target text is numbered         |
| `[numbering:skip]` on a heading that has no match in the target (an absent optional heading, an unchecked heading, a sibling taken as a mismatch)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | template BODY                         | nothing is skipped in the target, no finding; the template walk still skips it                                                                                                                                                                         |
| `[numbering:skip]` in a template without a switch line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | template BODY                         | no effect and no diagnostic: no walk runs, so there is nothing to leave out (the `--verify` token is still printed)                                                                                                                                    |
| `title: "x" # [numbering:skip]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | template frontmatter key line         | misplaced heading tag (as `[toc]`, 2.14): `MDTLE-S103` `Field 'title': tag [numbering:skip] is not valid in frontmatter`; no effect. (A switch argument after a key, `# [numbering:decimal]`, stays inert: it is a frontmatter tag in a key position.) |
| `# [numbering:skip]` alone on a line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | template frontmatter                  | misplaced: `MDTLE-S103` `Filename comment: tag [numbering:skip] is not valid in frontmatter` (the label of the standalone numbering line); it is no switch and does not count as the first numbering line                                              |
| `# note [numbering:skip]` (other text or tags on the line)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | template frontmatter comment line     | inert, not reported                                                                                                                                                                                                                                    |
| `# [numbering:skip]`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | template BODY                         | an H1 whose text is empty and which carries the tag: a required exact-text heading that no target has, `Missing required heading: ''` (`MDTLE-H001`) on every lint run (as `# [unique-headings-names]`, 2.11)                                          |
| `[numbering:skip]` on a template line that is not a heading (a paragraph, a list item, a table cell, inside a fence)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | template BODY                         | not a tag: only the end of a heading line and the frontmatter are read for tags (2.6, 2.7), so it is text, inert and not reported                                                                                                                      |
| `[numbering:skip]` on a target heading or line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | a target file                         | inert and not reported (tags in a target are inert, 2.7); on a heading the recognized tag is peeled from the stored text (2.6). A target never declares a skip: only its template does                                                                 |
| `# [numberng:decimal]` (typo)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | template frontmatter                  | unknown tag; `MDTLE-S100` `Comment line {line}: unknown tag {tag}` (2.1); no switch; on a key line `MDTLE-S100`, on a heading `MDTLE-S101`                                                                                                             |
| any form                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | a target file                         | inert (tags in a target are inert, 2.7); a target never carries the switch                                                                                                                                                                             |

Column of the `MDTLE-S102` finding of a malformed numbering tag. On a HEADING the body grammar has
no numbering alternative and refuses the tag at its first token, so the finding is at the word
`numbering` (whatever the argument is; a well-formed `[numbering:decimal]` is `MDTLE-S103`, not
malformed). After a key, or on a standalone line, the frontmatter grammar reads the tag and the
finding is at the first argument token it refuses (for `[numbering]` and `[numbering:]` the
closing `]`; for `[numbering:roman]` the word `roman`; for `from:0` the digit `0`; the
columns of every malformed `start` form and of `skip` are the table below). Likewise the
`[unique-headings-names:...]` columns of 2.11. Change C17 moves ONE existing column, on purpose
(listed below with its tests); on a heading nothing moves: the finding stays at the word
`numbering` also for `[numbering:skip:x]` and `[numbering:decimal:start:100]` (the heading
grammar gains the alternative `skip`, but a malformed numbering tag on a heading is still
reported at its first token).

The moved column. After `from:N` the grammar gains the optional group `(COLON START COLON
numberingStart)?`, so the `:` that follows `from:N` is no longer refused: it enters that group
and the refused token becomes the next one. `[numbering:decimal:from:3:dot]` (wrong order,
`dot` after `from`) used to be refused at the `:` after the `3` (standalone 28, key 33); it is
now refused at `dot`, one position later: standalone 29, key 34 (F2 made the code give 29/34 and
F2b updated, as a deliberate change, every existing assertion of the old column). Every numbering test and fixture was searched; the complete list of what moves:

| File                                                   | Where                                                                                                                                                                | Old (standalone / key) | New (standalone / key) |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------------------- |
| `tests/syntax/syntax/MDTLE-S102-malformed-tag.test.ts` | the `NUMBERING_FORMS` row `["[numbering:decimal:from:3:dot]", 28, 33]` (line ~48), which also feeds `fail-numbering-malformed-on-key-line` and `-on-standalone-line` | 28 / 33                | 29 / 34                |
| `tests/syntax/syntax/MDTLE-S102-malformed-tag.test.ts` | case `fail-numbering-wrong-order` (`threePlaces(..., 28, 33)`, line ~250) and its comment "the `:` after the level is refused"                                       | 28 / 33                | 29 / 34                |
| `tests/unit/tags/numbering-tag.test.ts`                | the `MALFORMED` row `["[numbering:decimal:from:3:dot]", 28, 33]` (line ~45)                                                                                          | 28 / 33                | 29 / 34                |

The heading column of the same fixture (`## A [numbering:decimal:from:3:dot]`) does not move.
Tests with the same shape but no asserted column are unaffected in their assertions
(`tests/unit/tags/numbering-tag.test.ts` line ~267: `[numbering:decimal:from:3:nodot]` and
`[numbering:decimal:from:3:from:4]` are still malformed, their columns would be 29 and 29 as well).
Every other existing form keeps its column: `dot:nodot` (the `nodot` token, 26 / 31), `x` after
`decimal:` (22 / 27), `from:0`, `from:7`, `from:03`, `from:12` (the number token, 27 / 32),
`[numbering:roman]`, `[numbering:alpha]`, `[numbering]` and `[numbering:]`.

The digit of `from` is checked by a grammar predicate like `[toc:depth:N]` (2.14): exactly one
digit from 1 to 6, so `from:0`, `from:7`, `from:03` and `from:12` are malformed even after a
frontmatter key. `from:1` is allowed (the H1 title is then numbered too). The number of `start`
is checked the same way (a predicate on the existing `NUMBER` token): 0 to 99 without a leading
zero, so `start:0` and `start:99` are well formed and `start:00`, `start:01` and `start:100`
are malformed.

Exact columns of the `MDTLE-S102` finding for the malformed `start` and `skip` forms (change C17).
The rule is the one above: the column of the FIRST TOKEN the grammar refuses, with the token
named per row; the values are computed for the grammar shape of "Numbering grammar at spec level"
(`NUMBERING COLON DECIMAL (COLON (DOT_WORD | NODOT))? (COLON FROM COLON numberingLevel)? (COLON
START COLON numberingStart)?`) and for the tags written without `dot`/`nodot` and `from` (each
of those parts shifts the columns by its length, as for `from`). Line 2 of the template, the
column counts from 1; "standalone" is `# [numbering:...]` alone (the `[` is at column 3, so the
column is 3 plus the 0-based index `i` of the refused token in the tag text), "key" is
`n: x # [numbering:...]` (the `[` is at column 8, so 8 plus `i`; compare `from:0` at 27 and 32,
`decimal:x` at 22 and 27 in `tests/syntax/syntax/MDTLE-S102-malformed-tag.test.ts`); on a heading
every form below is at the word `numbering` (column 7 in `## A [numbering...`, as the existing
forms), whatever the argument:

| Tag as written                            | Refused token                                                                             | `i` | Standalone | Key |
| ----------------------------------------- | ----------------------------------------------------------------------------------------- | --- | ---------- | --- |
| `[numbering:decimal:start:100]`           | `100` (predicate)                                                                         | 25  | 28         | 33  |
| `[numbering:decimal:start:00]`            | `00` (predicate)                                                                          | 25  | 28         | 33  |
| `[numbering:decimal:start:01]`            | `01` (predicate)                                                                          | 25  | 28         | 33  |
| `[numbering:decimal:start:-1]`            | `-`                                                                                       | 25  | 28         | 33  |
| `[numbering:decimal:start:+1]`            | `+`                                                                                       | 25  | 28         | 33  |
| `[numbering:decimal:start:x]`             | `x`                                                                                       | 25  | 28         | 33  |
| `[numbering:decimal:start:]`              | the closing `]`                                                                           | 25  | 28         | 33  |
| `[numbering:decimal:start]`               | the closing `]`                                                                           | 24  | 27         | 32  |
| `[numbering:decimal:start:1.5]`           | the `.`                                                                                   | 26  | 29         | 34  |
| `[numbering:decimal:start:0:dot]`         | the `:` after the `0`                                                                     | 26  | 29         | 34  |
| `[numbering:decimal:start:0:from:3]`      | the `:` after the `0`                                                                     | 26  | 29         | 34  |
| `[numbering:decimal:start:1:start:2]`     | the `:` after the `1`                                                                     | 26  | 29         | 34  |
| `[numbering:skip:x]`, `[numbering:skip:]` | the word `skip` (the frontmatter grammar has no `skip` alternative: it is a heading form) | 11  | 14         | 19  |

`[numbering:skip]` alone, with no argument, is not malformed after a key or on a standalone line:
it is the misplaced heading tag, `MDTLE-S103` (placement table), at the column of its `[`.

#### Numbering prefix parser

One function reads the PREFIX of the stored text `T` of a heading. It is the only reader of a
number: the walker, the template check and the `compare-numbering` option of 2.11 call it, and
no number regex lives anywhere else (the prefix parser is `src/engine/numbering.ts`; the rule
"no tag regex outside the grammar" is about tags, and a prefix is not a tag).

1. `T` is empty, or its first character is not an ASCII digit: NONE (the heading has no
   number).
2. Let `W` be the WORD of `T`: the characters up to the first space or tab (all of `T` when
   there is none).
3. `W` is a NUMBER when it is `part ("." part)* "."?`, with `part = [1-9][0-9]*` (no leading
   zero, any number of digits; change C17: `part = 0 | [1-9][0-9]*` when the effective
   numbering line says `start:0`, so the part `0` is read only then, `00` and `01` still never),
   AND `T` has BARE TEXT: at least one more character after the
   spaces and tabs that follow `W`. The result is OK: PARTS are the parts in order (kept as
   digit strings, compared as integers), DOT is true when `W` ends with `.`, BARE is the text
   after those blanks.
4. Otherwise the result is BAD, and `{prefix}` of the finding is `W`.

Examples: `1. Setup`, `1.2 Setup`, `1.2. Setup` and `10 Setup` are OK; `Setup` and `(1) Setup`
are NONE; `1)Setup`, `1.Setup`, `01. Setup`, `1..2 Setup`, `3D models` and a lone `1.` are BAD;
`0. Intro` and `1.0 Intro` are BAD without `start:0` and OK with it (parts 0, and 1 then 0);
`2026 plans` is OK with the number 2026 (known limitation: a heading that starts with a number by
nature reads as numbered and has no escape syntax; `disable-line` removes only that heading's
own finding, see "Numbering known gaps and why this design"; the template remedy is
`[numbering:skip]` on the template heading that names it, or a pattern heading).

The prefix parser is the one reader of a number, so it takes the part grammar of the effective
numbering line as its only configuration (the zero part of `start:0`). The `compare-numbering`
key of 2.11 calls it with that same line: with `start:0` it reads `0. Notes` as the number 0 and
the bare text `Notes`; without a numbering line, or with any other `start`, a `0` part is BAD
there too, exactly as before change C17.

#### Numbering check and findings

For each target of a template with an effective numbering line the walker runs once over the
headings of the file and gives each numbered heading at most ONE finding, the first cause in
this order (ONE CAUSE PER HEADING; a later cause shows when the earlier one is fixed):

1. missing (`MDTLE-H108`): the prefix is NONE.
2. malformed (`MDTLE-H109`): the prefix is BAD.
3. depth (`MDTLE-H200`): the number has `k` parts and the depth is `d`, `k` is not `d`.
4. parent (`MDTLE-H201`): the parts before the last are not the reference number of the parent.
5. sequence (`MDTLE-H202`): the last part is not the previous sibling's last part plus one (START
   for the first sibling: 1 by default, `N` under `start:N`).
6. form (`MDTLE-H203`): the tag says `:dot` and DOT is false, or `:nodot` and DOT is true. Without
   `:dot` or `:nodot` this step never runs.

The walk keeps a stack of numbered ancestors; each frame holds the reference number of a
heading and the LAST PART of its latest child (none at the start). A ROOT frame sits at the
bottom with the reference number empty.

- A heading of level below `from` is not numbered. It starts a new scope: the stack is emptied
  down to the root and the root's last part is reset, so the numbering of the next numbered
  heading restarts at START, 1 by default (`from:2` and two H1 titles: each H1 restarts;
  `from:3`: each H2 restarts). A SKIPPED heading of a level below `from` does not restart:
  it is not walked at all (the skip bullet below).
- A SKIPPED heading (change C17, `[numbering:skip]`, "Numbering skip") is not walked: the walk
  jumps over it and over every target heading inside its target section (up to the next
  heading of its level or lower). It gets no finding, takes no slot in the sibling run of its
  parent (the last part of the parent is left as it was), is not pushed as a frame (so it is
  nobody's parent) and does not restart a scope, whatever its level. The headings before and
  after it are judged as if it were not in the file. A skipped heading that is itself inside
  the subtree of another skipped heading changes nothing more.
- For a numbered heading H: pop every frame whose level is H's level or deeper; the top frame is
  the PARENT. The DEPTH is the number of heading frames on the stack plus one. This is the
  nesting algorithm of 2.14 applied to the numbered headings, so a skipped level (an H4 straight
  under an H2) adds ONE part: depth counts nesting, not levels. The expected last part is the
  parent's last part plus one (START when none yet, so 0 under `start:0`: "none yet" and "the
  last part is 0" are different states); the expected number is the parent's reference
  number plus that part.
- RESYNC, on the WRITTEN number. After the check the parent's last part is set to: the expected
  last part for missing, malformed and depth (there is no usable written part); the WRITTEN last
  part for parent, sequence, form and a clean heading. So one deleted section is one `MDTLE-H202`
  on the next heading, and the headings after it follow the written numbers without further
  findings. The same holds for a parent finding: the next sibling is judged by the last part,
  and by the corrected parent chain, not by the wrong prefix.
- The reference number of H, pushed as a new frame with an empty last part: the parent's
  reference number plus H's (resynced) last part. Children are judged against it, whatever
  H's written prefix was: a heading with an error does not cascade onto its subtree.
- A suppressed finding (4.4) still moves the reference: suppression filters the output only
  (4.1 step 8). So `disable-line` removes only the finding of that heading; the follow-on
  finding that the same wrong number causes on the next heading stays (known limitation, see
  "Numbering known gaps and why this design").

Findings (severity error, category `heading`, `src/rules/heading.ts`, phase `target`, step
`headings`, message prefix `Heading: ` as for every code of that category; all suppressible,
DIR6). `{text}` is the stored text of the heading as written, `{tag}` the numbering tag REBUILT
from the settings of the template line (`numberingTagText` in `src/engine/numbering.ts`: lower
case; the defaults `:from:2` and `:start:1` are not echoed, so `[numbering:decimal:from:2:start:1]`
prints as `[numbering:decimal]`; the written text is not stored). The detail is the part after the prefix
and `'{text}': `, and it is shared with the template error `MDTLE-H204` (below):

| Code         | Name                     | Message                                                                                                                                                                           | Anchor (DIR5)    |
| ------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `MDTLE-H108` | heading-number-missing   | `'{text}': no number (expected '{expected}')`                                                                                                                                     | the heading line |
| `MDTLE-H109` | heading-number-malformed | `'{text}': '{prefix}' is not a valid number for {tag}`                                                                                                                            | the heading line |
| `MDTLE-H200` | heading-number-depth     | `'{text}': number '{number}' has {k} part(s), expected {d}`                                                                                                                       | the heading line |
| `MDTLE-H201` | heading-number-parent    | `'{text}': number '{number}' does not extend the number '{parent}' of its parent '{ptext}'`                                                                                       | the heading line |
| `MDTLE-H202` | heading-number-sequence  | `'{text}': number '{number}' follows '{prev}', expected '{expected}'`, or `'{text}': number '{number}' is the first of its siblings, expected '{expected}'` (no previous sibling) | the heading line |
| `MDTLE-H203` | heading-number-form      | `'{text}': number '{number}' lacks the final dot required by {tag}` (`:dot`) or `'{text}': number '{number}' has a final dot, forbidden by {tag}` (`:nodot`)                      | the heading line |

- `{expected}` is the canonical expected number, `{number}` the number as written (the word `W`
  of the prefix parser, WITHOUT its final dot, as the worked examples 2 and 5 print `'3'` for
  `3. Usage`; only `MDTLE-H203` prints `W` whole, `'1.2.'`), `{k}` its number of parts, `{d}` the depth, `{parent}` the canonical
  reference number of the parent and `{ptext}` the stored text of the parent heading,
  `{prev}` the canonical reference number of the previous sibling (its last part is the
  parent's last part before this heading), `{prefix}` the word of a BAD prefix.
- `MDTLE-H201` can only occur under a numbered parent: under the root a wrong prefix is a depth
  finding first (the depth is 1).
- One finding per heading, one finding per line: every anchor is the heading line, so
  `disable-line`, `disable-next-line`, a range and `disable-file` all work (DIR7). The `heading`
  member of a diagnostic (8.1, 8.5) is the stored text of that heading; as every anchor-only
  finding it has no JSON `line` and no `sourceLine` (8.5).
- Emission order: inside step 5 of 4.1, after every other heading finding and after `MDTLE-H103`,
  before the TOC findings (`MDTLE-H300` to `MDTLE-H307`, 2.14): numbering findings in target line
  order. The six rules are registered separately and the pipeline appends unanchored findings
  in registry order (code order), so they are ordered with the side-table sort of
  `docs/architecture.md` (as for the TOC), not by registry order. One walker serves the six
  rules, each reporting the findings of its own cause: the resync does not depend on which
  rules are registered.
- Where numbering findings arise (a consequence of option C, stated once): a heading that the
  template names with its number is pinned by exact text (a wrong number there is a missing
  heading, `MDTLE-H001`, and the template error `MDTLE-H204` when the template itself is wrong), so the
  six findings are about the headings the template does NOT pin: free detail below the template
  outline, extras in a tail, instances of a pattern or repeat heading, and every heading when
  the template names few of them. Inserting or removing a matched numbered section changes the
  number that the template pins for every later section: edit the template too (or write
  such headings as `[pattern:"{digits}. {text}"]`, below).
- Under `start:N` (change C17) nothing in the table changes but the numbers it prints: the first
  sibling of every run is expected to carry `N`, so `{expected}` reads `N` (or `{parent}.N`,
  with the final dot under `:dot`) and `MDTLE-H202` for a first sibling written `N+1` is `number
'N+1' is the first of its siblings, expected 'N'`; `{prev}` of the second sibling is the
  number whose last part is `N`. `{tag}` is the canonical tag with `:start:N` (above).

#### Numbering messages and hints (change C17)

Four shapes of a bad number get a HINT: one fixed short sentence appended to the detail of
`MDTLE-H108` or `MDTLE-H109`, after a semicolon: `{detail}; hint: {text}`. Rules:

- The hint is part of the shared detail (`numberingDetail`), so the template error `MDTLE-H204`
  carries it too (`Heading '{text}': template number: {detail}; hint: {text}`), and the JSON
  `message` has it. It is decided from the stored text `T` of the heading, before the cause, so
  it can only appear on a finding of the cause `missing` (`MDTLE-H108`) or `malformed` (`MDTLE-H109`),
  never on `MDTLE-H200` to `MDTLE-H203`. A hint changes no code, no resync and no count.
- At most one hint per finding. The four shapes are disjoint, so there is no precedence to
  state.
- The texts below are normative (tests pin them verbatim); `{text}` is the sentence after
  `hint: `, without a final period.

| Shape       | Code         | Condition on `T` (the stored text) and `W` (its word, 2.15 prefix parser)                                                                                                                                                                   | Appended text                                                 |
| ----------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| parenthesis | `MDTLE-H109` | `W` starts with an ASCII digit and the first character after its leading run of ASCII digits and dots is `)`: `1)`, `1)Setup`, `1) Setup`, `1.2) Setup`                                                                                     | `; hint: use a dot, not a parenthesis, after the number`      |
| zero        | `MDTLE-H109` | the effective numbering line does not say `start:0`, `W` reads as a number when a part may be `0` (`part = 0 \| [1-9][0-9]*`), at least one part is exactly `0`, and bare text follows `W`: `0. Intro`, `0 Intro`, `1.0 Intro`, `0.1 Intro` | `; hint: a number part 0 needs :start:0 in the numbering tag` |
| non-ASCII   | `MDTLE-H108` | the first character of `T` is a decimal digit (Unicode category `Nd`) that is not `0` to `9`: `１. Setup` (fullwidth), `٣. Setup` (Arabic-Indic), the prefix parser says NONE                                                               | `; hint: write the number with ASCII digits 0-9`              |
| markup      | `MDTLE-H108` | after a leading run of one or more of the characters `*`, `_`, `` ` `` and `~` the next character is an ASCII digit: `**1.** Setup`, `_2_ Usage`, `` `3.` Notes `` (the prefix parser says NONE: the first character is not a digit)        | `; hint: write the number first, before any inline markup`    |

Complete messages (target form; the template form adds `Heading '{text}': template number: `
and drops the prefix `Heading: `):

```text
error MDTLE-H109 Heading: '1)Setup': '1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number
error MDTLE-H109 Heading: '0. Intro': '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag
error MDTLE-H108 Heading: '**1.** Setup': no number (expected '1'); hint: write the number first, before any inline markup
error MDTLE-H108 Heading: '１. Setup': no number (expected '1'); hint: write the number with ASCII digits 0-9
```

A lone `0.` (no bare text) and `01. Setup` get no hint: the zero is not the whole defect. The
hints are not applied by the `compare-numbering` key, which reads the same prefix and never
prints one.

#### Numbering small decisions (change C17)

Decided by the owner on 2026-11-12 and removed from the known gaps. One answer each.

- m3, WHICH numbering line is the switch. A NUMBERING LINE is a standalone comment line of the
  template frontmatter that holds only a bracket of the family `numbering`, any case: a
  well-formed form of the table (`# [numbering:decimal:dot]`) or a malformed one
  (`# [numbering:roman]`, the bare `# [numbering]`). The FIRST WELL-FORMED numbering line in file
  order is the switch. A malformed line is reported (`MDTLE-S102`, once per line) and is never the
  switch, and it does not stop a later well-formed line from becoming it. Every later
  well-formed numbering line, equal to the switch or different, is ignored without any
  diagnostic. A numbering word after a key (`title: x # [numbering:decimal]`), inside other
  comment text, in the template body or in a target is not a numbering line; `# [numbering:skip]`
  alone is `MDTLE-S103`, not a numbering line.
- m5, WHICH `#` lines are headings. The numbering walks read the headings of the file defined
  under "Terms": ATX lines at column 0 outside fenced code. A `#` line inside a fenced block is
  not a heading: it takes no slot and restarts nothing. A `#` line inside a MULTI-LINE HTML
  comment IS a heading (2.6, "Known limitation, kept on purpose"): it takes a slot and, when its
  level is below `from`, restarts the numbering, exactly as a visible heading does. A `#` text
  inside a one-line HTML comment (`<!-- ## x -->`) is not a heading. Setext headings (a text
  line underlined with `===` or `---`) are not headings: they are never numbered, never
  checked, never a parent and never restart a scope.
- m6, nested `compare-numbering` scopes (2.11). Each scope compares with the key of its OWN tag:
  the template-wide scope with the option of the first template-wide line, a region with the
  option of the first `[unique-headings-names]` tag of its heading D. A heading X gets at most
  one `MDTLE-H103`: it is reported when some scope that contains X, using that scope's own key for X
  and for the earlier headings, holds an earlier heading with the same key; `{line}` is the line
  of the EARLIEST such heading over all those scopes. A region with the option inside a
  template-wide scope without it, or the reverse, therefore adds pairs of its own (it is not
  redundant), and a region and the template-wide scope with the same option add nothing to
  each other. 2.11 states the same rule; the code and its comments say exactly this (F3: the
  wording "the outermost decides" in the rule comment was replaced by "the earliest").
- `{number}` under `:dot`. 2.15 has no `{number}` placeholder: the `{number}` of its messages is
  a message field (the number as written, above). The only `{number}` placeholder is that of
  the heading patterns (2.10): the decimal value `-?D+(\.D+)?`, leading zeros allowed, identical
  with `:dot`, `:nodot` and without any form, because a pattern never reads the numbering tag.
  So `[pattern:"{number} {text}"]` matches `1 Setup` and `1.2 Setup` but never `1. Setup` or
  `1.2. Setup` (a final dot is not part of a decimal value) and never a number of three parts;
  under `:dot` write the dots into the pattern (`[pattern:"{digits}. {text}"]`, and
  `{digits}.{digits}. {text}` for two parts), under `:nodot` write `{digits} {text}`. The
  instances are then checked by the walker like any heading (an instance `007 Setup` of a
  `{number}` pattern matches the pattern and is `MDTLE-H109` for the walker).
- A pattern heading after an unnumbered heading. Only the TEMPLATE walk knows pattern headings
  (a pattern heading of the template is an UNKNOWN GAP; a target has no such heading). The
  engine rule, stated: an unnumbered heading (`MDTLE-H108`/`MDTLE-H204` `no number`) is a sibling like
  any other and takes the next slot (the expected last part, resynced); the pattern heading
  that follows sets the parent's last part to UNKNOWN and takes no slot of its own, whatever
  precedes it. The next sibling after the gap is therefore not checked for sequence, its
  `{expected}` is left out (`no number`) when it has no number, and it resyncs on its written
  last part. A pattern heading directly after an unnumbered heading thus gives the same
  result as after a numbered one: the slot of the unnumbered heading is counted, the slot of the
  gap is not. With `[numbering:skip]` on the pattern heading there is no gap (below).

#### Numbering skip (`[numbering:skip]`, change C17)

`[numbering:skip]` on a template heading leaves that heading and its whole subtree out of both
numbering walks (owner decision B). It answers the need to exempt a heading under the switch:
`Appendix`, `References`, a changelog, a heading that starts with a number by nature.

- Placement. A suffix tag of a template heading of any level; the other placements are the
  rows of the placement table (misplaced: `MDTLE-S103`; bad argument: `MDTLE-S102`).
- EFFECTIVE as the per-heading `[unique-headings-names]` switch (2.11): the heading D is
  checked, has a match M (each instance of a pattern or repeat heading, 2.10) and is not
  `[presence:template-only]`. A template-only D gets `MDTLE-S105` and no effect on the target side;
  an absent optional or conditional D, an unchecked D (a missing or unchecked parent, an
  invalid pattern `MDTLE-S104`) and a sibling taken as a mismatch (`MDTLE-H006`) have no match and skip
  nothing in the target.
- TARGET walk (`walkNumbering`). The target headings that M and the target section of M cover
  are SKIPPED: M itself and every target heading inside its target section (the next heading of
  M's level or lower ends it, grammar.md "Target section"), at any depth, named by the template
  or not. The rule layer finds them with the region function that serves the per-heading switch
  of 2.11 and passes the walker the headings in file order, each with a skip mark; the walker
  does not match anything itself. A skipped heading is not walked (see "Numbering check and
  findings"): no finding, no slot, not a parent, no restart. A target heading that no effective
  skip heading covers is walked as before, so an extra heading in the same run is numbered and
  can raise `MDTLE-H108` (its unlisted siblings are not skipped by a neighbour).
- TEMPLATE walk (`walkTemplateNumbering`, `MDTLE-H204`). A heading with the tag, and its template
  descendants (the template headings after it up to the next heading of its level or lower), are
  left out like a template-only heading: no `MDTLE-H204` for them (so `## Appendix [numbering:skip]`
  needs no number), no slot, no restart. The test is textual on the template and does not need
  a match, so it holds for an optional heading that is absent from the target. It is NOT an
  unknown gap: the next template sibling is still checked for sequence against the heading
  before the skipped one (a `[pattern:...]` heading without the skip stays a gap, 2.15 "Numbering
  template numbers"). Skip wins over the gap when both are on one heading.
- Pattern, repeat, order. `[numbering:skip]` combines with `[pattern:...]`,
  `[repeat-rules:...]` and `[order:...]` on one heading in any order. Every instance and its
  subtree are skipped in the target walk, and the pattern heading is no gap in the template
  walk (its instances take no slot). Matching, run, count and order are unchanged: the instances
  are still matched, counted and ordered on their text; skip is not a presence tag.
- TOC. A skipped heading is still listed (numbering reads headings and never the list, and skip
  is not an omission: `[toc:omit]` is the omit tag, 2.14). Entry text and slug are built from
  the raw content as before.
- `unique-headings-names`. A skipped heading is compared like any other (`MDTLE-H103` reads texts
  and regions, not walks); with `compare-numbering` a skipped `3. Notes` is the name `Notes`,
  because the key strips an OK prefix whether or not the heading is walked.
- `--verify`. The heading prints the token `numbering:skip` (the first tag of the kind; below).
- Suppression. A skipped heading has no numbering finding, so there is nothing to suppress; a
  `disable-line` comment on it is harmless.

#### Numbering template numbers (`MDTLE-H204`)

The numbers written in the template headings are checked by the same walker (prefix parser,
order of causes, resync), so a template that cannot state a clean numbering is reported once
per template (not once per target), as a TEMPLATE ERROR (2.7). Rule `heading-number-template`,
category `heading`, severity error, phase `template`; template line of the heading and the
column of the first character of its text; never suppressible (DIR6: the template carries no
directives, DIR4). In a lint run it is printed as an error on the template file in the block of
every pair that uses it, before the targets, and makes the run exit 1; the targets are still
linted with the template as it is. In `--verify` the template FAILS (7.3, 7.5) and the
section `Template heading numbers:` lists the findings in template line order (8.3).

- Message: `Heading '{text}': template number: {detail}`, `{detail}` the detail of the six
  findings above (`MDTLE-H108` to `MDTLE-H203`), `{text}` the template heading text without its
  recognized tags, `{tag}` the numbering tag rebuilt from its settings (as above). One finding
  per template heading, the first cause.
- Headings that take part: the template body headings of level `from` or deeper, in template
  order, outside fenced code. A heading of level below `from` starts a new scope, as in a
  target. Optional and conditional headings take part like required ones. A
  `[presence:template-only]` heading and its template descendants are skipped (they never
  appear in a valid target and their descendants are never checked, 2.6). A heading with a
  `[pattern:"..."]` tag (valid or not: an invalid pattern counts as a gap like a valid one) is
  skipped with its descendants and is an UNKNOWN GAP: the next sibling is not checked for
  sequence (it resyncs on its written last part), and an `{expected}` that would depend on the
  gap is left out (`no number`). So after a gap in the template an unnumbered heading is
  `missing` with no expected number, and its numbered children skip the parent check and the
  sequence check (their reference number is unknown) but keep the depth check. A
  `[presence:template-only]` heading is not counted as a sibling: the headings around it are
  consecutive siblings. Change C17: a heading with `[numbering:skip]` and its template
  descendants are skipped the same way (not counted as a sibling, no `MDTLE-H204` for them) and,
  unlike a pattern heading, it is no gap, also when it carries a `[pattern:"..."]` tag; see
  "Numbering skip". The first sibling of every run is expected to carry START (`start:N`), so
  under `start:0` a template whose first H2 reads `1. Setup` is `MDTLE-H204` `number '1' is the
first of its siblings, expected '0'`, and a template number `0. Intro` is valid only then.
- A template without the numbering line is never checked. A template with the line and no
  heading of level `from` or deeper has nothing to report.
- An unnumbered template heading under the switch is `MDTLE-H204` (`no number`): the template then
  matches only an unnumbered target heading, which `MDTLE-H108` reports. The author numbers the
  template headings, or writes them as patterns.

#### Numbering and the other rules

Principle: numbering is ADDITIVE, like `[unique-headings-names]` (2.11). The walker reads only
the extracted target headings, their levels and lines, never a match or a template position
(change C17: and the skip marks that the rule layer derives from the matches of the
`[numbering:skip]` headings, "Numbering skip"; the walker itself matches nothing). One decision
per case:

- (a) TOC (2.14). The TOC entry text and the slug are built from the RAW content of 2.14, which
  keeps the number prefix: `## 1. Scope` is listed as `[1. Scope](#1-scope)`. 2.14 does not
  change. Every `{heading}` of a TOC finding is a raw content as before, and `{text}` of a
  numbering finding is the stored text; neither is ever printed without its number. Why: the
  extension (the reference of 2.14) slugs the whole heading text, and a TOC that dropped the
  number would not equal the list the extension writes.
- (b) A heading omitted from the TOC (the omit comment, `[toc:omit]`) is still numbered, still
  a sibling, still a parent. Why: numbering reads the headings of the file, never the list;
  omitting is presentation. A TOC that omits section 2 shows 1, 3. The converse holds for
  change C17: a heading skipped by `[numbering:skip]` is still listed in the TOC, because
  skipping is a numbering decision and not an omission; to hide it from the list as well, write
  `[toc:omit]` too.
- (c) Report-only. There is no `--fix-numbering`, so there is no fixer order, no second write
  per file and no generic fixed-report member. Renumbering by hand changes the slug of every
  later numbered heading (`2-scope` becomes `3-scope`): the TOC then reports the dead anchors
  and the changed texts (`MDTLE-H303`, `MDTLE-H304`) and `--fix-toc` rewrites it, in that order, as
  the tool never writes a number. A link to such a heading from outside the TOC is not read
  by any rule, so a dead link there is not reported. Why: a fixer needs a decision for every
  deleted or inserted section, and that is the author's.
- (d) `--verify` and JSON: see "Numbering output".
- (e) Fences, HTML comments, setext headings and CRLF follow the heading conventions of the
  reader (2.13) and of the TOC (2.14): see "Terms". A numbered line inside a fence is not a
  heading and takes no part; a setext heading is not a heading, so it is not numbered, not
  checked, not a parent and does not reset the scope; a heading with a trailing directive
  comment keeps its number (the stored text drops the comment); CRLF never reaches the parser.
- Matcher, patterns, repeats, order. Unchanged: matching is on exact text (2.6, 2.10), so a
  numbered template heading matches only the same text. To number a repeated group, write
  `## [pattern:"{digits}. {text}"] [repeat-rules:same-level]` (2.10): the instances are checked
  by this section as numbered siblings. `[order:...]` keeps reading the heading text: the
  first-number key of `[order:first:number:ascending]` reads the number prefix of `1.1 Step 10`
  as its key; write the key in a pattern placeholder that names the intended number.
- `MDTLE-H103` (2.11). Independent; with the option `[unique-headings-names:compare-numbering]`
  the duplicate test ignores the number prefix of both headings. A skipped heading is compared
  like any other (change C17), and the nested-scope rule is m6 of "Numbering small decisions".
- `MDTLE-H003`, `MDTLE-H102`, `MDTLE-H105`, `MDTLE-H106`, `MDTLE-H107`. A set-aside template-only text (`MDTLE-H003`),
  an unlisted heading, an undeclared child and an extra are target headings: they are numbered
  siblings, and a numbering finding on an extra does not remove it from the `MDTLE-H106` list
  (independent, as 2.11 decided for `MDTLE-H103`).
- Content tags (`MDTLE-C001` to `MDTLE-C003`) and filename, field rules: unchanged.
- `[frontmatter:optional]` (2.12): a target without frontmatter is numbered like any other.
- Disable directives (4.4). A finding anchors on the heading line (a trailing directive
  comment on that line, as for every heading code); a suppressed finding still moves the
  reference.

#### Numbering output (`--verify`, JSON) and code allocation

- `--verify` text: the template-wide switch prints the line `Numbering: [numbering:decimal]`
  (the tag rebuilt from its settings, lower case, the defaults `:from:2` and `:start:1` not
  echoed, other values printed in the order `decimal`, form, `from`, `start`: for example
  `Numbering: [numbering:decimal:dot:from:3]` and `Numbering: [numbering:decimal:start:0]`)
  right after `Frontmatter:` (or after `Unique heading names:`, `Filename:`, or first when
  none of them is printed), then the one blank line before the table (8.3). The only
  per-heading numbering token is `numbering:skip` (change C17: printed after
  `unique-headings-names` and before the TOC tokens, the first tag of the kind, once however
  often it is written; a copy ignored by `MDTLE-S105` and a malformed tag print as written, as
  every heading token). The `MDTLE-S102`, `MDTLE-S103` and `MDTLE-S100` items use the existing
  sections; `MDTLE-H204` has its own section `Template heading numbers:` after `Order tags without
repeat:` (8.3), with the excerpt of the template line.
- JSON verify (8.5): each template gains the member `numbering`, always present, a string
  (the tag body after `numbering:` in lower case, canonical: `decimal`, `decimal:dot`,
  `decimal:from:3`, `decimal:dot:from:3`, and with change C17 `decimal:start:0`,
  `decimal:dot:from:3:start:0`; `from:2` and `start:1` are never printed) or `null` without the switch. Position: right after
  `frontmatterOptional`, so it follows `uniqueHeadingNames` and no existing member moves;
  pinned by the template key-order test of `tests/unit/reporters/json.test.ts`. A verify
  template with `MDTLE-H204` has `status` `fail` (8.5). `schemaVersion` stays 1. A lint JSON
  `heading` member of `MDTLE-H108` to `MDTLE-H203` is the stored text.
- The heading tokens that this feature adds are `compare-numbering` of 2.11 (the token
  `unique-headings-names:compare-numbering`) and, with change C17, `numbering:skip`. The
  verify JSON heading `rules` array carries `numbering:skip` as a string, in the same place.
- Codes (allocated on 2026-11-12 after a check that `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H200` to `MDTLE-H299` were free in 4.2, the
  4.3 tables, `src/` and `tests/`). Allocation, all in the `heading` range and rule file
  `src/rules/heading.ts`; the last column is the phase that registered the rule (history):

| Code         | Name                     | Severity | Phase    | Suppressible | Registered by |
| ------------ | ------------------------ | -------- | -------- | ------------ | ------------- |
| `MDTLE-H108` | heading-number-missing   | error    | target   | yes          | N4a           |
| `MDTLE-H109` | heading-number-malformed | error    | target   | yes          | N4a           |
| `MDTLE-H200` | heading-number-depth     | error    | target   | yes          | N4b           |
| `MDTLE-H201` | heading-number-parent    | error    | target   | yes          | N4b           |
| `MDTLE-H202` | heading-number-sequence  | error    | target   | yes          | N4b           |
| `MDTLE-H203` | heading-number-form      | error    | target   | yes          | N4c           |
| `MDTLE-H204` | heading-number-template  | error    | template | no           | N4c           |

`MDTLE-H205` to `MDTLE-H299` stay free, kept for numbering. `MDTLE-S102`, `MDTLE-S103`, `MDTLE-S100`, `MDTLE-S101` and
`MDTLE-H001` exist and are reused. The 4.3 code pin was 93 rows before N4a, 95 after N4a, 98 after
N4b and is 100 since N4c.

#### Numbering grammar at spec level and engine contract

Names are normative where written; `grammar/*.g4` stays normative for the shape.

- Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT` only: the keyword tokens `NUMBERING`,
  `DECIMAL`, `DOT_WORD` and `NODOT` (case-insensitive by the grammar option; `DOT` is already
  the `.` token, so the word `dot` is `DOT_WORD`, as `NUMBER_WORD` is the word `number`); `FROM`
  exists (2.14) and the argument is the existing `NUMBER` token. The digit check is a grammar
  semantic predicate like `tocLevel` (2.14): exactly one digit from 1 to 6. Change C17 (built
  by F2) adds the keyword tokens `START` and `SKIP_WORD` (`SKIP` is reserved by ANTLR, as `DOT` is taken by the `.` token) in the same mode, and a second
  predicate `numberingStart` on the `NUMBER` token: an integer 0 to 99 without a leading zero.
- Parser `grammar/MdTemplateParser.g4`: `tagFamily` gains `NUMBERING`; `fmTagBody` gains the
  alternative `fmNumberingTag : NUMBERING COLON DECIMAL (COLON (DOT_WORD | NODOT))? (COLON FROM
COLON numberingLevel)? (COLON START COLON numberingStart)? ;` (the last group is change C17),
  and the digit rule is `numberingLevel` (the predicate). Change C17 also adds the body
  alternative `bodyNumberingTag : NUMBERING COLON SKIP_WORD ;` to `bodyTagBody` (the heading tag
  `[numbering:skip]`), whose frontmatter counterpart is a wrong-region tag (`MDTLE-S103`, as
  `bodyTocTag` of 2.14); a numbering bracket on a heading that is not `skip` keeps being refused
  at its first token (`MDTLE-S103` when it is a well-formed switch argument, `MDTLE-S102` when it is
  not). The entry
  rule `tagNumberingWordEntry : LBRACK NUMBERING RBRACK EOF ;` recognises the bare `[numbering]`:
  a family word with no argument is normally an unknown tag, but `[numbering]` is a bracket of a
  known family with a bad argument, so it is malformed (`MDTLE-S102`) and not unknown (`MDTLE-S100`).
  There is NO `bodyTagBody` alternative for the SWITCH: in a heading the switch is the wrong
  region (`MDTLE-S103`); the only heading form is `skip` (change C17, above). There is no new
  `fmLine` alternative either: a standalone
  `# [numbering:decimal]` parses as `fmFilenameLine` (2.12, "Grammar at spec level") and the
  family of the candidate decides what the line is. A standalone malformed line is `MDTLE-S102`
  like the filename line, a standalone typo `MDTLE-S100`.
- AST kind `numbering`, frontmatter only (`FRONTMATTER_KIND_SET`), carrying the form (`none`,
  `dot`, `nodot`), `from` (default 2) and, with change C17, `start` (default 1); after a key it
  is an inert tag. Visitor in its own family file of `src/tags/visitors/`, registered in
  `visitors/index.ts`. Change C17 adds the body AST kind `numbering-skip` (no field), a heading
  tag recorded on the template section like `toc-omit`.
- The switch is `numbering` (style, form, `from`, `start`) or absent on `Frontmatter` and on
  the loaded document model; the first well-formed standalone line wins (m3, above).
- Engine: the prefix parser and the walker (one module, `src/engine/numbering.ts`; the template
  walk is `src/engine/numbering-template.ts`), used by the six target rules, by the template
  check (`MDTLE-H204`) and by `MDTLE-H103` for `compare-numbering`. No rule computes a number or a
  depth anywhere else (drift between the target check and the template check is the risk, as
  for the TOC builder). Change C17 widens the contract of that module only: the prefix parser
  and the walkers take the effective numbering line (the zero part and START), the walker takes
  the target headings with a skip mark, the template walker leaves a skip heading out like a
  template-only heading, and the message detail gains the hints.
- Pins that moved: `tagFamily` first set +1 (`NUMBERING`), `fmTagBody` alternatives +1
  (`fmNumberingTag`), `bodyTagBody` unchanged (the `compare-numbering` argument is not a new
  alternative); the 4.3 code pin (above); `docs/syntax-reference.md` is regenerated by
  `pnpm run gen:syntax-doc` when a rule registers. Change C17 (F2, F4) moves `bodyTagBody`
  alternatives +1 (`bodyNumberingTag`), the lexer keywords +2 (`START`, `SKIP_WORD`) and the
  syntax-reference tag table (new rows for `:start:N` and `[numbering:skip]`); the code pin
  of 4.3 does not move (no new code).

#### Numbering worked examples

Worked example 1, a clean numbered document (file `notes/guide.md`). Template:

```text
1  ---
2  # [numbering:decimal]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Setup
9
10 ## 2. Usage
11
12 ### 2.1 Options
```

Target:

```text
1  ---
2  title: Setup guide
3  ---
4
5  # Guide
6
7  ## 1. Setup
8
9  ### 1.1 Install
10
11 ### 1.2 Configure
12
13 ## 2. Usage
14
15 ### 2.1 Options
```

- Template phase: `# Guide` is above `from` (2) and not checked; `1. Setup` and `2. Usage` are
  the first and second siblings, `2.1 Options` is the first child of `2`: no `MDTLE-H204`.
- Target walk: `Guide` is not numbered; `1. Setup` is 1, `1.1 Install` and `1.2 Configure` are
  `1.1` and `1.2` (the template has no H3 under Setup, so they are free detail), `2. Usage` is
  2, `2.1 Options` is `2.1`. No finding: `✓ notes/guide.md`.
- Variant, no switch: the numbers are plain text, the same result.

Worked example 2, a deleted section is one finding. Template (the numbered headings carry the
numbers they pin; `2. Notes` is optional):

```text
1  ---
2  # [numbering:decimal]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Setup
9
10 ## 2. Notes [presence:optional]
11
12 ## 3. Usage
13
14 ### 3.1 Options
```

Target `notes/guide.md` without `Notes`:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## 1. Setup
8
9  ## 3. Usage
10
11 ### 3.1 Options
12
13 #### 3.1.1 Detail
```

- The matcher is unchanged: `2. Notes` is optional and absent, `3. Usage` matches by text.
- Numbers: `1. Setup` is 1 (parent's last part 1). `3. Usage` is written 3, expected 2: `MDTLE-H202`,
  and the last part resyncs to 3. `3.1 Options` is judged against the reference `3` and passes;
  `3.1.1 Detail` is `3.1.1` under `3.1` and passes (free detail). One finding in all.
- Expected text output (exit 1):

```text
  ✗ notes/guide.md
      error MDTLE-H202 Heading: '3. Usage': number '3' follows '1', expected '2'
        9 | ## 3. Usage
```

- Variant, `Notes` is required: `MDTLE-H001` `Missing required heading: '2. Notes'` as well; still
  one numbering finding. A strict (no resync) alternative would also report `3.1 Options` and
  `3.1.1 Detail`; it was rejected (below).
- Variant, `disable-line MDTLE-H202` on line 9: the finding is removed (`Suppressed:   1`) and the
  following numbers are still judged against 3.

Worked example 3, a level skip (depth counts nesting). Template:

```text
1  ---
2  # [numbering:decimal]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Setup
```

Target:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## 1. Setup
8
9  #### 1.1.1 Details
10
11 ### 1.2 Install
```

- `Details` is an H4 straight under the H2: its depth is 2 (one numbered ancestor), the number
  `1.1.1` has 3 parts: `MDTLE-H200`, and the last part resyncs to the expected 1. `1.2 Install` is an
  H3: the H4 is popped, the parent is `1. Setup`, the depth is 2, the expected last part is 2
  (the resynced 1 plus one): it passes.
- Output (exit 1):

```text
  ✗ notes/guide.md
      error MDTLE-H200 Heading: '1.1.1 Details': number '1.1.1' has 3 part(s), expected 2
        9 | #### 1.1.1 Details
```

- Variant, `#### 1.1 Details`: no finding (two parts for depth 2: the skip itself is not a
  finding; numbering by level is).

Worked example 4, the wrong form with `:dot` (a free detail heading). Template line 2 reads
`# [numbering:decimal:dot]` and the template headings are `# Guide`, `## 1. Setup` and
`## 2. Usage`. Target:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## 1. Setup
8
9  ### 1.1 Install
10
11 ### 1.2. Configure
12
13 ## 2. Usage
```

- `1.1 Install` has the right number and no final dot: the form step runs last and finds the
  dot missing; `1.2. Configure` has it and passes. Output (exit 1):

```text
  ✗ notes/guide.md
      error MDTLE-H203 Heading: '1.1 Install': number '1.1' lacks the final dot required by [numbering:decimal:dot]
        9 | ### 1.1 Install
```

- Variant, no `:dot`: both headings pass (the form is unchecked). Variant `:nodot` (template
  headings written `## 1 Setup` and `## 2 Usage`, which a target copies): line 11 gets
  `'1.2. Configure': number '1.2.' has a final dot, forbidden by [numbering:decimal:nodot]`.
- Variant, a wrong number and a wrong form on one heading: only the number is reported (one
  cause per heading); the form shows after the number is fixed.

Worked example 5, a template number error (`MDTLE-H204`). Template `templates/guide.template.md`:

```text
1  ---
2  # [numbering:decimal]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Setup
9
10 ## 3. Usage
```

Target `notes/guide.md`, written as the template says:

```text
1  ---
2  title: x
3  ---
4
5  # Guide
6
7  ## 1. Setup
8
9  ## 3. Usage
```

- Template phase: `1. Setup` is the first sibling; `3. Usage` follows `1`, expected `2`:
  `MDTLE-H204` on template line 10, column 4 (the `3` of its text). Template headings of level 2
  take part because `from` is 2.
- Lint phase: the template is used as it is, so the target matches both headings by text.
  The walker reads the target numbers: `3. Usage` follows `1`, expected `2`: `MDTLE-H202` on line 9.
  One cause, two codes in two files: it is fixed in the template (`## 2. Usage`), and a
  target written as the template says fails until then.
- Expected output of `md-template-lint --format plain` (exit 1):

```text
Template: templates/guide.template.md
Target:   notes/*.md (1 file(s))

  FAIL templates/guide.template.md (template)
      error MDTLE-H204 Heading '3. Usage': template number: number '3' follows '1', expected '2'
        10 | ## 3. Usage
           |    ^
  FAIL notes/guide.md
      error MDTLE-H202 Heading: '3. Usage': number '3' follows '1', expected '2'
        9 | ## 3. Usage
```

- `--verify` of the template: `FAIL`, the section `Template heading numbers:` with the item and
  its excerpt, `Errors:       1`, exit 1.
- Variant, `## Usage` in the template (no number): `MDTLE-H204` `Heading 'Usage': template number:
no number (expected '2')`.
- Variant, a pattern heading: `## [pattern:"{digits}. {text}"] [repeat-rules:same-level]`
  between the two is an unknown gap: no `MDTLE-H204` for it, and `## 3. Usage` after it is not
  checked for sequence.

Worked example 6, `from:3`: each H2 restarts the numbering. Template line 2 reads
`# [numbering:decimal:from:3]`; template headings `# Guide`, `## Part one`, `### 1. Setup`,
`### 2. Usage`, `## Part two`, `### 1. Install`. Target: the same headings followed, below
`### 1. Install`, by `#### 2.1 Notes`:

```text
5  # Guide
6
7  ## Part one
8
9  ### 1. Setup
10
11 ### 2. Usage
12
13 ## Part two
14
15 ### 1. Install
16
17 #### 2.1 Notes
```

- `Guide`, `Part one` and `Part two` are above `from` and not numbered; each of the two H2
  restarts the numbering, so `1. Install` is the first sibling again. The template walk finds
  nothing.
- `2.1 Notes` is an H4 under `1. Install` (reference `1`): depth 2, two parts, but the first
  part 2 is not `1`: `MDTLE-H201`.

```text
  ✗ notes/guide.md
      error MDTLE-H201 Heading: '2.1 Notes': number '2.1' does not extend the number '1' of its parent '1. Install'
        17 | #### 2.1 Notes
```

- Variant, `from:2`: the two H2 headings are numbered too and carry no number: `MDTLE-H204`
  `no number (expected '1')` for `Part one` and `(expected '2')` for `Part two`, and a target
  that copies them gets `MDTLE-H108` on both; their H3 children are then judged under them
  (`Part one` has the reference `1`, so `### 1. Setup` is `MDTLE-H200`, depth 2).

Worked examples of change C17 (`start` and `skip`; specified by phase F1, built by F2 to F4; the
target files carry the usual four frontmatter lines, so `# Guide` is line 5 as above, and the
line numbers shown are those of the file).

Worked example 7, `start:0`, a clean document with the zero part. Template line 2 reads
`# [numbering:decimal:start:0]`; template headings `# Guide`, `## 0. Intro`, `## 1. Setup`,
`## 2. Usage` (no H3: the H3 headings of the target are free detail, so there is no run and no
`MDTLE-H106`; the H2 run of the template is exactly the three target H2 headings, so no tail
either). Target:

```text
5  # Guide
7  ## 0. Intro
9  ### 0.0 Why
11 ### 0.1 Scope
13 ## 1. Setup
15 ### 1.0 Install
17 ### 1.1 Configure
19 ## 2. Usage
```

- Template walk: `0. Intro` is the first sibling and expected `0` (a part `0` is valid under
  `start:0`), `1. Setup` the second, `2. Usage` the third: no `MDTLE-H204`. Target walk: every run
  starts at 0, so `0.0 Why` and `0.1 Scope` are the children of `0`, `1.0` and `1.1` those of
  `1`, and `2. Usage` follows `1`: no finding, `✓ notes/guide.md`.
- Variant, the tag without `start:0` (`# [numbering:decimal]`). The complete list, by walk
  (each heading has its first cause only; the BAD heading still takes the next slot):
  - Template walk (`MDTLE-H204`, 2 findings): `0. Intro` is BAD, `Heading '0. Intro': template
number: '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs
:start:0 in the numbering tag` (it takes slot 1); `1. Setup` is then the second slot,
    `Heading '1. Setup': template number: number '1' follows '1', expected '2'`; `2. Usage`
    follows the written 1 and passes.
  - Target walk (6 findings, in line order): `MDTLE-H109` on `0. Intro` (`'0.'`), on `0.0 Why`
    (`'0.0'`), on `0.1 Scope` (`'0.1'`) and on `1.0 Install` (`'1.0'`), each with the same
    zero hint; `MDTLE-H202` on `1. Setup` (`number '1' follows '1', expected '2'`) and on
    `1.1 Configure` (`number '1.1' follows '1.1', expected '1.2'`, because the BAD
    `1.0 Install` took slot 1 of the children of `1`); `2. Usage` passes. `MDTLE-H106` and `MDTLE-H001`
    do not arise (the template text of the headings is unchanged by the tag).
    A template without `start` behaves as before change C17 except for the hint.

Worked example 8, `start:0`, the first sibling written 1. Template line 2 reads
`# [numbering:decimal:start:0]`, template headings `# Guide` only. Target:

```text
5  # Guide
7  ## 1. Setup
9  ## 2. Usage
```

```text
  ✗ notes/guide.md
      error MDTLE-H202 Heading: '1. Setup': number '1' is the first of its siblings, expected '0'
        7 | ## 1. Setup
```

- `1. Setup` is the first sibling and the run starts at 0; the last part resyncs to the written
  1, so `2. Usage` passes. One finding.
- Variant, `[numbering:decimal:dot:start:0]`: the expected number is canonical, so the detail
  reads `expected '0.'` and, with `## 1. Setup`, the form is checked only after the number is
  right. With `start:1` written in the tag the tag is the default form: `# [numbering:decimal:start:1]`
  prints as `[numbering:decimal]` and expects `'1'`.

Worked example 9, `start:5` with `:dot`. Template line 2 reads `# [numbering:decimal:dot:start:5]`,
template headings `# Guide` only. Target:

```text
5  # Guide
7  ## 5. Setup
9  ### 5.5. Install
11 ### 5.6. Configure
13 ## 6. Usage
15 ### 6.5 Options
```

```text
  ✗ notes/guide.md
      error MDTLE-H203 Heading: '6.5 Options': number '6.5' lacks the final dot required by [numbering:decimal:dot:start:5]
        15 | ### 6.5 Options
```

- Every run starts at 5: `5. Setup`, then `5.5.` and `5.6.` under it, then `6. Usage`, then `6.5` as the
  first child of `6.`. The only finding is the missing dot of `6.5`; `{tag}` is the canonical tag
  with `:start:5` (`from:2` is the default and is not printed).

Worked example 10, `from:3` with `start:0`: each H2 restarts at 0. Template line 2 reads
`# [numbering:decimal:from:3:start:0]`, template headings `# Guide` only. Target:

```text
5  # Guide
7  ## Part one
9  ### 0. Setup
11 ### 1. Usage
13 ## Part two
15 ### 1. Install
```

```text
  ✗ notes/guide.md
      error MDTLE-H202 Heading: '1. Install': number '1' is the first of its siblings, expected '0'
        15 | ### 1. Install
```

- `Guide`, `Part one` and `Part two` are above `from` and not numbered; `Part two` restarts the
  run at START, so the first H3 under it must carry 0. The printed tag keeps `from:3` and
  `start:0` (neither is a default).
- Variant, the same document with `### 0. Install`: no finding. Variant,
  `# [numbering:decimal:from:3:start:0]` written as `# [numbering:decimal:start:0:from:3]`
  (wrong order): `MDTLE-S102` `Filename comment: malformed tag [numbering:decimal:start:0:from:3]`
  at line 2, column 29 (the `:` after the `0`, see the column table).

Worked example 11, the errors of `start`. Template line 2 reads `# [numbering:decimal:start:100]`:
`MDTLE-S102` at line 2, column 28 (the number token `100`), message
`Filename comment: malformed tag [numbering:decimal:start:100]`, no switch, so the targets are
not checked for numbering. The same code and message form for `start:00`, `start:01`,
`start:-1`, `start:+1`, `start:x`, `start:1.5` and `start:` (columns: the table "Exact columns of
the `MDTLE-S102` finding": 28, 29 for `start:1.5`, 27 for a bare `start`), and `Field 'title': malformed tag
[numbering:decimal:start:100]` after a key (column 33 on the line `n: x # [numbering:decimal:start:100]`). A later
well-formed numbering line becomes the switch (m3). `--verify` of a template with
`# [numbering:decimal:from:2:start:1]` prints `Numbering: [numbering:decimal]` and the JSON
member `"numbering": "decimal"`.

Worked example 12, an unnumbered heading skipped. Template:

```text
1  ---
2  # [numbering:decimal]
3  title: "string"
4  ---
5
6  # Guide
7
8  ## 1. Setup
9
10 ## Appendix [numbering:skip]
11
12 ## 2. Usage
```

Target:

```text
5  # Guide
7  ## 1. Setup
9  ## Appendix
11 ### Notes
13 ## 2. Usage
```

- Template walk: `1. Setup` is the first sibling, `Appendix` and its descendants are left out
  (no `MDTLE-H204`, no slot), `2. Usage` is the second sibling: nothing to report. Target walk:
  `Appendix` is the match of the skip heading and `Notes` is inside its section, both skipped;
  `2. Usage` follows `1`: no finding.
- Variant, no `[numbering:skip]`: the template gets `MDTLE-H204` `Heading 'Appendix': template
number: no number (expected '2')` and `Heading '2. Usage': template number: number '2'
follows '2', expected '3'`; the target gets `MDTLE-H108` on `Appendix` (`no number (expected
'2')`), `MDTLE-H108` on `Notes` (`no number (expected '2.1')`) and `MDTLE-H202` on `2. Usage`
  (`number '2' follows '2', expected '3'`).
- Variant, the TOC: a `[toc]` heading over this file lists `Appendix` and `Notes` like any
  other heading; to hide them, add `[toc:omit]` as well.

Worked example 13, `skip` and the zero part: a heading that starts with a number by nature.
Template line 2 reads `# [numbering:decimal:start:0]`; template headings `# Guide`,
`## 0. Intro`, `## Changelog [numbering:skip]`, `## 1. Usage`. Target:

```text
5  # Guide
7  ## 0. Intro
9  ## Changelog
11 ### 2026 plans
13 ## 1. Usage
```

- No finding: `Changelog` and `2026 plans` are skipped (the second would be read as the number
  2026), and `1. Usage` is the second sibling after `0. Intro`.
- Variant, no skip tag. Complete list, by walk: template walk (`MDTLE-H204`, 2 findings) `Heading
'Changelog': template number: no number (expected '1')` and `Heading '1. Usage': template
number: number '1' follows '1', expected '2'`; target walk (3 findings) `MDTLE-H108` on `Changelog`
  (`no number (expected '1')`), `MDTLE-H200` on `2026 plans` (`number '2026' has 1 part(s),
expected 2`) and `MDTLE-H202` on `1. Usage` (`number '1' follows '1', expected '2'`).
- Variant, `disable-line MDTLE-H202` on the `1. Usage` line instead of the skip tag: only that target
  finding goes (a suppressed finding still moves the reference), the other two target findings
  stay, and the two template errors stay too (`MDTLE-H204` is not suppressible); the skip tag is the
  remedy for a heading the template names.

Worked example 14, `skip` on a pattern and repeat heading (no gap). Template lines:

```text
2  # [numbering:decimal]
6  # Guide
8  ## 1. Setup
10 ## Release [pattern:"Release {semver}"] [repeat-rules:same-level] [numbering:skip]
12 ## 2. Usage
```

Target `# Guide`, `## 1. Setup`, `## Release 1.2.0`, `### Added`, `## Release 1.1.0`,
`## 2. Usage` (the template has no H3, so `### Added` is free detail and there is no `MDTLE-H106`;
the H2 run is the setup, the two release instances and the usage, no tail):

- The instances and `### Added` (inside the section of the first instance) are skipped, take no
  slot, and `2. Usage` follows `1`: no finding. The pattern, the repeat set and the order are
  matched as without the tag.
- Template walk: the skip heading is not a gap, so `2. Usage` IS checked for sequence: a template
  that wrote `## 3. Usage` gets `MDTLE-H204` `number '3' follows '1', expected '2'`; without the skip
  tag the pattern heading is a gap and `3. Usage` is not checked.
- Variant, no skip tag: the template gives no `MDTLE-H204` (the pattern heading is a gap) and the
  target gives 4 findings: `MDTLE-H108` on `Release 1.2.0` (`no number (expected '2')`), on
  `Added` (`no number (expected '2.1')`) and on `Release 1.1.0` (`no number (expected '3')`),
  then `MDTLE-H202` on `2. Usage` (`number '2' follows '3', expected '4'`). The pattern
  `[pattern:"{digits}. {text}"]` is the way to number the instances.

Worked example 15, `skip` above `from`. Template line 2 reads `# [numbering:decimal]`; template
headings `# Guide`, `## 1. Setup`, `# Credits [numbering:skip]`, `## Thanks`. Target: the same
four headings, in the same order (the H1 run is `Guide`, `Credits` and the H2 run `1. Setup`,
`Thanks`: no tail, no `MDTLE-H106`). No finding: `Credits` is not walked, so it does not restart the
numbering, and `Thanks`, inside its section, is skipped too. Variant, no skip tag: `# Credits`
restarts the scope and `Thanks` is `MDTLE-H204` `Heading 'Thanks': template number: no number
(expected '1')` in the template and `MDTLE-H108` `'Thanks': no number (expected '1')` in the target
(2 findings in all).

Worked example 16, `skip` where it has no effect. A template with a numbering line holds, at
line 10, `## Draft notes [presence:template-only] [numbering:skip]`. `--verify`:

```text
Conflicting tags:
  - Heading 'Draft notes': tag [numbering:skip] has no effect (the heading is [presence:template-only]) (line 10, column 41)
```

A target that holds the set-aside text `## Draft notes` gets `MDTLE-H003` as before, and that heading
is numbered like any other (the skip is ignored on the target side). Template line
`title: "x" # [numbering:skip]`: `MDTLE-S103` `Field 'title': tag [numbering:skip] is not valid in
frontmatter`.

#### Numbering fixtures and tests

The numbering tests were written in phases N2b, N3b, N4f and N5 (the agent that wrote a test is
not the one that wrote the code). Names are `pass-<what is true>` and
`fail-<what goes wrong>`; every code has at least one of each. Pair fixtures
`tests/fixtures/pairs/<CODE>/<case>/template.md` and `target.md`, tests
`tests/target/heading/<CODE>-<name>.test.ts`:

- `MDTLE-H108`: `pass-all-numbered`, `pass-h1-title-not-numbered`, `fail-heading-without-number`,
  `fail-first-child-without-number`, `fail-pattern-instance-without-number`,
  `fail-extra-in-tail-without-number` (also in the `MDTLE-H106` list), `fail-expected-form-under-dot`;
- `MDTLE-H109`: `fail-parenthesis-no-space` (`1)Setup`), `fail-dot-no-space` (`1.Setup`),
  `fail-leading-zero`, `fail-double-dot`, `fail-number-without-text` (`1.`),
  `fail-digit-then-letter` (`3D models`), `pass-year-reads-as-number` (`2026 plans`, reported as
  sequence by `MDTLE-H202`, not as malformed);
- `MDTLE-H200`: `fail-too-many-parts`, `fail-too-few-parts`, `fail-level-skip`
  (worked example 3), `pass-all-numbered` (the level skip written with two parts), `pass-from-three-root-depth-one`;
- `MDTLE-H201`: `fail-wrong-parent-prefix` (worked example 6), `pass-parent-chain-resynced` (a wrong
  parent gives one finding and its children pass), `pass-root-has-no-parent-check`;
- `MDTLE-H202`: `fail-gap`, `fail-duplicate-number`, `fail-first-sibling-not-one`,
  `fail-deleted-section` (worked example 2), `fail-restart-after-lower-level-heading`
  (`from:3`), `pass-resync-no-cascade`, `pass-trailing-dot-variants-unchecked-form`,
  `pass-two-h1-restart` (`from:2`), `pass-suppressed-finding-still-resyncs`;
- `MDTLE-H203`: `fail-dot-required` (worked example 4), `fail-nodot-required`,
  `pass-form-unchecked` (no argument; a mix of `1.` and `2`), `pass-form-dot-all-dotted`,
  `pass-wrong-number-hides-form` (one cause per heading);
- common: headings in fences ignored, CRLF input, a heading with a trailing directive comment,
  a setext heading ignored, a `#` line in a multi-line HTML comment (counted), `from:1`,
  `from:3`, `disable-line`, `disable-next-line` and a `begin disable` range for each code,
  `disable-file`, an extra in a tail (`MDTLE-H106` kept), a pattern and repeat heading
  `[pattern:"{digits}. {text}"]`, `[order:...]`, `[unique-headings-names]` with and without
  `compare-numbering`, a target without frontmatter (`[frontmatter:optional]`), a TOC over
  numbered headings (slug `1-scope`; `--fix-toc` round trip; a TOC-omitted heading still
  numbered), a template without the switch (the same findings as before: parity run over every
  existing fixture, the verify JSON gaining `numbering: null`).
- Template fixtures `tests/fixtures/templates/<CODE>/<case>.md`, tests under `tests/syntax/`:
  - `MDTLE-H204` (test `tests/syntax/heading/MDTLE-H204-heading-number-template.test.ts`): `fail-gap`,
    `fail-no-number`, `fail-malformed`, `fail-depth`, `fail-parent`, `fail-form-dot`,
    `fail-nodot-form`, `fail-from-2-unnumbered-parts`, `pass-clean-template`,
    `pass-pattern-heading-is-a-gap`, `pass-template-only-heading-skipped`,
    `pass-heading-above-from-not-checked`, `pass-from-1-title-numbered`,
    `pass-from-3-parts-and-numbers`, `pass-no-switch-no-check`; the lint-run behaviour (exit 1,
    the targets still linted, `--quiet` keeps it) is in the same test file, and the pair
    fixture `tests/fixtures/pairs/MDTLE-H202/fail-template-number-error-target-follows-template`
    (run by `tests/target/heading/MDTLE-H202-heading-number-sequence.test.ts`) holds worked
    example 5 (the target finding follows the template);
  - `MDTLE-S102`: `fail-numbering-roman`, `fail-numbering-alpha`, `fail-numbering-no-style`,
    `fail-numbering-from-zero`, `fail-numbering-from-seven`, `fail-numbering-from-two-digits`,
    `fail-numbering-from-leading-zero`, `fail-numbering-dot-and-nodot`,
    `fail-numbering-wrong-order`, `fail-numbering-malformed-on-key-line`,
    `fail-numbering-malformed-on-standalone-line` (the `Filename comment:` form); and for 2.11
    `fail-unique-names-unknown-option`, `fail-unique-names-option-with-extra-argument`;
  - `MDTLE-S103`: `fail-numbering-in-heading`, `fail-numbering-in-body-h1`;
  - `MDTLE-S100` / `MDTLE-S101`: `fail-numbering-typo` (comment line, key line, heading);
  - passes: `pass-numbering-forms` (every form of the table, upper case too),
    `pass-numbering-on-key-line-inert`, `pass-numbering-in-mixed-comment-inert`,
    `pass-numbering-second-line-ignored`, `pass-unique-names-compare-numbering-heading`,
    `pass-unique-names-compare-numbering-frontmatter`.
- Unit tests (`tests/unit/`): the prefix parser (a table of the examples above and of the four
  steps); the walker (stack and depth, resync for each cause, restart on a heading above
  `from`, `from` values, a level skip, unknown gaps of the template walk); the `MDTLE-H103`
  comparison key (OK prefix stripped, NONE and BAD kept whole, the example `1. Notes` and
  `Notes`); the verify text lines and tokens; the JSON key-order pin with `numbering` after
  `frontmatterOptional`.
- CLI fixtures, the four `tests/fixtures/cli/schema-*numbering*` directories, run by
  `tests/unit/cli/schema.test.ts` with `--verify` (output compared in `plain` and `json`, the
  `--quiet` cases included; the `--verify` lines have more cases in
  `tests/unit/cli/verify-numbering.test.ts`):
  - `schema-pass-numbering-forms` (the `Numbering:` line, JSON `numbering`, the
    `compare-numbering` heading token and `Unique heading names:` line);
  - `schema-pass-compare-numbering-without-numbering-line` (`compare-numbering` alone: no
    `Numbering:` line, JSON `numbering` null);
  - `schema-fail-numbering-template-number` (the `Template heading numbers:` section, `Errors:`
    count, exit 1; `--quiet` keeps the fail header and the section);
  - `schema-fail-numbering-with-other-template-errors` (`MDTLE-S300` and `MDTLE-H204` together, `MDTLE-H204`
    last).
    The lint-run behaviour of `MDTLE-H204` (exit 1, targets linted, `--quiet` keeps it) is not a CLI
    fixture: see the `MDTLE-H204` test and the pair fixture above.
- Change C17 tests (written by F2b, F3b and F4f, not by the agents that wrote the code;
  names chosen then, one pass and one fail case per row at least): every row of the placement
  table for `start` and `skip` (template fixtures under `tests/fixtures/templates/MDTLE-S102/`,
  `MDTLE-S103/`, `MDTLE-S105/`, with the columns above); the worked examples 7 to 16 as pair fixtures;
  the prefix parser table for the zero part (`0.`, `1.0`, `00`, `01`, with and without
  `start:0`); the walker for START (first sibling, restart, resync, `none yet` against `0`),
  for the skip mark (subtree, no slot, no restart above `from`) and for the template walk (skip
  is no gap); the four hints with their exact texts (the table of "Numbering messages and
  hints"); the m3, m5, m6 and `{number}` decisions; the canonical printed tag with `start`
  (messages, `--verify` text, JSON `numbering`); the `numbering:skip` verify token; a parity
  run over every existing fixture (templates without the new forms are byte-identical, except
  that a `MDTLE-H108`/`MDTLE-H109`/`MDTLE-H204` message gains a hint where the stored text has one of the
  four shapes).

#### Numbering known gaps and why this design

KNOWN GAPS (decided, accepted, listed so that a later change is a conscious one):

- A heading that starts with a number by nature (`2026 plans`, `3D models`) reads as numbered
  or malformed in a numbered file and there is no escape syntax in the heading itself. Since
  change C17 the template remedy is `[numbering:skip]` on the template heading that names it
  (worked example 13); for a heading the template does not name, use `disable-line` on that
  heading (the six findings are suppressible; it removes that heading's own finding only, see
  the gap on slots below), or a pattern heading.
- The printed tag is rebuilt, not copied (decided, owner decision A of change C17). `{tag}` of the
  messages, the `--verify` `Numbering:` line and the JSON member `numbering` come from the
  settings (`numberingTagText`): lower case, the defaults `:from:2` and `:start:1` are not
  echoed, other values are printed in the order `decimal`, form, `from`, `start`, so
  `[numbering:decimal:from:2:start:1]` prints as `[numbering:decimal]`. The written text of the
  line is not stored.
- The `compare-numbering` option of `[unique-headings-names]` is printed by `--verify` text (the
  `Unique heading names:` line and the heading token) but has no JSON member: the verify JSON
  `uniqueHeadingNames` stays a boolean.
- Option C: the template pins the numbers of the headings it names (above). A matched optional
  section in the middle shifts every later template number; the target without it gets one
  `MDTLE-H202` (worked example 2). Alpha and roman styles, a per-heading scope and the proposal's
  bare-text matching view are not built.
- A heading in the template walk below an UNKNOWN gap is skipped (no `MDTLE-H204` for a numbered
  child of a pattern heading).
- Decided (owner decision of 2026-11-12, kept): a heading without a number takes a sibling
  slot, and a suppressed finding still moves the reference. The idea that a suppressed finding
  takes no slot is not adopted. With `## Overview` followed by `## 1. Intro`, `Overview` is the
  first sibling (no number: `MDTLE-H108`) and `1. Intro` is then the second (`MDTLE-H202`, expected
  `2`). `disable-line` removes only the finding of its own heading, never the follow-on one,
  so it is not a full remedy for a heading that has no number by nature. Remedies: number the
  heading, `[numbering:skip]` on the template heading that names it, or `disable-line` on both
  headings (the follow-on finding is on the next one).
- Known limitation: numbering and optional or conditional numbered sections do not combine well.
  When an optional (or conditional) numbered template section is absent from a target, the next
  template number is pinned in the template and the target walk expects the sibling slot of the
  missing section: one `MDTLE-H202` on the next heading (worked example 2). Workaround: write such
  headings as patterns (`[pattern:"{digits}. {text}"]`), or `disable-line` on that one heading.
  This limitation stays.
- The template exempts a heading under the switch with `[numbering:skip]` (change C17, "Numbering
  skip"; this replaces the former limitation that every template heading at level `from` or
  deeper needed a number or `MDTLE-H204` `no number`). Any other template heading at level `from` or
  deeper (outside a template-only heading and a pattern heading) still needs a number, and
  `MDTLE-H204` is not suppressible.
- `from` details: `from:N` leaves the levels above `N` unnumbered and each heading above `N`
  restarts the numbering; `from:2` is the default and is not echoed in the printed tag (see the
  printed-tag gap above); the digit is one character from 1 to 6. `start:N` is the first last
  part of every run, 0 to 99 (the zero part exists only with `start:0`); `start:1` is the
  default and is not echoed.
- A skip heading whose match is lost skips nothing in the target ("A D without match skips
  nothing", "Numbering skip"): a mismatch (`MDTLE-H006`), an unmatched or unchecked parent and an
  invalid pattern (`MDTLE-S104`) leave its target headings walked. One structural defect can then
  give the finding of the template (`MDTLE-H001`, `MDTLE-H006`) plus `MDTLE-H108` for each unnumbered
  heading of the subtree and an `MDTLE-H202` on the next sibling, because the unmatched heading took
  a slot. Spec-conformant; fix the structural defect first and the numbering findings go.
- `compare-numbering` strips an OK number prefix from a skipped heading too (2.11, "Numbering
  skip"): `2026 plans` and `plans` are duplicates for `MDTLE-H103`. Intended: the key reads texts and
  regions, not the walk.
- `start` applies to every sibling run (the top run, each restart above `from`, each parent).
  There is no form for a different first number at the top level only, such as `0. Preface`
  then `1. Intro` with the children `1.1`: with `start:0` the first child is `1.0`.
- `[numbering:skip]` on the template H1 title covers the whole file (its target section ends at
  the next heading of level 1 or lower), so it turns the numbering of that document off, in the
  target and in the template, without a warning.
- The `markup` hint of `MDTLE-H108` follows the text only: it is added whenever a heading without a
  number starts with `*`, `_`, a backtick or `~` followed by an ASCII digit, such as
  `*3D* printing`, where the advice to write the number first may not fit the heading.

Why this design:

- The template stays the schema: it writes the numbers it expects and the matcher stays one
  exact-text rule. No bare-text view means no change to the core model, so the parity gate is
  the existing fixtures, unchanged.
- Depth counts nesting, not level, because a document that skips a level (H2 then H4) has one
  nesting step there, and a number with a part per level would put a hole in the number.
- Resync on the written number, so one deleted section is one finding and not one per later
  heading; the strict alternative (every later heading reported until the numbers are fixed)
  was rejected because it hides the real cause under noise.
- One cause per heading, in a fixed order, because each finding is a separate suppression and
  a heading with a wrong number and a wrong form has one thing to fix first.
- The form is checked only when the tag says `:dot` or `:nodot`; a project that does not care
  gets no finding, and one that does says so in one word.
- The template numbers are checked as an error on the template, once, because a template whose
  numbers are wrong makes every target fail for a reason that only the template can fix.
- Report-only, because a renumbering has to decide for each inserted or deleted section, and a
  silent rewrite would also change every later slug.

## 3. Types

### 3.1 The 17 types

`string`, `enum`, `list`, `date`, `path`, `url`, `int`, `float`, `bool`, `nested-map`,
`path-alias`, `list-of-string`, `list-of-int`, `list-of-date`, `list-of-path`, `list-of-url`,
`list-of-path-alias`.

Inference is LOOSE (shape based). Validation is STRICT. The two must stay separate for `date`
and `url`: a value that merely looks like a date is TYPED `date`, so the strict check can
reject it. A tighter inference would re-type a bad value to `string`, which has no format
check, and the value would pass. `path` is the one shared predicate, on purpose, so that prose
such as `n/a` is not typed as a path.

### 3.2 Inference order

`inferType(value, comment)` returns the first hit. The comment is the inline comment text
bound to the key (after `#`, trimmed).

Step A, declared hint (first hit wins):

1. The value is a string equal (trimmed, case-insensitive) to a type name: that type.
2. The value is a string containing the separator `|` (space, pipe, space): `enum`.
3. The comment contains an alias marker `@<name>/` or the bracket `[path-alias]`
   (case-insensitive), OR the value is alias-shaped (`@<name>/<rest>`): `path-alias`.
   If there is no comment, the hint search stops here with no hint.
4. The comment contains `YYYY-MM-DD` or the word `ISO`: `date`.
5. The first single-token bracket `[<word>]` (letters, digits, `_`, `-`) in the comment,
   lowercased, other than `rule`: that token.
6. The comment contains the word `url` or `lien`: `url`. Else the word `path`: `path`.

`type=<name>` in the comment is not a hint (see 2.4): it takes no part in this order.

Step B, promotion: if a hint was found, the value is a list and the hint is one of `date`,
`url`, `path`, `path-alias`, the type is `list-of-<hint>`. Otherwise the type is the hint.
There is no `list-of-enum`. `list-of-string` and `list-of-int` exist only through an explicit
hint (the value `"list-of-int"`, or the bracket `[list-of-int]`).

Step C, no hint, from the value alone:

1. Mapping: `nested-map`.
2. Non-empty list where every item is date-like: `list-of-date`; else every item
   url-like: `list-of-url`; else every item path-like: `list-of-path`; else `list`.
   An empty list is `list`.
3. String: alias-shaped, `path-alias`; date-like, `date`; url-like, `url`; path-like, `path`.
4. Anything else: `string`.

Kept quirk (Q01): a step A hint that is not one of the 17 types (`[foo]`) becomes the type
name. Such a type is never validated, and the bracket is also reported as an unknown tag
(`MDTLE-S100`).

### 3.3 Loose inference predicates

```text
date-like   matches one of the four shapes below, or the ongoing marker (calendar not checked)
url-like    non-blank string matching ^[A-Za-z][A-Za-z0-9+.\-]*://\S+$
path-like   see "path predicate" below (shared with validation)
alias-like  trimmed string matching ^@([A-Za-z0-9_-]+)/(.+)$
```

Date shapes (the only accepted formats, project wide):

```text
YYYY-MM-DD   ^\d{4}-\d{2}-\d{2}$
YYYY-MM      ^\d{4}-\d{2}$
YYYY         ^\d{4}$
DD/MM/YYYY   ^\d{2}/\d{2}/\d{4}$
```

Ongoing marker: `present` or `présent`, case-insensitive, with or without the accent.

### 3.4 The types and their rules

Each type has one rule and one stable code. The message is
`Field '<key>' (type=<type>): <detail>`. A list or mapping given to a scalar type is a shape
mismatch (`expected a scalar, got a list`), not a format failure on its text. `<shape>` is one
of `a list`, `a mapping`, `a scalar`.

| Type                 | Valid when (strict)                                                                                                                                                                  | Code         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------ |
| `string`             | Not a list and not a mapping.                                                                                                                                                        | `MDTLE-T001` |
| `list`               | A YAML list (items unchecked).                                                                                                                                                       | `MDTLE-T002` |
| `nested-map`         | A mapping. Sub-keys are never checked.                                                                                                                                               | `MDTLE-T003` |
| `date`               | Trimmed value is the ongoing marker, or one of the four shapes AND a real calendar date (`2025-02-29`, `2026-13-40`, `31/02/2020` fail; year `0000` fails; no lenient zero padding). | `MDTLE-T004` |
| `url`                | See "url predicate".                                                                                                                                                                 | `MDTLE-T005` |
| `path`               | See "path predicate".                                                                                                                                                                | `MDTLE-T006` |
| `path-alias`         | Trimmed value matches `^@[A-Za-z0-9_-]+/\S+$`.                                                                                                                                       | `MDTLE-T007` |
| `int`                | Trimmed value matches `^-?\d+$`. A decimal gets `got a decimal, expected an integer: '<value>'`.                                                                                     | `MDTLE-T008` |
| `float`              | Trimmed value matches `^-?\d+(\.\d+)?$` (no exponent).                                                                                                                               | `MDTLE-T009` |
| `bool`               | Trimmed value is `true` or `false`, case-insensitive.                                                                                                                                | `MDTLE-T100` |
| `list-of-string`     | A list whose items are not lists or mappings.                                                                                                                                        | `MDTLE-T101` |
| `list-of-int`        | A list, every item a valid `int`.                                                                                                                                                    | `MDTLE-T102` |
| `list-of-date`       | A list, every item a valid `date`.                                                                                                                                                   | `MDTLE-T103` |
| `list-of-path`       | A list, every item a valid `path`.                                                                                                                                                   | `MDTLE-T104` |
| `list-of-url`        | A list, every item a valid `url`.                                                                                                                                                    | `MDTLE-T105` |
| `list-of-path-alias` | A list, every item a valid `path-alias`.                                                                                                                                             | `MDTLE-T106` |
| `enum`               | Membership in the option list (see below). Not a type check.                                                                                                                         | `MDTLE-T107` |

A list type given a non-list value fails with `expected a YAML list of <things>, got <shape>`.
Block and flow YAML lists are both valid. A comma separated scalar is NOT a list.

The `date` and `list-of-date` checks above are the default date parsing of 2.9. A
`[format:date]` or `[format:elements:date]` tag narrows the accepted shape to `YYYY-MM-DD`
through its own codes (`MDTLE-F007`, `MDTLE-F009`); `MDTLE-T004` and `MDTLE-T103` keep this predicate and
their messages (change C11).

Enum: the options come from the TEMPLATE field value, split on `|`, each trimmed, empty ones
dropped. A target holds one option. With no options (a hint without a pipe list) there is no
check. A value not in the list is the error `MDTLE-T107` when the field is required, and a WARNING
when it is optional or conditional. An enum field skips the type check afterwards.

Url predicate (strict): the value is trimmed and has no whitespace, a scheme matching
`^[a-z][a-z0-9+.\-]*$` (case-insensitive), a non-empty authority (the text after `://` up to
the first `/`, `?` or `#`), and no `<>"{}|\^` inside the authority. That is all.

- The `[format:scheme:...]` allow-list is NOT part of this predicate. The scheme check belongs
  to `MDTLE-F004` and `MDTLE-F005` only, and those run only on a value that passes this predicate.
- The split is per value, and per item for lists. A valid URL with a disallowed scheme gives
  `MDTLE-F004` (`MDTLE-F005` for a list item) and never `MDTLE-T005` (`MDTLE-T105`). An invalid URL gives
  `MDTLE-T005` (`MDTLE-T105`) and never `MDTLE-F004` (`MDTLE-F005`).
- So a `list-of-url` with one valid but disallowed item and one invalid item gets both
  `MDTLE-F005` (naming the first item) and `MDTLE-T105` (naming the second).

Path predicate (shared by inference and validation): a value is a path when all of these hold:

- it is a non-blank string and not url-like;
- it has at least one `/` or `\` separator and no whitespace (shape
  `^(?:[A-Za-z]:)?[\\/]?(?:[^\s\\/]+[\\/])+[^\s\\/]*$`);
- it has no character from `<>"|?*` and no control character;
- it has no `:` other than one leading drive colon;
- it is ANCHORED: it starts with one of `./`, `../`, `.\`, `..\`, `/`, `\`, `~/`, `~\`, or a
  drive letter followed by `/` or `\`; OR it ends with an extension (`.` and one to five
  letters or digits).

`n/a`, `QA/Test` and `and/or` are not paths.

List text in messages (Q02): messages print a list in bracket form with quoted items
(`['a', 'b']`). A list or mapping used as `{value}` is printed in the same form (a mapping as
`{'k': 'v'}`). The placeholder for such a list is `{pylist}` in section 4.

## 4. Lint pipeline and rule codes

### 4.1 Order of checks for one target

1. Parse the target. A parse failure (`MDTLE-S001` to `MDTLE-S004`) is the only diagnostic; the file
   is not checked further. Message prefix: `Parse error: `. A target without a frontmatter
   block is not a parse failure when its template carries `# [frontmatter:optional]` (2.12);
   a `---` block that is never closed still is.
2. Filename case (`MDTLE-N001`).
3. For each template field, in template order. A target that has no frontmatter block (only
   possible under `[frontmatter:optional]`, 2.12) skips this whole step. Otherwise, if the
   target value of the field is missing or empty:
   required gives `MDTLE-P001`; optional and conditional are silent; then go to the next field.
   Otherwise run, in this order: constant (`MDTLE-F001`), count (`MDTLE-B001`, `MDTLE-B002`), range
   (`MDTLE-B003` to `MDTLE-B006`), order (`MDTLE-B007`), scheme (`MDTLE-F004`, `MDTLE-F005`), `[io:exists]`
   (`MDTLE-I`), value-filename (`MDTLE-N002`), case (`MDTLE-F002`), elements case (`MDTLE-F003`), then
   enum (`MDTLE-T107`) or the type rule (`MDTLE-T001` to `MDTLE-T106`), then shape (`MDTLE-F006` to
   `MDTLE-F009`, 2.9; step `shape`, appended last by change C11).
4. Unknown keys, in target key order (`MDTLE-P002`, warning).
5. Heading presence, order and sub-headings (`MDTLE-H001`, `MDTLE-H003`, `MDTLE-H004`, `MDTLE-H100` to
   `MDTLE-H102`, `MDTLE-H105`; `MDTLE-H002` is retired), heading patterns, repeat rules and order
   (`MDTLE-H005` to `MDTLE-H009`, `MDTLE-H104`, `MDTLE-H107`, 2.10, change C12), the extra warning
   (`MDTLE-H106`), all on the positional match of 2.10 (ADR 0012), then the unique heading
   names (`MDTLE-H103`, 2.11; last of the heading findings but the numbering and TOC findings
   below, in target line order), message prefix `Heading: `, then the numbering findings of a
   target whose template has an effective `# [numbering:decimal]` line (`MDTLE-H108` to `MDTLE-H203`,
   2.15; after `MDTLE-H103`, in target line order, one per heading), then the TOC findings of a
   target whose template has an effective `[toc]` (`MDTLE-H300` to `MDTLE-H307`, 2.14; after the
   numbering findings).
6. Section content (`MDTLE-C001` to `MDTLE-C003`).
7. Directive diagnostics of the target (`MDTLE-S200` to `MDTLE-S205`, warnings, 4.4), in directive
   source order, `MDTLE-S204` last (DIR8).
8. Suppression (engine core, 4.4): every diagnostic of steps 2 to 6 that a directive covers
   (DIR7: a line directive or range on its anchor line, or a `disable-file` for its code)
   is removed and counted as suppressed. Step 7 diagnostics are never removed.

Steps 7 and 8 are new (change C08) and are appended at the end, so the numbers of steps 1
to 6 stay valid. A target without directives gives the same diagnostics and the same text
output as without directive support; JSON only gains the always present `summary.suppressed` key (8.5).
Errors are printed first, then warnings, each list in emission order.

Template-side diagnostics (`MDTLE-S001` to `MDTLE-S004` fatal, `MDTLE-S100` to `MDTLE-S106` and `MDTLE-S301` warnings,
`MDTLE-S107` to `MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204` errors) come from the template parse, once per template, before any
target. `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204` (change C16, 2.15) are the non-fatal TEMPLATE ERRORS (2.7): a lint run prints
them on the template file and exits 1, and still runs steps 1 to 8 on every target with
the template as written; `--verify` fails the template, exit 1 (7.3, 7.5, 8.2). The
template warnings `MDTLE-S100` to `MDTLE-S106` and `MDTLE-S301` stay `--verify` output.

### 4.2 Code ranges

A code is `MDTLE-CTRR`: the prefix `MDTLE-`, `C` the category letter, `T` one digit for the type or
sub-range inside the category, `RR` two digits for the rule. The prefix is `MDTLE-` and not `MTL-`
because `MTL-n` are OpenProject ticket keys. The categories are listed in this order everywhere
(this table, the 4.3 blocks, the sort of the findings of one target): S, E, P, T, N, F, B, I, H, C.

| Range                     | Category (file in `src/rules/`) | Scope                                                                                |
| ------------------------- | ------------------------------- | ------------------------------------------------------------------------------------ |
| `MDTLE-S000`-`MDTLE-S999` | `syntax`                        | parsing, template tag and target directive diagnostics                               |
| `MDTLE-E000`-`MDTLE-E999` | none (engine)                   | run diagnostics: config, CLI, missing inputs (errors; `MDTLE-E103` may be a warning) |
| `MDTLE-P000`-`MDTLE-P999` | `presence`                      | field presence, unknown keys                                                         |
| `MDTLE-T000`-`MDTLE-T999` | `type`                          | type validation, enum                                                                |
| `MDTLE-N000`-`MDTLE-N999` | `filename`                      | rules on the target file name                                                        |
| `MDTLE-F000`-`MDTLE-F999` | `format`                        | value shape rules from tags                                                          |
| `MDTLE-B000`-`MDTLE-B999` | `bounds`                        | count, range, order                                                                  |
| `MDTLE-I000`-`MDTLE-I999` | `io`                            | `[io:exists]` warnings; the reserved `path-exists` and `url-exists` rules            |
| `MDTLE-H000`-`MDTLE-H999` | `heading`                       | heading presence and order                                                           |
| `MDTLE-C000`-`MDTLE-C999` | `content`                       | section body rules                                                                   |

Sub-ranges, in prose on purpose (the table above is read by `pnpm run check:rules`, one row per
category).

Inside `syntax`:

- `MDTLE-S001`-`MDTLE-S004`: parse errors.
- `MDTLE-S100`-`MDTLE-S109`: template tag diagnostics. The sub-range is full. `MDTLE-S104` is used by
  C12, `MDTLE-S105` by C10 and `MDTLE-S106` by C11. `MDTLE-S107` is the template error
  heading-pattern-duplicate, `MDTLE-S108` the template error heading-optional-min-conflict and
  `MDTLE-S109` the template error heading-child-order-conflict.
- `MDTLE-S200`-`MDTLE-S205`: target directive warnings (4.4). `MDTLE-S206`-`MDTLE-S299` are free, kept
  for directives.
- `MDTLE-S300`-`MDTLE-S399`: template tag diagnostics, continued. `MDTLE-S300`
  heading-order-without-repeat is a template error (AS17). `MDTLE-S301` frontmatter-tag-conflict is
  a template warning (C14, ADR 0015). `MDTLE-S302`-`MDTLE-S399` are free.
- `MDTLE-S400`-`MDTLE-S499`: a malformed or unknown tag in a body comment. `MDTLE-S401`
  unknown-comment-tag and `MDTLE-S402` malformed-comment-tag are template warnings (2.6).
  `MDTLE-S403`-`MDTLE-S499` are free. `MDTLE-S500` and above are free.

Inside `format`: `MDTLE-F001`-`MDTLE-F005` are the original codes and `MDTLE-F006`-`MDTLE-F009` the
field formats (C11).

Inside `heading`:

- `MDTLE-H001`-`MDTLE-H004`: the original codes. `MDTLE-H002` heading-level-missing is RETIRED with the
  dropped `exist` tag: it is reserved, never reused, and has no 4.3 row and no rule.
- `MDTLE-H005`-`MDTLE-H009`: heading patterns, repeat rules and order (C12, 2.10).
- `MDTLE-H100`-`MDTLE-H102`: all levels (C10).
- `MDTLE-H103`: heading-unique-names, the rule the code was reserved for (the next free code of the
  heading range after `MDTLE-H102`; 2.11, ADR 0013). It has its row in the `heading` table of 4.3 and
  is an implemented rule (not pending in `tests/consistency/pending-rules.json`).
- `MDTLE-H104` heading-repeat-miss and `MDTLE-H105` heading-subheadings-only-declared (ADR 0012).
- `MDTLE-H106` heading-extra (the only heading warning) and `MDTLE-H107` heading-order-key-missing.
- `MDTLE-H108`, `MDTLE-H109` and `MDTLE-H200`-`MDTLE-H204`: the heading numbering findings
  heading-number-missing, heading-number-malformed, heading-number-depth, heading-number-parent,
  heading-number-sequence, heading-number-form and the template error heading-number-template
  (2.15, ADR 0019, C16). All seven have their rows in the `heading` table of 4.3 and an implemented
  rule (history: registered by phases N4a to N4c). `MDTLE-H205`-`MDTLE-H299` are free, kept for
  heading numbering.
- `MDTLE-H300`-`MDTLE-H307`: the TOC findings toc-empty, toc-entry-not-link, toc-heading-unlisted,
  toc-entry-dead, toc-entry-text, toc-entry-order, toc-entry-depth and toc-entry-duplicate (2.14,
  ADR 0018, C15). All eight are registered with their rows in the `heading` table of 4.3 (phases T4a
  to T4c). `MDTLE-H308`-`MDTLE-H399` are free, kept for the TOC; `MDTLE-H400` and above are free.

Inside `io`, `T` is the io type. `MDTLE-I001`-`MDTLE-I005` (type `0`) are the `[io:exists]` warnings.
Type `1` (`MDTLE-I1xx`) is reserved for the path style (no rule yet). The `path-exists` and
`url-exists` rules of the body-tag proposal are io rules and take their codes in `MDTLE-I` (reserved,
no rule yet).

Inside `content`, `T` is the content type. Only `0` to `3` hold rules; `4` to `9` are reserved
(path style is not a content type: it is `MDTLE-I1xx`):

| T   | Content type                                                                          |
| --- | ------------------------------------------------------------------------------------- |
| `0` | section-wide (`MDTLE-C001` non-empty, `MDTLE-C002` min-lines, `MDTLE-C003` max-lines) |
| `1` | general next-block: target errors of a tag comment (`MDTLE-C101`, `MDTLE-C102`)       |
| `2` | table (`MDTLE-C201` content-table)                                                    |
| `3` | list (`MDTLE-C301` content-list)                                                      |
| `4` | paragraph (reserved)                                                                  |
| `5` | code (reserved)                                                                       |
| `6` | hr (reserved)                                                                         |
| `7` | quote (reserved)                                                                      |
| `8` | alert (reserved)                                                                      |
| `9` | link (reserved)                                                                       |

`MDTLE-C1xx` holds the next-block target errors: `MDTLE-C101` a dangling tag comment (a heading, the
end of the section or the end of the file follows) and `MDTLE-C102` a tag comment whose next block
has the wrong kind (2.6). `MDTLE-C103`-`MDTLE-C199` are free.

### 4.3 Code table

Placeholders: `{key}` field name, `{value}` value as text, `{stem}` file name stem, `{text}`
heading text, `{pylist}` a list in the bracket form of 3.4 (`['a', 'b']`), `{shape}` see
3.4, `{type}` the field type (3.2), `{tag}` the tag as written, `{pattern}` the PATTERN of a
`[pattern:"..."]` tag as written between the quotes (2.10). Messages are the text printed
after the code in the output; codes that keep the text of the earlier linter are marked
`baseline` in the Origin column (ADR 0014), and a message changed from that text is marked
"changed".

#### syntax (`src/rules/syntax.ts`)

| Code         | Name                            | Severity | Message                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Origin                                                  |
| ------------ | ------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `MDTLE-S001` | frontmatter-missing             | error    | `File must have YAML frontmatter (---...---)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | baseline                                                |
| `MDTLE-S002` | yaml-invalid                    | error    | `YAML parse error: {detail}` (`{detail}` is the `yaml` package message, not the parser text of the earlier linter; accepted deviation)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | baseline                                                |
| `MDTLE-S003` | frontmatter-not-mapping         | error    | `YAML frontmatter must be a mapping of 'key: value' pairs`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | baseline                                                |
| `MDTLE-S004` | file-unreadable                 | error    | `{detail}` (read or UTF-8 decode failure)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | baseline                                                |
| `MDTLE-S100` | unknown-field-tag               | warning  | `Field '{key}': unknown tag {tag}` or `Comment line {line}: unknown tag {tag}` (on a standalone frontmatter comment line, 2.1)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | baseline                                                |
| `MDTLE-S101` | unknown-heading-tag             | warning  | `Heading '{text}': unknown tag {tag}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | baseline                                                |
| `MDTLE-S102` | malformed-tag                   | warning  | `Field '{key}': malformed tag {tag}`, `Heading '{text}': malformed tag {tag}` or `Filename comment: malformed tag {tag}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | new (located tag errors)                                |
| `MDTLE-S103` | misplaced-tag                   | warning  | `Field '{key}': tag {tag} is not valid in frontmatter` or `Heading '{text}': tag {tag} is not valid in a heading`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | new (change C05)                                        |
| `MDTLE-S104` | heading-pattern-invalid         | warning  | `Heading '{text}': invalid pattern [pattern:"{pattern}"] ({reason})` (`{text}` the template heading label; reasons and column in 2.10: unknown placeholder, malformed placeholder, unknown format, format argument (needs an argument, bad argument, takes no argument), unmatched brace, adjacent placeholders, invalid escape, empty pattern)                                                                                                                                                                                                                                                                                  | new (change C12; reasons extended by ADR 0012 and AS17) |
| `MDTLE-S105` | heading-tag-conflict            | warning  | `Heading '{text}': tag {tag} has no effect ({reason})` (template line and column of the tag; reasons in 2.7)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | new (change C10)                                        |
| `MDTLE-S106` | date-format-missing             | warning  | `Field '{key}' (type={type}): no {tag}, default date formats apply` (`{tag}` is `[format:date]` or `[format:elements:date]`; template key line, column 1; 2.9)                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | new (change C11)                                        |
| `MDTLE-S107` | heading-pattern-duplicate       | error    | `Heading '{text}': same pattern [pattern:"{pattern}"] as the previous heading '{prev}' (line {prevLine})` when the later heading is a pattern heading, or `Heading '{text}': matches the same headings as the previous heading '{prev}' (line {prevLine})` when it is an exact-text heading (`{text}` and `{prev}` template heading labels or texts, `{prevLine}` the template line of the earlier heading; phase `template`, template line and column of the later pattern tag's `[`, or of the first character of the later heading's text; template error: lint exit 1 with targets still linted, `--verify` FAIL; 2.7, 2.10) | new (ADR 0012; exact-text headings and lint runs: AS17) |
| `MDTLE-S108` | heading-optional-min-conflict   | error    | `Heading '{text}': tag {tag} contradicts [presence:optional] (a minimum of {min} requires the heading)` (`{text}` the template heading label, `{tag}` the explicit `min` tag as written, `{min}` its `N`; phase `template`, template line of the heading and column of that tag's `[`; template error like `MDTLE-S107`; 2.10 "Repeat rules")                                                                                                                                                                                                                                                                                    | new (AS17)                                              |
| `MDTLE-S109` | heading-child-order-conflict    | error    | `Heading '{text}' (H{n}): comes after the deeper child '{prev}' (H{m}, line {prevLine}) under '{parent}'` (`{text}` the first offending child of P, `{prev}` the first earlier child of P with a higher level, `{parent}` P, as template texts or labels; `{n}`, `{m}` their levels, `{prevLine}` the template line of `{prev}`; phase `template`, template line of the offending child, column 1; one per parent; template error like `MDTLE-S107`; 2.7)                                                                                                                                                                        | new (AS17, first revision)                              |
| `MDTLE-S200` | directive-malformed             | warning  | `Directive on line {line}: unknown directive '{word}' (expected disable, disable-line, disable-next-line, disable-file, begin disable or end disable)` or `Directive on line {line}: '{directive}' needs at least one rule code`                                                                                                                                                                                                                                                                                                                                                                                                 | new (C08)                                               |
| `MDTLE-S201` | directive-unknown-code          | warning  | `Directive on line {line}: unknown rule code '{token}'`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | new (C08)                                               |
| `MDTLE-S202` | directive-code-not-suppressible | warning  | `Directive on line {line}: rule code {code} cannot be disabled`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | new (C08)                                               |
| `MDTLE-S203` | directive-end-without-begin     | warning  | `Directive on line {line}: 'end disable {code}' has no open 'disable' or 'begin disable' for {code}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | new (C08)                                               |
| `MDTLE-S204` | directive-begin-unclosed        | warning  | `Directive on line {line}: 'begin disable {code}' is never closed, it runs to the end of the file`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | new (C08)                                               |
| `MDTLE-S205` | directive-already-disabled      | warning  | `Directive on line {line}: '{directive} {code}' while {code} is already disabled since line {open}`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | new (C08)                                               |
| `MDTLE-S300` | heading-order-without-repeat    | error    | `Heading '{text}': tag {tag} needs [repeat-rules:same-level] (an order compares the repeats of one heading)` (`{text}` the template heading label, `{tag}` the effective order tag as written; phase `template`, template line of the heading and column of that tag's `[`; an order tag on a pattern heading without any repeat tag; template error like `MDTLE-S107`; 2.7)                                                                                                                                                                                                                                                     | new (AS17, second revision)                             |
| `MDTLE-S301` | frontmatter-tag-conflict        | warning  | `Comment line {line}: tag [frontmatter:optional] has no effect (already set on line {first})`, `Field '{key}': tag [frontmatter:optional] has no effect (it must be alone on its comment line)` or `Comment line {line}: tag [frontmatter:optional] has no effect (it must be alone on its comment line)` (`{first}` the line of the first standalone `# [frontmatter:optional]` line; phase `template`, template line and column of the tag's `[`; one per offending tag; template warning, `--verify` output; 2.7, 2.12)                                                                                                       | new (C14, ADR 0015)                                     |
| `MDTLE-S401` | unknown-comment-tag             | warning  | `Comment at line {line}: unknown tag {tag}` (an unknown tag in a body tag comment `<!-- [nope:x] -->`; phase `template`, template line and column of the tag's `[`; template warning, `--verify` output; the heading form is `MDTLE-S101`; 2.6)                                                                                                                                                                                                                                                                                                                                                                                  | new (content tags refactor)                             |
| `MDTLE-S402` | malformed-comment-tag           | warning  | `Comment at line {line}: malformed tag {tag}` (a known family with bad syntax in a body tag comment `<!-- [content:nope] -->`; phase `template`, template line and column of the tag's `[`; template warning, `--verify` output; the heading form is `MDTLE-S102`; 2.6)                                                                                                                                                                                                                                                                                                                                                          | new (content tags refactor)                             |

`MDTLE-S200` to `MDTLE-S205` are the target directive warnings; their placeholders and rules are
under "Directive warnings" below (4.3) and in 4.4. `MDTLE-S300` and `MDTLE-S301` are
template tag diagnostics like `MDTLE-S100` to `MDTLE-S109`, numbered after the directive sub-range
(4.2).

`MDTLE-S001` to `MDTLE-S004` on a target print `Parse error: <message>`. On a template the same
diagnostic makes the template "broken" and is printed in ONE form everywhere (text, verify and
JSON `error`): `TEMPLATE ERROR: <template> - <message>`, where `<message>` is the message of
the code, for example `YAML parse error: ...` (8.2). The text output prints the full line.
The `Broken templates:` list prints `- <template> - <message>`, and the JSON `error` holds
the bare `<message>` with the template in its own field. Verify mode prints a broken
template with the same `TEMPLATE ERROR` line instead of its table (7.3, 8.3). The prefix
`Error: template parse failed:` of the earlier linter is not printed (D16).

Template file checks. A configured template path goes through three checks, in this order,
and each outcome has one code:

1. The path does not exist: `MDTLE-E100`, run error, exit 2.
2. The path exists but is not a regular file (a directory, a device; a symbolic link to a
   regular file counts as a file): `MDTLE-E101`, run error, exit 2. It says nothing about
   readability.
3. The path is a regular file but reading or UTF-8 decoding fails, or its content does not
   parse: `MDTLE-S004` or `MDTLE-S001` to `MDTLE-S003`. The template is "broken", exit 1, as before.

`MDTLE-E100` and `MDTLE-E101` skip only the pairs that use that template. Other pairs still run (D14).
The `MDTLE-E101` outcome is a change from the earlier linter, recorded as C04.

#### run errors (engine, no rule file)

Not rules. They describe a problem with the run itself. All are errors (exit code 2) except
`MDTLE-E103`, whose severity comes from `onEmpty` (see 7.4). Details of each are in sections 6
and 7.

| Code         | Name                 | Message (shape)                                                                                                | Origin                                 |
| ------------ | -------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| `MDTLE-E001` | config-not-found     | `config file not found: {path}` or `no md-template-lint.yml found from {dir} upward`                           | new (replaces the wrapper scripts)     |
| `MDTLE-E002` | config-yaml-invalid  | `cannot parse {path}: {detail}`                                                                                | baseline                               |
| `MDTLE-E003` | config-unknown-key   | `{keyPath}: unknown key '{key}'`                                                                               | new                                    |
| `MDTLE-E004` | config-invalid-value | `{keyPath}: expected {expected}, got {actual}`; missing required keys use `{keyPath}: required key is missing` | baseline (alias entry checks)          |
| `MDTLE-E005` | config-invalid-name  | `{keyPath}: invalid name '{name}'`, reserved or duplicate names                                                | new                                    |
| `MDTLE-E006` | config-unknown-root  | `{keyPath}: root '{name}' is not declared`                                                                     | new                                    |
| `MDTLE-E007` | config-invalid-glob  | `{keyPath}: invalid glob '{glob}': {detail}`                                                                   | baseline (invalid regex)               |
| `MDTLE-E008` | config-bad-version   | `unsupported config version {n}`                                                                               | new                                    |
| `MDTLE-E009` | root-not-found       | `root '{name}' directory not found: {path}`                                                                    | baseline                               |
| `MDTLE-E100` | template-not-found   | `template not found: {path} (pair '{name}')`                                                                   | baseline                               |
| `MDTLE-E101` | template-not-a-file  | `template path is not a regular file (for example a directory): {path} (pair '{name}')`                        | new (see "Template file checks" below) |
| `MDTLE-E102` | target-not-found     | `target not found: {path}`                                                                                     | baseline                               |
| `MDTLE-E103` | empty-target-set     | `no files matched pair '{name}' in root '{root}'` (changed, C03; severity warning or error from `onEmpty`)     | baseline                               |
| `MDTLE-E104` | fix-write-failed     | `cannot write fixed TOC: {path} ({detail})` (`--fix-toc`, 2.14; the file is linted as it is on disk)           | new                                    |
| `MDTLE-E200` | unknown-option       | `unknown option: {flag}`                                                                                       | baseline                               |
| `MDTLE-E201` | option-missing-arg   | `{flag} requires an argument`                                                                                  | baseline                               |
| `MDTLE-E202` | option-bad-value     | `invalid value '{value}' for {flag} (expected {expected})`                                                     | new                                    |
| `MDTLE-E203` | usage-conflict       | e.g. `--verify needs a config or at least one template path`                                                   | baseline                               |

#### Directive warnings (`MDTLE-S200` to `MDTLE-S205`, rows in the `syntax` table above)

Target directive warnings (4.4, change C08), category `syntax`, `src/rules/syntax.ts`, phase
`target`, step `directives`. All are warnings, never change the exit code and
are never suppressible. Each carries the `line` and `column` of the directive start (`<!--`
or `#`), and the message names the line too: the message must stay readable on its own, in
the JSON `message` and in logs that drop the excerpt rows of 8.2 (which quote that line with a
caret under the start). `{line}` is the 1-based file line of the directive. `{directive}` is the canonical
lowercase verb (`disable`, `disable-line`, `disable-next-line`, `disable-file`, `begin
disable`, `end disable`). `{code}` is a rule code in upper case. `{token}` and `{word}` are the text as
written (control characters escaped as in 8.2). One diagnostic per offending code token; a
token written twice in one directive (compared in upper case) counts once, like a code.

`{word}` of `MDTLE-S200` is the first word after the keyword (leading commas and spaces are skipped,
so `,MDTLE-P001` gives `MDTLE-P001`), or empty (`''`) when the keyword is alone; for a two-word verb that is broken (`begin disabel`, `end` alone) it is the first word
(`begin` or `end`) when the second word is not `disable`, else the verb is valid. `{open}` of `MDTLE-S205` is the line of the directive that opened the active range.
`disable-file` never opens a range, so it never takes part in `MDTLE-S203`, `MDTLE-S204` or
`MDTLE-S205` (DIR8); it can give `MDTLE-S200` (no code), `MDTLE-S201` and `MDTLE-S202` like every verb.

The six rows live in the `syntax` table because `pnpm run check:rules` reads only the rows
under a heading whose first word is a category (`tests/consistency/rules.test.ts` pins the
row count). This heading holds the prose only.

#### presence (`src/rules/presence.ts`)

| Code         | Name             | Severity | Message                                        | Origin   |
| ------------ | ---------------- | -------- | ---------------------------------------------- | -------- |
| `MDTLE-P001` | required-missing | error    | `Field '{key}': required but empty or missing` | baseline |
| `MDTLE-P002` | unknown-key      | warning  | `Unknown key '{key}' not present in template`  | baseline |

#### type (`src/rules/type.ts`)

All messages are `Field '{key}' (type={type}): {detail}`; every detail text is `baseline`
(the text of the earlier linter, ADR 0014).

| Code         | Name                    | Severity         | Detail text                                                                                                                                 |
| ------------ | ----------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `MDTLE-T001` | type-string             | error            | `expected a plain string, got {shape}`                                                                                                      |
| `MDTLE-T002` | type-list               | error            | `expected a YAML list, got {shape}`                                                                                                         |
| `MDTLE-T003` | type-nested-map         | error            | `expected a mapping (nested-map), got {shape}`                                                                                              |
| `MDTLE-T004` | type-date               | error            | `value is not a valid calendar date in an accepted format (YYYY-MM-DD / YYYY-MM / YYYY / DD/MM/YYYY / present / présent)`                   |
| `MDTLE-T005` | type-url                | error            | `value is not syntactically a valid URL (expected scheme://host/...)`                                                                       |
| `MDTLE-T006` | type-path               | error            | `value does not look like a valid path`                                                                                                     |
| `MDTLE-T007` | type-path-alias         | error            | `value is not a valid path alias (expected @<name>/<rest>)`                                                                                 |
| `MDTLE-T008` | type-int                | error            | `value is not a valid integer` or `got a decimal, expected an integer: '{value}'`                                                           |
| `MDTLE-T009` | type-float              | error            | `value is not a valid float`                                                                                                                |
| `MDTLE-T100` | type-bool               | error            | `value is not 'true' or 'false'`                                                                                                            |
| `MDTLE-T101` | type-list-of-string     | error            | `expected a YAML list of strings, got {shape}` or `list contains non-scalar entries: {pylist}` (items like `item 0 is a list`)              |
| `MDTLE-T102` | type-list-of-int        | error            | `expected a YAML list of integers, got {shape}` or `list contains non-integer entries: {pylist}`                                            |
| `MDTLE-T103` | type-list-of-date       | error            | `expected a YAML list of dates, got {shape}` or `list contains invalid date entries (expected a real calendar date in <formats>): {pylist}` |
| `MDTLE-T104` | type-list-of-path       | error            | `expected a YAML list of paths, got {shape}` or `list contains non-path entries: {pylist}`                                                  |
| `MDTLE-T105` | type-list-of-url        | error            | `expected a YAML list of URLs, got {shape}` or `list contains non-URL entries: {pylist}`                                                    |
| `MDTLE-T106` | type-list-of-path-alias | error            | `expected a YAML list of path aliases, got {shape}` or `list contains non-alias entries (expected @<name>/<rest>): {pylist}`                |
| `MDTLE-T107` | enum-option             | error or warning | `value '{value}' is not one of the allowed options {pylist}` (error when the field is required, warning when optional or conditional)       |

For scalar types a list or mapping gives `expected a scalar, got {shape}` under the same code.
`<formats>` is `YYYY-MM-DD / YYYY-MM / YYYY / DD/MM/YYYY / present / présent`.

#### filename (`src/rules/filename.ts`)

| Code         | Name           | Severity | Message                                                                                      | Origin   |
| ------------ | -------------- | -------- | -------------------------------------------------------------------------------------------- | -------- |
| `MDTLE-N001` | filename-case  | error    | `Filename '{stem}' does not match required case [filename:case:{convention}]`                | baseline |
| `MDTLE-N002` | value-filename | error    | `Field '{key}': expected value to equal filename '{stem}' ([value:filename]), got '{value}'` | baseline |

#### format (`src/rules/format.ts`)

| Code         | Name                     | Severity | Message                                                                                         | Origin           |
| ------------ | ------------------------ | -------- | ----------------------------------------------------------------------------------------------- | ---------------- |
| `MDTLE-F001` | constant-mismatch        | error    | `Field '{key}': expected constant value '{constant}', got '{value}'`                            | baseline         |
| `MDTLE-F002` | case-mismatch            | error    | `Field '{key}': value '{value}' does not match required format [{case}]`                        | baseline         |
| `MDTLE-F003` | elements-case-mismatch   | error    | `Field '{key}': list contains entries not matching [format:elements:{case}]: {pylist}`          | baseline         |
| `MDTLE-F004` | scheme-disallowed        | error    | `Field '{key}': URL scheme of '{value}' is not allowed [format:scheme:{schemes}]`               | baseline         |
| `MDTLE-F005` | scheme-disallowed-item   | error    | `Field '{key}': list contains URLs with a disallowed scheme {pylist} [format:scheme:{schemes}]` | baseline         |
| `MDTLE-F006` | semver-mismatch          | error    | `Field '{key}': value '{value}' is not a semantic version [format:semver]`                      | new (change C11) |
| `MDTLE-F007` | date-format-mismatch     | error    | `Field '{key}': value '{value}' is not a YYYY-MM-DD date [format:date]`                         | new (change C11) |
| `MDTLE-F008` | elements-semver-mismatch | error    | `Field '{key}': list contains entries not matching [format:elements:semver]: {pylist}`          | new (change C11) |
| `MDTLE-F009` | elements-date-mismatch   | error    | `Field '{key}': list contains entries not matching [format:elements:date]: {pylist}`            | new (change C11) |

`{schemes}` is the allow-list, lowercased, sorted, comma joined. `MDTLE-F006` to `MDTLE-F009` (2.9)
run in field step `shape`, anchor on the target key line (DIR5) and are suppressible (DIR6).
`MDTLE-F007` is silent for a value that fails the type `date` (`MDTLE-T004` reports it), and
`MDTLE-F009` does not list the items that fail the type `list-of-date` (`MDTLE-T103` lists them).
`{pylist}` holds the bad items in list order, as their text (Q02).

#### bounds (`src/rules/bounds.ts`)

| Code         | Name            | Severity | Message                                                                                              | Origin   |
| ------------ | --------------- | -------- | ---------------------------------------------------------------------------------------------------- | -------- |
| `MDTLE-B001` | count-min       | error    | `Field '{key}': list has {n} item(s), minimum is {min}`                                              | baseline |
| `MDTLE-B002` | count-max       | error    | `Field '{key}': list has {n} item(s), maximum is {max}`                                              | baseline |
| `MDTLE-B003` | range-min       | error    | `Field '{key}': value {value} is below range:min {min}`                                              | baseline |
| `MDTLE-B004` | range-max       | error    | `Field '{key}': value {value} is above range:max {max}`                                              | baseline |
| `MDTLE-B005` | range-min-item  | error    | `Field '{key}': item(s) {pylist} are below range:min {min}`                                          | baseline |
| `MDTLE-B006` | range-max-item  | error    | `Field '{key}': item(s) {pylist} are above range:max {max}`                                          | baseline |
| `MDTLE-B007` | order-ascending | error    | `Field '{key}': dates are not in ascending order ('{prev}' comes before '{item}') [order:ascending]` | baseline |

The bound `{min}` / `{max}` of `MDTLE-B003` to `MDTLE-B006` is printed as the PARSED number, not as
written: a tag bound without `.` is an integer printed in plain decimal (`007` prints `7`,
`-0` prints `0`); a bound with `.` is a float printed in its shortest round-trip form with at
least one decimal (`2.50` prints `2.5`, `2.0` prints `2.0`). Very small and very large floats
(decimal exponent below -4, or 16 and above) print in exponent form with a signed exponent of
at least two digits (`0.00001` prints `1e-05`, `15000000000000000.0` prints `1.5e+16`), the
same output as before; JavaScript number formatting must not be used, it differs. `{value}`
in `MDTLE-B003` and `MDTLE-B004` is the raw text of the target value. `MDTLE-B001` and `MDTLE-B002` print the integer bound of `[count:...]` the same way.
One `MDTLE-B007` per decreasing adjacent pair.

#### io (`src/rules/io.ts`)

All warnings. Paths in messages are printed with `/`. The pair root is joined with a
relative value as before, so a real run prints an absolute path, as the earlier linter did. The path separator normalisation is D15.

| Code         | Name               | Severity | Message                                                                                                                           | Origin   |
| ------------ | ------------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `MDTLE-I001` | alias-unapproved   | warning  | `Field '{key}': alias '@{name}/...' has no entry in config aliases, not checked` (changed: said `approved_path.yml`)              | baseline |
| `MDTLE-I002` | alias-path-missing | warning  | `Field '{key}': aliased path '@{name}/{rest}' resolved to {resolved} — does not exist`                                            | baseline |
| `MDTLE-I003` | absolute-skipped   | warning  | `Field '{key}': absolute path '{value}' skipped by [io:exists] (not checked); add it under approvedPaths in the config` (changed) | baseline |
| `MDTLE-I004` | path-missing       | warning  | `Field '{key}': path '{value}' does not exist (resolved: {resolved})`                                                             | baseline |
| `MDTLE-I005` | url-unreachable    | warning  | `Field '{key}': URL '{value}' not reachable ({reason})`                                                                           | baseline |

#### heading (`src/rules/heading.ts`)

All messages carry the prefix `Heading: `.

| Code         | Name                              | Severity | Message                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Origin                     |
| ------------ | --------------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `MDTLE-H001` | heading-missing                   | error    | `Missing required heading: '{text}'`, or `Missing required heading: '{text}' (found later at line {line}, out of order)` when a sibling with that text comes later in the run (changed: the hint of 2.10 step 3b, AS17)                                                                                                                                                                                                                                                                                   | baseline                   |
| `MDTLE-H003` | heading-template-only             | error    | `Heading '{text}' is marked [presence:template-only] and must not appear in the linted file`                                                                                                                                                                                                                                                                                                                                                                                                              | baseline                   |
| `MDTLE-H004` | heading-order                     | error    | `Heading order mismatch: template order {pylist} vs target order {pylist}`                                                                                                                                                                                                                                                                                                                                                                                                                                | baseline                   |
| `MDTLE-H005` | heading-pattern-missing           | error    | `{in}missing required heading matching [pattern:"{pattern}"] (H{n})`                                                                                                                                                                                                                                                                                                                                                                                                                                      | new (change C12)           |
| `MDTLE-H006` | heading-pattern-mismatch          | error    | `{in}heading '{text}' does not match [pattern:"{pattern}"] at {piece}` (changed by ADR 0012)                                                                                                                                                                                                                                                                                                                                                                                                              | new (change C12)           |
| `MDTLE-H007` | heading-repeat-min                | error    | `{in}{count} heading(s) match [pattern:"{pattern}"], minimum is {min}` (`{count}` may be 0, ADR 0012)                                                                                                                                                                                                                                                                                                                                                                                                     | new (change C12)           |
| `MDTLE-H008` | heading-repeat-max                | error    | `{in}{count} heading(s) match [pattern:"{pattern}"], maximum is {max}`                                                                                                                                                                                                                                                                                                                                                                                                                                    | new (change C12)           |
| `MDTLE-H009` | heading-pattern-order             | error    | `{in}heading '{text}' is not in {direction} order after '{prev}', {count} pair(s) out of order {tag}` (changed by ADR 0012: one per repeat set; changed by the first revision of AS17: `{tag}` is the order tag, 2.10 "Order")                                                                                                                                                                                                                                                                            | new (change C12)           |
| `MDTLE-H100` | heading-missing-in-section        | error    | `Section '{parent}': missing required heading '{text}' (H{n})` (the second form, for the dropped `exist` tag, is gone)                                                                                                                                                                                                                                                                                                                                                                                    | new (change C10)           |
| `MDTLE-H101` | heading-order-in-section          | error    | `Section '{parent}': heading order mismatch: template order {pylist} vs target order {pylist}`                                                                                                                                                                                                                                                                                                                                                                                                            | new (change C10)           |
| `MDTLE-H102` | heading-unlisted                  | error    | `Section '{parent}': heading '{text}' at level H{n} is not in the template [content:subheadings:disallow]`                                                                                                                                                                                                                                                                                                                                                                                                | new (change C10)           |
| `MDTLE-H103` | heading-unique-names              | error    | `duplicate heading name '{text}' (first at line {line})` (category `heading`, prefix `Heading: `; phase `target`, step `headings`; `{text}` the stored text of the later duplicate target heading as written, `{line}` the target line of the first heading with the same folded text in the scope; one finding per later duplicate, anchored on its line, suppressible; emitted after every other heading finding of step 5 except the TOC findings (2.14), which follow it, in target line order; 2.11) | new (ADR 0013)             |
| `MDTLE-H104` | heading-repeat-miss               | error    | `{in}{count} heading(s) match [pattern:"{pattern}"] after the end of its run [repeat-rules:same-level]: {pylist}`                                                                                                                                                                                                                                                                                                                                                                                         | new (ADR 0012)             |
| `MDTLE-H105` | heading-subheadings-only-declared | error    | `Section '{parent}': heading '{text}' at level H{n} is not declared at this position [content:subheadings:no-extra]`                                                                                                                                                                                                                                                                                                                                                                                      | new (ADR 0012)             |
| `MDTLE-H106` | heading-extra                     | warning  | `{in}{count} extra heading(s) at level H{n} after the template headings: {pylist}`                                                                                                                                                                                                                                                                                                                                                                                                                        | new (AS17)                 |
| `MDTLE-H107` | heading-order-key-missing         | error    | `{in}{count} heading(s) have no {kind} to order by {tag}, use a [pattern:...] with {placeholder}: {pylist}` (2.10 "Order")                                                                                                                                                                                                                                                                                                                                                                                | new (AS17, first revision) |
| `MDTLE-H108` | heading-number-missing            | error    | `'{text}': no number (expected '{expected}')` (2.15; anchor: the heading line)                                                                                                                                                                                                                                                                                                                                                                                                                            | new (ADR 0019)             |
| `MDTLE-H109` | heading-number-malformed          | error    | `'{text}': '{prefix}' is not a valid number for {tag}` (2.15; anchor: the heading line)                                                                                                                                                                                                                                                                                                                                                                                                                   | new (ADR 0019)             |
| `MDTLE-H200` | heading-number-depth              | error    | `'{text}': number '{number}' has {k} part(s), expected {d}` (2.15; anchor: the heading line)                                                                                                                                                                                                                                                                                                                                                                                                              | new (ADR 0019)             |
| `MDTLE-H201` | heading-number-parent             | error    | `'{text}': number '{number}' does not extend the number '{parent}' of its parent '{ptext}'` (2.15; anchor: the heading line)                                                                                                                                                                                                                                                                                                                                                                              | new (ADR 0019)             |
| `MDTLE-H202` | heading-number-sequence           | error    | `'{text}': number '{number}' follows '{prev}', expected '{expected}'`, or `'{text}': number '{number}' is the first of its siblings, expected '{expected}'` (2.15; anchor: the heading line)                                                                                                                                                                                                                                                                                                              | new (ADR 0019)             |
| `MDTLE-H203` | heading-number-form               | error    | `'{text}': number '{number}' lacks the final dot required by {tag}`, or `'{text}': number '{number}' has a final dot, forbidden by {tag}` (2.15; anchor: the heading line; the first form under `:dot`, the second under `:nodot`, never without the argument)                                                                                                                                                                                                                                            | new (ADR 0019)             |
| `MDTLE-H204` | heading-number-template           | error    | `Heading '{text}': template number: {detail}` (`{text}` the template heading text without its recognized tags, `{detail}` the detail of `MDTLE-H108` to `MDTLE-H203`; phase `template`, template line of the heading and column of the first character of its text; one per template heading at most; template error like `MDTLE-S107`, lint exit 1 with targets still linted, `--verify` FAIL, never suppressible; 2.15 "Numbering template numbers")                                                    | new (ADR 0019)             |
| `MDTLE-H300` | toc-empty                         | error    | `{label}: [toc] no table of contents entries found` (2.14; anchor: the line of M)                                                                                                                                                                                                                                                                                                                                                                                                                         | new (ADR 0018)             |
| `MDTLE-H301` | toc-entry-not-link                | error    | `{label}: [toc] list item is not a link to a heading` (2.14; anchor: the first line of the item)                                                                                                                                                                                                                                                                                                                                                                                                          | new (ADR 0018)             |
| `MDTLE-H302` | toc-heading-unlisted              | error    | `{label}: [toc] {count} heading(s) not listed: {pylist}` (2.14; anchor: the line of M)                                                                                                                                                                                                                                                                                                                                                                                                                    | new (ADR 0018)             |
| `MDTLE-H303` | toc-entry-dead                    | error    | `{label}: [toc] entry '{text}' links to '#{anchor}', no listed heading has this anchor` (2.14; anchor: the first line of the item)                                                                                                                                                                                                                                                                                                                                                                        | new (ADR 0018)             |
| `MDTLE-H304` | toc-entry-text                    | error    | `{label}: [toc] entry '{text}' differs from heading '{heading}'` (2.14; anchor: the first line of the item)                                                                                                                                                                                                                                                                                                                                                                                               | new (ADR 0018)             |
| `MDTLE-H305` | toc-entry-order                   | error    | `{label}: [toc] entry '{text}' is not in document order after '{prev}', {count} pair(s)` (2.14; anchor: the first line of the later entry)                                                                                                                                                                                                                                                                                                                                                                | new (ADR 0018)             |
| `MDTLE-H306` | toc-entry-depth                   | error    | `{label}: [toc] entry '{text}' is nested at depth {k}, heading is at depth {d}` (2.14; anchor: the first line of the item)                                                                                                                                                                                                                                                                                                                                                                                | new (ADR 0018)             |
| `MDTLE-H307` | toc-entry-duplicate               | error    | `{label}: [toc] heading '{heading}' is listed twice` (2.14; anchor: the first line of the repeated item)                                                                                                                                                                                                                                                                                                                                                                                                  | new (ADR 0018)             |

Since change C10 (2.6) and the positional match (2.10, ADR 0012): the baseline messages of
`MDTLE-H001`, `MDTLE-H003` and `MDTLE-H004` are unchanged (except the "found later" hint that `MDTLE-H001`
gains, AS17), but their matches are positional and exact-level. `MDTLE-H001` (exact-text
heading) fires when the heading's position has no match (2.10 step 3b; `MDTLE-H002`, the check
of the dropped `exist` tag, is retired); `MDTLE-H001` and `MDTLE-H004` apply to file-scope template
headings only (H1, H2, and a deeper heading without template parent).
The `MDTLE-H001` hint (decision 6 of the open questions in AS17): `{line}` is the target line of
the first sibling, from the cursor of step 3b onward, whose text equals `{text}`; without
such a sibling the baseline message is printed. The line is message text only: `MDTLE-H001`
keeps no anchor and no excerpt (DIR5, DIR7).
`MDTLE-H003` applies in both scopes: the first sibling (same level, same scope: the whole file,
or the target section matched by the template parent) with the text of a checked
`[presence:template-only]` template heading is reported with the message above unchanged
(the text and line name the heading, no `Section '{parent}'` form), and every such sibling
is set aside from the run (2.10 step 1). `MDTLE-H100` to `MDTLE-H102` and `MDTLE-H105` are the other
section-scope findings:

- `MDTLE-H100`: a checked section-scope required exact-text template heading is missing.
  `{parent}` is the text of the target heading matched
  by the template parent, `{text}` and `{n}` the text and level of the missing template
  heading. Anchor: the line of that target parent heading.
- `MDTLE-H101`: the order check of 2.6 for the direct children of one template heading; the two
  lists as defined in 2.6. Anchor: the line of the target parent heading.
- `MDTLE-H102`: the topmost unlisted target heading under `[content:subheadings:disallow]` (2.6).
  `{text}` and `{n}` are the text and level of that target heading, `{parent}` the text of
  the target heading matched by the tagged template heading. Anchor: the unlisted heading's
  line. Suppressible (DIR6).
- `MDTLE-H105` (ADR 0012, 2.6): a direct target child of the match M of a heading D tagged
  `[content:subheadings:no-extra]` that no position of D's children took. `{text}` and `{n}`
  are the text and level of that child, `{parent}` the text of M. Anchor: the child's line.
  Suppressible (DIR6).
- `MDTLE-H005` to `MDTLE-H009`, `MDTLE-H104` and `MDTLE-H107` (change C12, ADR 0012, 2.10) are about one
  pattern heading T. `{in}` is empty
  when T has file scope and `Section '{parent}': ` when T has section scope, `{parent}` being
  the text of the target heading matched by T's template parent (the parent instance under a
  repeat parent). `{n}` is T's level. `{text}` is the text of the reported target heading.
  `{piece}` is the failing piece of 2.10 (a placeholder as written, or a literal in single
  quotes). `{count}` is the number of instances of one repeat set (`MDTLE-H007`, `MDTLE-H008`; 0 is
  possible for `MDTLE-H007`), the number of pairs out of order (`MDTLE-H009`) or the number of
  listed headings (`MDTLE-H104`, `MDTLE-H107`); `{min}` and `{max}` the bound of the explicit `min`
  or `max` tag, `{direction}` `ascending` or `descending`, `{tag}` the effective order tag
  in its canonical lowercase form (2.10 "Order"), `{prev}` the text of the earlier instance
  of the first pair out of order, `{pylist}` the texts of the listed headings in file order
  (the tail headings for `MDTLE-H104`, the instances without order key for `MDTLE-H107`), `{kind}`
  `number`, `date` or `semver` and `{placeholder}` the literal text `{number}`, `{date}` or
  `{semver}` (`MDTLE-H107`). `MDTLE-H005`: a required pattern heading whose position has no sibling
  left (or, for a literal pattern, a different sibling), no anchor. `MDTLE-H006`: the sibling a
  required placeholder position took as a mismatch, anchored on it. `MDTLE-H007`: fewer
  instances than an explicit `min`, anchored on the first instance (no anchor at zero
  instances; then it replaces `MDTLE-H005`). `MDTLE-H008`: more instances than `max`, anchored on
  the instance number `max + 1`. `MDTLE-H009`: one per repeat set out of order, anchored on the
  later instance of the first pair out of order. `MDTLE-H104`: one per repeat set with matching
  tail headings, anchored on the first listed heading. `MDTLE-H107`: one per repeat set under a
  `first:` order tag with at least one instance without order key, anchored on the first
  such instance. All suppressible (DIR6).
- `MDTLE-H106` (grammar.md "Extra", 2.10 step 4), the only WARNING of the category: one per run
  (one sequence in one scope) whose tail holds headings that no error names (`MDTLE-H102`,
  `MDTLE-H104`, `MDTLE-H105`, 2.10 "Interplay"). `{in}` as above (empty in file scope,
  `Section '{parent}': ` in section scope, `{parent}` the text of the target heading matched
  by the template parent of the sequence, or the instance text under a repeat parent), `{n}`
  the level of the run, `{count}` the number of listed headings, `{pylist}` their texts in
  file order. Anchor: the first listed heading. Suppressible (DIR6); a warning never changes
  the exit code (7.5).
- `MDTLE-H103` (2.11): one per later duplicate name in a scope of
  `[unique-headings-names]` (the whole file, or the region of each match or instance of an
  effective tagged heading), at most one per heading. `{text}` the text of that heading as
  written, `{line}` the target line of the earliest heading with the same folded text over
  the scopes that contain it. Anchor: the duplicate's line. Suppressible (DIR6). It has no
  template heading to sort by.
- `MDTLE-H108` to `MDTLE-H204` (change C16, 2.15; all seven have their rows above, and `pnpm run
check:rules` needs a registered rule for every row; history: registered by phases N4a to
  N4c). `MDTLE-H108` to `MDTLE-H203` are the numbering findings
  heading-number-missing, heading-number-malformed, heading-number-depth,
  heading-number-parent, heading-number-sequence and heading-number-form of a target whose
  template has an effective `# [numbering:decimal]` line: errors, one per heading at most,
  suppressible (DIR6), each anchored on the heading line (DIR5), emitted after `MDTLE-H103` and
  before the TOC findings. `MDTLE-H204` heading-number-template is the template error (phase
  `template`, not suppressible) for a wrong number written in a template heading. Messages,
  placeholders and anchors are in 2.15 "Numbering check and findings".
- `MDTLE-H300` to `MDTLE-H307` (change C15; all eight have their rows above since phases T4a to T4c,
  4.2): the TOC findings toc-empty, toc-entry-not-link, toc-heading-unlisted,
  toc-entry-dead, toc-entry-text, toc-entry-order, toc-entry-depth and toc-entry-duplicate of a
  target whose template has an effective `[toc]`. All errors, all suppressible (DIR6), each
  anchored on a target line (DIR5), emitted after `MDTLE-H103`. The messages, anchors, `{label}`,
  the pairing and the emission order are in 2.14 "TOC check and findings".
- Emission order inside step 5: findings sort by the template line of the template heading
  they are about (`MDTLE-H001`, `MDTLE-H003`, `MDTLE-H100`: that heading; `MDTLE-H101`: the parent;
  `MDTLE-H102` and `MDTLE-H105`: the tagged heading; `MDTLE-H005` to `MDTLE-H009`, `MDTLE-H104`, `MDTLE-H107`: the
  pattern heading; `MDTLE-H106`: the last position of its sequence), then by code, then by
  target line (for `MDTLE-H005` and an anchorless `MDTLE-H007`, the line of the target parent
  heading in section scope; two such file-scope findings sort by template line only);
  `MDTLE-H004` comes after them, then `MDTLE-H103` in target line order, then the numbering findings
  (`MDTLE-H108` to `MDTLE-H203`, 2.15) in target line order, then the TOC findings
  (`MDTLE-H300` to `MDTLE-H307`, 2.14). A template
  without H3 to H6 headings and without the new tags gives the baseline order.

#### content (`src/rules/content.ts`)

The `{label}` is `Section '{text}'` for a file-scope heading and `Section '{parent} > {text}'`
for a section-scope heading (change C10, 2.6); for a pattern heading `{text}` is the checked
target heading's text and the label gains ` (pattern "{pattern}")`, `{pattern}` as written in
its tag (changed by decision 3 of the first revision in AS17, 2.6 "Content tags").

| Code         | Name                 | Severity | Message                                                                                                                                                                                                  | Origin                      |
| ------------ | -------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| `MDTLE-C001` | content-non-empty    | error    | `{label}: [content:non-empty] section body is empty`                                                                                                                                                     | baseline                    |
| `MDTLE-C002` | content-min-lines    | error    | `{label}: [content:min-lines:{n}] only {count} non-blank line(s)`                                                                                                                                        | baseline                    |
| `MDTLE-C003` | content-max-lines    | error    | `{label}: [content:max-lines:{n}] {count} non-blank line(s)`                                                                                                                                             | baseline                    |
| `MDTLE-C101` | content-dangling-tag | error    | `{label}: [content:{kind}] tag comment on line {line} has no block after it ({next})` (`{next}` is `a heading follows` or `the file ends`; `{label}` is `Template line {line}` before the first heading) | new (content tags refactor) |
| `MDTLE-C102` | content-wrong-block  | error    | `{label}: [content:{kind}] tag comment on line {line} is followed by {block}, not {expected}` (`{block}` and `{expected}` are `a table`, `a list`, `a fenced code block` or `a paragraph`)               | new (content tags refactor) |
| `MDTLE-C201` | content-table        | error    | `{label}: [content:table] no markdown table row found`                                                                                                                                                   | baseline                    |
| `MDTLE-C301` | content-list         | error    | `{label}: [content:list] no markdown list item found`                                                                                                                                                    | baseline                    |

### 4.4 Disable directives in target files

A target file may silence rule codes locally with comments. This is the only way a target
changes which diagnostics are reported (change C08). The grammar and parser read the
directives, the engine applies the suppression and reports `MDTLE-S200` to `MDTLE-S205`, and the
README documents them (section 9). Each decision below is numbered (DIR1 to DIR10, cited from other sections) with its rationale; the global
assumptions are AS9 to AS13 (section 10).

#### Forms and syntax (DIR1, DIR2)

DIR1. Six directive words give four behaviours (inline, open disable, block, whole document):

| Directive                   | Covers (file lines, inclusive)                                                                        |
| --------------------------- | ----------------------------------------------------------------------------------------------------- |
| `disable <codes>`           | from its own line to the line of a matching `end disable`, else to the end of the file                |
| `disable-line <codes>`      | its own line only (inline)                                                                            |
| `disable-next-line <codes>` | the next file line only (line + 1, even when that line is blank)                                      |
| `disable-file <codes>`      | the whole target document, wherever it stands: every line, and every diagnostic without anchor (DIR7) |
| `begin disable <codes>`     | from its own line to the line of the matching `end disable` (block)                                   |
| `end disable <codes>`       | closes the open range (`disable` or `begin disable`) of each listed code, on its own line             |

`disable` and `begin disable` open the same kind of range. The only difference: an unclosed
`begin disable` is a mistake (`MDTLE-S204`, the range still runs to the end of the file), while an
unclosed `disable` is the normal, intended use. Rationale: both an open
`disable` and a `begin`/`end` block are needed; ESLint users also know `disable-line` and
`disable-next-line`, and the next-line form keeps a busy line clean (a YAML key with a long
value, a heading) by putting the comment on its own line above it.

`disable-file` is the only directive that covers a diagnostic without anchor (a missing
key, a missing heading, the heading order, the file name; DIR5, DIR7). It opens no range, so
`end disable` does not close it and it never conflicts with a range (DIR8). Rationale: a
finding about the whole file has no line a line directive could point at; a dedicated verb
states the whole-file intent explicitly, in one place, instead of inferring it from where a
range happens to end. There is no alias: a draft name, `disable-document`, was never
released and is an unknown verb (`MDTLE-S200`) like any other.

DIR2. Syntax. A directive is the content of one comment (carriers in DIR3):

```text
directive  = keyword WS+ verb (SEP item)* (SEP reason)? SEP?
keyword    = "md-template-lint"
verb       = "disable" | "disable-line" | "disable-next-line" | "disable-file"
           | "begin" WS+ "disable" | "end" WS+ "disable"
SEP        = ("," | WS)+                          ; commas and/or spaces and tabs
item       = word                                 ; validated afterwards as a code
word       = (any character except "," and WS)+, but not exactly "--"
reason     = "--" (WS any text)?                  ; free text, ignored
```

Each `item` is checked after parsing, never by the grammar: it is a code when it matches
`MTL` and three digits (case-insensitive) and names a code of the 4.3 tables. A suppressible
code (DIR6) is kept; a known code that is not suppressible gives `MDTLE-S202`; any other item
(`MTL2O1`, `201`, `MDTLE-S050`) gives `MDTLE-S201`. Example: `disable-line MDTLE-H001 -- x` parses as
verb, SEP, item `MDTLE-H001`, SEP, reason `-- x`.

- The comment content, after leading spaces and tabs, must START with the keyword followed by
  a space, a tab or the end of the content. Otherwise the comment is plain prose, silently
  (`<!-- see md-template-lint docs -->` is not a directive).
- Keyword, verbs and codes are case-insensitive (`MD-Template-Lint Disable mdtle-p002` is valid);
  codes are normalized to upper case. Rationale: tag keywords are case-insensitive too (section 2 intro).
- Codes are separated by commas, spaces or tabs, in any mix: `MDTLE-P001, MDTLE-P002`,
  `MDTLE-P001,MDTLE-P002` and `MDTLE-P001 MDTLE-P002` are equal. Empty items (`MDTLE-P001,,MDTLE-P002`, a trailing
  comma) are ignored. A code listed twice in one directive counts once.
- The code list ends at the end of the content or at a word that is exactly `--` (preceded
  by a separator, followed by whitespace, a comma or the end); the rest, without that one
  leading comma, is a free-text reason (`<!-- md-template-lint disable-line MDTLE-P002 -- kept for import -->`).
  Rationale: a reason documents why, and `--` inside an HTML comment is valid HTML5.
- There is no wildcard and no "disable everything": a directive without a code is `MDTLE-S200`.
  Rationale: explicit codes keep each suppression reviewable.
- Error cases (warnings, 4.3 `syntax` table and "Directive warnings"): an unknown verb or a keyword alone is
  `MDTLE-S200`; a verb with no item is `MDTLE-S200`; an item that is not a code of the 4.3 tables
  (`MTL2O1`, `201`, `MDTLE-S050`) is `MDTLE-S201`; a known code that is not suppressible (DIR6) is
  `MDTLE-S202`. A bad item is dropped; the valid codes of the same directive still apply. A
  malformed verb (`MDTLE-S200`) makes the whole directive inert.
- When every item of a directive is dropped (all `MDTLE-S201` or `MDTLE-S202`), there is no extra
  `MDTLE-S200`: those warnings already explain the problem. The directive is inert (it opens,
  closes and covers nothing). Rationale: one warning per mistake, no duplicate.
- A code that never fires in this file is fine: no warning (no "unused directive" check).
  Rationale: a directive may guard a value that is only sometimes wrong; an unused check
  would add noise and a new code for little gain.

#### Carriers and where directives are read (DIR3, DIR4)

DIR3. Carriers. Only in a TARGET file, in two forms:

- Body (after the frontmatter): an HTML comment `<!--` ... `-->` that opens and closes on the
  same line. Its content is the text between `<!--` and the first following `-->`. The
  comment may stand anywhere on the line, also after text or on a heading line
  (`## Notes <!-- md-template-lint disable-line MDTLE-C001 -->`; heading extraction already drops
  a trailing HTML comment, 2.6, so the heading still matches). Several directive comments on
  one line are read left to right. A multi-line HTML comment is never a directive.
- Frontmatter: a YAML comment. Its content is the text after the `#`. Two places only: the
  trailing comment of a top-level key line (the same lines that bind field comments, 2.1:
  lines that match a top-level key of the parsed YAML document), and a whole-line comment
  whose `#` is in column 1 and that the `yaml` document treats as a comment (not a line inside
  a multi-line quoted or flow value). An HTML comment in the frontmatter is YAML text, not a
  directive. Comments on indented sub-keys and list items are not read (their findings anchor
  on the top-level key line anyway, DIR5).

Rationale: an HTML comment is invisible in rendered Markdown and is the convention of
markdownlint and Prettier; YAML has its own comment syntax, and most field findings anchor on
key lines, which can only hold a YAML comment. Single-line comments keep the parse
line-based and simple. The comment lexing lives in the grammar (`grammar/*.g4`), like
every other token of the linter (AGENTS.md, no tag regex outside the grammar).

DIR4. Not read:

- in a template (body or frontmatter): a template is the schema and is never suppressed;
  such a comment is inert prose there, with no warning, and is not shown by `--verify`;
- inside a fenced code block (the fences of 2.6, the lexer fence modes);
- inside an inline code span: a `<!--` that lies between a pair of equal backtick runs on the
  same line;
- after a target parse failure (`MDTLE-S001` to `MDTLE-S004`): the file is not linted (4.1 step 1).

Known limitation, accepted: indented code blocks (four spaces) are not detected, as for
headings (2.6). Directive comments stay part of the section body text, so a directive line
counts as a non-blank line for `MDTLE-C001`, `MDTLE-C002` and `MDTLE-C003`. Put a directive about a
section on its heading line to keep the body unchanged. Rationale: the body text is the
established contract (2.6, HTML comments are prose); stripping comments would change content
results for files without directives.

Line numbers: 1-based physical lines of the whole file after line-ending normalization (1.1),
line 1 is the opening `---`. The same numbering as field and heading lines.

#### Anchors and the coverage rule (DIR5, DIR6, DIR7)

DIR5. Anchor line. The engine gives each target diagnostic an anchor: one target line, or
none. The anchor is internal (a side table, like the item and section sort keys of the
pipeline); its number is not printed on its own and does not change `line` in JSON, so for a
target without directives the diagnostic set stays identical (JSON differs only by the
always present `summary.suppressed` key, 8.5). The text formats quote the anchored line
below the diagnostic (source line, 8.1; excerpt, 8.2), which is the one intended change of
the text output (change C09).

| Codes                                                                                                                                 | Anchor                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MDTLE-N001`                                                                                                                          | none (the file name)                                                                                                                                                                                                       |
| `MDTLE-P001`                                                                                                                          | the target key line when the key is present with an empty value; none when the key is missing                                                                                                                              |
| `MDTLE-P002`                                                                                                                          | the target key line                                                                                                                                                                                                        |
| field steps: `MDTLE-N002`, `MDTLE-F001`-`MDTLE-F009`, `MDTLE-B001`-`MDTLE-B007`, `MDTLE-T001`-`MDTLE-T107`, `MDTLE-I001`-`MDTLE-I005` | the target key line of that field (`MDTLE-F006`-`MDTLE-F009`: change C11)                                                                                                                                                  |
| `MDTLE-H001`, `MDTLE-H004`, `MDTLE-H005`                                                                                              | none (missing heading, order of the whole file; `MDTLE-H005`: change C12, also in section scope; the "found later" line of the `MDTLE-H001` hint is message text, not an anchor; the retired `MDTLE-H002` had none either) |
| `MDTLE-H006`, `MDTLE-H009`                                                                                                            | the line of the reported target heading (the sibling taken as a mismatch; for `MDTLE-H009` the later instance of the first pair out of order; 2.10, change C12, ADR 0012)                                                  |
| `MDTLE-H007`                                                                                                                          | the line of the first instance of the repeat set; none when the set has no instance (2.10, change C12, ADR 0012)                                                                                                           |
| `MDTLE-H008`                                                                                                                          | the line of the instance number `max + 1` of the repeat set (2.10, change C12)                                                                                                                                             |
| `MDTLE-H104`                                                                                                                          | the line of the first tail heading the finding lists (2.10, ADR 0012)                                                                                                                                                      |
| `MDTLE-H107`                                                                                                                          | the line of the first instance without order key the finding lists (2.10 "Order")                                                                                                                                          |
| `MDTLE-H106`                                                                                                                          | the line of the first tail heading the warning lists (grammar.md "Extra", 2.10 step 4)                                                                                                                                     |
| `MDTLE-H003`                                                                                                                          | the line of the first set-aside sibling with that text (the one that fired, 2.10 step 1)                                                                                                                                   |
| `MDTLE-H100`, `MDTLE-H101`                                                                                                            | the line of the target parent heading (the match of the template parent, 2.6; change C10)                                                                                                                                  |
| `MDTLE-H102`                                                                                                                          | the line of the unlisted target heading that is reported (2.6; change C10)                                                                                                                                                 |
| `MDTLE-H103`                                                                                                                          | the line of the later duplicate target heading that is reported (2.11)                                                                                                                                                     |
| `MDTLE-H108`-`MDTLE-H203`                                                                                                             | the heading line of the numbered target heading that is reported (2.15; change C16)                                                                                                                                        |
| `MDTLE-H204`                                                                                                                          | none: a template-phase error, anchored on a template line, not a target line (2.15)                                                                                                                                        |
| `MDTLE-H105`                                                                                                                          | the line of the undeclared direct child that is reported (2.6; ADR 0012)                                                                                                                                                   |
| `MDTLE-H300`, `MDTLE-H302`                                                                                                            | the line of the target heading matched by the TOC heading (2.14; change C15)                                                                                                                                               |
| `MDTLE-H301`, `MDTLE-H303`-`MDTLE-H307`                                                                                               | the first line of the list item reported (`MDTLE-H305`: the later entry; 2.14; change C15)                                                                                                                                 |
| `MDTLE-C001`-`MDTLE-C003`                                                                                                             | the line of the target heading whose section was checked (the positional match or instance, 2.6, 2.10)                                                                                                                     |

A key line is the line of the key itself (for a duplicate key, the last occurrence, Q06),
never the lines of a multi-line value. Rationale: the key line is what the user sees as the
field, and it is already known to the engine (`Field.line`).

DIR6. Suppressible codes: the file diagnostics of a parsed target, the categories P, T, N, F, B, I, H and C
(categories filename, presence, format, bounds, type, heading, content, io). NOT
suppressible, and named in a directive they give `MDTLE-S202`:

- `MDTLE-S001` to `MDTLE-S004`, on a target or a template: a file that does not parse is not linted
  and its directives are not read; a broken template is never suppressed;
- `MDTLE-S100` to `MDTLE-S109`, `MDTLE-S300` and `MDTLE-S301`: template tag diagnostics (warnings, and the template
  errors `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109` and `MDTLE-S300`); they are never
  emitted for a target (tags in a target are inert, 2.7; in a lint run the template errors
  are printed on the template file, not on a target, 8.2), and the template cannot carry
  directives (DIR4). `MDTLE-S105` (change C10), `MDTLE-S106` (change C11), `MDTLE-S104` (change C12),
  `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109` and `MDTLE-S300` (ADR 0011, ADR 0012) are in this list for the
  same reason;
- `MDTLE-H204` (change C16, 2.15): the template error heading-number-template. It lies in
  the categories P, T, N, F, B, I, H and C, but it is a template-phase diagnostic of the template, printed on the
  template file, which carries no directives (DIR4): an exception to the range rule above;
- `MDTLE-S200` to `MDTLE-S205`: directive warnings; a directive cannot silence its own diagnostics;
- `MDTLE-E000` to `MDTLE-E999`: run diagnostics; they belong to the run, not to a file line.

Rationale: only findings about the content of one target are local to that file; the others
describe the template, the run or the directives themselves. The new heading codes
`MDTLE-H100` to `MDTLE-H102` (change C10) are in the categories P, T, N, F, B, I, H and C, so they are suppressible;
all three have an anchor (DIR5), so a line directive covers them per heading. In particular
`MDTLE-H102` is suppressible and `MDTLE-S105` is not. Likewise the field format codes `MDTLE-F006` to
`MDTLE-F009` (change C11) are suppressible and anchor on the target key line, while `MDTLE-S106`
is not suppressible. The heading pattern codes `MDTLE-H005` to `MDTLE-H009` (change C12),
`MDTLE-H104`, `MDTLE-H105`, the warning `MDTLE-H106` and `MDTLE-H107` (ADR 0011, ADR 0012) are
suppressible: `MDTLE-H006`, `MDTLE-H008`, `MDTLE-H009`, `MDTLE-H104`, `MDTLE-H105`, `MDTLE-H106`, `MDTLE-H107` per
heading line (for `MDTLE-H104`, `MDTLE-H106` and `MDTLE-H107` the line of the first listed heading,
which removes the whole finding), `MDTLE-H007` per
heading line when it has an anchor, `MDTLE-H005` and an anchorless `MDTLE-H007` (no instance) only
by `disable-file`. `MDTLE-H103` (2.11) is suppressible per later duplicate heading line
(`disable-line`, `disable-next-line`, a range over it, or `disable-file MDTLE-H103`); `MDTLE-S104`,
`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` and `MDTLE-S301` (C14) and `MDTLE-H204` (2.15, C16) are not
suppressible. The TOC codes
`MDTLE-H300` to `MDTLE-H307` (2.14, change C15) are in the categories P, T, N, F, B, I, H and C, so they are
suppressible, and all eight have an anchor: `MDTLE-H300` and `MDTLE-H302` on the line of the TOC
heading, the other six per list item (a directive comment inside the list closes it, so an
item is suppressed by a range around the list or by `disable-file`, 2.14); `MDTLE-S102`, `MDTLE-S103`
and `MDTLE-S105` about `[toc]` stay not suppressible. The numbering codes `MDTLE-H108` to `MDTLE-H203`
(2.15, change C16) are in the categories P, T, N, F, B, I, H and C, so they are suppressible, and all six have an
anchor: the heading line, so `disable-line`, `disable-next-line`, a range and `disable-file`
cover them per heading (a suppressed finding still moves the numbering reference, 2.15);
`MDTLE-H204` is not suppressible (above). `MDTLE-H001` with its
"found later" hint stays anchorless (DIR7). The retired `MDTLE-H002` (its rule is removed) is
no registered code and has no 4.3 row, so a directive naming it
gives `MDTLE-S201` (DIR2).

DIR7. Coverage rule. A suppressible diagnostic with code C is removed when:

- the target holds a valid `disable-file` for C, anywhere in the file (any carrier of
  DIR3, before or after the finding). This covers every diagnostic with code C, with or
  without anchor;
- or it has an anchor line A, and some line directive or range for C covers A (DIR1 table: a
  `disable-line` on A, a `disable-next-line` on A - 1, or a `disable` / `begin disable` range
  that starts at or before A and is not closed before A; the `end disable` line itself is
  covered).

A diagnostic without anchor (`MDTLE-N001`, `MDTLE-P001` for a missing key, `MDTLE-H001` with or without
its "found later" hint, `MDTLE-H004`, `MDTLE-H005`, `MDTLE-H007` with no instance; DIR5) is
covered ONLY by `disable-file`. A finding that lists several headings (`MDTLE-H104`, `MDTLE-H106`,
`MDTLE-H107`)
is one diagnostic with one anchor: a line directive on its anchor removes it whole, a directive on
another listed line removes nothing. `disable`, `begin disable`,
`disable-line` and `disable-next-line` never cover it, whether their range is closed or runs
to the end of the file. The match is by code only: a `disable-file MDTLE-H001` silences every
missing heading of the file, not one named heading.

Rationale: a finding without anchor (missing field, missing heading, heading order, file
name) concerns the whole file and has no line; any line-based rule (first lines, nearest
directive, a range that happens to stay open) would be arbitrary and easy to trigger by
accident. One explicit whole-file verb keeps the intent reviewable. Consequence, documented
in the README: a missing key or a missing heading is silenced with
`disable-file <code>` (for example `<!-- md-template-lint disable-file MDTLE-H001 -->`
in the body or `# md-template-lint disable-file MDTLE-P001` in the frontmatter), never with
an open `disable`. Likewise, a body `disable MDTLE-P002` does not cover the frontmatter keys
(they come before its range); use `disable-file MDTLE-P002` or a frontmatter directive.

#### Range bookkeeping (DIR8)

DIR8. Directives are processed in source order (line, then column). Per code:

- `disable C` or `begin disable C` while C is not open: opens a range at this line.
- `disable C` or `begin disable C` while C is open: `MDTLE-S205`, no effect (the first range
  keeps its start). Rationale: no nested counting; one open range per code is easy to reason
  about.
- `end disable C` while C is open: closes the range at this line (inclusive).
- `end disable C` while C is not open: `MDTLE-S203`, no effect.
- End of file with C still open from `begin disable`: `MDTLE-S204`, emitted once per open code,
  ordered by the source position (line, then column) of the `begin disable`, and for several
  codes opened by one directive by the order of the codes in that directive, first to last;
  the range runs to the end of the file. Still
  open from `disable`: silent.
- `disable-line` and `disable-next-line` never open or close a range and never conflict with
  one (no `MDTLE-S205`).
- `disable-file C` never opens or closes a range: no `MDTLE-S203`, `MDTLE-S204` or `MDTLE-S205` for
  it, also when C is open or already named by another `disable-file` (repeating it is
  harmless, no warning). `disable C` after it opens a range as usual, and `end disable C`
  does not end its effect (with no open range for C, that `end disable` is `MDTLE-S203`).

Step 7 of 4.1 emits the directive diagnostics in directive order, `MDTLE-S204` last. A file that
is linted against two pairs is processed once per pair, so its directive warnings appear in
both blocks, like any other warning.

#### Counts, exit codes and reporters (DIR9)

DIR9. A suppressed diagnostic is removed before anything counts it:

- it is not printed (text, `--quiet`, JSON), not counted in `Warnings:` /
  `summary.warnings` or `filesWithWarnings`, and does not make a file fail: a file whose only
  errors are suppressed is `✓` and JSON status `pass`, and the exit code follows the rest
  (7.5);
- it is counted per pair-file lint in the text summary line `Suppressed:` (shown only when
  greater than 0, 8.2) and in JSON `summary.suppressed` (always present, 0 when none, 8.5);
- the directive warnings `MDTLE-S200` to `MDTLE-S205` are normal file warnings: printed, counted in
  `Warnings:`, hidden by `--quiet`, never in `Suppressed:`.

Rationale: the count keeps suppression visible in CI without listing what was hidden; listing
suppressed findings would need a new output section for little gain. JSON stays
`schemaVersion` 1 because the new key is additive.

#### Interactions (DIR10)

DIR10.

- Presence, value and content tags: no interaction. The rules still run in full; suppression
  only filters their output (4.1 step 8). Suppressing `MDTLE-P001` does not run the value checks
  of an empty field, and does not change the `MDTLE-T107` severity. A `disable-file MDTLE-H001`
  hides a missing heading but does not make it present: the order check (`MDTLE-H004`) still
  see it as absent.
- File-list mode (7.2): no difference. Directives belong to the target file, whatever pair or
  mode selected it.
- `--quiet` (7.1): suppressed diagnostics are never printed in any mode; `--quiet` prints no
  summary, so no `Suppressed:` line either.
- `--verify` (7.3): no target is read, so no directive is read; templates never carry
  directives (DIR4). Directives change nothing in verify output and exit codes (JSON only
  gains `summary.suppressed`, 0, 8.5); the excerpt rows of C09 are a separate change.

Rationale: suppression is a pure output filter on one target, so it composes with every tag,
mode and flag without special cases.

#### Worked examples

Template for the examples (fields `title`, `status` required; `reviewer: alice # [format:constant:alice]
[format:snake_case]` and `import_id: 7 # [format:constant:7]` only where an example uses them; headings
`# Notes`, `## Overview [content:non-empty]`, `## Details [content:non-empty]`, `## Context`).
The suppressed codes are real: each example fires them without its directives.

Example 1, `disable-line` and `disable-next-line` in the frontmatter and on a heading:

<!-- prettier-ignore -->
```yaml
---
title: Notes
status: draft
owner: alice # md-template-lint disable-line MDTLE-P002
# md-template-lint disable-next-line MDTLE-F001, MDTLE-F002
reviewer: Bob
draft: yes
---

# Notes

## Overview <!-- md-template-lint disable-line MDTLE-C001 -->

## Details

## Context
```

- Line 4 `owner`: `MDTLE-P002` anchored on line 4, covered by its `disable-line`. Suppressed.
- Line 6 `reviewer`: `MDTLE-F001` (not the constant `alice`) and `MDTLE-F002` (not snake_case) anchored on
  line 6, both covered by the `disable-next-line` of line 5 (multi-code list). Two suppressed.
- Line 7 `draft`: `MDTLE-P002` anchored on line 7, no directive. Reported (negative case).
- Line 12 `## Overview`: `MDTLE-C001` anchored on line 12, covered. Suppressed.
- Line 14 `## Details`: `MDTLE-C001` anchored on line 14, no directive. Reported (negative case).
- Negative variant: `# md-template-lint disable-line MDTLE-P002` alone on line 5 covers line 5
  only, so `reviewer` would still report `MDTLE-F001` and `MDTLE-F002`.
- Summary: `Suppressed:   4`.

Example 2, a `begin disable` / `end disable` block over several keys, with a multi-code list
(frontmatter only; the body is the one of example 1):

<!-- prettier-ignore -->
```yaml
---
title: Notes
status: draft
# md-template-lint begin disable MDTLE-P002, MDTLE-F001
import_id: 42
import_owner: alice
# md-template-lint end disable MDTLE-P002 MDTLE-F001
extra: x
---
```

- Range for `MDTLE-P002` and `MDTLE-F001`: lines 4 to 7. `import_id` (line 5, value `42` is not the
  constant `7`): `MDTLE-F001` suppressed. `import_owner` (line 6): `MDTLE-P002` suppressed.
- `extra` (line 8): after the block, `MDTLE-P002` reported (negative case).
- Without line 7, both ranges run to the end of the file: `extra` is suppressed too, and two
  `MDTLE-S204` warnings are printed, `Directive on line 4: 'begin disable MDTLE-P002' is never
closed, it runs to the end of the file` and the same for `MDTLE-F001`.

Example 3, `disable-file` and diagnostics without anchor (file `notes/draft.md`):

<!-- prettier-ignore -->
```yaml
---
title: Draft
---

<!-- md-template-lint disable-file MDTLE-P001, MDTLE-H001 -- filled in later -->

# Notes

## Overview

Text.
```

- `status` is missing: `MDTLE-P001` without anchor, covered by the `disable-file MDTLE-P001` of
  line 5. Suppressed.
- `## Details` and `## Context` are missing: two `MDTLE-H001` without anchor, covered by
  `disable-file MDTLE-H001`. Suppressed.
- Expected text output: the file passes, its block is `✓ notes/draft.md` with no diagnostic
  line, and the summary shows `Suppressed:   3`.
- The same result with the directive in the frontmatter, for example
  `# md-template-lint disable-file MDTLE-P001, MDTLE-H001` as line 2, or at the end of the file:
  the position does not matter.
- Negative variant: replace `disable-file` by `disable`. The range runs to the end of the
  file, but a range never covers a diagnostic without anchor, so all three are reported, no
  `Suppressed:` line:

```text
  ✗ notes/draft.md
      error MDTLE-P001 Field 'status': required but empty or missing
      error MDTLE-H001 Heading: Missing required heading: 'Details'
      error MDTLE-H001 Heading: Missing required heading: 'Context'
```

- Negative variant: `disable-file MDTLE-P001` only. The two `MDTLE-H001` are reported, the file
  fails, `Suppressed:   1`.

Example 4, `disable-file` on anchored diagnostics (file `notes/imported.md`):

<!-- prettier-ignore -->
```yaml
---
title: Notes
status: draft
import_id: 42
import_owner: alice
---

# Notes

## Overview

Text.

## Details

Text.

## Context

<!-- md-template-lint disable-file MDTLE-P002 -- imported keys -->
<!-- md-template-lint end disable MDTLE-P002 -->
```

- `import_id` (line 4) and `import_owner` (line 5): `MDTLE-P002` anchored on lines 4 and 5. The
  `disable-file MDTLE-P002` on line 20 comes after them but covers the whole document.
  Suppressed.
- Line 21: `end disable` does not end a `disable-file`, and no range for `MDTLE-P002` is open,
  so it gives `MDTLE-S203`; the two keys stay suppressed.
- Expected text output:

```text
  ✓ notes/imported.md
      warn  MDTLE-S203 Directive on line 21: 'end disable MDTLE-P002' has no open 'disable' or 'begin disable' for MDTLE-P002
        21 | <!-- md-template-lint end disable MDTLE-P002 -->
           | ^
```

and the summary shows `Warnings:     1 (in 1 file(s))` and `Suppressed:   2`.

- Negative variant: replace `disable-file` by `disable` on line 20. Its range starts on
  line 20 (and ends on line 21), after both key lines, so the two `MDTLE-P002` are reported.

Example 5, ignored places and directive warnings:

<!-- prettier-ignore -->
````yaml
---
title: Notes
status: draft
---

```text
<!-- md-template-lint disable MDTLE-H001 -->
```

Inline code is prose: `<!-- md-template-lint disable MDTLE-H001 -->`.

<!-- md-template-lint disabel MDTLE-H001 -->
<!-- md-template-lint disable MTL2O1, MDTLE-E100 -->
<!-- md-template-lint end disable MDTLE-P002 -->
<!-- md-template-lint begin disable -->
````

- Lines 7 and 10: inside a fence and inside a code span. Not directives, no warning.
- Line 12: `MDTLE-S200` `Directive on line 12: unknown directive 'disabel' (expected disable,
disable-line, disable-next-line, disable-file, begin disable or end disable)`.
- Line 13: `MDTLE-S201` `Directive on line 13: unknown rule code 'MTL2O1'` (letter O) and
  `MDTLE-S202` `Directive on line 13: rule code MDTLE-E100 cannot be disabled`. Both items are
  dropped, so the directive is inert (no range opens) and there is no extra `MDTLE-S200`.
- Line 14: `MDTLE-S203` `Directive on line 14: 'end disable MDTLE-P002' has no open 'disable' or
'begin disable' for MDTLE-P002`.
- Line 15: `MDTLE-S200` `Directive on line 15: 'begin disable' needs at least one rule code`.
- The missing headings still give `MDTLE-H001`: no `disable-file MDTLE-H001` is read, and the
  `disable MDTLE-H001` lines would not cover them even if read (DIR7).
- Variant: `<!-- md-template-lint disable-file -->` added as line 16 gives `MDTLE-S200`
  `Directive on line 16: 'disable-file' needs at least one rule code`.

## 5. Defect decisions (D01 to D18)

Decisions are fix, keep or drop. The defects are those of the earlier linter and its wrapper
scripts, catalogued in [ADR 0014](adr/0014-legacy-behaviour-catalogue.md). Defect ids are
never renumbered.

| ID  | Defect (short)                                                                                                        | Decision | Reason and how                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | --------------------------------------------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01 | Wrappers ask for template names that do not exist; agent and skill pairs never linted, run exits 0                    | fix      | The wrappers are gone. The config names real files, and a missing template is always an error (`MDTLE-E100`, exit 2), never a silent skip. Migration: use the installed names (`agent.template.md`, `skill.template.md`).                                                                                                                                                                                                                                                                                         |
| D02 | Missing template, missing dir or empty file set is a warning; zero files still prints "All files passed!" with exit 0 | fix      | Missing template: `MDTLE-E100`, exit 2. Missing root: `MDTLE-E009`, exit 2. Empty file set: `MDTLE-E103`, severity from `onEmpty` (default `warn`, config global or per pair, values `warn`, `error`, `ignore`; effects in 7.4). A run with zero files linted, no broken template and no run error prints `No files linted.` and never `All files passed!`; with a broken template or a run error the failure summary shows instead (8.2). In file-list mode (lint-staged) unmatched files are normal and silent. |
| D03 | Multi-project run order is random                                                                                     | fix      | Fixed order (8.4): roots in declaration order, pairs in config order, files sorted. Output is deterministic.                                                                                                                                                                                                                                                                                                                                                                                                      |
| D04 | Absolute path test misses `C:/x`; `~/` never expanded                                                                 | fix      | One path resolver for config values: `~` and `~/` expand to the home directory; absolute means a drive letter with either slash, a leading `/` or `\`, or `~`; `\` is read as `/` in config paths and globs; relative paths resolve against the config directory (6.2).                                                                                                                                                                                                                                           |
| D05 | One process per file, template re-parsed every time                                                                   | fix      | One process. Each distinct template is parsed once per run and cached by resolved path. Each target is read and parsed once per pair.                                                                                                                                                                                                                                                                                                                                                                             |
| D06 | `Warnings:` counts files with warnings                                                                                | fix      | Summary `Warnings:` counts warning diagnostics. Files with warnings are shown next to it: `Warnings:     7 (in 4 file(s))`. JSON has both counts.                                                                                                                                                                                                                                                                                                                                                                 |
| D07 | `--pattern` regex and recursive vs wrapper wildcard and optional recursion                                            | fix      | One dialect: globs in config (`include`, `exclude`), recursion explicit with `**`. The flags `--pattern`, `--dir`, `--ignore` are dropped. Regex `exclude` becomes a glob (6.5).                                                                                                                                                                                                                                                                                                                                  |
| D08 | Output shows file name only; same names collide                                                                       | fix      | Every printed and JSON path is relative to its root with `/` separators. Multi-root output also prints the root in the block header.                                                                                                                                                                                                                                                                                                                                                                              |
| D09 | Usage error, missing input and lint failure all exit 1                                                                | fix      | Exit 0 clean, 1 lint failure or broken template, 2 usage, config or missing-input error (7.5). `--help` and `--version` are exit 0 wherever they appear. No arguments is NOT an error: it lints the whole config.                                                                                                                                                                                                                                                                                                 |
| D10 | Double error for one cause (bad regex or dir, then "no files matched")                                                | fix      | One cause, one diagnostic. An invalid glob is `MDTLE-E007` and that pair is not evaluated for an empty set. A missing root is `MDTLE-E009` and its pairs report nothing more.                                                                                                                                                                                                                                                                                                                                     |
| D11 | `[io:exists]` relative paths depend on the working directory                                                          | fix      | Resolved against the pair ROOT, never the working directory. `--base-dir` is dropped.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| D12 | `approved_path.yml` is global, holds absolute machine paths                                                           | fix      | Replaced by `aliases` and `approvedPaths` in the per-project config. Values may be relative to the config directory, or `~`. The old `approved_path.yml` file is not read. Invalid entries are config errors (`MDTLE-E004`) instead of silent warnings.                                                                                                                                                                                                                                                           |
| D13 | Wrappers need a fixed global skill folder, a separate interpreter, Windows paths                                      | fix      | Installed from npm (Node >=22.18). No fixed location, no wrapper, no separate interpreter. Config paths are relative, `~` based or absolute; separators are normalized.                                                                                                                                                                                                                                                                                                                                           |
| D14 | Multi-project wrapper aborts on the first missing root, no partial run                                                | fix      | A missing root is `MDTLE-E009` for that root only. Other roots are still linted. Exit code is 2 at the end. Nothing is lost silently.                                                                                                                                                                                                                                                                                                                                                                             |
| D15 | Mixed `/` and `\` in printed lines                                                                                    | fix      | Every printed path (text and JSON, including inside `MDTLE-I` messages) uses `/` on every OS.                                                                                                                                                                                                                                                                                                                                                                                                                     |
| D16 | Broken template detected by matching the linter output text                                                           | fix      | No text matching. The engine returns a structured template status (`ok` or `broken`, with the `MDTLE-S001` to `MDTLE-S004` diagnostic; an unreadable or non-UTF-8 template is broken too, as before). Text output is rendered from it. JSON carries it.                                                                                                                                                                                                                                                           |
| D17 | Prompt sidecar data fails the prompt template (data drift)                                                            | drop     | Not a tool defect. md-template-lint reports such failures as normal lint errors. Any fixture note belongs in the comparison report of ADR 0014, not in the tool.                                                                                                                                                                                                                                                                                                                                                  |
| D18 | `Error:` lines of the earlier linter print OS-specific paths                                                          | fix      | Same as D15: forward slashes everywhere. Comparisons with the earlier output are made after normalizing separators.                                                                                                                                                                                                                                                                                                                                                                                               |

## 6. Configuration: `md-template-lint.yml`

One config file per project replaces the wrapper scripts and `approved_path.yml`. It is
YAML, parsed with the `yaml` library and validated strictly: unknown keys are errors.

### 6.1 Discovery

- `--config <path>`: use that file. Missing: `MDTLE-E001`.
- Otherwise search for `md-template-lint.yml` in the current directory, then each parent up to
  the file system root. First match wins. None found: `MDTLE-E001` (except `--verify` with explicit
  template paths, which needs no config).
- The config directory (the folder holding the file) is the implicit root `project`.

### 6.2 Path values

Every path in the config (roots, aliases, approved paths, templates) follows one resolver:

1. `~` or `~/...` expands to the home directory.
2. A drive letter followed by `/` or `\`, a leading `/` or `\` is absolute.
3. Otherwise relative to the config directory.
4. `\` is read as `/`. Printed paths always use `/`.
5. The result is not required to exist at validation time (existence is checked at run time:
   `MDTLE-E009`, `MDTLE-E100`, `MDTLE-E101`).

### 6.3 Schema

```yaml
version: 1 # optional, only 1 is valid
onEmpty: warn # optional, warn | error | ignore (default warn)

roots: # optional, extra roots (multi-root, external roots)
  shared: ../shared-templates
  notes: ~/notes # external root, outside the project

aliases: # optional, alias name -> directory, for @name/ values with [io:exists]
  assets: ./assets

approvedPaths: # optional, directories where absolute values may be probed
  - ~/notes

allowPrivateNetworks: false # optional, default false; lets [io:exists] URL probes reach private ranges

toc: # optional, settings of the [toc] check and of --fix-toc (2.14); .vscode/settings.json is not read
  levels: 2..4 # optional, default 2..4 (A..B, 1 to 6)
  slugifyMode: github # optional, default github
  marker: "-" # optional, "-", "*" or "+", default "-"
  indentSize: 2 # optional, 1 to 8 spaces per level, default 2 (bullet) or 3 (ordered)
  orderedList: false # optional, default false

pairs: # required, at least one
  - name: adr # optional label, unique
    template: docs/templates/adr.template.md # required
    templateRoot: project # optional, default project
    roots: project # optional, name, list of names, or "*"; default project
    include: docs/adr/*.md # required, glob or list of globs
    exclude: "**/README.md" # optional, glob or list of globs
    description: architecture decision records # optional
    onEmpty: warn # optional, overrides the global value
```

| Key                    | Type                      | Required | Default           | Rules                                                                                                                                                                                                          |
| ---------------------- | ------------------------- | -------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `version`              | integer                   | no       | `1`               | Must be `1`, else `MDTLE-E008`.                                                                                                                                                                                |
| `onEmpty`              | `warn`, `error`, `ignore` | no       | `warn`            | Policy when a pair matches no file (7.4).                                                                                                                                                                      |
| `roots`                | map name to path          | no       | empty             | Names match `^[A-Za-z0-9_-]+$`. `project` is reserved (`MDTLE-E005`). Order is kept (it fixes output order).                                                                                                   |
| `aliases`              | map name to path          | no       | empty             | Names as above. The name is written WITHOUT `@` (changed: a leading `@` used to be stripped, now it is rejected with `MDTLE-E005`). Value is a non-empty string, else `MDTLE-E004`.                            |
| `approvedPaths`        | list of path              | no       | empty             | Non-empty strings. An absolute value in a document is probed only inside one of these folders.                                                                                                                 |
| `allowPrivateNetworks` | boolean                   | no       | `false`           | When `true`, URL probes of `[io:exists]` may reach RFC 1918, 100.64.0.0/10 and fc00::/7 addresses. Loopback, link-local, cloud metadata and IPv4-mapped IPv6 stay blocked (AS8). Other types are `MDTLE-E004`. |
| `toc`                  | map                       | no       | defaults below    | Settings of the `[toc]` tag and of `--fix-toc` (2.14, ADR 0018); global, not per pair. Not a map: `MDTLE-E004`; unknown key under it: `MDTLE-E003`. `.vscode/settings.json` is never read.                     |
| `toc.levels`           | string `A..B`             | no       | `2..4`            | `A` and `B` from 1 to 6, `A` at most `B`, else `MDTLE-E004`. `[toc:from:N]` and `[toc:depth:N]` replace the start and the end of it for one TOC.                                                               |
| `toc.slugifyMode`      | enum                      | no       | `github`          | `github`, `azureDevops`, `bitbucket-cloud`, `gitea`, `gitlab` or `vscode`, else `MDTLE-E004` (`zola` is not supported).                                                                                        |
| `toc.marker`           | `-`, `*` or `+`           | no       | `-`               | Bullet of an unordered list. Quote `"*"` in YAML. Else `MDTLE-E004`.                                                                                                                                           |
| `toc.indentSize`       | integer                   | no       | `2` or `3`        | Spaces per nesting level, 1 to 8, else `MDTLE-E004`. Absent: 2 for a bullet list, 3 for an ordered list.                                                                                                       |
| `toc.orderedList`      | boolean                   | no       | `false`           | `true` writes `N.` markers. Other types are `MDTLE-E004`.                                                                                                                                                      |
| `pairs`                | list of pair              | yes      | none              | Non-empty list, else `MDTLE-E004`.                                                                                                                                                                             |
| `pairs[].name`         | string                    | no       | generated (below) | Explicit names match `^[A-Za-z0-9_.-]+$` and are unique, else `MDTLE-E005`.                                                                                                                                    |
| `pairs[].template`     | path                      | yes      | none              | Resolved by 6.2, but a relative path is relative to `templateRoot`.                                                                                                                                            |
| `pairs[].templateRoot` | root name                 | no       | `project`         | Must be `project` or a declared root (`MDTLE-E006`).                                                                                                                                                           |
| `pairs[].roots`        | root name, list, or `"*"` | no       | `project`         | Each name is `project` or declared (`MDTLE-E006`). `"*"` means every root declared under `roots` (not `project`); `"*"` with no declared root is `MDTLE-E004`. A pair runs once per listed root.               |
| `pairs[].include`      | glob or list of globs     | yes      | none              | Non-empty. Each glob per 6.4, else `MDTLE-E007`.                                                                                                                                                               |
| `pairs[].exclude`      | glob or list of globs     | no       | empty             | Same glob rules. A file is a target when it matches an include and no exclude.                                                                                                                                 |
| `pairs[].description`  | string                    | no       | none              | Shown in the `Target:` line.                                                                                                                                                                                   |
| `pairs[].onEmpty`      | `warn`, `error`, `ignore` | no       | global            | Overrides the global value for this pair.                                                                                                                                                                      |

Default pair name: after all explicit names are read, each unnamed pair, in config order,
gets the file name of its `template` without the last extension (`adr.template.md` gives
`adr.template`), with every character outside `[A-Za-z0-9_.-]` replaced by `-`; an empty
result becomes `pair`. If that name is already taken (an explicit name or an earlier
generated one), `-2`, `-3`, and so on is appended until it is free. A generated name never
raises `MDTLE-E005`; only two explicit names that are equal do. The name appears in messages
(`pair '<name>'`) and in JSON.

### 6.4 Globs

- Matched against the file path relative to the root, with `/` separators, case-sensitive,
  on every OS.
- `*` any characters except `/`. `?` one character except `/`. `**` as a whole path segment
  matches zero or more segments (so `a/**/*.md` matches `a/x.md`). `[abc]` a class.
  `{a,b}` alternation. A leading `.` is matched like any character (dot files and folders are
  included).
- Invalid globs: empty string, absolute (`/` first or a drive letter), containing `..`,
  starting with `!` (use `exclude`), unbalanced `[`, `{` or `}`, a character class with a reversed
  range (`[z-a]`, detail `invalid character class`). Error `MDTLE-E007`.
- Symlinked directories are not traversed. Only files are targets.

### 6.5 Multi-root, external root and migration

A root is a folder where pairs run. The implicit root `project` is the config directory. A
root outside the config directory is an EXTERNAL root (sibling repository, data folder).
`pairs[].roots` makes one pair run on several roots (multi-root).

External root, templates kept in the project (replaces the external-repo wrapper):

```yaml
roots:
  data: ~/data/prompts
pairs:
  - template: templates/prompt.template.md
    roots: data
    include: _prompts/*.md
```

Multi-root with shared templates (replaces the multi-project wrapper):

```yaml
roots:
  shared: ../shared-templates # holds the templates only
  app-a: ../app-a
  app-b: ../app-b
pairs:
  - name: agents
    template: agent.template.md
    templateRoot: shared
    roots: [app-a, app-b]
    include: .opencode/agents/*.md
  - name: skills
    template: skill.template.md
    templateRoot: shared
    roots: [app-a, app-b]
    include: .opencode/skills/**/*SKILL.md
```

`roots: "*"` would also run on `shared`, so a root used only for templates is listed by name
in `pairs[].roots` instead. The order inside `pairs[].roots` does not change the output
order (8.4).

Conversion of a pair of the earlier PowerShell wrapper scripts (their keys to config keys):

| Wrapper key                        | Config                                                      |
| ---------------------------------- | ----------------------------------------------------------- |
| `template`                         | `template` (+ `templateRoot` when it was global)            |
| `targetDir` and `pattern`          | `include: <targetDir>/<pattern>` (default pattern `*.md`)   |
| `Recurse = true`                   | `**` between folder and pattern: `<targetDir>/**/<pattern>` |
| `Exclude` (regex on the file name) | `exclude`, as a glob: `^README\.md$` becomes `**/README.md` |
| `description`                      | `description`                                               |
| repo root of the wrapper           | the config directory (or a `roots` entry)                   |
| `approved_path.yml` entries        | `aliases`                                                   |

### 6.6 Validation errors

Errors are collected (not first-fail) and printed together, sorted by key path in config
order. Any config error stops the run before linting (exit 2). Root and template file
errors are run-time errors (exit 2 at the end) and do not stop other roots or pairs: `MDTLE-E009`
(root directory missing), `MDTLE-E100` (template path missing) and `MDTLE-E101` (template path exists
but is not a regular file). A template that is a regular file but cannot be read or parsed is
not a run error: it is a broken template (`MDTLE-S001` to `MDTLE-S004`, exit 1).

| Case                                                                                                             | Code         | Example message                                                    |
| ---------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------ |
| YAML syntax error, empty file, root not a map, duplicate key, non-UTF-8 input, multi-document file, read failure | `MDTLE-E002` | `cannot parse md-template-lint.yml: <detail>`                      |
| Unknown key at any level                                                                                         | `MDTLE-E003` | `pairs[0].inlcude: unknown key 'inlcude'`                          |
| Wrong type, missing required key, bad enum value                                                                 | `MDTLE-E004` | `pairs[1].include: expected string or list of strings, got number` |
| Bad name, reserved `project`, duplicate pair name                                                                | `MDTLE-E005` | `roots.project: invalid name 'project' (reserved)`                 |
| Pair references an undeclared root                                                                               | `MDTLE-E006` | `pairs[0].roots: root 'app-c' is not declared`                     |
| Bad glob                                                                                                         | `MDTLE-E007` | `pairs[0].include[1]: invalid glob '../x': contains '..'`          |
| Bad `version`                                                                                                    | `MDTLE-E008` | `unsupported config version 2`                                     |

## 7. CLI

### 7.1 Synopsis

```text
md-template-lint [options] [files...]
md-template-lint --verify [options] [templates...]
```

| Flag              | Meaning                                                                                                                                                                          |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--config <path>` | Config file. Also `--config=<path>`. Default: discovery (6.1).                                                                                                                   |
| `--format <name>` | `text` (default, same as `pretty`), `plain` or `json` (8.2). Other value: `MDTLE-E202`.                                                                                          |
| `--quiet`         | Text only: print only failing files, broken templates, templates with template errors and run errors. No headers, no OK lines, no warnings, no summary. JSON is always complete. |
| `--verify`        | Template-syntax check only. No target is read (7.3).                                                                                                                             |
| `--fix-toc`       | Before linting, rewrite the list of each `[toc]` section of every target, then lint (2.14, ADR 0018). Not with `--verify`: `MDTLE-E203`. No value.                               |
| `--version`       | Print the package version and exit 0.                                                                                                                                            |
| `--help`, `-h`    | Print usage and exit 0.                                                                                                                                                          |

`--help` and `--version` win over everything else on the command line. `--` ends options.
An unknown flag is `MDTLE-E200`, a missing argument `MDTLE-E201`, exit 2, followed by the usage hint.
A flag that takes a value (`--config`, `--format`) is missing its argument only when it is last or
when the next argument starts with `--`; `--config -x` takes `-x` as the path.
The flags `--pattern`, `--dir`, `--ignore`, `--base-dir` of the earlier linter do not exist
(D07, D11).

### 7.2 Modes

1. Full run (`md-template-lint`): load the config, run every pair on every root it names.
2. File-list mode (`md-template-lint a.md b.md`, the lint-staged mode): each argument is a file
   path relative to the working directory, or absolute (either slash). For each root and pair,
   the file is a target when its path relative to the root matches an include and no exclude.
   A file matching no pair is ignored silently (lint-staged passes every staged `.md`). A file
   matching several pairs is linted once per pair. A file that matches a pair but does not exist
   is `MDTLE-E102` (a missing file matching no pair is ignored like any other; the other files are
   still linted, change C01). Output order follows 8.4, not the argument
   order. Disable directives (4.4) apply the same in both modes: they belong to the target
   file, not to the mode or the pair.

lint-staged config:

```json
{
  "lint-staged": {
    "*.md": "md-template-lint --quiet"
  }
}
```

### 7.3 `--verify`

- `md-template-lint --verify`: every distinct template of the config (in pair order).
  Needs a config.
- `md-template-lint --verify path/to/a.md path/to/b.md`: those files are the templates.
  No config needed.
- Each template is parsed and its schema printed (field, inferred type, rules, headings,
  unknown and malformed tags). No target file is read, no `[io:exists]` check runs, no
  network access.
- Exit 0 when every template parses and has no template error (warnings `MDTLE-S100` to
  `MDTLE-S106` and `MDTLE-S301` do not fail). A template that does not parse or cannot be read (`MDTLE-S001` to
  `MDTLE-S004`, including a file that is not UTF-8) is broken: exit 1, as before. A template
  that parses but has a template ERROR (`MDTLE-S107` heading-pattern-duplicate;
  `MDTLE-S108` heading-optional-min-conflict; `MDTLE-S109` heading-child-order-conflict;
  `MDTLE-S300` heading-order-without-repeat) FAILS: exit 1; it is not broken (its table
  and sections are printed, it counts in `Errors:`, not in `broken`, 8.3). A lint run gives
  exit 1 for the same template too (7.5, 2.7). Rationale: the template cannot state what
  its author meant, so CI must stop; keeping it out of `broken` keeps "broken" meaning
  "cannot be read". A template path that does not exist is `MDTLE-E100` and
  one that is not a regular file is `MDTLE-E101`: exit 2 (checks in 4.3, "Template file checks").
  No config and no template path: `MDTLE-E203`.
- Disable directives (4.4) play no role: no target is read, and a directive-like comment in a
  template is inert prose (not listed, no warning, no effect on the exit code).

### 7.4 Empty target sets

A pair-root combination that matches no file (full run only) raises `MDTLE-E103` according to
`onEmpty`. The message is always `no files matched pair '{name}' in root '{root}'` (change
C03). It is a run-level diagnostic, never a file diagnostic.

| `onEmpty` | Severity | Text output                               | Counts                                                                                                                                                                | JSON                                 | Exit |
| --------- | -------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---- |
| `warn`    | warning  | stdout line `ℹ MDTLE-E103 <message>`      | `Run warnings:` and `summary.runWarnings` +1. NOT in `Warnings:` / `summary.warnings` (those count file diagnostics only), NOT in `Run errors:` / `summary.runErrors` | `runWarnings` array, not `runErrors` | 0    |
| `error`   | error    | stderr line `error MDTLE-E103: <message>` | `Run errors:` and `summary.runErrors` +1                                                                                                                              | `runErrors` array                    | 2    |
| `ignore`  | none     | nothing                                   | nothing                                                                                                                                                               | nothing                              | 0    |

Closing line, one rule (also in 8.2): when the whole run lints zero files AND there is no
broken template AND no error-severity run diagnostic, the summary prints `No files linted.`
instead of `All files passed!`. Run warnings (`MDTLE-E103` with `warn`) do not change this. With
zero files and a broken template or a run error, the failure summary shows (`Broken
templates:`, `Run errors:`) and `No files linted.` is not printed.

### 7.5 Exit codes

| Code | Meaning                                                                                                                                                                                                                           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0    | No file with errors, no broken template, no run error. Warnings may exist. Also `--help`, `--version`.                                                                                                                            |
| 1    | At least one target has an error, or a template is broken, or a template has a template error (`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`, `MDTLE-H204`; in a lint run and in `--verify`), and there is no run error. |
| 2    | A run error occurred (usage, config, missing root, template or file). Takes precedence over 1.                                                                                                                                    |

The engine keeps going after a run error when the remaining work is independent (D14), and
reports exit 2 at the end. A usage or config validation error stops before any lint.

A template error in a lint run (decision 2 of the open questions in AS17): the `MDTLE-S107`, `MDTLE-S108`,
`MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204` errors of a template are printed on the template file in each pair block that uses it (8.2), every
target of the pair is still linted, and the run exits 1 even when every target passes
(exit 2 still wins on a run error). No directive can hide it (DIR6).

Suppressed diagnostics (4.4) are removed before the exit code is computed: a target whose
only errors are suppressed counts as passed (exit 0 when nothing else fails). The directive
warnings `MDTLE-S200` to `MDTLE-S205` and the extra warning `MDTLE-H106` never change the exit code. Run diagnostics (`MDTLE-E`) are never
suppressible, so exit 2 is never hidden.

## 8. Output

### 8.1 Diagnostic

Every finding is `{ code, severity, message }`, plus optional `heading`, `line`, `column`
(1-based, only where known, for example tag errors) and, in JSON only, `sourceLine` (the
source line, below and 8.5). `heading` is set for heading and content
findings (MDTLE-H001, MDTLE-H003, MDTLE-H005 to MDTLE-H107, the content codes MDTLE-C; MDTLE-H004 has no anchor and
gets no heading; the retired MDTLE-H002 had one while it was emitted).
For `MDTLE-H100` it is the text of the missing template heading, for `MDTLE-H101` the text of the
target parent heading, for `MDTLE-H102` the text of the unlisted target heading (change C10).
For `MDTLE-H005`, `MDTLE-H007` and `MDTLE-H008` it is the label of the pattern heading, for `MDTLE-H006` and
`MDTLE-H009` the text of the reported target heading (change C12, 2.10), for `MDTLE-H104` the text of
the first listed tail heading and for `MDTLE-H105` the text of the undeclared child (ADR 0012),
for `MDTLE-H106` the text of the first listed tail heading, for `MDTLE-H107` the text of the first
listed instance without order key, for `MDTLE-H103` the text of the later duplicate heading
(2.11), for `MDTLE-H300` to `MDTLE-H307` the stored text of the target heading matched by the TOC
heading (2.14); for `MDTLE-H001` it stays the text of the missing template heading, with or without the
hint. The template diagnostics `MDTLE-S100` to `MDTLE-S109`, `MDTLE-S300`, `MDTLE-S301` and `MDTLE-H204` carry no `heading` member.
A `field` member is NOT emitted (change C07). `message` is the message text of 4.3 without
the code. Comparisons with the output of the earlier linter (ADR 0014) use
`(path, severity, code, message)` after normalizing separators (D18). The directive warnings `MDTLE-S200` to `MDTLE-S205` carry `line` and `column` of
the directive in the target (4.4). The anchor line used for suppression (4.4, DIR5) is
internal: its number is never emitted as `line` (it can be quoted in the text output, see
the source line below). A suppressed diagnostic is never emitted at all.

Source line (change C09, AS14). A diagnostic may have a source line: the line of its own
source file that causes it, shown by the reporters as an excerpt (8.2, 8.3, 8.5). It is
resolved once per diagnostic, by the runner, in this order:

1. the `line` of its `position`, when it has one;
2. else its anchor line (4.4, DIR5), when it has one;
3. else none.

The source file is the file the diagnostic belongs to: the TARGET file for a target
diagnostic (the field, filename, heading, content and directive codes), the TEMPLATE file for
a template-phase diagnostic (`MDTLE-S100` to `MDTLE-S109`, `MDTLE-S300`, `MDTLE-S301` and `MDTLE-H204`, shown by `--verify`, 8.3;
the template errors `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204` also in a lint run, 8.2). `MDTLE-S001` to
`MDTLE-S004` (no position, no anchor) and the run diagnostics `MDTLE-E` have no source line. A line
number outside the file (below 1 or above its line count) gives no source line. Line numbers
and text follow the line-ending normalization of 1.1: CRLF and a lone CR are line ends, a
leading BOM is dropped, so a `\r` never appears in a source line and `line` and `column` agree
with the text shown. The runner reuses the text it already read to lint the file; no file is
read again. What the runner keeps while matching, and what stays on a diagnostic, is bounded
(8.2, EX8).

Rationale for step 2: most findings concern one key or heading and have no column, so a
position-only excerpt would show almost nothing (in a lint run only `MDTLE-S200` to `MDTLE-S205`
and the template errors `MDTLE-S107` to `MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204` have a position). The anchor is already known, cheap (a table lookup) and unambiguous (DIR5 gives
one target line per code, or none), and it is the line a user must edit: the key line of a
field, the heading line of a section. A diagnostic about the whole file (`MDTLE-N001`, a missing
key, `MDTLE-H001`, `MDTLE-H004`, `MDTLE-H005`, `MDTLE-H007` with no instance) has no anchor and
no excerpt: showing line 1 or the first heading would point at a line that did not cause it.

### 8.2 Text format

Modelled on the layout of the earlier wrapper scripts. Glyphs are UTF-8: `✓` pass, `✗` fail, `⚠` problem, `ℹ` note.
Color only on a terminal, disabled by `NO_COLOR`. Run errors go to stderr as
`error MDTLE-Exxx: <message>`, with a ` (file:line:col)` suffix for config errors; everything
else to stdout.

Two renderings exist (change C07): `pretty` is the layout below with glyphs and optional
color; `plain` is the same layout with ASCII words `PASS`, `FAIL`, `INFO` instead of glyphs
and never colored. The CLI format `text` maps to `pretty`. Control characters,
bidi controls and invisible format characters in echoed document values are replaced by
visible escapes in every format (the set is listed in EX3). `Templates:` counts distinct
template paths. A failed file of a non-project root is listed as `path (root 'name')`.
A pair with no files raises `MDTLE-E103` before its template is parsed, so a broken template
of an empty pair is not reported.

```text
md-template-lint 1.0.0
Config: md-template-lint.yml
========================

Template: docs/templates/adr.template.md
Target:   docs/adr/*.md (3 file(s)) - architecture decision records

  ✓ docs/adr/0001-first.md
  ✗ docs/adr/0002-second.md
      error MDTLE-P001 Field 'status': required but empty or missing
        3 | status:
      error MDTLE-H001 Heading: Missing required heading: 'Context'
      warn  MDTLE-P002 Unknown key 'authors' not present in template
        4 | authors: bob
  ✓ docs/adr/0003-third.md
      warn  MDTLE-P002 Unknown key 'reviewer' not present in template
        4 | reviewer: alice

Template: templates/x.md
Target:   notes/*.md (2 file(s))

  TEMPLATE ERROR: templates/x.md - YAML parse error: ...

ℹ MDTLE-E103 no files matched pair 'bugs' in root 'project'

========================
Summary
========================
Total files:  3
Passed:       2
Failed:       1
Warnings:     2 (in 2 file(s))
Templates:    2 checked, 1 broken
Run warnings: 1

Broken templates:
  - templates/x.md - YAML parse error: ...

Failed files:
  - docs/adr/0002-second.md

========================
```

This sample is exit code 1. The two files of the broken-template pair are not linted and not
counted in `Total files`. The empty pair `bugs` is not counted in `Templates` (as before,
a template counts only when its pair has files).

Rules:

- Header: package name and version, then `Config:` with the config path (relative to the
  working directory when inside it, absolute otherwise, `/` separators).
- One block per root-pair combination that has files (or a note). When the root is not
  `project`, a line `Root:     <name>` follows `Template:`. The `Target:` line lists the
  include globs joined by `, `, the file count and the description.
- Per file: `✓ <path>` or `✗ <path>`, then one indented line per diagnostic, each followed by its excerpt rows when it has any (EX1): `error` lines
  first, then `warn` lines, each list in emission order (4.1). A passing file shows its
  warnings.
- With `--fix-toc` (2.14, change C15): under the file line and before its diagnostics,
  one row `fixed [toc] lines {start}-{end}` per rewritten TOC (the 1-based line range of the new
  list in the written file). A file with no rewritten TOC prints none; `--quiet` never prints it.
- Broken template: one `TEMPLATE ERROR: <template> - <message>` line under its
  `Template:` and `Target:` lines. The files of that pair are not linted and not counted.
  The extra line `(skipping remaining N target file(s) for this template)` of the earlier
  wrapper is not printed (change C02). The template is counted once in `checked` and once in `broken`, and is listed
  under `Broken templates:`.
- Template with a template error (`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`, 2.7, and `MDTLE-H204`, 2.15; decision 2 of the open questions in AS17): under
  its `Template:` and `Target:` lines, before the files of the pair, one entry
  `✗ <template> (template)` (`FAIL <template> (template)` in `plain`), then one `error` line
  per template error, in template line order then code, each with the excerpt of its
  TEMPLATE line and a caret row (EX1 to EX6; the column is known). The template is not
  broken: the files of the pair are then linted and printed as usual. The entry is printed
  in every block of a pair that uses the template; the template is counted once in
  `Templates:` `checked` (not in `broken`, not in `Total files`, `Passed` or `Failed`) and
  listed once, by path, under `Failed templates:`. Template warnings (`MDTLE-S100` to `MDTLE-S106`, `MDTLE-S301`)
  are never printed in a lint run. Worked example 5 of 2.10.
- `Run errors:` and `Run warnings:` are shown only when greater than 0 (never as `0`).
  `Broken templates:`, `Failed templates:` and `Failed files:` lists appear only when
  non-empty, in that order. The line `All files passed!` appears only when there is no
  failed file, no broken template, no failed template, no run error and at least one file
  was linted (run warnings do not prevent it).
  `No files linted.` replaces it only when zero files were linted, there is no broken
  template and no error-severity run diagnostic (same single rule as 7.4); otherwise the
  failure summary shows and `No files linted.` is not printed.
- A `MDTLE-E103` line is printed where the pair would have been (`ℹ MDTLE-E103 <message>` on stdout
  for `warn`). Its counting rules are in 7.4.
- `Total files` counts pair-file lints (a file in two pairs counts twice, as in the earlier wrapper scripts).
- `Suppressed:` (4.4, DIR9) follows `Warnings:` and counts the diagnostics removed by
  disable directives, per pair-file lint, for example `Suppressed:   3`. It is shown only when
  greater than 0 (never as `0`), so the sample above has none. Suppressed diagnostics are
  never printed and never count in `Warnings:`, `Failed` or `Failed files:`.
- `--quiet` prints only the `✗` lines with their `error` lines (and the excerpts of those
  lines, see below), the template entries with their template errors, `TEMPLATE ERROR`
  lines and run errors. Nothing when clean.

#### Source excerpt (change C09, AS14)

Rows added under a diagnostic line, in `pretty` and `plain` alike:

- EX1. Which. A diagnostic with a source line (8.1) is followed by its excerpt. One without
  prints no extra row, so a file whose diagnostics all lack a source line (a missing key, a
  missing heading, a file name, a parse failure) prints exactly as before. Excerpts follow the
  order of their diagnostics (errors first, then warnings, 8.4).
- EX2. Layout. The gutter row is 8 spaces, the 1-based line number (no padding, no
  alignment with other excerpts), `|`, then the text. When the diagnostic has a `column`, a
  caret row follows: 8 spaces, as many spaces as the line number has digits, `|`, spaces up
  to the offending character, `^`. An empty text prints the gutter row as `<n> |` with
  nothing after the bar.
- EX3. Text. Each character of the line is shown as follows, one output character per source
  character unless escaped: a whitespace control (tab, VT, FF, NEL, U+2028, U+2029) becomes
  one space; every other control, DEL, bidi control, U+FEFF and invisible format character
  is the escape of `cleanText` (`\x1b`, `\u202e`, and `\u{e0001}` above U+FFFF); anything
  else is unchanged. The invisible format characters are U+00AD, U+180E, U+200B to U+200D,
  U+2060 to U+2064, U+FFF9 to U+FFFB and U+E0000 to U+E007F; with U+061C, U+200E, U+200F,
  U+202A to U+202E, U+2066 to U+2069 and U+FEFF they are the whole escaped set above C0, C1
  and DEL (the same set escapes echoed values in every message, heading and path, 8). Unlike
  `cleanText`, runs of whitespace are NOT collapsed, so the caret stays under its character. Leading and trailing whitespace is
  kept. A tab is one space (not a tab stop), so the excerpt never depends on the terminal.
  CRLF never shows: the line comes from the normalized text (8.1), so a file with CRLF line
  ends gives the same excerpt as one with LF.
- EX4. Caret. `column` is 1-based and counts characters (Unicode code points), as the
  parser reports it. The caret is under the character at that column; the offset is the width
  of the shown text before it (an escape counts its full width). A column past the end of the
  line puts the caret just after the last character; a column below 1 is read as 1. (A column
  past the end is not produced by any rule today; if it were, the caret index is clamped to
  the line length and the window of EX5 follows that index, so on a line of exactly 100
  characters it may still slide.)
- EX5. Width. At most 100 characters of the line are shown. A longer line is cut: the shown
  window is the first 100 characters followed by `...`. When the diagnostic has a column in
  the part that would be cut (column above 100), the window instead starts 40 characters
  before the offending character (it then shows up to 59 characters after it, fewer when the
  line ends sooner), is preceded by `...`, and is followed by `...` when characters remain
  after it. The caret offset includes the 3 characters of a leading `...`. The ellipsis is the
  ASCII `...` in every format. The width counts source characters, before escaping.
- EX6. Color. In `pretty` with color, the excerpt rows (gutter and caret) are gray (SGR 90) and
  the rest of the output is unchanged; `plain` and no-color output carry no escape code.
- EX7. `--quiet` hides an excerpt exactly when it hides its diagnostic (warnings are hidden,
  so are their excerpts). The summary, counts and exit code never depend on excerpts.
- EX8. Cost and memory. Building the excerpts of a file costs one normalize-and-split pass
  over the file text (the lines of 8.1), one pass over each source line that has a diagnostic,
  however many diagnostics it has, plus a constant (at most 100
  characters, EX5) per diagnostic: 2000 diagnostics on one line of 1 MB cost a few passes,
  not 2000. What stays on a diagnostic is at most two strings of 100 characters (the shown
  window, and for the JSON `sourceLine` the first 100 characters) and a few numbers; each
  string is a copy that owns its characters, so a diagnostic never keeps the line, nor the
  file text, alive. The prepared lines live only while the diagnostics of one file are
  matched. In a lint run the template text is not retained after it is parsed: the only
  template lines quoted in lint mode are those of the template errors (`MDTLE-S107`, `MDTLE-S108`,
  `MDTLE-S109`, `MDTLE-S300`, `MDTLE-H204`), whose excerpts are built from the parsed text before it is dropped, at the same
  bounded cost per diagnostic; `--verify` holds a template text only until its tag
  diagnostics have their excerpts. A source line is therefore never held per diagnostic, and a
  report of N diagnostics holds O(N x 100) characters of source, not O(N x line length).
- EX9. Echo. An excerpt echoes the content of the linted file, including frontmatter values
  such as tokens, e-mail addresses or paths, into the terminal and into CI logs and JSON
  artifacts, as the messages already do for the values they name. Escaping (EX3) keeps it
  from acting on the terminal, not from being read. A project that must not print its
  content should not write it into lines that lint messages can quote.

Example (a caret row exists only for a diagnostic with a column: in a lint run
`MDTLE-S200` to `MDTLE-S205` and the template errors `MDTLE-S107` to `MDTLE-S109`, `MDTLE-S300` and `MDTLE-H204`):

```text
  ✗ docs/adr/0004-fourth.md
      error MDTLE-P001 Field 'status': required but empty or missing
        3 | status:
      warn  MDTLE-S201 Directive on line 9: unknown rule code 'MDTLE-E999'
        9 | <!-- md-template-lint disable-line MDTLE-E999 -->
          | ^
```

Rationale: the message says what is wrong, the excerpt says where, so a reader no longer
opens the file to find the line. The rows are indented under the diagnostic (EX2) and start
with a line number, so they cannot be mistaken for a diagnostic line (`error`/`warn`), a
file line (`✓`/`✗`) or a summary line. One format for text and the rule that the text comes
from the normalized document (8.1) keep the caret and `line:column` consistent. Sanitising
(EX3) is mandatory for the same reason as in 8: a document line may hold an escape sequence.
Windowing (EX5) keeps the caret visible without printing a minified line in full.

### 8.3 Verify text output

The `--verify` table, for each template:

```text
Filename: [filename:case:snake_case]

Field   Type    Rules
-----------------------------------------------------------
id      string  presence:required, value:filename
status  enum    presence:required, enum:draft|accepted

Headings:
  # ADR (presence:required)
  ## Context (presence:required, content:non-empty)

Unknown tags found (typo or unimplemented feature):
  - Field 'owner': unknown tag [optionl]
      7 | owner: string # [optionl]
        |                 ^
```

- Header: package name and version, then `Config:` with the config path (relative to the
  working directory when inside it, absolute otherwise, `/` separators), then the one-line
  reminder `Template syntax reference: <URL>` (a link to the syntax reference doc), then a
  rule line (`========================`).
- The `Filename:` line only when the template declares it. The line
  `Unique heading names: [unique-headings-names]` (2.11) only under the template-wide switch, right after
  `Filename:` (or in its place). The line `Frontmatter: [frontmatter:optional]` (2.12) only
  when the template carries that switch, right after `Unique heading names:` (or after
  `Filename:`, or first). The line `Numbering: [numbering:decimal]` (2.15, change C16; the tag
  rebuilt from its settings, lower case, `:from:2` and `:start:1` not echoed, for example `Numbering: [numbering:decimal:dot:from:3]` or `Numbering: [numbering:decimal:start:0]`) only when the
  template carries that switch, right after `Frontmatter:` (or after `Unique heading names:`,
  after `Filename:`, or first). With the option of 2.11 the unique-names line reads
  `Unique heading names: [unique-headings-names:compare-numbering]`. Then the one blank line before the table. Columns are padded
  to the widest name and type, the rule line is a run of `-` of the header length.
- Rule order per field: presence, constant, case, elements case, shape, elements shape,
  value-filename, count min, count max, range min, range max, order, scheme (sorted), io, enum
  options. `-` when none. Shape tokens (change C11, 2.9): `format:semver`, `format:date`,
  `format:elements:semver`, `format:elements:date` (the first tag of each kind).
- Headings print as `  <#s> <text> (<rules>)`, presence first, then content rules. The
  heading pattern tags (change C12, 2.10) print right after presence, the first tag of each
  kind, in this order: `pattern:"<pattern>"`, `repeat-rules:same-level`,
  `repeat-rules:same-level:min:N`, `repeat-rules:same-level:max:N`, then the order tag in
  its canonical lowercase form (`order:ascending`, `order:descending`,
  `order:first:number:ascending` and the other `first:` forms of 2.10, `semver` ones
  included). A tag ignored by `MDTLE-S105` or a pattern that is invalid (`MDTLE-S104`) still
  prints as written: the table shows the template, the sections below say what is wrong.
  The presence token of the dropped `exist` tag no longer exists: such a heading
  prints with `presence:required` and its text keeps the malformed bracket (2.6).
- The unknown tags section lists fields first, then headings. Malformed tags (`MDTLE-S102`) are
  listed in a section `Malformed tags:` with line and column. Misplaced tags (`MDTLE-S103`) are
  listed in a section `Misplaced tags:` with line and column. Invalid patterns (`MDTLE-S104`,
  2.10, change C12) are listed in a section `Invalid patterns:` with line and column, after
  `Misplaced tags:` (sections follow code order). Tags without effect (`MDTLE-S105`,
  2.7) are listed in a section `Conflicting tags:` with line and column. Missing date formats
  (`MDTLE-S106`, 2.9, change C11) are listed in a section `Date fields without format:`
  with line and column (worked example 2 of 2.9). Frontmatter tags without effect
  (`MDTLE-S301`, 2.12, change C14) are listed in a section `Conflicting frontmatter tags:` with
  line and column, after `Date fields without format:` (and so before the error sections).
  Duplicate patterns (`MDTLE-S107`, 2.10)
  follow, in a section `Duplicate patterns:`, one item per finding,
  `  - <message> (line L, column C)` with its excerpt, like the other sections (worked
  example 3 of 2.10). Contradictory minimums (`MDTLE-S108`, 2.10) follow, in a section
  `Optional headings with a minimum:`, in the same item form. Child order conflicts
  (`MDTLE-S109`, 2.7) follow, in a section `Child headings out of level order:`, in the same
  item form (worked example 3 of 2.6). Order tags without repeat (`MDTLE-S300`, 2.7) are listed
  in a section `Order tags without repeat:`, in the same item form (worked example 7
  J of 2.10). Template heading number errors (`MDTLE-H204`, 2.15) are listed last, in a section
  `Template heading numbers:`, in the same item form, in template line order.
- A template with at least one template error (`MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`, `MDTLE-H204`) prints its header line with the
  fail word (`✗ <path>` in `pretty`, `FAIL <path>` in `plain`) instead of `✓` / `PASS`, then
  its table as usual. The summary gains the line `Errors:       <n>` (the number of template
  errors of the run) right after `Templates:`, shown only when greater than 0, and the
  closing line `All templates passed!` is not printed when it is greater than 0 (as for a
  broken template, no other closing line replaces it). `--quiet` still prints such a
  template: its fail header line and its `Duplicate patterns:`,
  `Optional headings with a minimum:`, `Child headings out of level order:`,
  `Order tags without repeat:` and `Template heading numbers:` sections only (an error is never
  hidden by `--quiet`).
- Every heading level is listed (H1 to H6, change C10), in template order, with the same
  `<#s>` prefix; `content:subheadings:disallow` prints in the rules list after the other
  content rules, then `content:subheadings:no-extra`, then `unique-headings-names`
  (2.11; once, however often the tag is written; with the option the token is
  `unique-headings-names:compare-numbering`, change C16), then `numbering:skip` (2.15, change
  C17; the first tag of the kind, once), then the TOC tokens last: `toc`,
  `toc:from:N`, `toc:depth:N`, `toc:omit`, the first tag of each form, canonical lower case (2.14,
  change C15; an ignored copy and a malformed tag print as written). The `MDTLE-S102`, `MDTLE-S103`
  and `MDTLE-S105` items of `[toc]` use the sections above.
- A broken template prints `TEMPLATE ERROR: <template> - <message>` instead of its table.
- Source excerpt (change C09, AS14). Every item of the tag sections above is followed by
  the excerpt of its TEMPLATE line (the tag diagnostics `MDTLE-S100` to `MDTLE-S109`, `MDTLE-S300` and `MDTLE-S301`, and
  the template error `MDTLE-H204`, all carry line and column), with the rules EX2 to EX6 of 8.2 except that the rows are indented 6 spaces
  instead of 8 (the item text starts at column 5, the excerpt sits 2 columns to the right of
  it, as in 8.2). The caret is under the character the `column` names (for a malformed tag,
  the bad part). An item whose line does not exist has no excerpt. Example:

  ```text
  Malformed tags:
    - Field 'tags': malformed tag [count:min:abc] (line 2, column 26)
        2 | tags: ["a"] # [count:min:abc]
          |                          ^
  ```

- `--quiet` hides the table and shows only broken templates, templates with a template error
  (as above) and run errors; the other sections, and so their excerpts, are hidden with the
  table.

### 8.4 Ordering

Everything is deterministic:

1. Roots: `project` first (when a pair uses it), then the `roots` map in declaration order.
2. Within a root: pairs in config order.
3. Within a pair-root: files sorted by root-relative path, plain code-unit order, `/`
   separators, case-sensitive, locale independent.
4. Within a file: errors, then warnings, each in emission order (4.1). Within a pair-root
   block of a lint run, the template entry of a template with template errors (8.2) comes
   before the files; its errors sort by template line, then code.
5. `--verify`: templates in config pair order, deduplicated by resolved path.

### 8.5 JSON format

`--format json` prints one JSON document to stdout and nothing else (run errors are inside
it, nothing goes to stderr). Keys are stable, arrays follow 8.4.

```json
{
  "schemaVersion": 1,
  "tool": "md-template-lint",
  "version": "1.0.0",
  "mode": "lint",
  "config": "md-template-lint.yml",
  "results": [
    {
      "root": "project",
      "pair": "adr",
      "template": { "path": "docs/templates/adr.template.md", "status": "ok" },
      "files": [
        {
          "path": "docs/adr/0002-second.md",
          "status": "fail",
          "errors": [
            { "code": "MDTLE-P001", "severity": "error", "message": "Field 'status': required but empty or missing" },
            { "code": "MDTLE-H001", "severity": "error", "message": "Heading: Missing required heading: 'Context'", "heading": "Context" }
          ],
          "warnings": [{ "code": "MDTLE-P002", "severity": "warning", "message": "Unknown key 'authors' not present in template" }]
        }
      ]
    },
    {
      "root": "project",
      "pair": "x",
      "template": {
        "path": "templates/x.md",
        "status": "broken",
        "error": { "code": "MDTLE-S002", "severity": "error", "message": "YAML parse error: ..." }
      },
      "files": []
    }
  ],
  "runErrors": [],
  "runWarnings": [{ "code": "MDTLE-E103", "severity": "warning", "message": "no files matched pair 'bugs' in root 'project'", "pair": "bugs", "root": "project" }],
  "unmatched": [],
  "summary": {
    "files": 3,
    "passed": 2,
    "failed": 1,
    "warnings": 2,
    "filesWithWarnings": 2,
    "suppressed": 0,
    "templatesChecked": 2,
    "templatesBroken": 1,
    "runErrors": 0,
    "runWarnings": 1,
    "exitCode": 1
  }
}
```

The `files` array of the first pair is shortened to the failing file (its two diagnostics
lists are complete), so the counts above also include the two passing files of the text
sample.

- `mode` is `lint` or `verify`. In verify mode `results` is replaced by `templates`: for each
  template `{ path, status, filenameCase, uniqueHeadingNames, frontmatterOptional, numbering, fields: [{ name, type, rules }], headings: [{ level, text, rules }], diagnostics }`.
  `uniqueHeadingNames` (2.11) is a boolean, always present, `false` without the
  template-wide `# [unique-headings-names]` switch, right after `filenameCase`; additive,
  pinned by the template key-order test of `tests/unit/reporters/json.test.ts`.
  `frontmatterOptional` (2.12, change C14) is a boolean, always present, `false` without the
  `# [frontmatter:optional]` switch, right after `uniqueHeadingNames`; additive, same pin;
  `schemaVersion` stays 1.
  `numbering` (2.15, change C16) is a string or `null`, always present: the tag body after
  `numbering:` in lower case (`decimal`, `decimal:dot`, `decimal:from:3`,
  `decimal:dot:from:3`, and with change C17 `decimal:start:0`, `decimal:dot:from:3:start:0`;
  `from:2` and `start:1` are never printed) of the first well-formed `# [numbering:decimal]` line, `null` without
  it, right after `frontmatterOptional` (so it follows `uniqueHeadingNames` and no existing
  member moves); additive, same pin. The `compare-numbering` option of 2.11 has no member.
  A verify template `status` is `ok`, `broken`, or `fail` (`fail`: it parses and has a
  template error, `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` or `MDTLE-H204`, in its `diagnostics` with
  `severity` `error`). The verify
  `summary` gains `errors` (the number of template errors, always present, 0 when none),
  right after `broken`: `templates`, `broken`, `errors`, `warnings`, `suppressed`,
  `runErrors`, `exitCode`. Both are additive, so `schemaVersion` stays 1.
- `template.status` is `ok`, `broken` or `fail`; a broken template carries `error` (a
  diagnostic) and an empty `files` array. A lint template with template errors (`MDTLE-S107`,
  `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`, `MDTLE-H204`) has `status` `fail` and carries `diagnostics`, the array of those errors
  (each with `line`, `column` and `sourceLine` of its template line, 8.1), and its `files`
  array as usual (the targets are linted). `summary.exitCode` is 1 for it (7.5). No summary
  key is added (the failed templates are the results with `status` `fail`), so
  `schemaVersion` stays 1.
- `unmatched` lists the file-list arguments that matched no pair (paths as normalized
  strings). It is empty in a full run.
- `runErrors` holds the error-severity `MDTLE-E` diagnostics with their `pair` or `root` when
  known. `runWarnings` holds the warning-severity ones (today only `MDTLE-E103` with
  `onEmpty: warn`). `summary.runErrors` and `summary.runWarnings` are the lengths of these two
  arrays. Neither is added to `summary.warnings`, which counts file diagnostics only (D06).
  Both arrays are always present, empty when there is nothing.
- `summary.exitCode` equals the process exit code.
- `summary.suppressed` counts the diagnostics removed by disable directives (4.4, DIR9), per
  pair-file lint. Always present, 0 when none. Suppressed diagnostics are not in any
  `errors` or `warnings` array, and a file whose only errors are suppressed has status
  `pass`. In verify mode it is 0. The key is additive, so `schemaVersion` stays 1. Its
  position is fixed: between `filesWithWarnings` and `templatesChecked` (sample above). In
  the verify document it follows `warnings` (`templates`, `broken`, `errors`, `warnings`,
  `suppressed`, `runErrors`, `exitCode`). Pinned by the summary key-order list of
  `tests/unit/reporters/json.test.ts` and the `summary` object of every
  `tests/fixtures/runner/*/expected.json`.
- `--quiet` does not shrink JSON.
- TOC (2.14, change C15): the verify heading `rules` array carries the tokens `toc`,
  `toc:from:N`, `toc:depth:N` and `toc:omit` (8.3); the tag has no template-wide form, so no template member
  is added. A lint file object gains the optional member `tocFixed`, right after `warnings`,
  an array of `{ "startLine": n, "endLine": n }` (the line range of each list that `--fix-toc`
  rewrote in that file, 1-based, in the written file), present only when at least one was
  rewritten. Both are additive, so `schemaVersion` stays 1.
- `sourceLine` (change C09, AS14) is an optional string member of a diagnostic, placed right
  after `column`. It is the text of line `line` of the diagnostic's source file (the target
  file for the diagnostics of `files[]`, the template file for the `diagnostics` of a verify
  template or of a lint template with template errors, 8.1), shown as in EX3 of 8.2 (escapes, whitespace controls as single spaces, runs
  not collapsed) and cut after 100 characters with `...` when longer (EX5, but never a
  window and no caret: `column` already says where). It is present exactly when the
  diagnostic has `line` and that line exists in the file. It is absent otherwise: an
  anchor-only diagnostic (4.4, DIR5) has no `line`, so it has no `sourceLine` even though the
  text formats quote its anchor line; `runErrors`, `runWarnings` and a broken template's
  `error` never have it. The key is additive, so `schemaVersion` stays 1. It is never
  affected by `--quiet`. Example (a directive warning):

  ```json
  { "code": "MDTLE-S201", "severity": "warning", "message": "Directive on line 9: unknown rule code 'MDTLE-E999'", "line": 9, "column": 1, "sourceLine": "<!-- md-template-lint disable-line MDTLE-E999 -->" }
  ```

## 9. Rule categories

One file per category in `src/rules/`. Each file exports its rules: `{ code, name, severity,
category, check, phase, step }`, registered by the engine. Rule phases are `parse`,
`template`, `field` (with a step from `FIELD_STEPS`, the order of 4.1 step 3) and `target` (with a
step from `TARGET_STEPS`). A check returns `Diagnostic[]` or a promise of it and receives an
injectable `RuleEnv` (aliases, approved paths, pair root, `io.exists`, `io.probeUrl`). A new rule
that adds a tag touches five
places: the lexer keyword (`grammar/MdTemplateLexer.g4`, mode `TAG_STRICT`), the parser tag rule
and its alternative (`grammar/MdTemplateParser.g4`, plus `tagFamily` for a new family), the AST
union and its kind in `FRONTMATTER_KIND_SET` or `BODY_KIND_SET` (`src/tags/ast.ts`, same file,
enforced by `satisfies`), its visitor (`src/tags/visitors/<family>.ts`, plus
`visitors/index.ts` for a new family) and exactly one category file. A rule without a new tag
touches only the category file. The consistency check (`pnpm run check:rules`) builds every tag
sentence from the parser ATN and runs it through the production `document` rule. It covers
`tagWord`, `tagFamily`, the visitor registry, `KNOWN_TYPE_NAMES`, AST kind sets, the start-mode
mirror of the lexer (read from the lexer ATN), the category ranges (`src/engine/ranges.json`
against 4.2) and the code table against the registered rules (a `notImplemented` stub counts as
pending, ADR 0002). A negated-set lexer token needs a `TOKEN_SAMPLES` entry in
`tests/consistency/consistency.ts`. Each registered code needs a pass and a fail fixture, and
the tests of a rule are written by someone other than its author.

| File                    | Codes                                                                                                                                                   | Tags and checks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/rules/syntax.ts`   | `MDTLE-S001`-`MDTLE-S004`, `MDTLE-S100`-`MDTLE-S109`, `MDTLE-S200`-`MDTLE-S205`, `MDTLE-S300`-`MDTLE-S301`, `MDTLE-S401`-`MDTLE-S402`                   | Frontmatter and YAML parse errors, unknown, malformed, misplaced and conflicting tags, invalid heading patterns, date fields without format, duplicate heading patterns, optional repeat headings with a minimum, child headings out of level order, order tags without repeat, `[frontmatter:optional]` copies without effect (2.12); target disable directive warnings (4.4).                                                                                                                                                                                                                                                   |
| `src/rules/filename.ts` | `MDTLE-N001`, `MDTLE-N002`                                                                                                                              | `[filename:case:<convention>]`, `[value:filename]`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `src/rules/presence.ts` | `MDTLE-P001`, `MDTLE-P002`                                                                                                                              | `[presence:required]`, `[presence:optional]`, `[presence:conditional:<text>]` on fields; unknown keys.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/rules/format.ts`   | `MDTLE-F001`-`MDTLE-F009`                                                                                                                               | `[format:constant:...]`, `[format:snake_case]`, `[format:kebab-case]`, `[format:elements:...]`, `[format:scheme:...]`, `[format:semver]`, `[format:date]`, `[format:elements:semver]`, `[format:elements:date]`.                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/rules/bounds.ts`   | `MDTLE-B001`-`MDTLE-B007`                                                                                                                               | `[count:min:N]`, `[count:max:N]`, `[range:min:N]`, `[range:max:N]`, `[order:ascending]`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/rules/type.ts`     | `MDTLE-T001`-`MDTLE-T107`                                                                                                                               | The 17 types and enum membership; type inference lives in the engine core.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/rules/heading.ts`  | `MDTLE-H001`-`MDTLE-H107` (`MDTLE-H002` retired: no rule, reserved), `MDTLE-H108`-`MDTLE-H204` (numbering, 2.15), `MDTLE-H300`-`MDTLE-H307` (TOC, 2.14) | Heading suffix presence tags (required, optional, conditional, template-only) and order, at every level and per parent section, on the positional match; `[content:subheadings:disallow]`, `[content:subheadings:no-extra]`; `[pattern:"..."]`, `[repeat-rules:same-level...]` and the eight `[order:...]` forms on headings (2.10); the extra-heading warning of every run's tail; `[unique-headings-names]`, template-wide and per heading, with the option `compare-numbering` (2.11); the numbering findings and the template number error of the template-wide `# [numbering:decimal]` line (2.15); the TOC findings (2.14). |
| `src/rules/content.ts`  | `MDTLE-C001`-`MDTLE-C003`, `MDTLE-C101`-`MDTLE-C102`, `MDTLE-C201`, `MDTLE-C301`                                                                        | `[content:non-empty]`, `[content:min-lines:N]`, `[content:max-lines:N]`, and the next-block tag comments `<!-- [content:table] -->` and `<!-- [content:list] -->` with the line classifier of `src/tags/line-kind.ts` (2.6).                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/rules/io.ts`       | `MDTLE-I001`-`MDTLE-I005`                                                                                                                               | `[io:exists]`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

Outside `src/rules/`: the engine core (frontmatter and heading extraction, comment
binding, type inference), config loader, runner, reporters and CLI own `MDTLE-E`.

The paragraphs below map each feature to the files that implement it and to its tests.

Disable directives (4.4, change C08). The grammar lexes the directive comments (body HTML
comments outside fences and code spans, frontmatter YAML comments) and exposes them on the
target `DocumentModel` with line, column and the raw word and code tokens; the lexer and
parser accept the six verbs of DIR2, `disable-file` included. The six rules `MDTLE-S200` to
`MDTLE-S205` live in `src/rules/syntax.ts` as phase `target`, step `directives` (the last entry
of `TARGET_STEPS`, 4.1 step 7); the validation and range bookkeeping they share is
`src/engine/directives.ts`. The engine core (`src/engine/pipeline.ts`) records the anchor
line of each diagnostic (DIR5), applies the coverage rule (DIR7, 4.1 step 8) and returns the
suppressed count to the runner and the reporters (DIR9). For `disable-file` the engine
matches by code only (any anchor or none); line directives and ranges match by code and
anchor line, and never a diagnostic without anchor. The JSON reporter has
`summary.suppressed` between `filesWithWarnings` and `templatesChecked` (8.5). The README
documents the directives.

All heading levels (change C10, ADR 0009). It adds the codes `MDTLE-S105`, `MDTLE-H100`, `MDTLE-H101`
and `MDTLE-H102`.

- Grammar and tags: every level peels tags and reports `MDTLE-S101` to `MDTLE-S103`
  (`src/tags/parser.ts` has no level filter). The `TAG_STRICT` keywords `SUBHEADINGS`
  (`subheadings`) and `DISALLOW` (`disallow`) and one `bodyContentTag` alternative
  `SUBHEADINGS COLON DISALLOW` add no `bodyTagBody` alternative. The AST `content` tag of
  `src/tags/ast.ts` has a `check` value for the tag.
- Engine and rules: `buildSections` keeps every level, `Section.level` is 1 to 6 and holds
  the parent; scope, match and "checked" as in 2.6; `MDTLE-H001`, `MDTLE-H003`, `MDTLE-H004` and
  `MDTLE-C001` to `MDTLE-C003` use the exact-level match; `MDTLE-H100` to `MDTLE-H102` are in
  `src/rules/heading.ts` (phase `target`, step `headings`) and `MDTLE-S105` in
  `src/rules/syntax.ts` (phase `template`); emission order and anchors as in 4.3 and DIR5.
- Tests: `tests/unit/engine/document.test.ts` and `tests/unit/tags/regions.test.ts` (H3 to H6 lose
  their tags; `MDTLE-S102` for `[content:subheadings]`, `MDTLE-S103` for the tag in frontmatter).
  Pass and fail cases for `MDTLE-H100` (H3 missing, parent missing gives no `MDTLE-H100`),
  `MDTLE-H101`, `MDTLE-H102` (unlisted H3 and H4 under the tag, topmost only, listed descendant does
  not reset, allowed without the tag, `disable-line MDTLE-H102`), `MDTLE-H003` in section scope (a
  checked `[presence:template-only]` H3 under a matched H2: fail when the target has it
  under that H2, pass when it is absent or sits under another H2), template cases for
  `MDTLE-S105`, the fixtures of 2.6 (`MDTLE-H001/fail-same-text-at-other-level-still-matches`,
  `MDTLE-H003/fail-template-only-heading-at-other-level`) and the worked examples of 2.6.
- `--verify` reads every level (8.3, section `Conflicting tags:` for `MDTLE-S105`).
  [ADR 0014](adr/0014-legacy-behaviour-catalogue.md) section "H3 and deeper headings are
  checked" (fix: add `[presence:optional]` or remove the heading from the template; levels
  are matched exactly), README and `docs/architecture.md` (free code ranges, heading model)
  describe it. It ships in the breaking release 0.2.0; the CHANGELOG release note points to
  the migration section.

Field formats (change C11, ADR 0010, AS16). It adds the codes `MDTLE-S106`, `MDTLE-F006`, `MDTLE-F007`,
`MDTLE-F008` and `MDTLE-F009`.

- Grammar and tags: lexer mode `TAG_STRICT` has the keywords `SEMVER` (`semver`) and `DATE`
  (`date`); parser rule `fmFormatTag` has the alternatives `fmShape` and
  `ELEMENTS COLON fmShape`, with the rule `fmShape : SEMVER | DATE`. No new family and no new
  `fmTagBody` alternative. AST (`src/tags/ast.ts`): two frontmatter kinds for the scalar and
  the `elements:` form with `shape: "semver" | "date"`, in `FRONTMATTER_KIND_SET`, built by
  the visitor `src/tags/visitors/format.ts`. Tests: `[format:semver]`, `[format:DATE]`
  (case-insensitive), `[format:elements:date]` parse; `[format:dates]` is `MDTLE-S102`;
  `[format:semver]` on a heading is `MDTLE-S103`.
- `MDTLE-F006` semver-mismatch: the SEMVER predicate in `src/engine/values.ts` (value pattern,
  2.9); `FIELD_STEPS` of `src/engine/rule.ts` has `shape` after `type` (11 present-value
  steps, spelled out in `tests/unit/engine/pipeline.test.ts`); the rule in `src/rules/format.ts`;
  `--verify` rule token `format:semver` in `src/runner/schema.ts` (rule order of 8.3).
  Fixtures `tests/fixtures/pairs/MDTLE-F006/`, test
  `tests/target/format/MDTLE-F006-semver-mismatch.test.ts`.
- `MDTLE-F007` date-format-mismatch: the ISO DATE predicate in `src/engine/values.ts` (it reuses
  `DATE_PARTS` and the calendar test of `isValidDateValue`); the rule in
  `src/rules/format.ts`, silent when the field type is `date` and `isValidDateValue` fails;
  token `format:date`. Fixtures `tests/fixtures/pairs/MDTLE-F007/` (pass: ISO date; fail:
  `2026-10`, `present`, a `string` field with `soon`; pass for this code: `2026-1-5` on a
  `date` field gives only `MDTLE-T004`), test
  `tests/target/format/MDTLE-F007-date-format-mismatch.test.ts`.
- `MDTLE-F008` elements-semver-mismatch: rule in `src/rules/format.ts`, items as text (as
  `MDTLE-F003`); token `format:elements:semver`. Fixtures `tests/fixtures/pairs/MDTLE-F008/`, test
  `tests/target/format/MDTLE-F008-elements-semver-mismatch.test.ts`.
- `MDTLE-F009` elements-date-mismatch: rule in `src/rules/format.ts`, skips the items that
  fail `isValidDateValue` when the field type is `list-of-date`; token
  `format:elements:date`. Fixtures `tests/fixtures/pairs/MDTLE-F009/` (worked example 1 of 2.9),
  test `tests/target/format/MDTLE-F009-elements-date-mismatch.test.ts`.
- `MDTLE-S106` date-format-missing: rule in `src/rules/syntax.ts`, phase `template`, position
  key line and column 1; `--verify` section `Date fields without format:` after
  `Conflicting tags:` in `src/cli/verify-report.ts`. Fixtures
  `tests/fixtures/templates/MDTLE-S106/` (fail: `date` and `list-of-date` without format, the
  scalar tag on a list; pass: both tags present, a `string` field), test
  `tests/syntax/syntax/MDTLE-S106-date-format-missing.test.ts`; CLI fixture for worked example 2.
  Every `--verify` expectation with a `date` field has the section.
- README rule syntax and `docs/architecture.md` (free code ranges) describe the tags; the
  date fields of `templates/**/*.template.md` (including `templates/generic/ai/AGENTS.template.md`) carry
  `[format:date]`. Minor release: no existing target changes its findings without a new tag.

Heading patterns, repeat rules and order (change C12, ADR 0011, AS17) and positional heading
matching (ADR 0012). It adds the codes `MDTLE-S104`, `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300`,
`MDTLE-H005` to `MDTLE-H009` and `MDTLE-H104` to `MDTLE-H107`, and retires `MDTLE-H002`. The positional matcher
changes every heading rule, so it is the base of the other parts. Fixtures where two
patterns compete for one heading ("the earlier pattern owns the heading") do not exist:
under the positional run there is no owner, only the position; examples A to H of 2.10
worked example 4 cover it instead. The `exist` presence tag was removed only after every
shipped template and fixture had been migrated to `[pattern:"{text}"]` and checked against
the pattern engine, in the same breaking release (0.2.0), so no release has docs and code
disagreeing.

- Positional matcher: `matchHeadings` and `HeadingMatch` in `src/engine/model.ts` implement
  the positional run of 2.10 steps 1 to 4: sequences per level and scope (grammar.md
  "Sequence"), the cursor, set-aside template-only siblings (step 1, `MDTLE-H003` on the
  first), literal positions (step 3b), placeholder positions, the tail. `HeadingMatch`
  exposes, per position, the match (or none) and per scope the tail, plus the mismatch,
  repeat and instance data. Callers: `src/rules/heading.ts` and `src/rules/content.ts`
  (`MDTLE-C001` to `MDTLE-C003` read the positional match, 2.6). A swapped same-level pair gives
  `MDTLE-H001` and no `MDTLE-H004`; a duplicate target heading is a tail extra. The worked examples
  of 2.6 are regression fixtures (`tests/fixtures/pairs/MDTLE-H004/`, `MDTLE-H101/`, `MDTLE-H001/`,
  `MDTLE-H003/`, `MDTLE-H100/`, `MDTLE-C201/` and the `tests/target/heading/` and
  `tests/target/content/` tests that pin them); examples B, C and E (exact-text parts) of
  2.10 worked example 4 are fixtures too.
- Grammar and tags. Lexer `TAG_STRICT` keywords `PATTERN` (`pattern`), `REPEAT_RULES`
  (`repeat-rules`), `SAME_LEVEL` (`same-level`), `DESCENDING` (`descending`), `NO_EXTRA`
  (`no-extra`), and keywords for `first` and for the word `number` (whose token name differs
  from `NUMBER`, the digits token); `DATE` and `SEMVER` are the keywords of the field formats.
  A pattern mode is entered after `pattern:"` (as `CONSTANT_ARG` enters `TAG_FREE`) with
  tokens for `{{`, `}}`, a placeholder candidate `{...}` (name, the `:format:fmt` option and
  its optional `:arg`; the parts are split and checked when the AST pieces are built, 2.10
  placeholder shape), a lone `{` or `}`, an escape pair `\` plus one character, literal text
  (a negated set with a `TOKEN_SAMPLES` entry in `tests/consistency/consistency.ts`) and the
  closing unescaped `"`. Stage 1 (`TAG_TEXT`, parser `tagCandidate`) accepts a `]` and an
  escaped `\"` inside the quotes and the dashed family `repeat-rules`. Parser:
  `tagFamily` has `PATTERN` and `REPEAT_RULES`; `bodyTagBody` has `bodyPatternTag`,
  `bodyRepeatTag` (`REPEAT_RULES COLON SAME_LEVEL (COLON fmBound COLON NUMBER)?`, a `0` is
  malformed) and `bodyOrderTag`
  (`ORDER COLON (FIRST COLON (<number keyword> | DATE | SEMVER) COLON)? (ASCENDING | DESCENDING)`);
  `bodyContentTag` has `SUBHEADINGS COLON NO_EXTRA`; `fmOrderTag` is unchanged. There is no
  `exist` keyword (`EXISTS` of `[io:exists]` stays). The placeholder names (`{char}`
  included) and format names (2.10 table) are checked against the fixed table when the AST
  pieces are built, not by lexer keywords. AST `src/tags/ast.ts`: body kinds `pattern` (the
  raw text and the pieces: literal, placeholder name, format and argument, or an invalid
  piece with its reason and column), `repeat` (`bound: "none" | "min" | "max"`, `n`) and
  `order` (`direction`, and `by`: whole text, first number, first date or first semver), in
  `BODY_KIND_SET`, and the `content` kind has a `check` value for `no-extra`. Visitors
  `src/tags/visitors/pattern.ts` and `src/tags/visitors/repeat.ts` (registered in
  `visitors/index.ts`), body order in `src/tags/visitors/order.ts`, `no-extra` in the
  content visitor. Tests (`tests/unit/tags/visitors.test.ts`, `tests/unit/tags/tags.test.ts`,
  `tests/unit/engine/document.test.ts`): the tags parse at every level, case-insensitive, with a
  `]` and a `\"` inside the quotes; the eight order forms parse; `[pattern:x]`, an unclosed
  quote, `min:0`, `[order:sideways]`, the malformed order forms of 2.10 and
  `[content:subheadings:no-extras]` are `MDTLE-S102`; the four tags and every `first:` order
  form in frontmatter are `MDTLE-S103`; `[order:ascending]` on a heading is not `MDTLE-S103`;
  `[presence:exist]` on a heading is `MDTLE-S102` and stays in the heading text (the heading is
  then missing, `MDTLE-H001`), and in frontmatter it is `MDTLE-S102`.
- `MDTLE-S104` heading-pattern-invalid: rule in `src/rules/syntax.ts`, phase `template`,
  position and the reasons of 2.10 (format argument reasons included); `--verify` section
  `Invalid patterns:` between `Misplaced tags:` and `Conflicting tags:` in
  `src/cli/verify-report.ts`; the heading rule tokens of 8.3 in `src/runner/schema.ts`; a
  heading with an invalid pattern is "not checked, not a position" in `matchHeadings`.
  Fixtures `tests/fixtures/templates/MDTLE-S104/` (fail: unknown placeholder, `{}`, malformed
  placeholder, unknown format (`{text:format:full}`, `{char:format:upper}`,
  `{digits:format:decimal}`), `{int}` as an unknown placeholder, the three argument reasons
  (`{digits:format:padding}`, `{digits:format:padding:0}`, `{date:format:year:2}`),
  unmatched `{` and `}`, adjacent placeholders (`{char}{text}`), invalid escape, empty
  pattern, first problem only; pass: `{{semver}}` literal, `{SemVer}`, every placeholder
  (`{char}` included) and every format of the table, `padding:3` and `precision:2`, `\"`
  and `\\`), test `tests/syntax/syntax/MDTLE-S104-heading-pattern-invalid.test.ts`; CLI fixture
  for worked example 2 of 2.10.
- `MDTLE-H005` heading-pattern-missing: the pattern matcher `src/engine/pattern.ts` (match of
  2.10 on the parsed pieces, shortest-first cuts, values, the failing piece; the value
  patterns of the placeholder formats in `src/engine/values.ts`, `{semver}` and `{date}`
  `full` through `isSemver` and `isIsoDate`); placeholder and literal pattern positions
  (steps 3b, 3c) in `matchHeadings`; the rule in `src/rules/heading.ts` (phase `target`,
  step `headings`, no anchor, emission order of 4.3); `MDTLE-H001` and `MDTLE-H100` skip pattern
  headings; content rules read the pattern match; `MDTLE-S105` reason
  `the heading is [presence:template-only]` for the pattern tag (`src/rules/syntax.ts`).
  Fixtures `tests/fixtures/pairs/MDTLE-H005/` (file and section scope, optional absent passes,
  example D, a literal pattern whose next sibling differs, `disable-file MDTLE-H005`), test
  `tests/target/heading/MDTLE-H005-heading-pattern-missing.test.ts`; `MDTLE-S105` cases in
  `tests/fixtures/templates/MDTLE-S105/`.
- `MDTLE-H006` heading-pattern-mismatch: the mismatch of steps 3c and 3d1 (a required
  placeholder position takes a non-matching sibling), the message with `{piece}`; repeat
  runs and instances (step 3d2): `HeadingMatch` has one entry per instance so
  section-scope descendants, content tags and `[content:subheadings:disallow]` run per
  instance (`src/engine/model.ts`, `src/rules/heading.ts`, `src/rules/content.ts`); a
  mismatch is not a match and not also `MDTLE-H102`; `MDTLE-S105` reason
  `the heading has no [pattern:...]` for a repeat tag. Fixtures
  `tests/fixtures/pairs/MDTLE-H006/` (examples A, E second target, F with a full SemVer, the
  bracketed `Unreleased` variant of worked example 1, an optional placeholder position takes
  nothing, no sibling left gives no `MDTLE-H006`, `disable-line MDTLE-H006`), test
  `tests/target/heading/MDTLE-H006-heading-pattern-mismatch.test.ts`; regression fixtures for
  `MDTLE-H100`, `MDTLE-C301` and `MDTLE-H102` per instance and for examples B, C, G and H (a matching
  sibling is always taken).
- Placeholder formats (no code of their own): the non-default formats of the 2.10 table in
  `src/engine/values.ts` and `src/engine/pattern.ts`: `{text}` `snakecase`, `camelcase`,
  `screamcase`, `kebabcase` on the LETTER classes of 2.10 (Unicode general categories, at
  least one letter; NOT the ASCII 2.3 case predicates, which stay for fields), `lowercase`
  and `uppercase`; `{number}` `scientific` and `precision:N`; `{digits}` `signed`, `hex`,
  `uid` and `padding:N` (the argument read from the AST piece); `{semver}` `core` and
  `major-minor`, `{date}` `year-month` and `year`; default names written explicitly
  (`{text:format:human}`) equal no format. Fixtures in `tests/fixtures/pairs/MDTLE-H006/` and
  `tests/fixtures/positional/` (each format: one accepted and one rejected value of the
  2.10 list, example F, `## 007` under `{digits:format:padding:3}` and under `{number}`,
  `## 2026` refused by `{text:format:snakecase}`), unit tests of the predicates in
  `tests/unit/engine/values.test.ts`.
- Content label (no code of its own): `src/rules/content.ts` prints
  `Section '{text}' (pattern "{pattern}")` (and the section-scope form) for a pattern
  heading, 2.6 "Content tags"; exact-text labels unchanged. Fixtures: worked example 7 J of
  2.10 and the content variant of worked example 1, in `tests/fixtures/pairs/MDTLE-C001/` and
  `MDTLE-C201/`.
- `MDTLE-H007` heading-repeat-min: count per repeat set, explicit `min` only, also at zero
  (then no anchor and no `MDTLE-H005`), anchor on the first instance otherwise. Fixtures
  `tests/fixtures/pairs/MDTLE-H007/` (below `min`, zero with `min` required and optional,
  default minimum gives no `MDTLE-H007`), test
  `tests/target/heading/MDTLE-H007-heading-repeat-min.test.ts`.
- `MDTLE-H008` heading-repeat-max: anchor on the instance `max + 1`; the bound does not stop
  the run. Fixtures `tests/fixtures/pairs/MDTLE-H008/`, test
  `tests/target/heading/MDTLE-H008-heading-repeat-max.test.ts`.
- `MDTLE-H009` heading-pattern-order: the order keys of 2.10 "Order" in
  `src/engine/pattern.ts`: the whole text in code-unit order, the FIRST NUMBER scan, the
  FIRST DATE scan and the FIRST SEMVER scan with SemVer precedence of the `first:` forms
  (instances without key skipped in the pairs; `MDTLE-H107` reports them); one finding per
  repeat set on the first pair out of order with the count, message ending in `{tag}`;
  `MDTLE-S105` reason `the heading has no [pattern:...]` for an order tag (an order tag on a
  pattern heading without repeat tag is `MDTLE-S300`); `--verify` order tokens of 8.3. Fixtures
  `tests/fixtures/pairs/MDTLE-H009/` (worked example 1 of 2.10 and its date and version
  variants, two pairs out of order give one finding with `2 pair(s)`, equal keys pass,
  example K and its string-order variant, `Epic A` / `Epic B` of example J, a negative and a
  scientific first number, a skipped invalid date, `1.10.0` against `1.9.0` under
  `[order:descending]`, `[order:first:date:descending]` and
  `[order:first:semver:descending]`, a pre-release below its release, build metadata
  ignored, `v2.0.0` read as 2.0.0), test
  `tests/target/heading/MDTLE-H009-heading-pattern-order.test.ts`.
- `MDTLE-H107` heading-order-key-missing: the rule in `src/rules/heading.ts` (phase `target`,
  step `headings`), one per repeat set, anchor on the first instance without key, `{kind}`,
  `{placeholder}` and `{tag}` of 4.3, emission order with `MDTLE-H009` by code. Fixtures
  `tests/fixtures/pairs/MDTLE-H107/` (example K and its `semver` variant, a set of one instance
  without number, a date form without date, a `semver` form on `Release 1.2` (two parts, no
  key), every instance keyed passes, the whole-text forms never give it,
  `disable-line MDTLE-H107` on the anchor), test
  `tests/target/heading/MDTLE-H107-heading-order-key-missing.test.ts`.
- `MDTLE-H104` heading-repeat-miss: the tail (step 4) in `matchHeadings`, the listing rule
  (first repeat heading whose pattern matches), the rule in `src/rules/heading.ts`, anchor on
  the first listed heading. Fixtures `tests/fixtures/pairs/MDTLE-H104/` (worked example 1 of
  2.10, example G second target, a tail heading matching two repeat patterns is listed once,
  a non-matching tail heading gets no `MDTLE-H104` (`MDTLE-H106` lists it), zero instances with a
  matching tail heading, `disable-line MDTLE-H104`), test
  `tests/target/heading/MDTLE-H104-heading-repeat-miss.test.ts`.
- `MDTLE-H105` heading-subheadings-only-declared: the region (direct target children of each
  match or instance of D) and the declared test (taken by a position of D's children, match
  or mismatch) in `src/rules/heading.ts` on the data of `matchHeadings`; a heading that gets
  `MDTLE-H003`, `MDTLE-H102` or `MDTLE-H104` is skipped; `MDTLE-S105` reason
  `the heading is [presence:template-only]` for the tag; `--verify` rule token
  `content:subheadings:no-extra` in `src/runner/schema.ts`. Fixtures
  `tests/fixtures/pairs/MDTLE-H105/` (the no-extra variants of worked example 2 of 2.6, a direct
  child at an undeclared level, a deeper heading is not reported, both tags on one heading,
  per instance of a repeat heading, `disable-line MDTLE-H105`), test
  `tests/target/heading/MDTLE-H105-heading-subheadings-only-declared.test.ts`; `MDTLE-S105` case in
  `tests/fixtures/templates/MDTLE-S105/`.
- `MDTLE-S107` heading-pattern-duplicate: rule in `src/rules/syntax.ts`, phase `template`,
  severity `error` (the registry, `src/runner/verify.ts` and `src/runner/types.ts` count
  template errors apart from warnings), the template sequence and the same-pattern test of
  2.10 (on the parsed pieces; exact-text headings compared as the literal pattern of their
  text, both message forms and both columns; default format names equal no format).
  `--verify` (`src/cli/verify-report.ts`): section `Duplicate patterns:` (its place in the
  section order is fixed in 8.3), the fail header line, the `Errors:` summary line, no
  `All templates passed!` with errors, `--quiet` behaviour, exit 1 (`src/cli/` exit code
  path); JSON verify `status: "fail"` and `summary.errors` after `broken` (8.5; the summary
  key-order list of `tests/unit/reporters/json.test.ts` and the verify `expected.json`
  fixtures pin it). Fixtures `tests/fixtures/templates/MDTLE-S107/` (fail: worked example 3 of
  2.10, three in a row give two findings, case-insensitive placeholder and `full` format
  equal, `{text}` next to `{text:format:human}`, `## Notes` twice in a row, `## Notes` next
  to `## [pattern:"Notes"]` in both orders; pass: patterns differ, a different exact-text
  heading between them, `## Notes` next to `## notes`, two patterns at different levels or
  under different parents, an invalid pattern next to a valid one), test
  `tests/syntax/syntax/MDTLE-S107-heading-pattern-duplicate.test.ts`; CLI fixture for worked
  example 3 (exit 1, text and JSON).
- Template errors in a lint run (no code of their own): the runner (`src/runner/`) keeps the
  template-phase errors of each parsed template; the text reporter prints the template
  entry of 8.2 (`✗ <template> (template)` / `FAIL`, the error lines with template-line
  excerpts and carets, `Failed templates:`, no `All files passed!`, `--quiet` keeps it); the
  JSON reporter gives `template.status` `fail` with `diagnostics` (8.5); the exit code path
  gives 1 (7.5); the targets are still linted. The template excerpts are built at parse
  time (EX8). Fixtures: CLI fixture for the `MDTLE-S107` part of worked example 5 of 2.10 (text
  `pretty` and `plain`, JSON, exit 1, the target passes), a template used by two pairs
  (entry in both blocks, listed once), the variant with a failing target (`Failed files:`
  after `Failed templates:`), a template with only template warnings (nothing printed, exit
  by targets only). Tests in `tests/unit/reporters/*.test.ts` and a runner test.
  `docs/architecture.md` lists the exit codes.
- `MDTLE-S108` heading-optional-min-conflict: rule in `src/rules/syntax.ts`, phase `template`,
  severity `error`, the trigger of 2.10 "Repeat rules" (effective pattern, effective repeat
  tag, presence optional by precedence, effective explicit `min`), position at the `[` of
  the `min` tag; `--verify` section `Optional headings with a minimum:` after
  `Duplicate patterns:` in `src/cli/verify-report.ts`; it uses the template-error paths of
  `MDTLE-S107` (verify and lint). Fixtures `tests/fixtures/templates/MDTLE-S108/` (fail: optional
  with `min:1`, with `min:3`, presence tag before or after the `min` tag; pass: required
  with `min`, optional with `max` only, optional with `[repeat-rules:same-level]` only,
  conditional with `min`, `min` on a heading without pattern (`MDTLE-S105` instead), invalid
  pattern (`MDTLE-S104` instead)), test
  `tests/syntax/syntax/MDTLE-S108-heading-optional-min-conflict.test.ts`; CLI fixture for worked
  example 5 of 2.10 (both errors).
- `MDTLE-S109` heading-child-order-conflict: rule in `src/rules/syntax.ts`, phase `template`,
  severity `error`, the child list and the trigger of 2.7 (one per parent, first offending
  child, column 1; a parent with an invalid pattern is checked too); `--verify` section
  `Child headings out of level order:` after `Optional headings with a minimum:` in
  `src/cli/verify-report.ts`, the `--quiet` list of 8.3; it uses the template-error paths of
  `MDTLE-S107` (lint: printed on the template file, exit 1, targets still linted,
  `Failed templates:`). `MDTLE-H101` is unchanged (target finding). Fixtures
  `tests/fixtures/templates/MDTLE-S109/` (fail: worked example 3 of 2.6, an H5 before an H4
  under an H3, two offending children under one parent give one finding, two parents give
  two, a parent whose own pattern is invalid with a deeper child first gives both `MDTLE-S104`
  and `MDTLE-S109`; pass: shallower before deeper (a grandchild), same-level children, a deeper
  template-only child first, a deeper child with an invalid pattern first, children of a
  template-only parent, an H3 before an H2 under an H1 (the H2 is file scope, not in the
  child list)), test `tests/syntax/syntax/MDTLE-S109-heading-child-order-conflict.test.ts`; CLI
  fixture for worked example 3 of 2.6 (lint `plain`, `--verify`, JSON); the `MDTLE-H101`
  fixtures whose template has this shape also show the template error in CLI and runner
  expectations.
- `MDTLE-S300` heading-order-without-repeat: rule in `src/rules/syntax.ts`, phase `template`,
  severity `error`, the trigger of 2.7 (effective order tag on a pattern heading with no
  repeat tag of any kind; none for a heading without pattern, a template-only heading or an
  invalid pattern), position at the `[` of the order tag; there is no `MDTLE-S105` reason
  `the heading has no [repeat-rules:...]`; `--verify` section `Order tags without repeat:`
  last in `src/cli/verify-report.ts`, the `--quiet` list of 8.3; it uses the template-error
  paths of `MDTLE-S107` (verify and lint). In a lint run the order tag of such a heading has no
  effect (single position). Fixtures `tests/fixtures/templates/MDTLE-S300/` (fail: the `MDTLE-S300`
  variant of worked example 7 J of 2.10, each order form, the order tag before the pattern
  tag; pass: with `[repeat-rules:same-level]`, with only the `min` or only the `max` form,
  an order tag without pattern (`MDTLE-S105` instead), on a template-only heading (`MDTLE-S105`
  instead), with an invalid pattern (`MDTLE-S104` instead); a pattern heading with an order tag
  and no repeat tag gives no `MDTLE-S105`), test
  `tests/syntax/syntax/MDTLE-S300-heading-order-without-repeat.test.ts`; CLI fixture for the J
  variant (lint `plain`, `--verify`, JSON).
- `MDTLE-H106` heading-extra: the tail list of 2.10 step 4 per run in `matchHeadings`
  (`src/engine/model.ts`), the rule in `src/rules/heading.ts` (phase `target`, step
  `headings`, severity `warning`), the exclusions (`MDTLE-H102` with its topmost-block cover,
  `MDTLE-H104`, `MDTLE-H105`, decided before suppression), anchor on the first listed heading,
  emission order by the last position of the sequence. Fixtures
  `tests/fixtures/pairs/MDTLE-H106/` (worked example 6 of 2.10 and its variants, worked examples
  1 and 2 of 2.6, the level without template heading gives nothing, section scope per
  parent instance, `disable-line MDTLE-H106` on the anchor and on a later listed line,
  `disable-file MDTLE-H106`), test `tests/target/heading/MDTLE-H106-heading-extra.test.ts`. Every
  pair and runner fixture whose target has extras after the last template heading of a run
  shows the warning (exit codes and errors unchanged).
- `MDTLE-H001` hint (no code of its own): the "found later" search of 2.10 step 3b in
  `matchHeadings` and the second message form in `src/rules/heading.ts`. Fixtures in
  `tests/fixtures/pairs/MDTLE-H001/` (example I, a same-text heading at another level gives no
  hint, a same-text heading before the cursor, example B, gives no hint, a later sibling
  taken by a later pattern position still gives the hint), and the fixtures of swapped
  same-level pairs, whose `MDTLE-H001` message has the hint.
- Removed `exist` handling (breaking, no code): no lexer keyword `EXIST` and no
  `bodyPresenceTag` alternative for it; no `exist` mode in the AST presence tag
  (`src/tags/ast.ts`), the presence visitor (`src/tags/visitors/presence.ts`),
  `HeadingPresence` and the precedence list (`src/engine/model.ts`, `src/runner/schema.ts`),
  `matchHeadings`, `src/rules/heading.ts` (no `MDTLE-H002` rule, no second `MDTLE-H100` form, no
  `exist` listing branch of `MDTLE-H102`) and `src/rules/content.ts`. `MDTLE-H002` has no 4.3 row
  and stays reserved in 4.2; it has no fixtures and no test.
- Docs and templates: README rule syntax (patterns, placeholders and formats, `{char}`,
  `{digits}`, format arguments, escapes, repeat, the eight order forms, no-extra, positional
  matching, the dropped `exist` tag); `docs/architecture.md` (free code ranges, the
  positional heading model, every template-diagnostic list: code table row, verify and lint
  exit lists with `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109` and `MDTLE-S300` at exit 1, the verify section
  list with `Invalid patterns:`, `Duplicate patterns:`, `Optional headings with a minimum:`,
  `Child headings out of level order:` and `Order tags without repeat:`, the anchor table,
  test layout row); [ADR 0014](adr/0014-legacy-behaviour-catalogue.md) sections "Headings
  are matched by position" (breaking, C10 note: extras only after the last declared heading
  and reported by the `MDTLE-H106` warning, a swapped pair is a missing heading with the "found
  later" hint, template errors fail lint runs; fix: reorder the document or mark headings
  optional) and "The `exist` presence tag is removed" (the 2.6 "Dropped tag" table, the
  `{text}` purely-numeric difference, `MDTLE-H002` retired), the order tags comparing the
  heading text (use `first:number`, `first:date` or `first:semver`), an order tag without
  repeat tag failing (`MDTLE-S300`), `{int}` renamed `{digits}` and the `{text}` case formats no
  longer accepting digits only, and the C10 rows, `MDTLE-S106` included;
  `docs/guides/adding-a-tag.md` and the other guides that describe matching. The shipped
  templates that used the dropped tag have each H1 or H2 migrated to a pattern (2.6 table):
  `templates/generic/adr.template.md`, `templates/generic/architecture.template.md`,
  `templates/generic/bug.template.md`, `templates/generic/README.template.md`,
  `templates/generic/spec-product.template.md`, `templates/generic/spec-technical.template.md`,
  `templates/generic/ai/SKILL.template.md`, `templates/generic/ai/command.template.md`,
  `templates/generic/ai/agent.template.md`, `templates/generic/TODO.template.md` (its epic heading is a
  repeat pattern with `{char}` and `[order:ascending]`, worked example 7 J of 2.10);
  `templates/generic/CHANGELOG.template.md` has a pattern release heading in the style of worked
  example 1
  (`## Release [pattern:"[{semver}] - {date}"] [presence:optional] [repeat-rules:same-level] [order:first:date:descending] [content:subheadings:disallow]`,
  by date, not by string; `[order:first:semver:descending]` is equally valid, 2.10 "Order")
  with the six optional H3 groups. Fixtures that used the dropped tag keep what they test (a
  fixed text becomes a plain heading, any text becomes `[pattern:"{text}"]`). Release:
  breaking, 0.2.0 (positional matching and the dropped tag are breaking, C10 notes); a
  template without the new tags otherwise gives the same errors as with the positional
  matcher alone, plus the `MDTLE-H106` warnings and the `MDTLE-H001` hint.

Later epics (decision 5 of the second revision of AS17; historical): a later epic was to hold
two document tags, a table-of-contents tag and a heading-numbering tag. They are now specified:
the TOC tag in 2.14 (ADR 0018, change C15) and the heading-numbering tag in 2.15 (ADR 0019,
change C16).

Unique heading names (2.11, ADR 0013, decisions of 2026-11-04). It adds the code `MDTLE-H103`
heading-unique-names (the 4.3 table then holds 84 codes, pinned by
`tests/consistency/rules.test.ts`).

- Grammar and tags. Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT`: the keyword
  `UNIQUE_HEADINGS_NAMES` (`unique-headings-names`). Stage 1 makes the colon-less bracket
  `[unique-headings-names]` (any case) a known tag instead of a bare bracket (2.11 "Grammar
  at spec level"). Parser `grammar/MdTemplateParser.g4`: `tagFamily` has
  `UNIQUE_HEADINGS_NAMES`, `bodyTagBody` has `bodyUniqueNamesTag`, the frontmatter has the
  template-wide line (an `fmLine` alternative). AST `src/tags/ast.ts`: a body kind in
  `BODY_KIND_SET`, and the template-wide switch on the parsed template (a boolean on the
  document model); visitor in `src/tags/visitors/` (its own family file, registered in
  `visitors/index.ts`). The placement table of 2.11: key line inert, mixed comment line
  inert, an argument `MDTLE-S102`, a typo `MDTLE-S101` / `MDTLE-S100`. Tests
  (`tests/unit/tags/visitors.test.ts`, `tests/unit/tags/tags.test.ts`, `tests/unit/engine/document.test.ts`):
  the tag parses at every level, case-insensitive, is peeled from the heading text; the
  frontmatter line sets the switch; every row of the placement table.
- `MDTLE-H103` heading-unique-names: the rule in `src/rules/heading.ts` (phase `target`, step
  `headings`, severity `error`) on the extracted target headings and the regions of 2.11
  (each match or instance of an effective tagged heading, the whole file for the
  template-wide switch); FOLDING with `toLowerCase()`; one finding per later duplicate, at
  most one per heading, `{line}` the earliest same-text heading of the scopes that contain
  it; emission after every other step 5 finding. `MDTLE-S105` reason
  `the heading is [presence:template-only]` for the tag (`src/rules/syntax.ts`).
  `--verify`: the rule token `unique-headings-names` (last in the heading rules list) and
  the `Unique heading names: [unique-headings-names]` line in `src/runner/schema.ts` and
  `src/cli/verify-report.ts`; JSON verify key `uniqueHeadingNames` after `filenameCase` (the
  verify `expected.json` fixtures and the key-order list of
  `tests/unit/reporters/json.test.ts` pin it). The spec text that names `MDTLE-H103`: 4.1
  step 5, the 4.3 `heading` bullets (emission order), DIR5 anchor table, DIR6 list, 8.1
  `heading` member list, 8.3 and 8.5 (as in 2.11), the 2.7 `MDTLE-S105` reason list, the file
  table above; `docs/architecture.md` (the `heading` row and the set-aside note), README
  rule syntax. Minor release: no target changes its findings without the tag.
- Tests: the fixture list of 2.11, the worked examples 1 to 3 of 2.11 and their variants as
  pair fixtures in `tests/fixtures/pairs/MDTLE-H103/`, test
  `tests/target/heading/MDTLE-H103-heading-unique-names.test.ts`, the `MDTLE-S105` template fixture
  `fail-template-only-with-unique-headings-names.md`; CLI fixtures for worked example 1
  (`plain`, JSON) and for `--verify` of both switches (`schema-pass-unique-headings-names-switches`).

Optional frontmatter (2.12, ADR 0015, change C14, decisions of 2026-11-11). It adds the code
`MDTLE-S301` frontmatter-tag-conflict (the 4.3 table then holds 85 codes, pinned by
`tests/consistency/rules.test.ts`).

- Grammar and tags. Lexer `grammar/MdTemplateLexer.g4`, mode `TAG_STRICT`: the keyword
  `FRONTMATTER` (`frontmatter`; `OPTIONAL` exists). Parser `grammar/MdTemplateParser.g4`:
  `tagFamily` has `FRONTMATTER`, `fmTagBody` has `fmFrontmatterTag`; no new `fmLine` rule, the
  standalone line is an `fmFilenameLine` (2.12 "Grammar at spec level"). AST `src/tags/ast.ts`:
  the kind `frontmatter-optional` in `FRONTMATTER_KIND_SET`, `Frontmatter.frontmatterOptional`
  and `Frontmatter.optionalTags`, and the boolean on the document model
  (`src/engine/model.ts`); visitor `src/tags/visitors/frontmatter.ts`, registered in
  `visitors/index.ts`; parsing in `src/tags/parser.ts`. The generated parser is rebuilt
  with `pnpm run gen:parser`.
- Engine. `loadDocument(text, options?: { frontmatterOptional?: boolean })`
  (`src/engine/load.ts`): a body-only model for a text with no frontmatter block (not an
  unclosed one) under the option. `lintTarget` passes the template flag; `checkTemplate` and
  the file loader do not (`src/engine/pipeline.ts`). `runTargetRules` skips the template field
  loop (4.1 step 3) when the target has no frontmatter block.
- `MDTLE-S301` frontmatter-tag-conflict: the rule in `src/rules/syntax.ts` (phase `template`,
  severity `warning`), one finding per duplicate standalone line, tag after a key or tag in
  mixed comment text, at the tag's `[`; never suppressible (DIR6). `--verify`: the
  `Frontmatter: [frontmatter:optional]` line and the `Conflicting frontmatter tags:` section
  in `src/runner/schema.ts` and `src/cli/verify-report.ts`; JSON verify key
  `frontmatterOptional` after `uniqueHeadingNames` (the `schema-*` `expected.json` fixtures
  and the key-order list of `tests/unit/reporters/json.test.ts` pin it). The spec text that
  names `MDTLE-S301`: 1.1, 1.2, 2, 2.1, 2.7, 4.1, 4.2, 4.3 (row and DIR6), 7.3, 8.3, 8.5, the file
  table above (section 9), AS12, AS14. Additive release: no existing template or target
  changes its findings.
- Tests: the fixture list of 2.12, `tests/fixtures/templates/MDTLE-S301/` and
  `tests/syntax/syntax/MDTLE-S301-frontmatter-tag-conflict.test.ts`, the pair fixtures of
  `tests/fixtures/optional-frontmatter/` with `tests/unit/engine/optional-frontmatter.test.ts`, the CLI
  fixtures `schema-pass-frontmatter-optional` and `schema-fail-frontmatter-tag-conflict`.

TOC (2.14, ADR 0018, change C15, decisions of 2026-11-11). It adds the codes `MDTLE-H300`
to `MDTLE-H307` (the 4.3 table then holds 93 codes, pinned by `tests/consistency/rules.test.ts`; the pin was 90
after T4b and is 93 since T4c) and reuses `MDTLE-S102`, `MDTLE-S103` and `MDTLE-S105`. Phases: T2 grammar, T2b its tests, T3
engine, T3b its tests, T4a to T4c the rules, T4f the fixtures, T5 the CLI and the docs.

- Grammar and tags (T2; `OMIT` and `[toc:omit]` by U2, 2.14). Lexer keywords `TOC`, `DEPTH`, `FROM` (and `OMIT`) in `TAG_STRICT`; parser
  `bodyTocTag` (no frontmatter rule, `fmTagBody` unchanged), `tagFamily` gains `TOC` (2.14 "TOC
  grammar at spec level"). Parser code in `src/tags/parser.ts`: the bare branch of
  `ParseSession.classifyFrontmatter` returns the `wrong-region` finding of a bare `[toc]` (so a
  key line gives `MDTLE-S103`, `Field '{key}'` form, instead of `MDTLE-S100`), and the standalone-line
  path (`FmUniqueNamesLineContext` in `buildFrontmatter`, through `reportUnknown`) keeps a
  standalone `# [toc]` inert and unreported; a malformed `[toc:...]` on a standalone comment
  line is not reported either;
  AST kind `toc`; visitor in its own family file; the generated parser is rebuilt with
  `pnpm run gen:parser`. The `MDTLE-S105` reasons are in `src/rules/syntax.ts`.
- Engine (T3). The `toc:` settings reader and its `MDTLE-E003`/`MDTLE-E004` checks in the config loader
  (`src/config/`), the inline scanner, the slugger (six modes), the rows builder and the
  formatter (one builder for the check and the generator), the block selector over
  `readListBlocks`. No file read from `.vscode/`.
- Rules (T4a to T4c). `MDTLE-H300` to `MDTLE-H307` in `src/rules/heading.ts` (phase `target`, step
  `headings`, severity `error`), one finding per cause as 2.14 says, anchored on a target line,
  emitted after `MDTLE-H103`. Their 4.3 rows, the `FIX_NOTES` entries of
  `scripts/syntax-doc/notes.ts`, the pin in `tests/consistency/rules.test.ts` and
  `docs/syntax-reference.md` (`pnpm run gen:syntax-doc`) land with each rule.
- CLI (T5). `--fix-toc` in `src/cli/`, the `fixed [toc] lines` row, the JSON member `tocFixed`,
  the `--verify` tokens in `src/runner/schema.ts` and `src/cli/verify-report.ts`, README,
  `docs/configuration.md`, `docs/cli.md`, `docs/migration.md` (a template that already writes
  `[toc]` activates the rule), `docs/architecture.md`.
- Tests: the fixture and test list of 2.14 "TOC fixtures and tests".

Heading numbering (2.15, ADR 0019, change C16, decisions of 2026-11-12). It adds the codes
`MDTLE-H108` to `MDTLE-H204` (the 4.3 table then holds 100 codes, pinned by
`tests/consistency/rules.test.ts`: 95 after N4a, 98 after N4b, 100 after N4c) and reuses
`MDTLE-S100` to `MDTLE-S103`; it also adds the option `compare-numbering` to `[unique-headings-names]`
(2.11). History: specified by phase N1 (docs only), implemented by phases N2 to N5 (N2 grammar,
N2b its tests, N3 engine, N3b its tests, N4a to N4c the rules, N4f the fixtures, N5 the CLI and
the docs).

- Grammar and tags (N2). Lexer keywords `NUMBERING`, `DECIMAL`, `DOT_WORD`, `NODOT` and
  `COMPARE_NUMBERING` in `TAG_STRICT`; parser `fmNumberingTag` in `fmTagBody` (no body
  alternative; the heading form is `MDTLE-S103`) and `tagNumberingWordEntry` (the bare `[numbering]`
  is malformed, `MDTLE-S102`), `tagFamily` gains `NUMBERING`, the optional
  `compare-numbering` argument of the unique-names tag in both regions (2.15 "Numbering
  grammar at spec level", 2.11 "Grammar at spec level"); AST kind `numbering`; visitor in its
  own family file; `pnpm run gen:parser`. The template-wide switch is read in
  `src/tags/parser.ts` through the `fmFilenameLine` path.
- Engine (N3). One module: the prefix parser and the walker (stack, depth, resync, restart
  above `from`), used by the target rules, by the template check and by the `MDTLE-H103`
  comparison key of the option. The matcher is not touched (parity run over every existing
  fixture).
- Rules (N4a to N4c). `MDTLE-H108` to `MDTLE-H203` in `src/rules/heading.ts` (phase `target`, step
  `headings`, severity `error`), one finding per heading at most, anchored on the heading
  line, emitted after `MDTLE-H103` and before the TOC findings through the side-table sort; and
  `MDTLE-H204` (phase `template`, severity `error`, template error of 2.7). Their 4.3 rows, the
  `FIX_NOTES` entries of `scripts/syntax-doc/notes.ts`, the pin in
  `tests/consistency/rules.test.ts` and `docs/syntax-reference.md` (`pnpm run
gen:syntax-doc`) landed with each rule.
- CLI and docs (N5). The `--verify` line `Numbering:`, the JSON `numbering` member after
  `frontmatterOptional` (the `schema-*` `expected.json` fixtures and the key-order list of
  `tests/unit/reporters/json.test.ts` pin it), the section `Template heading numbers:`, the
  `compare-numbering` token and line in `src/runner/schema.ts` and `src/cli/verify-report.ts`,
  README, `docs/migration.md` (a template that already writes `[numbering:...]` was a malformed
  or unknown tag before and now activates the rule), `docs/architecture.md`,
  `CHANGELOG.md`.
- Tests: the fixture and test list of 2.15 "Numbering fixtures and tests" and of 2.11.
- Follow-up, change C17 (owner decisions of 2026-11-12, specified by phase F1, docs only; built
  by F2 grammar `START`/`SKIP_WORD`/`numberingStart`/`bodyNumberingTag`, F3 engine, F4 rules,
  `--verify` and docs, each with its test phase). Implemented. No new code: the 4.3 pin stays at 100. See
  2.15 "Numbering tag forms and placement", "Numbering messages and hints", "Numbering small
  decisions" and "Numbering skip".

Coverage check (read by `pnpm run check:rules`): every code of 4.3 appears in exactly one
category row, except the `MDTLE-E` run diagnostics, which belong to the engine and have no
rule file. Tags map to the categories by the codes they emit: presence tags emit codes in
both `presence.ts` (fields) and `heading.ts` (heading suffixes), so a tag may appear in
several rows. Type hints (2.4) are read by the engine core and emit no code of their own;
their effect shows through `type.ts` codes.

## 10. Assumptions

These choices go beyond the behaviour of the earlier linter catalogued in
[ADR 0014](adr/0014-legacy-behaviour-catalogue.md). Review an assumption before changing the
part of the spec it covers. Ids are `AS1` to `AS17`. Numbered decisions below are numbered as
in the ADR that records them; do not confuse them with the kept quirks Q01 to Q08.

- AS1: `approvedPaths` is an addition. The earlier linter only had alias approvals; absolute
  values were never probed. The new key lets a project opt in per folder. Default (empty)
  keeps that behaviour.
- AS2: A broken template exits 1 (as the earlier wrapper scripts did), a missing template
  exits 2.
- AS3: `onEmpty` default is `warn` (the earlier linter printed an informational note).
- AS4: Text output replaces the nested `FAIL name has errors:` / `WARN name has N warning(s):`
  blocks of the earlier linter with one indented line per diagnostic (plus excerpt rows,
  EX1). Messages are unchanged.
- AS5: Globs are case-sensitive on every OS, where the wildcards of the earlier PowerShell
  wrappers are case-insensitive on Windows.
- AS6: A template file never lints itself (it is skipped when it matches its own pair).
- AS7: `MDTLE-S102` malformed tags are warnings, in line with unknown tags.
- AS8: `allowPrivateNetworks` is an addition. URL probes of `[io:exists]` refuse private,
  loopback, link-local and metadata addresses by default (SSRF guard); only private ranges can
  be opted in, the others are always blocked.
- AS9: Disable directive syntax (4.4, DIR1, DIR2): keyword `md-template-lint`, verbs
  `disable`, `disable-line`, `disable-next-line`, `disable-file`, `begin disable`,
  `end disable` (six), codes separated by commas and/or whitespace, all case-insensitive,
  optional ` -- reason`, no wildcard. Rationale: covers the three requested behaviours
  (inline, open disable, block) with the ESLint vocabulary most users know, plus one
  explicit whole-file verb for findings without a line; explicit codes keep suppressions
  reviewable.
- AS10: Carriers (DIR3, DIR4): single-line HTML comments in the target body, YAML comments
  (key-line trailing or column-1 whole-line) in the target frontmatter; never in templates,
  fences, code spans or multi-line HTML comments. Rationale: HTML comments are invisible
  when rendered; frontmatter findings anchor on key lines, which only take YAML comments.
- AS11: Anchors and coverage (DIR5, DIR7): a diagnostic anchors on a target key or heading
  line, or nowhere; an anchored one is covered by a line directive or range on or around
  that line, and any one by a `disable-file` for its code placed anywhere in the target;
  one without anchor ONLY by `disable-file` (never by a range, closed or not).
  Rationale: a finding about the whole file has no line, so it needs an explicit whole-file
  directive; any line or range rule would be arbitrary.
- AS12: Suppressible set (DIR6): the categories P, T, N, F, B, I, H and C only, the heading warning `MDTLE-H106` and
  `MDTLE-H107` included. `MDTLE-S001` to `MDTLE-S004`, `MDTLE-S100` to `MDTLE-S103`, `MDTLE-S104` (since C12),
  `MDTLE-S105` (since C10), `MDTLE-S106` (since C11), `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S200` to
  `MDTLE-S205`, `MDTLE-S300`, `MDTLE-S301` (since C14), `MDTLE-H204` (since C16, 2.15) and `MDTLE-E` are not (`MDTLE-S202` when named). Rationale: only findings
  about one parsed target's content are local to that file.
- AS13: Reporting (DIR9): suppressed findings are dropped before counting and the exit code;
  only a count is shown (text `Suppressed:` when greater than 0, JSON `summary.suppressed`
  always). Rationale: suppression stays visible in CI without a new listing section; the
  JSON change is additive (`schemaVersion` 1).
- AS14: Source excerpt (8.1, 8.2, 8.3, 8.5). The "faulty line" is the line that causes the
  finding, in the target or in the template (confirmed by the user). Decisions:
  (a) a diagnostic without position quotes its anchor line (DIR5) when it has one, because
  the anchor is cheap and unambiguous; one without both gets no excerpt; (b) the caret
  exists only for a diagnostic with a column; (c) JSON `sourceLine` exists only next to a
  `line` (an anchor-only excerpt is text-only, so JSON never carries a quoted line without
  its number and DIR5 stays true); (d) the line is cut at 100 characters, with `...`;
  (e) `--verify` quotes the template line of `MDTLE-S100` to `MDTLE-S103` (and `MDTLE-S105` since C10,
  `MDTLE-S106` since C11, `MDTLE-S104` since C12, `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109`, `MDTLE-S300` and `MDTLE-S301`
  since C14), and a
  lint run quotes the template line of the template errors `MDTLE-S107`, `MDTLE-S108`, `MDTLE-S109` and
  `MDTLE-S300` (history: `MDTLE-H204` joined both lists in C16, 2.15). Rationale: see 8.1 and 8.2.
- AS15: All heading levels (2.6, change C10, ADR 0009). Decisions of 2026-10-30 (numbered as
  in ADR 0009), with the choices this spec adds:
  (a) every level H1 to H6 is read and checked, no compatibility flag, released as a breaking
  version with a migration note (decision 1);
  (b) every level matches exactly, the earlier H1/H2 cross match by text is removed; no
  "wrong level" code is added (decision 2(b)); `MDTLE-H002` stayed the `exist` check until the
  `exist` tag was dropped and `MDTLE-H002` retired (AS17);
  (c) extra headings stay allowed by default; `[content:subheadings:disallow]` opts out for the
  whole subtree, `MDTLE-H102` on the topmost unlisted heading, no `allow` tag (decision 3(a));
  (d) an untagged H3 to H6 template heading is required;
  (e) spec choices: H1 and H2 keep file scope, H3 to H6 with a template parent match inside
  the parent's target section; such a heading under a missing, optional-absent or
  template-only parent is not checked; listing compares level and text (duplicates listed);
  one `MDTLE-H102` per heading, `{parent}` of the innermost tag; `MDTLE-S105` for the tag on a
  template-only heading; `MDTLE-H100` and `MDTLE-H102` messages name the level (`H{n}`) because exact
  levels make a level-only difference possible; `MDTLE-H101` checks the order of the DIRECT
  children of each matched parent while `MDTLE-H004` keeps file scope; `--verify` has a section
  `Conflicting tags:` (`MDTLE-S105` is its only reason); the fixture
  `MDTLE-H003/fail-template-only-heading-at-other-level` is a pass case. Rationale: in 2.6 next
  to each rule.
  (f) Amended by the positional match (ADR 0012, AS17): the first-match rule of (e) ("the
  first target heading in scope with the same level and text") is replaced by the positional
  run of 2.10 for every heading; scopes, "checked", listing for `MDTLE-H102` and the codes of (b)
  to (e) are kept, their trigger is the position.
- AS16: Field formats (2.9, change C11, ADR 0010). Decisions of 2026-10-30: (a) tags
  `[format:semver]` and `[format:date]` on frontmatter keys, and `[format:elements:semver]` /
  `[format:elements:date]` for list items; (b) a new field step `shape`, after the existing
  steps; (c) the field format decides how a date is PARSED, `YYYY-MM-DD` with a real calendar
  date; (d) `MDTLE-F007` is silent when the field type already rejects the value (`MDTLE-T004`); (e) a
  template-side `--verify` warning `MDTLE-S106` when a date field has no format, not
  suppressible; (f) codes `MDTLE-F006` to `MDTLE-F009` (format, suppressible) and `MDTLE-S106` (syntax,
  warning). Choices this spec adds: SemVer 2.0.0 without a `v` prefix; `[format:date]` on a
  non-date type always checks (no type rule covers it); `MDTLE-F009` leaves out the items
  `MDTLE-T103` lists, by the same "one problem, one error" logic; values are NOT trimmed (a
  decision: exact text, so `1.2.0` gives `MDTLE-F006`); `MDTLE-S106` checks the inferred type (3.2),
  so a `[date]` hint and a date-like value both count, and a scalar tag on a `list-of-date`
  field (or the reverse) does not satisfy it; `MDTLE-S106` sits at column 1 of the key line, in a
  last `--verify` section `Date fields without format:`; first tag of each kind wins (2.1);
  `[order:ascending]` and the type rules keep the default date parsing. Rationale: in 2.9.
- AS17: Heading patterns, repeat rules and order (2.10, change C12, ADR 0011) and positional
  matching (2.6, 2.10, ADR 0012).
  Decisions of ADR 0011: (1) the pattern lives in a tag with a quoted argument, `{{` and `}}`
  literal braces, other text literal, no `v` implied; (2) a pattern heading needs a heading at
  its position, else `MDTLE-H005`; (3) separate repeat tags `[repeat-rules:same-level]`,
  `...:min:N`, `...:max:N`, scope the same section parent; (4) order opt-in,
  `[order:ascending]` / `[order:descending]`, `{text}` not orderable; (5) every level
  checked, extra headings allowed unless a sub-heading tag, untagged H3 required; (6) no
  trimming, first tag of a kind wins; (7) codes `MDTLE-S104` (syntax, warning, not suppressible,
  `--verify` only) and `MDTLE-H005` to `MDTLE-H009` (heading, suppressible), `MDTLE-H005` without anchor,
  `MDTLE-H103` kept reserved (it is now heading-unique-names, 2.11).
  Decisions of ADR 0012 (2026-11-03), numbered as there: (1) positional matching for every
  heading, exact text and pattern alike, breaking; (2) strict adjacency, extras only after
  the last match, greedy first-fit without backtracking, optional takes only a match, repeat
  takes every consecutive match; (3) `MDTLE-H006` for a sibling that fails at a required position
  (naming the failing piece: a placeholder, or a literal piece of the pattern as in example
  F), `MDTLE-H005` when no sibling is left, `MDTLE-H007` with an explicit `min` also at zero
  (replacing `MDTLE-H005`), `MDTLE-H008`, one `MDTLE-H009` per repeat set, a new code for repeat siblings
  out of the run (`MDTLE-H104`), default minimum from presence; (4) examples A to H (2.10 worked
  example 4), a matching heading is always taken by the current position; (5) placeholders
  `{int}` (now `{digits}`, second revision below), `{number}`, `{text}` (not purely
  numeric), `{semver}`, `{date}`, a fixed format table, whole-text match, `\"` escape,
  `MDTLE-S104` for unknown placeholders and formats; (6) `[content:subheadings:no-extra]` with its
  own code (`MDTLE-H105`) next to `[content:subheadings:disallow]`; (7) template error `MDTLE-S107`
  heading-pattern-duplicate, `--verify` exit 1, not suppressible; (8) `MDTLE-H006` only with a
  sibling at the position; (9) no reuse of a 4.3 code (`MDTLE-H103` stayed reserved).
  Choices this spec adds (rationale next to each rule in 2.6, 2.7 and 2.10):
  - (a) the heading text of a pattern heading is a label, never compared; a heading whose
    pattern tag is ignored by `MDTLE-S105` is an exact-text heading;
  - (b) only a REQUIRED PLACEHOLDER position takes a sibling it does not match (`MDTLE-H006`);
    a literal position (exact text, or a pattern without placeholder) takes nothing and is
    missing (`MDTLE-H001`, `MDTLE-H100`, `MDTLE-H005`); this split is what makes examples A and E both
    hold;
  - (c) exact-text headings keep their earlier codes and messages (`MDTLE-H001`, `MDTLE-H100`; the
    retired `MDTLE-H002` was one of them; `MDTLE-H001` gains the "found later" hint, decision 6 of
    the open questions below); pattern headings use `MDTLE-H005` to `MDTLE-H009`;
  - (d) `[presence:template-only]` headings are not positions; their siblings are set aside
    before the run (the only gap), `MDTLE-H003` on the first, so one stray guidance heading does
    not shift the run;
  - (e) a required repeat heading whose first sibling fails takes it as a mismatch and then
    continues its run; the `max` bound never stops a run;
  - (f) the failing piece of `MDTLE-H006` is the first piece whose prefix cannot be satisfied,
    printed as written (placeholder) or quoted (literal);
  - (g) `MDTLE-H009` anchors on the later instance of the first pair out of order and counts the
    pairs; `MDTLE-H104` lists the tail siblings matching a repeat pattern (each under the first
    matching repeat heading) and anchors on the first;
  - (h) formats: `{semver}` `full`, `core`, `major-minor`; `{date}` `full`, `year-month`,
    `year`; none for `{int}`, `{number}`, `{text}`; names case-insensitive; `full` equals no
    option; `{number}` has no sign and no exponent; "purely numeric" is ASCII digits with at
    most one inner `.` (the `{text}` and `{number}` parts are revised by (bb) below, and the
    formats again by (hh) below);
  - (i) escapes `\"` and `\\` only, any other backslash pair is `MDTLE-S104` `invalid escape`;
    `MDTLE-S104` reasons `malformed placeholder` and `unknown format`;
  - (j) `[content:subheadings:no-extra]` reads the DIRECT target children of the match,
    declared means taken by a position of the template children (match or mismatch); a
    heading that gets `MDTLE-H003`, `MDTLE-H102` or `MDTLE-H104` does not also get `MDTLE-H105`; lexer
    keyword `NO_EXTRA`; `MDTLE-S105` for it on a template-only heading;
  - (k) `MDTLE-S107`: adjacent members of a template sequence (2.10; template-only and invalid
    headings left out), same pieces with case-insensitive placeholders and `full` equal to
    no format, reported on the later heading at the `[` of its pattern tag; a template with
    it FAILS (`FAIL` header, `Errors:` summary line, JSON `status: "fail"` and
    `summary.errors`) but is not broken; `--quiet` still shows it (widened by the open
    questions below: exact-text headings, lint runs);
  - (l) the content of an `exist` heading was read from the sibling its position took
    (before: only from a heading with the template text); void since the tag was dropped;
  - (m) code allocation: `MDTLE-S107` (next free syntax code after `MDTLE-S106`), `MDTLE-H104` and
    `MDTLE-H105` (next free heading codes after the reserved `MDTLE-H103`); names
    `heading-pattern-duplicate`, `heading-repeat-miss`, `heading-subheadings-only-declared`;
  - (n) kept from the first version of ADR 0011: bounds need `N` of 1 or more; `min` above
    `max` has no template warning; adjacent placeholders and an empty pattern are invalid;
    placeholder names are case-insensitive; the pattern `MDTLE-S105` reasons (five at first,
    three after the first revision, two after the second); `--verify` section
    `Invalid patterns:` before `Conflicting tags:`; dropped from that first version: CLAIM (a
    heading named by text never matched a pattern), the "repeat set is every unclaimed
    heading at the level" rule, one `MDTLE-H009` per pair, and the limitation "a pattern cannot
    contain `"`".

  Decisions on the six open questions of ADR 0012 (2026-11-03, in the same order; recorded in
  ADR 0011 and ADR 0012):
  1. keep BOTH `[content:subheadings:disallow]` (`MDTLE-H102`) and
     `[content:subheadings:no-extra]` (`MDTLE-H105`), no merged tag (2.6 "How the two tags
     differ");
  2. `MDTLE-S107` acts in a normal lint run too: printed as an ERROR on the template file, exit
     1, the targets still linted; `--verify` FAIL as before; not suppressible (2.7
     "TEMPLATE ERRORS", 7.5, 8.2);
  3. `[presence:optional]` with an explicit `[repeat-rules:same-level:min:N]` is a
     contradictory combination: the template error `MDTLE-S108`, same behaviour as `MDTLE-S107`
     (2.10 "Repeat rules");
  4. every extra heading is reported: ONE suppressible WARNING per run, `MDTLE-H106`, listing the
     tail headings, anchored on the first; where `MDTLE-H102` or `MDTLE-H105` raises an error for a
     heading, that error replaces the warning for it; `MDTLE-H104` stays an error for the tail
     siblings that match a repeat pattern, and the warning lists only the others (grammar.md
     "Extra", 2.10 step 4 and "Interplay");
  5. `MDTLE-S107` also compares exact-text headings and literal patterns (`## Notes` twice in a
     row, or `## Notes` next to `## [pattern:"Notes"]`) (2.10 "Duplicate pattern");
  6. the `MDTLE-H001` message hints when the missing heading exists later in the run:
     `(found later at line N, out of order)` (2.10 step 3b, example I).

  Choices this spec adds for these decisions (rationale next to each rule):
  - (o) code allocation: `MDTLE-S108` (next free syntax code after `MDTLE-S107`, inside the template
    tag sub-range `MDTLE-S100`-`MDTLE-S109`), `MDTLE-H106` (next free heading code after `MDTLE-H105`, inside
    the suppressible categories); `MDTLE-H103` stayed reserved; names
    `heading-optional-min-conflict` and `heading-extra`;
  - (p) `MDTLE-H106` is per RUN (one sequence in one scope: once per level in file scope, once
    per level and parent match or instance in section scope); a level and scope without a
    position has no run and no tail, so headings at a level the template does not describe
    there are free detail (no warning; else every H3 of a document whose template stops at
    H2 would warn);
  - (q) the `MDTLE-H106` anchor is the first LISTED heading (the first tail heading that no
    error names), so a line directive always targets a heading the warning shows;
  - (r) a tail heading inside a stray block whose topmost unlisted heading gets `MDTLE-H102`
    is covered by that error and is not listed (one cause, one finding); which code reports
    a tail heading is decided before suppression;
  - (s) a heading named by a `MDTLE-H001` hint that stays in the tail is still listed by
    `MDTLE-H106` (decision 4 says every extra; `MDTLE-H001` has no anchor, the warning gives a line
    to act on); the hint is message text only, `MDTLE-H001` stays anchorless; `MDTLE-H100` and
    `MDTLE-H005` keep their messages (decision 6 names `MDTLE-H001`); the hint looks only from the
    cursor onward ("later"), so a same-text heading an earlier position took gives none;
  - (t) `MDTLE-S107` on an exact-text later heading has its own message form
    (`matches the same headings as the previous heading`, no fake `[pattern:...]`) and sits
    at the first character of its text; `exist` headings were never compared and broke
    adjacency (void since the tag was dropped);
  - (u) `MDTLE-S108` needs an effective repeat heading and an effective `min` (no `MDTLE-S108` next
    to `MDTLE-S104` or a `MDTLE-S105` for the same tags); `[presence:conditional:...]` with a `min`
    is not `MDTLE-S108` (documentation only, "when the condition holds, at least N"); in a lint
    run the tags apply as written (the `min` decides, `MDTLE-H007`);
  - (v) template errors in a lint run: one `✗ <template> (template)` entry per pair block,
    before the files, with template-line excerpts; listed once under `Failed templates:`;
    not counted as files; no `All files passed!`; kept by `--quiet`; JSON
    `template.status` `fail` with `diagnostics`, no new summary key; the template warnings
    `MDTLE-S100` to `MDTLE-S106` (and `MDTLE-S301` since C14) stay `--verify` output.

  Decisions of the first revision (2026-11-03; recorded in the "Revision 2026-11-03"
  sections of ADR 0011 and ADR 0012):
  1. the `exist` presence tag is dropped (breaking, before the first release): it becomes a
     malformed tag (`MDTLE-S102`, `--verify`) and the heading is treated as required; `MDTLE-H002` is
     retired, reserved, never reused; "any heading at this level" is written
     `[pattern:"{text}"]`, the text before the tag being an author hint (2.6 "Dropped tag");
  2. a template error `MDTLE-S109` heading-child-order-conflict (syntax, not suppressible,
     printed in a lint run with exit 1 and targets still linted, `--verify` FAIL) for a
     deeper direct child before a shallower one under one parent, the only shape where
     `MDTLE-H101` occurs; `MDTLE-H101` stays a target finding (2.7);
  3. the content label of a pattern heading is the matched target text plus the pattern,
     an exact-text heading keeps its template text (2.6 "Content tags");
  4. placeholders: fixed vocabulary with `{name:format:<fmt>}`; `{text}` `human` (default),
     `snakecase`, `camelcase`, `screamcase`, `kebabcase`; `{number}` `decimal` (default,
     signed) and `scientific`; `{int}` (renamed `{digits}` by the second revision);
     `{semver}` and `{date}` as before; new `{char}`; whole-text match; `MDTLE-S104` for an
     unknown placeholder or format (2.10 PLACEHOLDERS);
  5. `[order:ascending|descending]` compares the whole heading text as a string;
     `[order:first:number:...]` and `[order:first:date:...]` order by the first number or
     ISO date in the text; a heading without one in an ordered repeat set is an error that
     recommends a pattern (2.10 "Order");
  6. a regexp pattern tag and its limits are an idea only, no `{regexp}` placeholder (ADR
     0011 revision);
  7. each rule and behaviour of the revision is delivered and tested on its own, the
     templates and fixtures are migrated with it;
  8. ADR 0011 and ADR 0012 stay accepted, with a revision section each.

  Choices this spec adds for the first revision (rationale next to each rule):
  - (x) the dropped tag follows the general malformed rule: `MDTLE-S102`, peeling stops, the
    bracket stays in the heading text, so the heading is a required exact-text heading that
    no target matches (`MDTLE-H001` / `MDTLE-H100` quote the bracket); in frontmatter it is `MDTLE-S102`
    (no region accepts it). Reading of decision 1 "treated as required": required with the
    text as written, not "any text" (an "any text" fallback would keep the dropped
    behaviour alive under a warning);
  - (y) `MDTLE-H002` is in no 4.3 table and has no rule; it is only reserved in 4.2 (while a rule
    was registered for it, its row stayed in 4.3 marked retired, because
    `pnpm run check:rules` needs every registered code in 4.3; rule and row were removed
    together);
  - (z) `MDTLE-S109`: the child list is the `MDTLE-H101` list (section-scope direct children), so an
    H3 before an H2 under an H1 is not reported (the H2 is file scope and `MDTLE-H101` cannot
    fire there); template-only children, children with an invalid pattern and the children
    of a template-only parent are left out; ONE finding per parent, on the first offending
    child, naming the first earlier deeper child; column 1; next free syntax code
    (`MDTLE-S109`, which fills the template tag sub-range); `--verify` section
    `Child headings out of level order:` after the earlier sections (followed by
    `Order tags without repeat:`, (ii) below; a parent with an invalid pattern is reported
    too, decision 1 of the second revision);
  - (aa) order keys: the whole-text form compares UTF-16 code units (the order of 8.4); the
    FIRST NUMBER is the longest NUMERIC TEXT from the first ASCII digit, a `-` joining it
    only at the start or after a character that is not a letter or digit; the FIRST DATE is
    the leftmost real ISO date not glued to other digits, invalid calendar shapes skipped;
    instances without key are left out of the pairs; the "heading without number or date"
    error is its own code `MDTLE-H107` heading-order-key-missing (heading, error, suppressible,
    next free heading code after `MDTLE-H106`; `MDTLE-H103` stayed reserved) and not a second form
    of `MDTLE-H009` (one cause per code, own suppression, and `MDTLE-H009` stays "one per set, pairs
    only"); one per repeat set, at any `n` of 1 or more, anchored on the first keyless
    instance, listing them; its message recommends a pattern with `{number}` or `{date}`;
    `MDTLE-H009` prints the order tag as `{tag}`;
  - (bb) formats: `{int}` keeps no sign; `{number}` `decimal` gains the `-` sign (decision 4
    example `-1.5`); PURELY NUMERIC widens to the NUMERIC TEXT shape (sign, exponent,
    leading zeros); the case formats reuse the 2.3 value patterns (ASCII), so they may be
    digits only (except `camelcase`); `screamcase` is `^[A-Z0-9]+(_[A-Z0-9]+)*$`; `{char}`
    is one code point of the Unicode category Letter; the default names `human` and
    `decimal` may be written and equal no format (also for `MDTLE-S107`); `full` stays the
    default name of `{semver}` and `{date}` only (revised by (hh) below: `{int}` renamed
    `{digits}`, `{number}` leading zeros allowed, the case formats Unicode and never digits
    only);
  - (cc) versions (superseded by decision 2 of the second revision, (gg) below, which adds
    `[order:first:semver:...]`; changelogs may order by version or by date): string order
    and the first number both mis-sort `1.10.0`; the example
    `## Epic A - Title [pattern:"Epic {char} - {text}"] [order:ascending]` gets
    `[repeat-rules:same-level]` in this spec, since an order tag without it has no effect (a
    `MDTLE-S105` reason at first, the template error `MDTLE-S300` since decision 3 of the second
    revision);
  - (dd) content label: `Section '{text}' (pattern "{pattern}")`, and
    `Section '{parent} > {text}' (pattern "{pattern}")` in section scope, the pattern as
    written in the tag;
  - (ee) `MDTLE-S105` loses the reason for pattern tags on an `exist` heading and
    `the pattern has no orderable placeholder` (three pattern reasons remained; two since
    decision 3 of the second revision turns the order-without-repeat reason into `MDTLE-S300`);
  - (ff) the `exist` tag was removed last, once patterns matched, so that every template and
    fixture that used it had a working replacement; the unused `HeadingMatch.textMatch` field
    was removed with it.

  An open question of the first revision (a version-value order form, choice (cc)) is closed
  by decision 2 of the second revision (yes, `[order:first:semver:...]`).

  Decisions of the second revision (2026-11-03; recorded in the "Revision 2026-11-03"
  sections of ADR 0011 and ADR 0012, under their "Notes"):
  1. `MDTLE-S109` also fires for a parent whose own pattern is invalid; such a template reports
     both `MDTLE-S104` and `MDTLE-S109` (2.7);
  2. an order form `[order:first:semver:ascending|descending]`: the FIRST SemVer 2.0.0 value
     of the heading text, compared by SemVer precedence; an instance without one is
     `MDTLE-H107`, as for `number` and `date`; a changelog may order by version or by date
     (2.10 "Order");
  3. an order tag without `[repeat-rules:same-level]` is a TEMPLATE ERROR, same behaviour as
     `MDTLE-S107` to `MDTLE-S109` (lint exit 1 with targets still linted, `--verify` FAIL with its
     own section, not suppressible), no longer a `MDTLE-S105` reason (2.7);
  4. placeholders: `{digits}` replaces `{int}` (breaking, before the first release) with the
     formats `signed`, `hex`, `uid` and `padding:N`; `{number}` (decimal and scientific)
     allows leading zeros and gains `precision:N`; the `{text}` case formats accept Unicode
     letters and never a digits-only text, and `lowercase` and `uppercase` are added;
     `human` stays the default (2.10 PLACEHOLDERS);
  5. a later epic, after the heading patterns, for a table-of-contents tag and a
     heading-numbering tag: design only at that time (historical; now specified and implemented
     in 2.14 and 2.15, section 9 "Later epics").

  Choices this spec adds for the second revision (rationale next to each rule):
  - (gg) the FIRST SEMVER is the longest SEMVER prefix at the leftmost start (an ASCII
    digit with no digit or `.` before it) that no ASCII digit follows; a `v` before it is
    allowed (`v2.0.0` gives 2.0.0); build metadata is ignored by precedence, so two
    instances that differ only by build are equal keys and pass; `{kind}` of `MDTLE-H107` is
    the keyword `semver` and `{placeholder}` the text `{semver}`; `semver` is the lexer
    keyword of the field formats too, so the order form adds no keyword for it;
    `[order:first:version:...]` stays malformed;
  - (hh) placeholder formats: the argument grammar is one more `:` part,
    `{name:format:<fmt>:<arg>}`, `arg` a number of 1 or more without leading zero; only
    `padding` and `precision` take one and both need it; three `MDTLE-S104` reasons
    (`needs an argument`, `bad argument`, `takes no argument`), checked after the name, the
    shape and the format; `{date:format:year:month}`, a malformed placeholder before, is now
    the reason `takes no argument`; the default of `{digits}` has no name (as `{char}`, it
    cannot be written), so `{digits:format:decimal}` is an unknown format; `signed` keeps
    the no-leading-zero rule and accepts `+` and `-`; `hex` is case-insensitive, no `0x`,
    leading zeros allowed; `uid` is ASCII letters and digits with at least one of each (a
    letter-only word is `{text}`, a digits-only one `{digits}`); `padding:N` is exactly `N`
    ASCII digits, no sign; `precision:N` is a signed decimal with exactly `N` decimals and no
    exponent; the case formats use Unicode general categories (word sets `Ll`, `Lm`, `Lo`
    and ASCII digits for the lower styles, `Lu`, `Lm`, `Lo` and ASCII digits for
    `screamcase`; caseless letters fit every style), need at least one letter, and exclude
    titlecase `Lt`; `lowercase` and `uppercase` allow any non-letter character (spaces,
    digits, punctuation) and need one letter; the field case styles of 2.3 stay ASCII;
    `MDTLE-S107` compares the argument as written;
  - (ii) code allocation: `MDTLE-S300` heading-order-without-repeat. The template tag sub-range
    `MDTLE-S100`-`MDTLE-S109` is full and `MDTLE-S200`-`MDTLE-S299` belongs to the directive warnings (`MDTLE-S206` to
    `MDTLE-S299` kept free for them), so the next free code of the `syntax` category is `MDTLE-S300`,
    which opens a second template tag sub-range `MDTLE-S300`-`MDTLE-S399` (4.2). Not a heading code
    (`MDTLE-H`): every template-phase diagnostic is `syntax` (category, rule file
    `src/rules/syntax.ts`) and every code of the categories P, T, N, F, B, I, H and C is suppressible (DIR6), which a
    template error must not be. `MDTLE-H103` was still reserved then and `MDTLE-H002` stays
    retired. Trigger: an effective order tag on a
    pattern heading (valid pattern, not template-only) without a repeat tag of any of the
    three kinds (the `min` and `max` forms make a repeat heading too, 2.10); a heading
    without pattern keeps the `MDTLE-S105` reason `the heading has no [pattern:...]`, a
    template-only heading its `MDTLE-S105`, an invalid pattern its `MDTLE-S104` (one cause, one
    finding, as `MDTLE-S108` (u)); position at the `[` of the order tag; `--verify` section
    `Order tags without repeat:` last; in a lint run the order tag has no effect (one
    position takes one heading);
  - (jj) `MDTLE-S109` for an invalid-pattern parent reads the same child list as for any parent
    (a child with an invalid pattern stays out of it, it is not a position);
  - (kk) the second revision adds the code `MDTLE-S300`, so the 4.3 table holds 84 codes (the
    count `tests/consistency/rules.test.ts` pins); the later epic of decision 5 gets no code.

## 11. Behaviour notes and changes beyond D01 to D18

In this section "before" means the behaviour of the earlier linter that md-template-lint
replaces. [ADR 0014](adr/0014-legacy-behaviour-catalogue.md) is the catalogue of these entries.

### 11.1 Kept quirks

Kept on purpose, so results stay the same as before (change only with a new decision):

- Q01: an unknown type hint becomes the type name and is never validated (3.2).
- Q02: list text in messages (`{pylist}`) uses the bracket form of 3.4: quotes and escapes
  follow that form. Accepted deviation, same entry: before, `[format:constant:...]` and
  `[value:filename]` compared against the text form of the value (the bracket form for a
  list or mapping). For a list or mapping md-template-lint never matches. A non-empty list
  always has a `]` in its text, which a constant cannot contain (a file stem can, so
  `[value:filename]` could match a list such as `['a']` against a stem `['a']` before;
  accepted, same class as the mapping case), and an empty list is "empty" (skipped), so
  lists behave the same. A mapping could match before only when the constant is its bracket
  text (an empty mapping `{}` equals a constant `{}`); md-template-lint reports it as a
  mismatch. This case is accepted as not worth reproducing.
- Q03: retired. It kept the `exist` presence mode of the earlier linter (undocumented in its
  docstring, which said "substring"; the code matched by heading LEVEL). The mode is dropped
  and `MDTLE-H002` retired (2.6 "Dropped tag", the `exist` note of C10).
- Q04: `[format:constant:...]` and `[presence:conditional:...]` text cannot contain `]`.
- Q05: headings inside multi-line HTML comments count. (This entry used to keep the rule
  "heading order uses the first matching target heading" too; the positional match of 2.10,
  ADR 0012, replaced it.)
- Q06: a duplicate frontmatter key silently keeps the last value.
- Q07: unknown and malformed template tags show in `--verify` only.
- Q08: a tag in a comment on a list item is read but not used.

### 11.2 Changes beyond D01 to D18

Behaviour that differs from before and is not one of the numbered defects.

- C01: a target file argument that does not exist. Before, the whole run aborted with
  `Error: target not found` and exit 1 at the first missing file, before linting any file.
  md-template-lint reports `MDTLE-E102` for that file, still lints the others, and exits 2 at
  the end (7.2, 7.5).
- C02: a broken template. The earlier wrapper script printed an extra line
  `(skipping remaining N target file(s) for this template)` after `TEMPLATE ERROR`.
  md-template-lint does not print it: the files of that pair are never attempted, and the
  `TEMPLATE ERROR` line plus the `Broken templates:` list say it (8.2).
- C03: the empty-set note. Before, the note was `No files matching pattern '<p>' in <dir>`.
  md-template-lint prints `no files matched pair '{name}' in root '{root}'` as `MDTLE-E103`,
  because a pair now has several globs and a root, not one pattern and one directory (7.4).
- C04: a template path that exists but is not a regular file (for example a directory).
  Before, it passed the exists check, then failed the parse: "broken template", exit 1.
  md-template-lint reports `MDTLE-E101`, a run error that skips only the pairs using that
  template, and exits 2 (4.3, 6.6, 7.3).
- C05: a known, well-formed tag in the wrong region (a heading-only tag in a frontmatter
  comment, or the reverse). Before, it was ignored silently. md-template-lint reports
  `MDTLE-S103`, a warning with line and column, shown by `--verify` only (2.7).
- C07: reporting additions. `pretty` and `plain` text renderings (8.2); the diagnostic
  `heading` member for heading and content findings, no `field` member (8.1); config errors
  carry file, line, column and key (`(file:line:col)` suffix in text); a duplicate YAML key in
  the config is `MDTLE-E002`, YAML anchors and aliases in the config are a type error; URL probe
  reasons also include `invalid URL`, `url budget exceeded` and `request failed`; MDTLE-S004 detail
  is path free (`file is not valid UTF-8` or `cannot read file (CODE)`).
- C06: accepted Unicode deviations from the earlier linter (JavaScript regex and string
  semantics differ from its runtime). Each is a known, small difference, kept until a real
  case shows up:
  - Digits: JS `\d` and the lexer `T_NUMBER` match ASCII digits only. The earlier linter's
    `\d` matched every Unicode decimal digit (class Nd). Affects int, float, date patterns,
    range/count/min-lines numbers.
  - Whitespace: type checks, io paths and the frontmatter loader strip with JS `trim()`,
    except the type `date`, which uses the Unicode space set (`stripUnicodeSpace` in
    `src/engine/values.ts`). The shape predicates of 2.9 do not strip. The range, order, url,
    path-alias and content rules strip with the Unicode space set. That set is the contract;
    it differs from the JS `trim()` set for U+001C to U+001F, U+0085 (in the set, not
    trimmed by JS) and U+FEFF (trimmed by JS, not in the set).
  - URLs: the syntactic URL check follows the URL split rules of the earlier linter but does
    not validate IPv6 bracket literals, does not strip leading C0 control characters and
    does not apply the NFKC netloc check.
  - Numbers: an integer bound above 2^53 compares as a JS number. In `range` the printed bound
    stays exact through BigInt; in `count` it is parsed with `parseInt` and prints inexactly.
  - Filename stem: a target path that ends with a separator has an empty stem, while the
    earlier linter gave the last directory name (`dir` for `dir/`) (`[filename:case]`,
    `[value:filename]`).
- C08: disable directives in target files (4.4, AS9 to AS13). Before, there was no
  suppression: every comment of a target was inert prose. md-template-lint reads
  `md-template-lint` comments in the target (HTML in the body, YAML in the frontmatter) with
  six verbs (`disable-file` the only one for findings without a line, DIR7), drops the
  covered diagnostics (4.1 step 8), reports directive mistakes as `MDTLE-S200` to `MDTLE-S205` (4.1
  step 7), and counts suppressions (`Suppressed:`, `summary.suppressed`, 8.2, 8.5).
  Compatibility: a target without such a comment gives the same diagnostics as before (the
  reference corpus of ADR 0014 has none); JSON gains only the always present
  `summary.suppressed` key. Rationale: users need a local, reviewable escape hatch for one
  known exception without loosening the shared template.
- C09: source excerpt (8.1 to 8.3, 8.5, AS14). Before, only the message was printed.
  md-template-lint quotes the offending source line under each diagnostic that has one,
  with a caret when a column is known, in `pretty` and `plain`, and adds the optional string
  `sourceLine` next to `line` in JSON and verify JSON. Messages, codes, counts, exit codes,
  ordering and `schemaVersion` (1) are unchanged, except that the escaped set of `cleanText`
  grows by the invisible format characters of EX3 (U+00AD, zero-width, tag characters and
  the like), which now show as escapes in every echoed value. Text output of a file with
  findings gains rows (a normalizer that drops the excerpt rows compares equal to the
  earlier layout; rows start with a line number and `|`). Rationale: the user finds the line
  without opening the file.
- C10: all heading levels (2.6, 2.7, 4.3, DIR5, DIR6, AS15, ADR 0009). BREAKING, released as
  the breaking release 0.2.0, no compatibility flag. Before, only H1 and H2 were read as
  sections, a template heading matched by text at either of those two levels (only `exist`
  compared the level) and H3 to H6 were ignored (old behaviour, removed). md-template-lint
  reads and checks every level: an untagged H3 to H6 template heading is required; every
  level matches exactly (same level and text); H3 to H6 headings with a template parent
  match inside the parent's target section (`MDTLE-H100`, `MDTLE-H101`); the opt-in
  `[content:subheadings:disallow]` forbids unlisted headings in a subtree (`MDTLE-H102`); tags on
  H3 to H6 template lines give `MDTLE-S101` to `MDTLE-S103`; a tag without effect gives `MDTLE-S105`.
  Compatibility: a template with only H1 and H2 headings and no new tag gives the same
  findings as before, except where a target relied on the H1/H2 cross match (then `MDTLE-H001`
  or no `MDTLE-H003`, 2.6) and except the positional changes and `MDTLE-H106` warnings of the note
  below. Migration: [ADR 0014](adr/0014-legacy-behaviour-catalogue.md). Rationale: headings
  are checked "always on, in all levels"; a changelog needs H3 groups inside each release.
  BREAKING-CHANGE NOTE (positional match, ADR 0012): the C10 match "the first target heading
  in scope with the same level and text" is replaced by the positional run of 2.10 for
  every heading, exact text included. Effects on targets that passed before: an extra
  heading BEFORE or BETWEEN template headings of one level and scope now shifts the run (the
  next template heading is missing, `MDTLE-H001` / `MDTLE-H100`); a swapped same-level pair gives
  `MDTLE-H001` instead of `MDTLE-H004` / `MDTLE-H101`; a duplicate of a template heading is an extra (no
  longer the first one wins wherever it is); the content of an `exist` heading was read
  from the heading at its position (until the tag was dropped, note below).
  Extras after the last template heading of a level stay allowed. Codes and messages are
  unchanged, except two additions (AS17): every extra in the tail of a run gives the
  WARNING `MDTLE-H106` (exit code unchanged, suppressible), and the `MDTLE-H001` message of a
  swapped pair gains `(found later at line N, out of order)`. Migration:
  [ADR 0014](adr/0014-legacy-behaviour-catalogue.md) section "Headings are matched by
  position", released with the breaking release 0.2.0.
  BREAKING-CHANGE NOTE (the `exist` tag, AS17; same release as the notes above):
  `[presence:exist]` is REMOVED.
  It is now a malformed tag (`MDTLE-S102` in `--verify`); the bracket stays in the heading
  text, so the heading is an ordinary required heading that no target matches and every
  lint run reports it missing (`MDTLE-H001` / `MDTLE-H100`). `MDTLE-H002` heading-level-missing is
  RETIRED: reserved, never reused, its behaviour removed; the second message form of
  `MDTLE-H100` is gone. Migration: `## Context [presence:exist]` becomes
  `## Context [pattern:"{text}"]` (any non-numeric text at that level; the text before the
  tag is an author hint), or a tighter pattern (`# ADR - Title [pattern:"ADR - {text}"]`,
  `### 0.0.0 [pattern:"{semver}"]`), or a plain heading when the text is fixed
  (`## Changes` with a `<!-- [content:table] -->` comment before its table); a purely numeric heading needs `{digits}` (or one of its
  formats, `padding:N` for `007`), `{number}` or a `{date}` format.
  [ADR 0014](adr/0014-legacy-behaviour-catalogue.md) section "The `exist` presence tag is
  removed".
- C11: field formats (2.3, 2.7, 2.9, 3.4, 4.1, 4.3, DIR5, DIR6, 8.3, AS16, ADR 0010). Not
  breaking, minor release. Before, there was one project-wide date parsing (the four shapes
  of 3.3) and no version check. md-template-lint adds `[format:semver]`, `[format:date]` and
  their `elements:` forms (`MDTLE-F006` to `MDTLE-F009`, field step `shape`, last) and the template
  warning `MDTLE-S106` for a date field without format. Compatibility: a template without the
  new tags gives the same findings as before on every target; only `--verify` of a template
  with a `date` or `list-of-date` field gains `MDTLE-S106` warnings (exit code unchanged).
  Rationale: changelogs and dated documents need one exact shape (`YYYY-MM-DD`) and real
  versions, and the template should state which date shape it means.
- C12: heading patterns, repeat rules and order (2, 2.6, 2.7, 2.10, 4.1, 4.2, 4.3, DIR5,
  DIR6, DIR7, 7.3, 7.5, 8.1, 8.2, 8.3, 8.4, 8.5, AS17, ADR 0011, ADR 0012). The tags
  themselves are additive; the positional match under them is breaking (C10 note), so they
  ship in the breaking release 0.2.0. Before, there was no way to match a heading whose
  text varies: a release heading had to be written with its exact text or left unchecked.
  md-template-lint adds `[pattern:"..."]`, `[repeat-rules:same-level]` (with `min` and `max`
  forms), `[order:ascending]` / `[order:descending]` and `[content:subheadings:no-extra]` on
  headings (`MDTLE-H005` to `MDTLE-H009`, `MDTLE-H104`, `MDTLE-H105`), the extra warning `MDTLE-H106`, the
  template warning `MDTLE-S104` and the template errors `MDTLE-S107` (pattern headings and
  exact-text headings) and `MDTLE-S108`; both template errors fail `--verify` and a lint run
  (printed on the template file, exit 1, targets still linted); `[order:ascending]` on a
  heading, a misplaced tag (`MDTLE-S103`) before, becomes the order tag.
  Compatibility: after the positional change (C10 note), a template without the new tags
  gives the same errors on every target, plus `MDTLE-H106` warnings for extras and the `MDTLE-H001`
  hint; a template with two adjacent identical exact-text headings now fails with
  `MDTLE-S107`. Rationale: a changelog repeats one heading shape per release, newest first, and
  the template should say so.
  First revision (AS17, revision sections of ADR 0011 and ADR 0012): placeholder formats
  (`{text}` case formats, `{number}` `scientific` and a signed `decimal`) and the new
  placeholder `{char}`; `[order:ascending]` / `[order:descending]` compare the whole
  heading text, and `[order:first:number:...]` / `[order:first:date:...]` order by the
  first number or date of the text (`MDTLE-H107` heading-order-key-missing for an instance
  without one); the content label of a pattern heading names the pattern; the template
  error `MDTLE-S109` heading-child-order-conflict; the `exist` presence tag dropped and `MDTLE-H002`
  retired (C10 note). A template with a deeper child before a shallower one under one
  parent, valid before, now fails with `MDTLE-S109`.
  Second revision (AS17, revision sections of ADR 0011 and ADR 0012; same release): `MDTLE-S109`
  also for a parent with an invalid pattern; the order forms `[order:first:semver:...]`; an
  order tag on a pattern heading without repeat tag is the template error `MDTLE-S300`
  heading-order-without-repeat (it was a `MDTLE-S105` warning), so such a template, which passed
  lint runs before, now fails them; `{int}` is renamed `{digits}` (BREAKING: `{int}` is now
  an unknown placeholder, `MDTLE-S104`, and the heading is no longer checked until the template
  is migrated) with the formats `signed`, `hex`, `uid` and `padding:N`; `{number}` accepts
  leading zeros and gains `precision:N`; the `{text}` case formats accept Unicode letters
  and reject digits-only values (a template that relied on `2026` being `snakecase` must use
  `{digits}`), and `lowercase` and `uppercase` are new.
- C13: unique heading names (2.11, 4.2, 4.3, ADR 0013). Implemented. Before, there was no
  name check: two headings with one text were allowed everywhere. md-template-lint adds the
  opt-in tag `[unique-headings-names]`, template-wide (a frontmatter comment line) or per
  heading (its subtree), and the error `MDTLE-H103` heading-unique-names on each later
  duplicate (case-insensitive, any level). The bracket is a known tag (grammar and tag
  parsing). Compatibility: a template without the tag gives the same findings on every
  target. Not breaking, minor release.
- C14: optional frontmatter (2.12, 1.1, 1.2, 4.1, 4.3, ADR 0015). Implemented. Before, every
  target needed a frontmatter block (`MDTLE-S001`) and `README.md` or `TODO.md` files could not
  be linted. md-template-lint adds the opt-in template tag `[frontmatter:optional]`, a
  standalone comment line in the template frontmatter: a target without a frontmatter block
  then gets no `MDTLE-S001` and no field rule, while the filename, heading, content rules and body
  directives still run. A target with a block is checked as before; an unclosed `---` stays
  `MDTLE-S001`. The warning `MDTLE-S301` frontmatter-tag-conflict reports a copy of the tag that has
  no effect. Compatibility: a template without the tag gives the same findings on every
  target. Not breaking, minor release.
- C15: TOC tag (2.14, 2.7, 4.1, 4.2, 6.3, 7.1, 8.2, 8.3, 8.5, ADR 0018). IMPLEMENTED (specified
  by phase T1; code in phases T2 to T5, U2). Before, nothing checked a table of contents.
  md-template-lint adds the opt-in heading tag `[toc]` (with `[toc:depth:N]` and
  `[toc:from:N]`): the first list after the matched heading is checked against the headings of
  the file, in the format of Markdown All in One 3.6.3, with the errors `MDTLE-H300` to `MDTLE-H307`;
  the new flag `--fix-toc` rewrites that list; the new `toc:` block of `md-template-lint.yml`
  holds its settings. Revision (owner decision 2026-11-11, phase U1 docs, U2 code): the heading
  tag `[toc:omit]` leaves the target heading it matches out of every TOC of the file (with the
  new lexer keyword `OMIT`, the AST form `omit` and the `MDTLE-S102`, `MDTLE-S103`, `MDTLE-S105` cases of
  the other forms), and the omit comments `<!-- omit in toc -->` and `<!-- omit from toc -->`
  act only alone on the line directly before the heading; the trailing form no longer omits
  (a narrower rule than the extension's; the trailing comment stays in the raw content of the
  heading, which is listed like any other). Compatibility: a template without the tag gives the same findings on
  every target; a template that already writes `[toc]` (an unknown or malformed tag today)
  activates the rule. Not breaking, minor release.
- C16: heading numbering (2.15, 2.11, 2.7, 2.14, 4.1, 4.2, 4.3, 7.5, 8.3, 8.5, DIR5, DIR6,
  ADR 0019, ADR 0013 addendum). IMPLEMENTED (specified by phase N1, docs only; code in phases N2 to N5).
  Before, nothing checked heading numbers. md-template-lint adds the opt-in template-wide tag
  `# [numbering:decimal]` (a standalone frontmatter comment line, with the optional `:dot` or
  `:nodot` and `:from:N`, default `from:2`): the target headings from level `from` must carry
  decimal numbers by nesting depth, and the six errors `MDTLE-H108` to `MDTLE-H203` (missing,
  malformed, depth, parent, sequence, form) report a wrong one, one cause per heading, with a
  resync on the written number so that one deleted section gives one finding. The matcher is
  unchanged: the template carries the numbers and matches on exact text, and the numbers
  written in the template are checked by the same rules as the template error `MDTLE-H204`
  (printed on the template file, exit 1, not suppressible). Numbering is report-only: no
  `--fix-numbering`. The new option `[unique-headings-names:compare-numbering]` (heading
  suffix and frontmatter line) makes `MDTLE-H103` compare the text without its decimal number
  prefix; the default is unchanged. `--verify` gains the line `Numbering:`, the JSON member
  `numbering` and the `compare-numbering` token; `schemaVersion` stays 1. Compatibility: a
  template without the tags gives the same findings on every target, and the verify JSON
  gains the member `numbering` (`null`); a template that already writes `[numbering:...]`
  (a malformed or unknown tag today) activates the rule. Not breaking, minor release.
- C17: heading numbering follow-up (2.15, 2.11, 2.7, 8.3, 8.5, ADR 0019). Specified by phase
  F1 (docs only); implemented by grammar F2, engine F3, rules and `--verify` F4. Before, a numbering
  line could not change the first number of a run, could not exempt a heading, and some
  corner cases were gaps. The numbering line gains the part `:start:N` (N 0 to 99, default 1;
  a number part `0` is valid only with `start:0`), the heading tag `[numbering:skip]` leaves a
  matched heading and its subtree out of both numbering walks (no slot, no finding), the
  messages `MDTLE-H108` and `MDTLE-H109` gain four hints, and the decisions m3, m5, m6, `{number}` and
  the pattern gap are written down. The printed tag omits `from:2` and `start:1`. Compatibility:
  a template without `start` and `skip` gives the same findings on every target, except that
  a heading whose text has one of the four hinted shapes gets the hint at the end of its
  `MDTLE-H108` or `MDTLE-H109` message (the codes, the counts and the exit status do not change). Not
  breaking, minor release.
