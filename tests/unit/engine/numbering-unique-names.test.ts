/**
 * `[unique-headings-names:compare-numbering]` on MDTLE-H103 (docs/spec.md 2.11 "OPTION
 * compare-numbering" and "DUPLICATE", 2.15 "Numbering and the other rules"; ADR 0019). The
 * option compares the folded text WITHOUT its decimal number prefix, in both placements
 * (template-wide line, heading suffix), the FIRST copy of the tag decides, and each scope compares
 * with the key of its own tag; the plain form and a target without the tag are unchanged. Run
 * through `lintTarget` on inline templates and targets, so the loader, the scopes and the rule are
 * the real ones. Expected values are derived from the spec by hand.
 */
import { describe, expect, it } from "vitest";
import { checkTemplate, lintTarget } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { anchorLineOf, createEnv } from "../../../src/engine/rule.js";
import { doc, lines } from "../../helpers/numbering.js";

const registry = createRegistry();

interface Duplicate {
  readonly message: string;
  readonly line: number | null;
  readonly heading: string | undefined;
}

/** Spec 2.11: `Heading: duplicate heading name '{text}' (first at line {line})`, `heading` the later text as written. */
const duplicate = (text: string, first: number, line: number): Duplicate => ({ message: `Heading: duplicate heading name '${text}' (first at line ${first})`, line, heading: text });

/** The MDTLE-H103 findings of `target` linted against `source` (template text), as [message, anchor line, heading]. */
async function duplicates(source: string, target: string): Promise<Duplicate[]> {
  const status = await checkTemplate(registry, source);
  if (status.status !== "ok") throw new Error("template is broken");
  const result = await lintTarget(registry, status.model, target, "target.md", createEnv());
  return result.diagnostics.filter((diagnostic) => diagnostic.code === "MDTLE-H103").map((diagnostic) => ({ message: diagnostic.message, line: anchorLineOf(diagnostic), heading: diagnostic.heading }));
}

/** A template with the given standalone frontmatter lines and a single `# Guide`. */
const wide = (...frontmatter: string[]): string => lines("---", ...frontmatter, 'title: "string"', "---", "", "# Guide");

const COMPARE = "# [unique-headings-names:compare-numbering]";
const PLAIN = "# [unique-headings-names]";

/** A template whose heading `## Section` carries `tags`, then `## Other`, under the frontmatter lines. */
const regional = (tags: string, ...frontmatter: string[]): string => lines("---", ...frontmatter, 'title: "string"', "---", "", "# Guide", "", `## Section ${tags}`, "", "## Other");

/** Section (line 7) holds `1. Notes` (9) and `2. Notes` (11); Other (13) holds `1. Notes` (15) and `2. Notes` (17). */
const REGIONS = doc("# Guide", "", "## Section", "", "### 1. Notes", "", "### 2. Notes", "", "## Other", "", "### 1. Notes", "", "### 2. Notes");

describe("template-wide `# [unique-headings-names:compare-numbering]`", () => {
  it("`1. Notes`, `2. Notes` and `Notes` are one name: every later copy names the FIRST line, printed as written", async () => {
    const target = doc("# Guide", "", "## 1. Notes", "", "## 2. Notes", "", "## Notes", "", "## 3. Other");
    expect(await duplicates(wide(COMPARE), target)).toEqual([duplicate("2. Notes", 7, 9), duplicate("Notes", 7, 11)]);
  });

  it("the number prefix is ignored at every level, whatever `from` says and with or without a numbering line", async () => {
    const target = doc("# Guide", "", "## 1. Notes", "", "#### Notes");
    expect(await duplicates(wide(COMPARE), target)).toEqual([duplicate("Notes", 7, 9)]);
    expect(await duplicates(wide("# [numbering:decimal:from:3]", COMPARE), target)).toEqual([duplicate("Notes", 7, 9)]);
    const title = doc("# 1. Notes", "", "## Notes");
    expect(await duplicates(wide(COMPARE), title)).toEqual([duplicate("Notes", 5, 7)]);
  });

  it("the folding of 2.11 still applies to the bare text", async () => {
    const target = doc("# Guide", "", "## 1. Notes", "", "## 2. NOTES", "", "## 3. notes");
    expect(await duplicates(wide(COMPARE), target)).toEqual([duplicate("2. NOTES", 7, 9), duplicate("3. notes", 7, 11)]);
  });

  it("a heading with a trailing directive comment keeps its number and is compared on the stored text", async () => {
    const target = doc("# Guide", "", "## 1. Notes", "", "## 2. Notes <!-- md-template-lint disable-line MDTLE-H103 -->");
    const status = await checkTemplate(registry, wide(COMPARE));
    if (status.status !== "ok") throw new Error("template is broken");
    const result = await lintTarget(registry, status.model, target, "target.md", createEnv());
    // The finding exists and is suppressed by the directive (spec 4.4): it is counted, not reported.
    expect(result.diagnostics.filter((diagnostic) => diagnostic.code === "MDTLE-H103")).toEqual([]);
    expect(result.suppressed).toBe(1);
  });
});

describe("the comparison key row by row (spec 2.11 DUPLICATE, 2.15 prefix parser)", () => {
  // [first heading, later heading, duplicate with the option, duplicate in the plain form]
  const PAIRS: readonly (readonly [string, string, boolean, boolean])[] = [
    ["1. Notes", "2. Notes", true, false],
    ["1. Notes", "Notes", true, false],
    ["1.2 Notes", "Notes", true, false],
    ["1.2. NOTES", "notes", true, false],
    ["10. Étape 2", "ÉTAPE 2", true, false],
    ["2026 plans", "plans", true, false],
    ["1.   Notes", "2. Notes", true, false],
    ["1. Notes", "1. Notes", true, true],
    ["1. Notes", "1. NOTES", true, true],
    // NONE and BAD prefixes stay part of the name.
    ["1)Notes", "3)Notes", false, false],
    ["1)Notes", "Notes", false, false],
    ["1.Notes", "Notes", false, false],
    ["01. Notes", "Notes", false, false],
    ["1..2 Notes", "Notes", false, false],
    ["3D models", "models", false, false],
    ["(1) Notes", "Notes", false, false],
    ["Notes", "Notes:", false, false],
    // A BAD prefix is its own name, equal to the same BAD text only.
    ["1)Notes", "1)notes", true, true],
  ];

  for (const [first, later, compared, plain] of PAIRS) {
    const target = doc("# Guide", "", `## ${first}`, "", `## ${later}`);
    it(`${JSON.stringify(first)} / ${JSON.stringify(later)}: ${compared ? "duplicate" : "distinct"} with the option`, async () => {
      expect(await duplicates(wide(COMPARE), target)).toEqual(compared ? [duplicate(later, 7, 9)] : []);
    });
    it(`${JSON.stringify(first)} / ${JSON.stringify(later)}: ${plain ? "duplicate" : "distinct"} in the plain form`, async () => {
      expect(await duplicates(wide(PLAIN), target)).toEqual(plain ? [duplicate(later, 7, 9)] : []);
    });
  }
});

describe("plain `[unique-headings-names]` and no tag: unchanged by C16", () => {
  it("`1. Notes` and `2. Notes` stay distinct, the case-folded copies are duplicates as before", async () => {
    const target = doc("# Guide", "", "## Notes", "", "## notes", "", "## NOTES", "", "## 1. Notes", "", "## 2. Notes");
    expect(await duplicates(wide(PLAIN), target)).toEqual([duplicate("notes", 7, 9), duplicate("NOTES", 7, 11)]);
  });

  it("without the tag there is no finding at all, whatever the numbers", async () => {
    const target = doc("# Guide", "", "## Notes", "", "## Notes", "", "## 1. Notes", "", "## 1. Notes");
    expect(await duplicates(wide(), target)).toEqual([]);
  });
});

describe("heading suffix `## Section [unique-headings-names:compare-numbering]`", () => {
  it("the REGION of the match compares without the numbers: `2. Notes` repeats `1. Notes`; the disjoint region is not seen", async () => {
    const found = await duplicates(regional("[unique-headings-names:compare-numbering]"), REGIONS);
    expect(found).toEqual([duplicate("2. Notes", 9, 11)]);
  });

  it("the plain suffix keeps `1. Notes` and `2. Notes` distinct in the region", async () => {
    expect(await duplicates(regional("[unique-headings-names]"), REGIONS)).toEqual([]);
  });

  it("the plain suffix still finds a folded copy in its region only", async () => {
    const target = doc("# Guide", "", "## Section", "", "### Notes", "", "### notes", "", "## Other", "", "### Notes", "", "### notes");
    expect(await duplicates(regional("[unique-headings-names]"), target)).toEqual([duplicate("notes", 9, 11)]);
  });
});

describe("the FIRST copy of the tag decides (spec 2.11)", () => {
  it("two template-wide lines: the plain line first is the plain form (only the identical texts repeat, `2. Notes` at line 11 does not repeat `1. Notes`)", async () => {
    expect(await duplicates(wide(PLAIN, COMPARE), REGIONS)).toEqual([duplicate("1. Notes", 9, 15), duplicate("2. Notes", 11, 17)]);
  });

  it("two template-wide lines: the option line first is the option form", async () => {
    expect(await duplicates(wide(COMPARE, PLAIN), REGIONS)).toEqual([duplicate("2. Notes", 9, 11), duplicate("1. Notes", 9, 15), duplicate("2. Notes", 9, 17)]);
  });

  it("two tags on one heading: plain first, then the option, is the plain form", async () => {
    expect(await duplicates(regional("[unique-headings-names] [unique-headings-names:compare-numbering]"), REGIONS)).toEqual([]);
  });

  it("two tags on one heading: the option first is the option form", async () => {
    expect(await duplicates(regional("[unique-headings-names:compare-numbering] [unique-headings-names]"), REGIONS)).toEqual([duplicate("2. Notes", 9, 11)]);
  });
});

describe("compare-numbering with `start:0` (spec 2.15 prefix parser: the key reads the zero part only then)", () => {
  const START0 = "# [numbering:decimal:start:0]";
  const target = (first: string, later: string): string => doc("# Guide", "", `## ${first}`, "", `## ${later}`);

  it("`0. Notes` and `Notes` are one name under `start:0` and two names without it", async () => {
    expect(await duplicates(wide(START0, COMPARE), target("0. Notes", "Notes"))).toEqual([duplicate("Notes", 7, 9)]);
    expect(await duplicates(wide(COMPARE), target("0. Notes", "Notes"))).toEqual([]);
    expect(await duplicates(wide("# [numbering:decimal]", COMPARE), target("0. Notes", "Notes"))).toEqual([]);
    expect(await duplicates(wide("# [numbering:decimal:start:1]", COMPARE), target("0. Notes", "Notes"))).toEqual([]);
    expect(await duplicates(wide("# [numbering:decimal:start:5]", COMPARE), target("0. Notes", "Notes"))).toEqual([]);
  });

  it("the numbering line may come before or after the compare line, any form and `from`", async () => {
    expect(await duplicates(wide(COMPARE, START0), target("0. Notes", "Notes"))).toEqual([duplicate("Notes", 7, 9)]);
    expect(await duplicates(wide(COMPARE, "# [numbering:decimal:dot:from:4:start:0]"), target("0. Notes", "Notes"))).toEqual([duplicate("Notes", 7, 9)]);
  });

  it("every zero shape of the key under `start:0`: `0 Notes`, `1.0 Notes`, `0.0. Notes` strip; `00`, `01.`, a lone `0.` do not", async () => {
    const ROWS: readonly (readonly [string, boolean])[] = [
      ["0 Notes", true],
      ["1.0 Notes", true],
      ["0.0. Notes", true],
      ["0.1 Notes", true],
      ["00 Notes", false],
      ["01. Notes", false],
      ["1.00 Notes", false],
      ["0) Notes", false],
    ];
    for (const [first, stripped] of ROWS) {
      expect(await duplicates(wide(START0, COMPARE), target(first, "Notes")), first).toEqual(stripped ? [duplicate("Notes", 7, 9)] : []);
    }
  });

  it("the plain form never strips, whatever `start` says", async () => {
    expect(await duplicates(wide(START0, PLAIN), target("0. Notes", "Notes"))).toEqual([]);
    expect(await duplicates(wide(START0, PLAIN), target("0. Notes", "0. Notes"))).toEqual([duplicate("0. Notes", 7, 9)]);
  });

  it("a region with the option reads the zero part when the template says `start:0`", async () => {
    const REGION = doc("# Guide", "", "## Section", "", "### 0. Notes", "", "### Notes");
    expect(await duplicates(regional("[unique-headings-names:compare-numbering]", START0), REGION)).toEqual([duplicate("Notes", 9, 11)]);
    expect(await duplicates(regional("[unique-headings-names:compare-numbering]"), REGION)).toEqual([]);
  });

  it("the printed text of the duplicate keeps its number", async () => {
    expect(await duplicates(wide(START0, COMPARE), target("Notes", "0. Notes"))).toEqual([duplicate("0. Notes", 7, 9)]);
  });
});

describe("nested scopes, m6 (spec 2.15 small decisions): own-tag key, the EARLIEST same-key heading gives the line", () => {
  const NESTED = lines("---", 'title: "string"', "---", "", "# Guide", "", "## Section [unique-headings-names]", "", "### Sub [unique-headings-names:compare-numbering]");

  it("outer region plain, inner region with the option: the inner key finds the earlier pair (line 11 for line 15, not 13)", async () => {
    // Sub (9) holds `1. Notes` (11), `Notes` (13), `Notes` (15).
    const target = doc("# Guide", "", "## Section", "", "### Sub", "", "#### 1. Notes", "", "#### Notes", "", "#### Notes");
    expect(await duplicates(NESTED, target)).toEqual([duplicate("Notes", 11, 13), duplicate("Notes", 11, 15)]);
  });

  it("template-wide plain, region with the option: line 13 names the earlier `1. Notes` (line 9) and not the identical `Notes` of line 11", async () => {
    // Section (7) holds `1. Notes` (9), `Notes` (11), `Notes` (13).
    const target = doc("# Guide", "", "## Section", "", "### 1. Notes", "", "### Notes", "", "### Notes");
    expect(await duplicates(regional("[unique-headings-names:compare-numbering]", PLAIN), target)).toEqual([duplicate("Notes", 9, 11), duplicate("Notes", 9, 13)]);
  });

  it("a region and the template-wide scope with the same option add nothing to each other", async () => {
    const target = doc("# Guide", "", "## Section", "", "### 1. Notes", "", "### Notes", "", "### Notes");
    expect(await duplicates(regional("[unique-headings-names:compare-numbering]", COMPARE), target)).toEqual([duplicate("Notes", 9, 11), duplicate("Notes", 9, 13)]);
  });

  it("a heading in two scopes gets ONE finding even when both scopes see it", async () => {
    const target = doc("# Guide", "", "## Section", "", "### 1. Notes", "", "### Notes");
    const found = await duplicates(regional("[unique-headings-names:compare-numbering]", COMPARE), target);
    expect(found).toHaveLength(1);
  });
});

describe("overlapping scopes: each scope compares with the key of its OWN tag; the EARLIEST same-key heading gives the line (m6)", () => {
  it("template-wide plain, region with the option: only the region ignores the numbers (line 11); the whole file repeats the identical texts (lines 15 and 17)", async () => {
    const found = await duplicates(regional("[unique-headings-names:compare-numbering]", PLAIN), REGIONS);
    expect(found).toEqual([duplicate("2. Notes", 9, 11), duplicate("1. Notes", 9, 15), duplicate("2. Notes", 11, 17)]);
  });

  it("template-wide with the option, region plain: the whole file compares without numbers, the first copy (line 9) decides for every later one", async () => {
    const found = await duplicates(regional("[unique-headings-names]", COMPARE), REGIONS);
    expect(found).toEqual([duplicate("2. Notes", 9, 11), duplicate("1. Notes", 9, 15), duplicate("2. Notes", 9, 17)]);
  });
});
