/**
 * CLI `--verify` of a template with the numbering switch (docs/spec.md 2.15 "Numbering output",
 * 2.11 option `compare-numbering`, 8.3, 8.5; ADR 0019): the `Numbering:` line and its position, the
 * `Unique heading names:` line and heading token with the option, the JSON member `numbering`, and
 * the template error `MDTLE-H204` in the section `Template heading numbers:`. The fixtures of the
 * `schema-*` group (tests/unit/cli/schema.test.ts) pin whole outputs; this file pins the forms and
 * the placement cases. Each template is written to a temporary directory.
 */
import { afterEach, describe, expect, it } from "vitest";
import { removeProjects, run, tempProject } from "../../helpers/fix-toc.js";
import { parseJson } from "../../helpers/cli.js";

afterEach(removeProjects);

const PATH = "templates/t.template.md";

/** A template: the standalone comment lines, then the field, then the body (a heading list). */
const template = (comments: readonly string[], body: readonly string[] = []): string => ["---", ...comments, 'title: "string"', "---", "", ...body, ""].join("\n");

const verify = (source: string, extra: readonly string[] = []) => run(tempProject({ [PATH]: source }), ["--verify", "--format", "plain", ...extra, PATH]);
const verifyJson = async (source: string) => parseJson((await run(tempProject({ [PATH]: source }), ["--verify", "--format", "json", PATH])).stdout);

describe("--verify `Numbering:` line (spec 2.15, 8.3)", () => {
  const FORMS: readonly (readonly [written: string, printed: string, json: string])[] = [
    ["[numbering:decimal]", "[numbering:decimal]", "decimal"],
    ["[numbering:decimal:dot]", "[numbering:decimal:dot]", "decimal:dot"],
    ["[numbering:decimal:nodot]", "[numbering:decimal:nodot]", "decimal:nodot"],
    ["[numbering:decimal:from:3]", "[numbering:decimal:from:3]", "decimal:from:3"],
    ["[numbering:decimal:from:1]", "[numbering:decimal:from:1]", "decimal:from:1"],
    ["[numbering:decimal:dot:from:3]", "[numbering:decimal:dot:from:3]", "decimal:dot:from:3"],
    ["[numbering:decimal:nodot:from:6]", "[numbering:decimal:nodot:from:6]", "decimal:nodot:from:6"],
    ["[NUMBERING:Decimal:DOT:From:3]", "[numbering:decimal:dot:from:3]", "decimal:dot:from:3"],
    // Change C17 (spec 2.15 "Numbering output"): `start` prints last, the defaults `from:2` and `start:1` never print.
    ["[numbering:decimal:start:0]", "[numbering:decimal:start:0]", "decimal:start:0"],
    ["[numbering:decimal:start:5]", "[numbering:decimal:start:5]", "decimal:start:5"],
    ["[numbering:decimal:start:99]", "[numbering:decimal:start:99]", "decimal:start:99"],
    ["[numbering:decimal:from:3:start:0]", "[numbering:decimal:from:3:start:0]", "decimal:from:3:start:0"],
    ["[numbering:decimal:dot:from:3:start:0]", "[numbering:decimal:dot:from:3:start:0]", "decimal:dot:from:3:start:0"],
    ["[numbering:decimal:dot:start:0]", "[numbering:decimal:dot:start:0]", "decimal:dot:start:0"],
    ["[numbering:decimal:nodot:from:6:start:99]", "[numbering:decimal:nodot:from:6:start:99]", "decimal:nodot:from:6:start:99"],
    ["[NUMBERING:Decimal:Dot:From:3:Start:0]", "[numbering:decimal:dot:from:3:start:0]", "decimal:dot:from:3:start:0"],
    ["[numbering:decimal:from:2:start:1]", "[numbering:decimal]", "decimal"],
    ["[numbering:decimal:start:1]", "[numbering:decimal]", "decimal"],
    ["[numbering:decimal:from:2]", "[numbering:decimal]", "decimal"],
    ["[numbering:decimal:dot:from:2:start:1]", "[numbering:decimal:dot]", "decimal:dot"],
    ["[numbering:decimal:from:2:start:0]", "[numbering:decimal:start:0]", "decimal:start:0"],
    ["[numbering:decimal:from:3:start:1]", "[numbering:decimal:from:3]", "decimal:from:3"],
  ];

  for (const [written, printed, json] of FORMS) {
    it(`${written}: text prints \`Numbering: ${printed}\` then one blank line, JSON numbering is "${json}"`, async () => {
      const source = template([`# ${written}`]);
      const result = await verify(source);
      expect(result.exitCode).toBe(0);
      expect(result.stderr).toBe("");
      expect(result.stdout).toContain(`  PASS ${PATH}\nNumbering: ${printed}\n\nField  Type    Rules\n`);
      expect(result.stdout).toContain("All templates passed!");
      const entry = (await verifyJson(source)).templates?.[0];
      expect(entry?.numbering).toBe(json);
      expect(entry?.status).toBe("ok");
      expect(entry?.diagnostics).toEqual([]);
    });
  }

  it("a template without the numbering line has no `Numbering:` line and JSON numbering null", async () => {
    const source = template([], ["# Guide", "", "## Usage"]);
    const result = await verify(source);
    expect(result.stdout).toContain(`  PASS ${PATH}\nField  Type    Rules\n`);
    expect(result.stdout).not.toContain("Numbering");
    expect(result.stdout).not.toContain("Template heading numbers:");
    expect((await verifyJson(source)).templates?.[0]?.numbering).toBeNull();
  });

  it("the line is last of the switch lines, whatever the order written: Filename, Unique heading names, Frontmatter, Numbering", async () => {
    const source = template(["# [numbering:decimal:from:3]", "# [frontmatter:optional]", "# [unique-headings-names]", "# [filename:case:kebab-case]"]);
    const result = await verify(source);
    expect(result.stdout).toContain(
      [`  PASS ${PATH}`, "Filename: [filename:case:kebab-case]", "Unique heading names: [unique-headings-names]", "Frontmatter: [frontmatter:optional]", "Numbering: [numbering:decimal:from:3]", "", "Field  Type    Rules"].join("\n"),
    );
  });

  const POSITIONS: readonly (readonly [name: string, comments: readonly string[], lines: readonly string[]])[] = [
    ["first when it is the only line", ["# [numbering:decimal]"], ["Numbering: [numbering:decimal]"]],
    ["right after `Filename:`", ["# [filename:case:snake_case]", "# [numbering:decimal]"], ["Filename: [filename:case:snake_case]", "Numbering: [numbering:decimal]"]],
    ["right after `Unique heading names:`", ["# [unique-headings-names]", "# [numbering:decimal]"], ["Unique heading names: [unique-headings-names]", "Numbering: [numbering:decimal]"]],
    ["right after `Frontmatter:`", ["# [frontmatter:optional]", "# [numbering:decimal]"], ["Frontmatter: [frontmatter:optional]", "Numbering: [numbering:decimal]"]],
    [
      "after the option form of the unique-names line",
      ["# [unique-headings-names:compare-numbering]", "# [frontmatter:optional]", "# [numbering:decimal:dot:from:3]"],
      ["Unique heading names: [unique-headings-names:compare-numbering]", "Frontmatter: [frontmatter:optional]", "Numbering: [numbering:decimal:dot:from:3]"],
    ],
  ];

  for (const [name, comments, lines] of POSITIONS) {
    it(`position: ${name}`, async () => {
      const result = await verify(template(comments));
      expect(result.stdout).toContain([`  PASS ${PATH}`, ...lines, "", "Field  Type    Rules"].join("\n"));
    });
  }

  it("the first numbering line is the switch: a second line is ignored, with no diagnostic (2.15 placement cases)", async () => {
    const source = template(["# [numbering:decimal:dot]", "# [numbering:decimal:nodot]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(`  PASS ${PATH}\nNumbering: [numbering:decimal:dot]\n\nField`);
    expect(result.stdout).not.toContain("[numbering:decimal:nodot]");
    expect(result.stdout).toContain("Warnings:     0");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBe("decimal:dot");
    expect(entry?.diagnostics).toEqual([]);
  });

  it("a tag on a key line, or in a comment with other text, is inert: no line, null, no diagnostic (2.15 placement cases)", async () => {
    const source = ["---", 'title: "string" # [numbering:decimal]', "# note [numbering:decimal]", "---", "", "# Guide", ""].join("\n");
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(`  PASS ${PATH}\nField  Type    Rules\n`);
    expect(result.stdout).not.toContain("Numbering:");
    expect(result.stdout).toContain("Warnings:     0");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBeNull();
    expect(entry?.diagnostics).toEqual([]);
  });

  it("a malformed standalone line is MDTLE-S102 in `Malformed tags:` (the `Filename comment:` message) and no switch (2.15 placement cases)", async () => {
    const source = template(["# [numbering:roman]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Malformed tags:\n  - Filename comment: malformed tag [numbering:roman] (line 2, column 14)\n      2 | # [numbering:roman]\n");
    expect(result.stdout).not.toContain("Numbering:");
    expect(result.stdout).toContain("Warnings:     1");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBeNull();
    expect(entry?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S102"]);
  });

  it("the tag on a body heading is MDTLE-S103 in `Misplaced tags:` and no switch (2.15 placement cases)", async () => {
    const source = template([], ["## Setup [numbering:decimal]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Misplaced tags:\n  - Heading 'Setup [numbering:decimal]': tag [numbering:decimal] is not valid in a heading (line 5, column 10)\n      5 | ## Setup [numbering:decimal]\n        |          ^\n");
    expect(result.stdout).not.toContain("Numbering:");
    expect((await verifyJson(source)).templates?.[0]?.numbering).toBeNull();
  });
});

describe("--verify `compare-numbering` (spec 2.11, 8.3, C16)", () => {
  it("the template-wide option prints the tag as written, lower case, in the `Unique heading names:` line", async () => {
    const result = await verify(template(["# [Unique-Headings-Names:Compare-Numbering]"]));
    expect(result.stdout).toContain(`  PASS ${PATH}\nUnique heading names: [unique-headings-names:compare-numbering]\n\nField`);
    expect(result.stdout).not.toContain("Numbering:");
  });

  it("the plain template-wide tag is unchanged", async () => {
    const result = await verify(template(["# [unique-headings-names]"]));
    expect(result.stdout).toContain(`  PASS ${PATH}\nUnique heading names: [unique-headings-names]\n\nField`);
    expect(result.stdout).not.toContain("compare-numbering");
  });

  it("the heading token is `unique-headings-names:compare-numbering`, last in the rules list, the plain token without the option", async () => {
    const source = template(
      [],
      [
        "## Notes [unique-headings-names:compare-numbering]",
        "",
        "## Plain [unique-headings-names]",
        "",
        "## Full [unique-headings-names:compare-numbering] [content:non-empty] [content:subheadings:no-extra] [toc:omit]",
        "",
        "## 1. Numbered [Unique-Headings-Names:Compare-Numbering]",
      ],
    );
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    for (const line of [
      "  ## Notes (presence:required, unique-headings-names:compare-numbering)",
      "  ## Plain (presence:required, unique-headings-names)",
      "  ## Full (presence:required, content:non-empty, content:subheadings:no-extra, unique-headings-names:compare-numbering, toc:omit)",
      "  ## 1. Numbered (presence:required, unique-headings-names:compare-numbering)",
    ]) {
      expect(result.stdout).toContain(`${line}\n`);
    }
    // The per-heading tag alone prints no `Unique heading names:` line.
    expect(result.stdout).not.toContain("Unique heading names:");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.headings.map((heading) => heading.rules.at(-1))).toEqual(["unique-headings-names:compare-numbering", "unique-headings-names", "toc:omit", "unique-headings-names:compare-numbering"]);
    expect(entry?.uniqueHeadingNames).toBe(false);
  });

  it("JSON: the option has no member of its own, uniqueHeadingNames stays a boolean (2.15 known gaps)", async () => {
    const entry = (await verifyJson(template(["# [unique-headings-names:compare-numbering]"]))).templates?.[0];
    expect(entry?.uniqueHeadingNames).toBe(true);
    expect(Object.keys(entry ?? {})).toEqual(["path", "status", "filenameCase", "uniqueHeadingNames", "frontmatterOptional", "numbering", "fields", "headings", "diagnostics"]);
  });

  it("change C17: the key order of the template member is unchanged with `start` or `skip` (numbering right after frontmatterOptional), schemaVersion stays 1", async () => {
    const source = template(["# [numbering:decimal:dot:from:3:start:0]"], ["## Appendix [numbering:skip]"]);
    const document = JSON.parse((await run(tempProject({ [PATH]: source }), ["--verify", "--format", "json", PATH])).stdout) as { schemaVersion: number; templates: Record<string, unknown>[] };
    expect(document.schemaVersion).toBe(1);
    expect(Object.keys(document.templates[0] ?? {})).toEqual(["path", "status", "filenameCase", "uniqueHeadingNames", "frontmatterOptional", "numbering", "fields", "headings", "diagnostics"]);
  });

  it("the option and the numbering line print side by side, and each works without the other", async () => {
    const both = await verify(template(["# [unique-headings-names:compare-numbering]", "# [numbering:decimal]"]));
    expect(both.stdout).toContain("Unique heading names: [unique-headings-names:compare-numbering]\nNumbering: [numbering:decimal]\n\nField");
    const numberingOnly = await verify(template(["# [numbering:decimal]"], ["## 1. Notes [unique-headings-names:compare-numbering]"]));
    expect(numberingOnly.stdout).toContain(`  PASS ${PATH}\nNumbering: [numbering:decimal]\n\nField`);
    expect(numberingOnly.stdout).toContain("  ## 1. Notes (presence:required, unique-headings-names:compare-numbering)\n");
  });
});

describe("--verify heading token `numbering:skip` (spec 2.15 'Numbering output', change C17)", () => {
  it("prints after `unique-headings-names` and before the TOC tokens, in the text rules list and in the JSON heading `rules` array", async () => {
    const source = template(
      [],
      [
        "## Plain [numbering:skip]",
        "",
        "## Names [unique-headings-names] [numbering:skip] [toc:omit]",
        "",
        "## Compare [numbering:skip] [unique-headings-names:compare-numbering] [toc]",
        "",
        "## Full [numbering:skip] [content:non-empty] [toc:from:2] [unique-headings-names] [toc:omit]",
      ],
    );
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    for (const line of [
      "  ## Plain (presence:required, numbering:skip)",
      "  ## Names (presence:required, unique-headings-names, numbering:skip, toc:omit)",
      "  ## Compare (presence:required, unique-headings-names:compare-numbering, numbering:skip, toc)",
      "  ## Full (presence:required, content:non-empty, unique-headings-names, numbering:skip, toc:from:2, toc:omit)",
    ]) {
      expect(result.stdout).toContain(`${line}\n`);
    }
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.headings.map((heading) => heading.rules)).toEqual([
      ["presence:required", "numbering:skip"],
      ["presence:required", "unique-headings-names", "numbering:skip", "toc:omit"],
      ["presence:required", "unique-headings-names:compare-numbering", "numbering:skip", "toc"],
      ["presence:required", "content:non-empty", "unique-headings-names", "numbering:skip", "toc:from:2", "toc:omit"],
    ]);
  });

  it("prints once however often it is written; the later copy is MDTLE-S105 (a warning, exit 0)", async () => {
    const source = template([], ["## Doubled [numbering:skip] [numbering:skip]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("  ## Doubled (presence:required, numbering:skip)\n");
    expect(result.stdout).not.toContain("numbering:skip, numbering:skip");
    expect(result.stdout).toContain("Warnings:     1");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.headings[0]?.rules).toEqual(["presence:required", "numbering:skip"]);
    expect(entry?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S105"]);
  });

  it("is printed without a switch line too (the tag has no effect then, and no `Numbering:` line, no diagnostic)", async () => {
    const source = template([], ["## Appendix [numbering:skip]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("  ## Appendix (presence:required, numbering:skip)\n");
    expect(result.stdout).not.toContain("Numbering:");
    expect(result.stdout).toContain("Warnings:     0");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBeNull();
    expect(entry?.diagnostics).toEqual([]);
  });

  it("worked example 12: the switch line and the skip token side by side, a clean numbered template", async () => {
    const source = template(["# [numbering:decimal]"], ["# Guide", "", "## 1. Setup", "", "## Appendix [numbering:skip]", "", "## 2. Usage"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain(`  PASS ${PATH}\nNumbering: [numbering:decimal]\n\n`);
    expect(result.stdout).toContain("  ## Appendix (presence:required, numbering:skip)\n");
    expect(result.stdout).toContain("  ## 1. Setup (presence:required)\n");
    expect(result.stdout).not.toContain("Template heading numbers:");
  });

  it("worked example 16: on a `[presence:template-only]` heading it is MDTLE-S105 and the token is printed as written", async () => {
    const source = template(["# [numbering:decimal]"], ["## Draft notes [presence:template-only] [numbering:skip]"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Conflicting tags:\n  - Heading 'Draft notes': tag [numbering:skip] has no effect (the heading is [presence:template-only]) (line 6, column 41)\n");
    expect(result.stdout).toContain("  ## Draft notes (presence:template-only, numbering:skip)\n");
  });

  it("the malformed forms print no token: `[numbering:skip:x]` is MDTLE-S102, `[numbering:decimal]` on a heading is MDTLE-S103", async () => {
    const source = template([], ["## A [numbering:skip:x]", "", "## B [numbering:decimal]"]);
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S102", "MDTLE-S103"]);
    expect(entry?.headings.flatMap((heading) => heading.rules)).not.toContain("numbering:skip");
  });

  it("a tag in a target is inert: only the template prints tokens (a skip on a frontmatter key line is MDTLE-S103, no token)", async () => {
    const source = ["---", 'title: "string" # [numbering:skip]', "---", "", "# Guide", ""].join("\n");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S103"]);
    expect(entry?.headings.flatMap((heading) => heading.rules)).not.toContain("numbering:skip");
  });
});

describe("--verify canonical tag with `start` in the MDTLE-H204 message and section (spec 2.15, change C17)", () => {
  it("the written tag is rebuilt: `from:2` and `start:1` are dropped from `Numbering:` and from `{tag}`", async () => {
    const source = template(["# [numbering:decimal:dot:from:2:start:0]"], ["## 01. Setup"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toContain(`  FAIL ${PATH}\nNumbering: [numbering:decimal:dot:start:0]\n\n`);
    expect(result.stdout).toContain("  - Heading '01. Setup': template number: '01.' is not a valid number for [numbering:decimal:dot:start:0] (line 6, column 4)\n");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBe("decimal:dot:start:0");
    expect(entry?.status).toBe("fail");
  });

  it("a malformed `start` writes no switch: no `Numbering:` line, JSON numbering null, MDTLE-S102 `Filename comment:`", async () => {
    const source = template(["# [numbering:decimal:start:100]"]);
    const result = await verify(source);
    expect(result.stdout).not.toContain("Numbering:");
    expect(result.stdout).toContain("Malformed tags:\n  - Filename comment: malformed tag [numbering:decimal:start:100] (line 2, column 28)\n");
    const entry = (await verifyJson(source)).templates?.[0];
    expect(entry?.numbering).toBeNull();
    expect(entry?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S102"]);
  });

  it("a later well-formed line becomes the switch when the first is malformed (m3)", async () => {
    const source = template(["# [numbering:decimal:start:100]", "# [numbering:decimal:start:0]"]);
    const result = await verify(source);
    expect(result.stdout).toContain("Numbering: [numbering:decimal:start:0]\n");
    expect((await verifyJson(source)).templates?.[0]?.numbering).toBe("decimal:start:0");
  });
});

describe("--verify `Template heading numbers:` (MDTLE-H204, spec 2.15, 8.3, 8.5)", () => {
  /** [name, tag, body, [message after the prefix `Heading '<text>': template number: `...], line, column, sourceLine]. */
  const CASES: readonly (readonly [name: string, tag: string, body: readonly string[], message: string, line: number, column: number, sourceLine: string])[] = [
    ["missing number", "[numbering:decimal]", ["## Usage"], "Heading 'Usage': template number: no number (expected '1')", 6, 4, "## Usage"],
    ["malformed number", "[numbering:decimal]", ["## 1)Setup"], "Heading '1)Setup': template number: '1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number", 6, 4, "## 1)Setup"],
    ["depth", "[numbering:decimal]", ["## 1. A", "", "### 1.1.1 B"], "Heading '1.1.1 B': template number: number '1.1.1' has 3 part(s), expected 2", 8, 5, "### 1.1.1 B"],
    ["form :dot", "[numbering:decimal:dot]", ["## 1 Setup"], "Heading '1 Setup': template number: number '1' lacks the final dot required by [numbering:decimal:dot]", 6, 4, "## 1 Setup"],
    ["form :nodot", "[numbering:decimal:nodot]", ["## 1. Setup"], "Heading '1. Setup': template number: number '1.' has a final dot, forbidden by [numbering:decimal:nodot]", 6, 4, "## 1. Setup"],
    ["start:0 first sibling written 1", "[numbering:decimal:start:0]", ["## 1. Setup"], "Heading '1. Setup': template number: number '1' is the first of its siblings, expected '0'", 6, 4, "## 1. Setup"],
    [
      "zero part without start:0, hint",
      "[numbering:decimal]",
      ["## 0. Intro"],
      "Heading '0. Intro': template number: '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag",
      6,
      4,
      "## 0. Intro",
    ],
    ["inline markup hint", "[numbering:decimal]", ["## **1.** Usage"], "Heading '**1.** Usage': template number: no number (expected '1'); hint: write the number first, before any inline markup", 6, 4, "## **1.** Usage"],
    ["non-ASCII digit hint", "[numbering:decimal]", ["## \uFF11. Usage"], "Heading '\uFF11. Usage': template number: no number (expected '1'); hint: write the number with ASCII digits 0-9", 6, 4, "## \uFF11. Usage"],
    ["start:5 missing number", "[numbering:decimal:dot:from:3:start:5]", ["### Setup"], "Heading 'Setup': template number: no number (expected '5.')", 6, 5, "### Setup"],
    [
      "form :dot with from:3, the H2 above `from` is not numbered",
      "[numbering:decimal:dot:from:3]",
      ["# Guide", "", "## 1 Part", "", "### 1 Setup"],
      "Heading '1 Setup': template number: number '1' lacks the final dot required by [numbering:decimal:dot:from:3]",
      10,
      5,
      "### 1 Setup",
    ],
  ];

  for (const [name, tag, body, message, line, column, sourceLine] of CASES) {
    const source = template([`# ${tag}`], body);
    const item = `  - ${message} (line ${line}, column ${column})\n      ${line} | ${sourceLine}\n${" ".repeat(6 + String(line).length + 1)}| ${" ".repeat(column - 1)}^\n`;

    it(`${name}: text FAIL header, the section, its item and excerpt, Errors count, exit 1`, async () => {
      const result = await verify(source);
      expect(result.exitCode).toBe(1);
      expect(result.stderr).toBe("");
      expect(result.stdout).toContain(`  FAIL ${PATH}\nNumbering: ${tag}\n\n`);
      expect(result.stdout).toContain(`Template heading numbers:\n${item}\n========================\nSummary`);
      expect(result.stdout).toContain("Templates:    1 checked, 0 broken\nErrors:       1\nWarnings:     0\n");
      expect(result.stdout).not.toContain("All templates passed!");
      expect(result.stdout).not.toContain("PASS");
    });

    it(`${name}: JSON status fail, one MDTLE-H204 with message, line, column and sourceLine, exit 1`, async () => {
      const result = await run(tempProject({ [PATH]: source }), ["--verify", "--format", "json", PATH]);
      expect(result.exitCode).toBe(1);
      const document = JSON.parse(result.stdout) as { schemaVersion: number; templates: { status: string; diagnostics: Record<string, unknown>[] }[]; summary: Record<string, unknown> };
      expect(document.schemaVersion).toBe(1);
      expect(document.templates[0]?.status).toBe("fail");
      expect(document.templates[0]?.diagnostics).toEqual([{ code: "MDTLE-H204", severity: "error", message, line, column, sourceLine }]);
      expect(document.summary).toMatchObject({ errors: 1, broken: 0, warnings: 0, exitCode: 1 });
    });
  }

  it("one finding per template heading, in template line order, each with its excerpt; Errors counts them all", async () => {
    const source = template(["# [numbering:decimal]"], ["## Usage", "", "## 2. B", "", "## 3 C", "", "## 5. D"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(1);
    const section = result.stdout.slice(result.stdout.indexOf("Template heading numbers:"), result.stdout.indexOf("========================\nSummary"));
    expect(section).toBe(
      [
        "Template heading numbers:",
        "  - Heading 'Usage': template number: no number (expected '1') (line 6, column 4)",
        "      6 | ## Usage",
        "        |    ^",
        "  - Heading '5. D': template number: number '5' follows '3', expected '4' (line 12, column 4)",
        "      12 | ## 5. D",
        "         |    ^",
        "",
        "",
      ].join("\n"),
    );
    expect(result.stdout).toContain("Errors:       2\n");
  });

  it("the section is last, after `Order tags without repeat:`, and `Errors:` counts MDTLE-S300 and MDTLE-H204 together", async () => {
    const source = template(["# [numbering:decimal]"], ['## Epic A [pattern:"Epic {char}"] [order:ascending]', "", "## Usage"]);
    const result = await verify(source);
    expect(result.exitCode).toBe(1);
    expect(result.stdout.indexOf("Order tags without repeat:")).toBeGreaterThan(0);
    expect(result.stdout.indexOf("Order tags without repeat:")).toBeLessThan(result.stdout.indexOf("Template heading numbers:"));
    expect(result.stdout.indexOf("Template heading numbers:")).toBeLessThan(result.stdout.indexOf("========================\nSummary"));
    expect(result.stdout).toContain("Errors:       2\n");
    const json = await verifyJson(source);
    expect(json.templates?.[0]?.diagnostics.map((diagnostic) => diagnostic.code)).toEqual(["MDTLE-S300", "MDTLE-H204"]);
    expect(json.summary["errors"]).toBe(2);
  });

  it("no switch, no check: unnumbered headings give no section, no error, exit 0 (2.15)", async () => {
    const result = await verify(template([], ["# Guide", "", "## Usage", "", "### 7 Odd"]));
    expect(result.exitCode).toBe(0);
    expect(result.stdout).not.toContain("Template heading numbers:");
    expect(result.stdout).not.toContain("Errors:");
    expect(result.stdout).toContain("All templates passed!");
  });

  it("a clean numbered template, and the cases that take no part in the walk, have no section (2.15)", async () => {
    const BODIES: readonly (readonly [string, readonly string[]])[] = [
      ["clean", ["# Guide", "", "## 1. Setup", "", "### 1.1 Install", "", "## 2. Usage"]],
      ["the H1 title above `from`", ["# Guide", "", "## 1. Setup"]],
      ["a template-only heading is skipped and not a sibling", ["## 1. A", "", "## 9. Hidden [presence:template-only]", "", "## 2. B"]],
      ["a pattern heading is an unknown gap", ["## 1. A", "", '## [pattern:"{digits}. {text}"] [repeat-rules:same-level]', "", "## 7. B"]],
    ];
    for (const [name, body] of BODIES) {
      const result = await verify(template(["# [numbering:decimal]"], body));
      expect(result.exitCode, name).toBe(0);
      expect(result.stdout, name).not.toContain("Template heading numbers:");
      expect(result.stdout, name).not.toContain("Errors:");
      expect(result.stdout, name).toContain("All templates passed!");
    }
  });

  it("a numbering line with no heading of level `from` or deeper has nothing to report", async () => {
    const result = await verify(template(["# [numbering:decimal:from:4]"], ["# Guide", "", "## Part", "", "### Chapter"]));
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Numbering: [numbering:decimal:from:4]\n");
    expect(result.stdout).not.toContain("Template heading numbers:");
  });

  it("--quiet keeps the fail header and the section, not the schema; a passing template is hidden", async () => {
    const failing = template(["# [numbering:decimal]"], ["## Usage"]);
    const quiet = await verify(failing, ["--quiet"]);
    expect(quiet.exitCode).toBe(1);
    expect(quiet.stdout).toBe(`  FAIL ${PATH}\nTemplate heading numbers:\n  - Heading 'Usage': template number: no number (expected '1') (line 6, column 4)\n      6 | ## Usage\n        |    ^\n\n`);
    const passing = await verify(template(["# [numbering:decimal]"], ["## 1. Usage"]), ["--quiet"]);
    expect(passing).toMatchObject({ stdout: "", stderr: "", exitCode: 0 });
  });

  it("--quiet does not change the JSON document", async () => {
    const project = tempProject({ [PATH]: template(["# [numbering:decimal]"], ["## Usage"]) });
    const loud = await run(project, ["--verify", "--format", "json", PATH]);
    const quiet = await run(project, ["--verify", "--format", "json", "--quiet", PATH]);
    expect(quiet.exitCode).toBe(1);
    expect(quiet.stdout).toBe(loud.stdout);
  });

  it("pretty text (`--format text`) has the ✗ header, the section and the same lines as plain", async () => {
    const project = tempProject({ [PATH]: template(["# [numbering:decimal]"], ["## Usage"]) });
    const pretty = await run(project, ["--verify", "--format", "text", PATH]);
    const plain = await run(project, ["--verify", "--format", "plain", PATH]);
    expect(pretty.exitCode).toBe(1);
    expect(pretty.stdout).toContain(`  ✗ ${PATH}\nNumbering: [numbering:decimal]\n`);
    expect(pretty.stdout.replace(`  ✗ ${PATH}`, `  FAIL ${PATH}`)).toBe(plain.stdout);
  });
});
