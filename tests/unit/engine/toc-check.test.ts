/**
 * The TOC check as a whole (docs/spec.md 2.14 "TOC check and findings", `MDTLE-H300` to `MDTLE-H307`),
 * phase T4f: what the pair fixtures of `tests/target/heading/MDTLE-H3xx-*.test.ts` cannot carry (a
 * pair folder holds a template and a target and no config), and the checks across the eight codes.
 * 1. CRLF: every pair fixture of the eight codes, as CRLF text, gives the result of its LF text.
 * 2. Reverse direction (engine level): the list `formatToc` writes from `buildTocRows`, put after
 *    the TOC heading, gives no finding of the check, for every heading set and every settings
 *    variant. The CLI `--fix-toc` fixtures are phase T5.
 * 3. Settings of the `toc:` block that the check reads: `slugifyMode`, `levels`, and the
 *    arguments of `[toc:from:N]` and `[toc:depth:N]`; the check is lenient on marker, ordinals and
 *    indentation unit.
 * 4. Interplay: the eight findings on one file in the emission order of the spec, each
 *    suppressible alone, a template without `[toc]`, and `[content:list]` (`MDTLE-C301`) on the TOC section.
 * Expected values come from the spec text and examples, never from the code under test.
 */
import { describe, expect, it } from "vitest";
import { createEnv } from "../../../src/engine/rule.js";
import { formatToc, type TocSettings } from "../../../src/engine/toc.js";
import { SLUGIFY_MODES, type SlugifyMode } from "../../../src/engine/toc-slug.js";
import { caseDirs, codesOf, finding, lintTexts, otherCodes, read, tocRows } from "../../helpers/toc-pairs.js";
import { SPEC_DEFAULTS, rowsOf } from "../../helpers/toc.js";

const FRONT_TEMPLATE = '---\ntitle: "string"\n---\n\n';
const FRONT_TARGET = "---\ntitle: Guide\n---\n\n";
const ALL = { start: 1, end: 6 } as const;
const crlf = (source: string): string => source.replace(/\n/g, "\r\n");

/** A template text: the headings, one block each. */
const template = (...blocks: string[]): string => `${FRONT_TEMPLATE}${blocks.join("\n\n")}\n`;
/** A target text: the blocks (a block may be a list of several lines). */
const target = (...blocks: string[]): string => `${FRONT_TARGET}${blocks.join("\n\n")}\n`;

const TOC_CODE_FIXTURES = ["MDTLE-H300", "MDTLE-H301", "MDTLE-H302", "MDTLE-H303", "MDTLE-H304", "MDTLE-H305", "MDTLE-H306", "MDTLE-H307"] as const;

describe("TOC check: CRLF input gives the result of LF input (spec 1.1, 2.13, 2.14)", () => {
  for (const code of TOC_CODE_FIXTURES) {
    const dir = `tests/fixtures/pairs/${code}`;
    for (const name of caseDirs(dir)) {
      it(`${code}/${name}`, async () => {
        const templateText = read(`${dir}/${name}/template.md`);
        const targetText = read(`${dir}/${name}/target.md`);
        expect(templateText.includes("\r") || targetText.includes("\r")).toBe(false);
        const lf = await lintTexts(templateText, targetText);
        const both = await lintTexts(crlf(templateText), crlf(targetText));
        const targetOnly = await lintTexts(templateText, crlf(targetText));
        for (const result of [both, targetOnly]) {
          expect(tocRows(result)).toEqual(tocRows(lf));
          expect(otherCodes(result)).toEqual(otherCodes(lf));
        }
        if (name.startsWith("fail-")) expect(tocRows(both).length).toBeGreaterThan(0);
      });
    }
  }
});

/** Heading sets of the reverse direction: every shape the builder has a rule for (spec 2.14 builder, worked examples). */
const SETS: readonly (readonly [name: string, headings: readonly string[]])[] = [
  ["guide (worked example 1)", ["# Guide", "## Setup", "### Install", "## Usage `run`"]],
  ["nesting", ["# A", "## B", "### C", "## D"]],
  ["ordered example", ["# A", "## B", "## C", "# D"]],
  ["quirk Q-T2 duplicates", ["## A", "## A", "## A-1"]],
  ["empty anchors and duplicate empty slugs", ["## 🚀", "## Launch", "## 🚀"]],
  ["skipped level", ["## A", "#### C", "## D"]],
  ["leading deeper rows dropped (Q-T1)", ["#### X", "### Y", "## A", "### C"]],
  ["escaped entry text", ["## A & B", "## Foo_bar", "## 2 * 3", "## back`tick", "## `[x]` and `&`"]],
  ["long heading", ["## Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b> ##"]],
  ["emoji, number and hash", ["## 🚀 Launch", "## 1. Scope", "## C#"]],
  ["twelve top-level rows with children (two-digit counters)", Array.from({ length: 12 }, (_, index) => [`# H${index + 1}`, `## Child${index + 1}`, `### Leaf${index + 1}`]).flat()],
  ["deep nesting and dedents", ["# A", "## B", "### C", "#### D", "##### E", "###### F", "# G", "### H", "## I"]],
];

const SETTINGS: readonly (readonly [label: string, settings: TocSettings])[] = [
  ["spec defaults (levels 2..4)", SPEC_DEFAULTS],
  ...(["-", "*", "+"] as const).flatMap((marker) => [1, 2, 4, 8].map((indentSize): [string, TocSettings] => [`levels 1..6, marker ${marker}, indentSize ${indentSize}`, { ...SPEC_DEFAULTS, levels: ALL, marker, indentSize }])),
  ...[2, 3, 4, 8].map((indentSize): [string, TocSettings] => [`levels 1..6, ordered list, indentSize ${indentSize}`, { ...SPEC_DEFAULTS, levels: ALL, orderedList: true, indentSize }]),
  ...SLUGIFY_MODES.map((slugifyMode): [string, TocSettings] => [`levels 1..6, slug mode ${slugifyMode}`, { ...SPEC_DEFAULTS, levels: ALL, slugifyMode }]),
];

/** The TOC heading, omitted by the comment alone on the line above (spec 2.14 OMIT): one block of two lines, the heading is the second. */
const SUMMARY = "<!-- omit in toc -->\n## Summary";

/** The pair of a heading set: the template with the TOC heading, and the target with the generated list after it. */
function generated(headings: readonly string[], settings: TocSettings) {
  const rows = rowsOf([SUMMARY, ...headings].join("\n\n"), settings);
  const list = formatToc(rows).trimEnd();
  return {
    rows,
    templateText: template("## Summary [toc]", ...headings),
    targetText: target(SUMMARY, ...(list === "" ? [] : [list]), ...headings),
  };
}

describe("TOC check: reverse direction, the generated list passes the check (engine level; --fix-toc is phase T5)", () => {
  for (const [setName, headings] of SETS) {
    it(`${setName}: no finding, whatever the settings`, async () => {
      for (const [label, settings] of SETTINGS) {
        const { rows, templateText, targetText } = generated(headings, settings);
        expect({ label, rows: rows.length > 0 }).toEqual({ label, rows: true });
        const result = await lintTexts(templateText, targetText, createEnv({ toc: settings }));
        expect({ label, codes: codesOf(result) }).toEqual({ label, codes: [] });
        const withCrlf = await lintTexts(crlf(templateText), crlf(targetText), createEnv({ toc: settings }));
        expect({ label, codes: codesOf(withCrlf) }).toEqual({ label, codes: [] });
      }
    });
  }

  it("a file with nothing to list needs no list: no rows, no list, no finding", async () => {
    const { rows, templateText, targetText } = generated(["# Only top level"], SPEC_DEFAULTS);
    expect(rows).toEqual([]);
    expect(codesOf(await lintTexts(templateText, targetText))).toEqual([]);
  });

  it("the generated list is a fixed point of the check: one changed row is found", async () => {
    const { templateText, targetText } = generated(SETS[0]?.[1] ?? [], SPEC_DEFAULTS);
    expect(codesOf(await lintTexts(templateText, targetText))).toEqual([]);
    const broken = targetText.replace("- [Setup](#setup)", "- [Set up](#setup)");
    expect(broken).not.toBe(targetText);
    expect(tocRows(await lintTexts(templateText, broken)).map((row) => row.code)).toEqual(["MDTLE-H304"]);
  });
});

describe('TOC check: lenient on what the extension makes configurable (spec 2.14 "TOC check and findings", worked example 1)', () => {
  const tpl = template("# Guide", "## Summary [toc]", "## Setup", "### Install", "## Usage");
  const guide = (list: string) => target("# Guide", SUMMARY, list, "## Setup", "### Install", "## Usage");
  const LISTS: readonly (readonly [name: string, list: string])[] = [
    ["* marker and four-space indent", "* [Setup](#setup)\n    * [Install](#install)\n* [Usage](#usage)"],
    ["+ marker", "+ [Setup](#setup)\n  + [Install](#install)\n+ [Usage](#usage)"],
    ["tab indent", "- [Setup](#setup)\n\t- [Install](#install)\n- [Usage](#usage)"],
    ["three-space indent", "- [Setup](#setup)\n   - [Install](#install)\n- [Usage](#usage)"],
    ["ordered list, three-space indent", "1. [Setup](#setup)\n   1. [Install](#install)\n2. [Usage](#usage)"],
    ["ordinals are not compared", "1. [Setup](#setup)\n   7. [Install](#install)\n1. [Usage](#usage)"],
    ["a blank line between items (a loose list is one block)", "- [Setup](#setup)\n\n  - [Install](#install)\n\n- [Usage](#usage)"],
  ];
  for (const [name, list] of LISTS) {
    it(`passes with ${name}`, async () => {
      expect(codesOf(await lintTexts(tpl, guide(list)))).toEqual([]);
    });
  }

  it("a top-level marker change is two blocks: only the first is the TOC, the rest is unlisted", async () => {
    const result = await lintTexts(tpl, guide("- [Setup](#setup)\n  - [Install](#install)\n* [Usage](#usage)"));
    expect(tocRows(result)).toEqual([finding("MDTLE-H302", 8, "1 heading(s) not listed: ['Usage']")]);
  });

  it("the ordered example of the research (levels 1..6, orderedList): `1. [A](#a)`, three-space child indent", async () => {
    const settings: TocSettings = { ...SPEC_DEFAULTS, levels: ALL, orderedList: true, indentSize: 3 };
    const list = "1. [A](#a)\n   1. [B](#b)\n   2. [C](#c)\n2. [D](#d)";
    const result = await lintTexts(template("## Summary [toc]", "# A", "## B", "## C", "# D"), target(SUMMARY, list, "# A", "## B", "## C", "# D"), createEnv({ toc: settings }));
    expect(codesOf(result)).toEqual([]);
  });
});

describe("TOC check: slug mode of the toc: block (spec 2.14 entry text and slugs)", () => {
  /** `## Foo  Bar` (two spaces) in each mode, by the rule of the mode. */
  const ANCHORS: readonly (readonly [SlugifyMode, string])[] = [
    ["github", "foo--bar"],
    ["gitlab", "foo-bar"],
    ["gitea", "foo-bar"],
    ["vscode", "foo-bar"],
    ["azureDevops", "foo--bar"],
    ["bitbucket-cloud", "markdown-header-foo-bar"],
  ];
  const tpl = template("## Summary [toc]", "## Foo  Bar");
  const withAnchor = (anchor: string) => target(SUMMARY, `- [Foo  Bar](#${anchor})`, "## Foo  Bar");

  it("covers every slug mode of the engine", () => {
    expect(ANCHORS.map(([mode]) => mode).sort()).toEqual([...SLUGIFY_MODES].sort());
  });

  for (const [mode, anchor] of ANCHORS) {
    it(`${mode}: the anchor ${anchor} passes, every different anchor of another mode is dead`, async () => {
      const env = createEnv({ toc: { ...SPEC_DEFAULTS, slugifyMode: mode } });
      expect(codesOf(await lintTexts(tpl, withAnchor(anchor), env))).toEqual([]);
      for (const [other, otherAnchor] of ANCHORS) {
        if (otherAnchor === anchor) continue;
        const result = await lintTexts(tpl, withAnchor(otherAnchor), env);
        expect({ mode, other, rows: tocRows(result) }).toEqual({
          mode,
          other,
          rows: [finding("MDTLE-H302", 6, "1 heading(s) not listed: ['Foo  Bar']"), finding("MDTLE-H303", 8, `entry 'Foo  Bar' links to '#${otherAnchor}', no listed heading has this anchor`)],
        });
      }
    });
  }
});

describe('TOC check: levels and the arguments of the TOC heading (spec 2.14 "TOC tag forms and placement")', () => {
  const settings = (start: number, end: number): TocSettings => ({ ...SPEC_DEFAULTS, levels: { start, end } });
  const headings = ["## Setup", "### Install", "#### Detail", "##### Deep"];

  it("levels 1..6 of the config list the level 1 heading, the default 2..4 does not", async () => {
    const tpl = template("# Top", "## Summary [toc]", "## Setup");
    const doc = target("# Top", SUMMARY, "- [Top](#top)\n  - [Setup](#setup)", "## Setup");
    expect(codesOf(await lintTexts(tpl, doc, createEnv({ toc: settings(1, 6) })))).toEqual([]);
    const byDefault = await lintTexts(tpl, doc);
    expect(tocRows(byDefault).map((row) => [row.code, row.line])).toEqual([
      ["MDTLE-H303", 10],
      ["MDTLE-H306", 11],
    ]);
  });

  it("levels 3..3 list the level 3 headings only", async () => {
    const tpl = template("## Summary [toc]", ...headings);
    const doc = target(SUMMARY, "- [Install](#install)", ...headings);
    expect(codesOf(await lintTexts(tpl, doc, createEnv({ toc: settings(3, 3) })))).toEqual([]);
  });

  it("[toc:from:3] replaces the start of the config levels (1..6 gives 3..6)", async () => {
    const tpl = template("## Summary [toc:from:3]", ...headings);
    const doc = target("## Summary", "- [Install](#install)\n  - [Detail](#detail)\n    - [Deep](#deep)", ...headings);
    expect(codesOf(await lintTexts(tpl, doc, createEnv({ toc: settings(1, 6) })))).toEqual([]);
  });

  it("[toc:depth:3] replaces the end of the config levels (2..6 gives 2..3)", async () => {
    const tpl = template("## Summary [toc:depth:3]", ...headings);
    const doc = target(SUMMARY, "- [Setup](#setup)\n  - [Install](#install)", ...headings);
    expect(codesOf(await lintTexts(tpl, doc, createEnv({ toc: settings(2, 6) })))).toEqual([]);
  });

  it("[toc:from:2] [toc:depth:3] in either order are two tags: levels 2..3", async () => {
    for (const written of ["## Summary [toc:from:2] [toc:depth:3]", "## Summary [toc:depth:3] [toc:from:2]"]) {
      const tpl = template(written, ...headings);
      const doc = target(SUMMARY, "- [Setup](#setup)\n  - [Install](#install)", ...headings);
      expect(codesOf(await lintTexts(tpl, doc, createEnv({ toc: settings(1, 6) })))).toEqual([]);
    }
  });

  it("an empty effective range ([toc:from:5], default end 4) lists nothing: no list, no finding", async () => {
    const tpl = template("## Summary [toc:from:5]", ...headings);
    expect(codesOf(await lintTexts(tpl, target(SUMMARY, ...headings)))).toEqual([]);
  });

  it("an empty effective range with a list: every entry is dead, no row is unlisted", async () => {
    const tpl = template("## Summary [toc:from:5]", ...headings);
    const result = await lintTexts(tpl, target(SUMMARY, "- [Setup](#setup)\n- [Install](#install)", ...headings));
    expect(tocRows(result)).toEqual([finding("MDTLE-H303", 8, "entry 'Setup' links to '#setup', no listed heading has this anchor"), finding("MDTLE-H303", 9, "entry 'Install' links to '#install', no listed heading has this anchor")]);
  });
});

/** The file with all eight findings (worked out from the rules of 2.14, step by step in the comments). */
const COMBINED_TEMPLATE = template("# Guide", "## Summary [toc]", "## A", "### B", "## C", "## D", "## E", "## Index [toc]", "## F");
const COMBINED_LIST = [
  "- [A](#a)", // line 10: paired with row A
  "  - [B](#b)", // line 11: paired with row B (depth 1)
  "- [E](#e)", // line 12: paired with row E (row index 4)
  "  - [Cee](#c)", // line 13: paired with row C (index 2), text differs, drops after E, depth 1 instead of 0
  "- Prose", // line 14: NOT-LINK
  "- [Gone](#gone)", // line 15: dead
  "- [A](#a)", // line 16: a repeat of A
].join("\n");
const COMBINED_TARGET = target("# Guide", SUMMARY, COMBINED_LIST, "## A", "### B", "## C", "## D", "## E", "<!-- omit in toc -->\n## Index");

/** The emission of the spec: TOC findings by TOC, in a TOC by anchor line then code, after the other heading findings. */
const COMBINED_CODES = ["MDTLE-H001", "MDTLE-H302", "MDTLE-H304", "MDTLE-H305", "MDTLE-H306", "MDTLE-H301", "MDTLE-H303", "MDTLE-H307", "MDTLE-H300"];

describe('TOC check: the eight findings together (spec 2.14 "Emission order", "Interplay")', () => {
  it("come after the other heading findings, ordered by TOC, then anchor line, then code", async () => {
    const result = await lintTexts(COMBINED_TEMPLATE, COMBINED_TARGET);
    expect(codesOf(result)).toEqual(COMBINED_CODES);
    expect(otherCodes(result)).toEqual(["MDTLE-H001"]);
    expect(tocRows(result)).toEqual([
      finding("MDTLE-H302", 8, "1 heading(s) not listed: ['D']"),
      finding("MDTLE-H304", 13, "entry 'Cee' differs from heading 'C'"),
      finding("MDTLE-H305", 13, "entry 'Cee' is not in document order after 'E', 1 pair(s)"),
      finding("MDTLE-H306", 13, "entry 'Cee' is nested at depth 1, heading is at depth 0"),
      finding("MDTLE-H301", 14, "list item is not a link to a heading"),
      finding("MDTLE-H303", 15, "entry 'Gone' links to '#gone', no listed heading has this anchor"),
      finding("MDTLE-H307", 16, "heading 'A' is listed twice"),
      finding("MDTLE-H300", 29, "no table of contents entries found", "Index"),
    ]);
  });

  for (const code of TOC_CODE_FIXTURES) {
    it(`${code} is suppressible alone (disable-file): the other seven findings stay`, async () => {
      const disabled = COMBINED_TARGET.replace("# Guide", `<!-- md-template-lint disable-file ${code} -->\n\n# Guide`);
      expect(disabled).not.toBe(COMBINED_TARGET);
      const result = await lintTexts(COMBINED_TEMPLATE, disabled);
      expect(codesOf(result)).toEqual(COMBINED_CODES.filter((entry) => entry !== code));
    });
  }

  it("a disable directive filters the output only: the rows and the pairing do not depend on it", async () => {
    // The dead entry stays dead and the repeat stays a repeat when the finding of the entry before is hidden.
    const disabled = COMBINED_TARGET.replace("# Guide", "<!-- md-template-lint disable-file MDTLE-H301, MDTLE-H303 -->\n\n# Guide");
    const result = await lintTexts(COMBINED_TEMPLATE, disabled);
    expect(codesOf(result)).toEqual(COMBINED_CODES.filter((entry) => entry !== "MDTLE-H301" && entry !== "MDTLE-H303"));
    expect(tocRows(result).find((row) => row.code === "MDTLE-H307")?.message).toBe("Heading: Section 'Summary': [toc] heading 'A' is listed twice");
  });

  it("a template without [toc] gives no TOC finding, whatever the list", async () => {
    const plain = template("# Guide", "## Summary", "## A", "### B", "## C", "## D", "## E", "## Index", "## F");
    const result = await lintTexts(plain, COMBINED_TARGET);
    expect(tocRows(result)).toEqual([]);
    expect(codesOf(result)).toEqual(["MDTLE-H001"]);
  });
});

describe("TOC check: [content:list] (MDTLE-C301) on the TOC section keeps its own definition (spec 2.13 last paragraph, 2.14 Interplay)", () => {
  const tpl = template("# Guide", "## Summary [toc]", "", "<!-- [content:list] -->", "", "- item", "", "## Setup");

  it("a TOC section with its list passes both", async () => {
    expect(codesOf(await lintTexts(tpl, target("# Guide", SUMMARY, "- [Setup](#setup)", "## Setup")))).toEqual([]);
  });

  it("no list: MDTLE-H300 (headings step) then MDTLE-C301 (content step)", async () => {
    const result = await lintTexts(tpl, target("# Guide", SUMMARY, "## Setup"));
    expect(codesOf(result)).toEqual(["MDTLE-H300", "MDTLE-C301"]);
    expect(result.diagnostics[1]?.message).toContain("[content:list] no markdown list item found");
  });

  it("a list of prose items is a list for MDTLE-C301 but not a TOC: MDTLE-H302 and MDTLE-H301 only", async () => {
    const result = await lintTexts(tpl, target("# Guide", SUMMARY, "- Setup", "## Setup"));
    expect(tocRows(result)).toEqual([finding("MDTLE-H302", 8, "1 heading(s) not listed: ['Setup']"), finding("MDTLE-H301", 10, "list item is not a link to a heading")]);
    expect(otherCodes(result)).toEqual([]);
  });
});
