/**
 * Hand-maintained prose notes rendered in docs/syntax-reference.md next to generated tables.
 * Exported FIX_NOTES and TAG_NOTES; missing entries render as em dash.
 * Enforced by pnpm run check:rules: any missing or orphan FIX_NOTES/TAG_NOTES entry fails (see tests/consistency/syntax-reference.ts).
 * Related: docs/guides/adding-a-rule.md, docs/guides/adding-a-tag.md.
 */

/** Description and example of one tag family. */
export interface TagNote {
  readonly description: string;
  readonly example: string;
}

/** Tag family notes, keyed by `<region>:<family>`, e.g. `frontmatter:presence`. */
export const TAG_NOTES: Readonly<Record<string, TagNote>> = {
  "frontmatter:count": {
    description: "Bounds the length of a list value.",
    example: "`tags: [a] # [count:min:1] [count:max:5]`",
  },
  "frontmatter:filename": {
    description: "Template-wide file name case; a standalone comment line, binds to no key, read from the template only.",
    example: "`# [filename:case:kebab-case]`",
  },
  "frontmatter:frontmatter": {
    description: "Standalone comment line: a target may omit its frontmatter block; field rules are then skipped, heading and content rules still run.",
    example: "`# [frontmatter:optional]`",
  },
  "frontmatter:format": {
    description: "Shape of a value: constant, case style, semver, ISO date, URL scheme allow-list; `elements:` checks each list item.",
    example: "`slug: x # [format:kebab-case]`",
  },
  "frontmatter:io": {
    description: "Opt-in existence or reachability check of a path or URL value; findings are warnings.",
    example: "`home: https://example.org # [io:exists]`",
  },
  "frontmatter:numbering": {
    description:
      "Standalone comment line: template-wide decimal heading numbering from level `from` (one digit, default 2); optional `dot` or `nodot` form; optional `start:N` (0 to 99, default 1) is the last part of the first heading of every sibling run, and the part 0 is valid only with `start:0`. Binds to no key; the first line wins.",
    example: "`# [numbering:decimal:dot:from:2:start:0]`",
  },
  "frontmatter:order": {
    description: "A list of dates must be in ascending order.",
    example: "`milestones: [2026-01] # [order:ascending]`",
  },
  "frontmatter:presence": {
    description: "Required (default), optional, or conditional (documentation only, behaves like optional).",
    example: "`owner: x # [presence:optional]`",
  },
  "frontmatter:range": {
    description: "Bounds a numeric value, or each numeric item of a list.",
    example: "`rating: 3 # [int] [range:min:1] [range:max:5]`",
  },
  "frontmatter:unique-headings-names": {
    description: "Standalone comment line: no two target headings may share a name (case folded, any level).",
    example: "`# [unique-headings-names]`",
  },
  "frontmatter:value": {
    description: "The value must equal the target file name without its extension.",
    example: "`id: x # [value:filename]`",
  },
  "comment:content": {
    description:
      "Next-block tag, the whole content of a body comment: the next block of the template (blank lines and other comments are skipped) must be a table or a list, and the matched target section must hold one outside fences. A comment with no block after it is `MTL-C0101`, one before a block of another kind is `MTL-C0102`.",
    example: "`<!-- [content:table] -->`",
  },
  "heading:content": {
    description: "Section body rules (non-empty, line bounds) and sub-heading rules (disallow, no-extra). `table` and `list` are comment tags, see the `comment` rows.",
    example: "`## Overview [content:non-empty] [content:min-lines:3]`",
  },
  "heading:numbering": {
    description: "Leaves the matched target heading and its sub-headings out of the heading numbering check of a template with a `[numbering:decimal]` line: they take no number slot. Takes no argument.",
    example: "`## Appendix [numbering:skip]`",
  },
  "heading:order": {
    description: "Order of the repeats of one pattern heading, by whole text or by first number, date or semver; needs a repeat tag.",
    example: '`## Step {digits} [pattern:"Step {digits}"] [repeat-rules:same-level] [order:first:number:ascending]`',
  },
  "heading:pattern": {
    description: 'Heading text is a pattern with literal text and placeholders `{text}`, `{number}`, `{digits}`, `{semver}`, `{date}`, `{char}`; escape quotes as `\\"`.',
    example: '`## 1.2.0 [pattern:"{semver}"]`',
  },
  "heading:presence": {
    description: "Required (default), optional, conditional (documentation only), or template-only (guidance that must not appear in the target).",
    example: "`## Notes [presence:optional]`",
  },
  "heading:repeat-rules": {
    description: "Pattern heading may repeat as one consecutive run; optional explicit minimum or maximum (N is 1 or more).",
    example: '`## Release [pattern:"{semver}"] [repeat-rules:same-level:max:5]`',
  },
  "heading:toc": {
    description: "Marks the heading whose section holds a table of contents; `from:N` and `depth:N` (one digit, 1 to 6) set the first and last listed level; `omit` leaves the matched target heading out of every TOC of the file.",
    example: "`## Summary [toc:from:2] [toc:depth:3]`",
  },
  "heading:unique-headings-names": {
    description: "No two target headings inside the matched section (heading included) may share a name.",
    example: "`## Changes [unique-headings-names]`",
  },
};

/**
 * Notes of one tag form that gets its own row description and example instead of the family note,
 * keyed by `<region>:<form>` as the generator writes the form (e.g. `frontmatter:[unique-headings-names:compare-numbering]`).
 * Optional: a form without an entry shares the family note in TAG_NOTES.
 */
export const TAG_FORM_NOTES: Readonly<Record<string, TagNote>> = {
  "frontmatter:[unique-headings-names:compare-numbering]": {
    description: "Standalone comment line: as the plain form, but the headings are compared without their decimal number prefix, so `1. Notes` and `2. Notes` are duplicates.",
    example: "`# [unique-headings-names:compare-numbering]`",
  },
  "heading:[unique-headings-names:compare-numbering]": {
    description: "As the plain form, but the headings of the matched section are compared without their decimal number prefix.",
    example: "`## Changes [unique-headings-names:compare-numbering]`",
  },
};

/**
 * One pass fixture (a template) per tag family, keyed like TAG_NOTES, as a path from the repository root.
 * The generator checks that the file exists, is a `pass-` case and holds the family tag in its region.
 */
export const TAG_FIXTURES: Readonly<Record<string, string>> = {
  "comment:content": "tests/fixtures/pairs/MTL-C0101/pass-tag-comment-before-its-block/template.md",
  "frontmatter:count": "tests/fixtures/pairs/MTL-B0001/pass-lengths-meet-minimum-and-other-values-stay-silent/template.md",
  "frontmatter:filename": "tests/fixtures/pairs/MTL-N0001/pass-stem-matches-template-case-and-inert-tags-stay-silent/template.md",
  "frontmatter:frontmatter": "tests/fixtures/optional-frontmatter/pass-target-without-frontmatter/template.md",
  "frontmatter:format": "tests/fixtures/pairs/MTL-F0001/pass-value-equals-constant/template.md",
  "frontmatter:io": "tests/fixtures/pairs/MTL-I0004/pass-existing-paths-or-not-checked/template.md",
  "frontmatter:numbering": "tests/fixtures/templates/MTL-S0102/pass-numbering-standalone-line.md",
  "frontmatter:order": "tests/fixtures/pairs/MTL-B0007/pass-dates-ascending-and-other-values-stay-silent/template.md",
  "frontmatter:presence": "tests/fixtures/pairs/MTL-P0001/pass-all-required-present/template.md",
  "frontmatter:range": "tests/fixtures/pairs/MTL-B0003/pass-values-at-or-above-minimum-and-other-values-stay-silent/template.md",
  "frontmatter:unique-headings-names": "tests/fixtures/pairs/MTL-H0103/pass-differs-after-folding/template.md",
  "frontmatter:value": "tests/fixtures/pairs/MTL-N0002/pass-value-equals-file-stem/template.md",
  "heading:content": "tests/fixtures/pairs/MTL-C0001/pass-section-has-text/template.md",
  "heading:numbering": "tests/fixtures/templates/MTL-S0101/pass-numbering-skip-forms.md",
  "heading:order": "tests/fixtures/pairs/MTL-H0009/pass-owner-example-j-epic-a-before-epic-b/template.md",
  "heading:pattern": "tests/fixtures/pairs/MTL-H0005/pass-pattern-headings-match-in-both-scopes/template.md",
  "heading:presence": "tests/fixtures/pairs/MTL-H0001/pass-required-heading-present/template.md",
  "heading:repeat-rules": "tests/fixtures/pairs/MTL-H0007/pass-count-above-minimum/template.md",
  "heading:toc": "tests/fixtures/templates/MTL-S0101/pass-toc-forms.md",
  "heading:unique-headings-names": "tests/fixtures/pairs/MTL-H0103/pass-repeat-instances-each-their-own-region/template.md",
};

/** Typical fix of an error code, keyed by code, e.g. `MTL-P0001`. */
export const FIX_NOTES: Readonly<Record<string, string>> = {
  "MTL-S0001": "Add a `---` ... `---` YAML block at the top of the file.",
  "MTL-S0002": "Fix the YAML syntax named in the message.",
  "MTL-S0003": "Make the frontmatter a mapping of `key: value` pairs.",
  "MTL-S0004": "Check the file exists, is readable and is UTF-8.",
  "MTL-S0100": "Fix the tag spelling or remove it.",
  "MTL-S0101": "Fix the heading tag spelling or remove it.",
  "MTL-S0102": "Correct the tag argument to a valid form.",
  "MTL-S0103": "Move the tag to the other region (frontmatter comment or heading).",
  "MTL-S0104": "Fix the pattern: known placeholder, valid format, no adjacent placeholders.",
  "MTL-S0105": "Remove the tag, or fix the reason it names: drop `[presence:template-only]`, or add a `[pattern:...]`.",
  "MTL-S0106": "Add `[format:date]` or `[format:elements:date]` to the field.",
  "MTL-S0107": "Change or remove one of two adjacent headings with the same pattern.",
  "MTL-S0108": "Drop `[presence:optional]` or the `min` repeat tag.",
  "MTL-S0109": "Reorder or re-level child headings so no heading follows a deeper one.",
  "MTL-S0200": "Use a valid verb and at least one rule code in the directive.",
  "MTL-S0201": "Use a real `MTL-CTTRR` code from the table.",
  "MTL-S0202": "Name only suppressible codes (categories P, T, N, F, B, I, H, C; not `MTL-H0204`).",
  "MTL-S0203": "Add the matching `disable` or `begin disable`, or remove the `end disable`.",
  "MTL-S0204": "Add `end disable` for the code, or use `disable`.",
  "MTL-S0205": "Remove the redundant directive.",
  "MTL-S0300": "Add a `[repeat-rules:...]` tag or remove the `[order:...]` tag.",
  "MTL-S0301": "Keep one `# [frontmatter:optional]` alone on its own comment line; remove the others.",
  "MTL-S0401": "Fix the tag spelling in the comment, or remove the comment.",
  "MTL-S0402": "Correct the comment tag to `[content:table]` or `[content:list]`.",
  "MTL-N0001": "Rename the file to the required case.",
  "MTL-N0002": "Set the field to the file name without its extension.",
  "MTL-P0001": "Fill the field, or tag it `[presence:optional]` in the template.",
  "MTL-P0002": "Remove the key, or add it to the template.",
  "MTL-F0001": "Set the value to the constant.",
  "MTL-F0002": "Rewrite the value in the required case.",
  "MTL-F0003": "Rewrite the listed items in the required case.",
  "MTL-F0004": "Use a URL with an allowed scheme.",
  "MTL-F0005": "Use only allowed schemes in the listed URLs.",
  "MTL-F0006": "Use a semver value such as `1.2.0` (no `v` prefix).",
  "MTL-F0007": "Use a real `YYYY-MM-DD` date.",
  "MTL-F0008": "Make every listed item a semver.",
  "MTL-F0009": "Make every listed item a real `YYYY-MM-DD` date.",
  "MTL-B0001": "Add items to the list.",
  "MTL-B0002": "Remove items from the list.",
  "MTL-B0003": "Raise the value to the minimum or more.",
  "MTL-B0004": "Lower the value to the maximum or less.",
  "MTL-B0005": "Raise the listed items to the minimum or more.",
  "MTL-B0006": "Lower the listed items to the maximum or less.",
  "MTL-B0007": "Sort the dates in ascending order.",
  "MTL-T0001": "Use a plain string value.",
  "MTL-T0002": "Use a YAML list.",
  "MTL-T0003": "Use a nested mapping.",
  "MTL-T0004": "Use a real date: `YYYY-MM-DD`, `YYYY-MM`, `YYYY`, `DD/MM/YYYY` or `present`.",
  "MTL-T0005": "Use a URL of the form `scheme://host/...`.",
  "MTL-T0006": "Use a valid path.",
  "MTL-T0007": "Use an alias path of the form `@name/rest`.",
  "MTL-T0008": "Use an integer without decimals.",
  "MTL-T0009": "Use a valid number.",
  "MTL-T0100": "Use `true` or `false`.",
  "MTL-T0101": "Use a YAML list of plain strings.",
  "MTL-T0102": "Use a YAML list of integers.",
  "MTL-T0103": "Use a YAML list of real dates.",
  "MTL-T0104": "Use a YAML list of paths.",
  "MTL-T0105": "Use a YAML list of URLs.",
  "MTL-T0106": "Use a YAML list of `@name/rest` aliases.",
  "MTL-T0107": "Pick one of the allowed options.",
  "MTL-H0001": "Add the heading at the template position, same level and text.",
  "MTL-H0003": "Remove the template-only heading from the target.",
  "MTL-H0004": "Reorder the headings as in the template.",
  "MTL-H0005": "Add a heading that matches the pattern.",
  "MTL-H0006": "Rewrite the heading to match the pattern.",
  "MTL-H0007": "Add headings until the minimum is met.",
  "MTL-H0008": "Remove headings above the maximum.",
  "MTL-H0009": "Reorder the repeated headings as the order tag says.",
  "MTL-H0100": "Add the heading inside the parent section.",
  "MTL-H0101": "Reorder the child headings as in the template.",
  "MTL-H0102": "Remove the heading, or add it to the template.",
  "MTL-H0103": "Rename the later duplicate heading.",
  "MTL-H0104": "Move the stray heading into the run, or fix its text.",
  "MTL-H0105": "Remove the heading, or declare it in the template.",
  "MTL-H0106": "Remove the extra headings, or add them to the template.",
  "MTL-H0107": "Add the number, date or semver the order tag reads to each heading.",
  "MTL-H0108": "Write the decimal number before the heading text, as `1. Setup` or `1.2 Install`, or disable the line.",
  "MTL-H0109": "Write the number as digits and dots, then a space, then the text: `1. Setup`, `1.2 Install`.",
  "MTL-H0200": "Write as many number parts as the heading has numbered ancestors plus one: `1.2` under `1.`, not `1.2.3`.",
  "MTL-H0201": "Start the number with the number of the parent heading: `2.1` under `2. Usage`.",
  "MTL-H0202": "Number the heading one after its previous sibling (`1` for the first), or fix the missing section.",
  "MTL-H0203": "Add or remove the final dot of the number to match the numbering tag (`:dot` or `:nodot`).",
  "MTL-H0204": "Fix the number written in the template heading, or write the heading as a `[pattern:...]`.",
  "MTL-H0300": "Write the list of links to the headings right after the heading.",
  "MTL-H0301": "Make the item one link `[text](#anchor)`, or remove it.",
  "MTL-H0302": "Add an entry for each listed heading, or omit the heading with `<!-- omit in toc -->` alone on the line above it, or `[toc:omit]` on its template heading.",
  "MTL-H0303": "Point the entry at the anchor of a listed heading, or remove the entry.",
  "MTL-H0304": "Write the entry text as the heading text read as Markdown, with its special characters escaped.",
  "MTL-H0305": "Reorder the entries to the document order of the headings.",
  "MTL-H0306": "Indent the entry to the depth of its heading, relative to the shallowest listed level.",
  "MTL-H0307": "Remove the repeated entry: list each heading once.",
  "MTL-C0001": "Write content under the heading.",
  "MTL-C0101": "Put the tag comment right before its block, or remove it.",
  "MTL-C0102": "Put the tag comment before a block of its own kind: a table for `[content:table]`, a list for `[content:list]`.",
  "MTL-C0201": "Add a Markdown table row.",
  "MTL-C0301": "Add a list item.",
  "MTL-C0002": "Add non-blank lines up to the minimum.",
  "MTL-C0003": "Remove non-blank lines down to the maximum.",
  "MTL-I0001": "Declare the alias under `aliases` in the config.",
  "MTL-I0002": "Create the aliased path or fix the value.",
  "MTL-I0003": "Add its folder under `approvedPaths`, or use a relative path.",
  "MTL-I0004": "Create the path or fix the value.",
  "MTL-I0005": "Fix the URL or check the network.",
  "MTL-E0001": "Create `md-template-lint.yml` or pass `--config <path>`.",
  "MTL-E0002": "Fix the config YAML syntax.",
  "MTL-E0003": "Remove or rename the unknown config key.",
  "MTL-E0004": "Give the key a value of the expected type.",
  "MTL-E0005": "Use a valid, unique name; `project` is reserved.",
  "MTL-E0006": "Declare the root under `roots` or fix the name.",
  "MTL-E0007": "Fix the glob: relative, no `..`, no leading `!`, balanced brackets.",
  "MTL-E0008": "Set `version: 1` or remove it.",
  "MTL-E0009": "Create the root directory or fix its path.",
  "MTL-E0100": "Fix the `template` path of the pair.",
  "MTL-E0101": "Point `template` to a file, not a directory.",
  "MTL-E0102": "Fix the file path argument.",
  "MTL-E0103": "Fix `include`/`exclude`, or set `onEmpty: ignore`.",
  "MTL-E0104": "Make the target file writable, or run without `--fix-toc`.",
  "MTL-E0200": "Remove the unknown flag; see `--help`.",
  "MTL-E0201": "Give the flag its argument.",
  "MTL-E0202": "Use a value the flag accepts: `text`, `plain` or `json`.",
  "MTL-E0203": "Pass a config or at least one template path to `--verify`; do not combine `--fix-toc` with `--verify`.",
};
