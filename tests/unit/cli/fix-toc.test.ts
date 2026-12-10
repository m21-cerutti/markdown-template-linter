/**
 * CLI `--fix-toc`, core and refusals (docs/spec.md 2.14 "TOC generator" and worked examples 1 and 4,
 * ADR 0018). Each case writes a variant of the target of worked example 1 into a temporary copy
 * of tests/fixtures/cli/fix-toc-guide/, runs the CLI and compares the whole file with the
 * original target, so the lines outside the list are proved unchanged too. The expected lists,
 * ranges and finding codes are those of the spec text, not read from the output.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { errorsOf, fileOf, fixtureProject, fixtureText, OLD_TIME, removeProjects, run, runJson, tempProject, type TempProject } from "../../helpers/fix-toc.js";

afterEach(removeProjects);

const GUIDE_FILE = "docs/guide.md";
/** The target of worked example 1, the passing one (LF). */
const GUIDE = fixtureText("fix-toc-guide", GUIDE_FILE);
const LINES = GUIDE.split("\n");
const LIST = ["- [Setup](#setup)", "  - [Install](#install)", "- [Usage `run`](#usage-run)"];

/** The target with `list` in place of its list (the lines 10 to 12). */
const withList = (list: readonly string[]): string => [...LINES.slice(0, 9), ...list, ...LINES.slice(12)].join("\n");

const guideProject = (target: string): TempProject => {
  const project = fixtureProject("fix-toc-guide");
  project.write(GUIDE_FILE, target);
  return project;
};

describe("fix-toc fixture", () => {
  it("is the target of worked example 1: omit comment on line 7, the three rows on lines 10 to 12", () => {
    expect(LINES[6]).toBe("<!-- omit in toc -->");
    expect(LINES[7]).toBe("## Summary");
    expect(LINES.slice(9, 12)).toEqual(LIST);
    expect(LINES[17]).toBe("## Usage `run`");
  });
});

interface Variant {
  readonly name: string;
  readonly list: readonly string[];
  /** The finding codes of the check of the variant, in report order (spec worked example 1); [] when it passes. */
  readonly codes: readonly string[];
  /** The last line of the block that is read (the first is line 10). */
  readonly blockEnd: number;
}

const VARIANTS: readonly Variant[] = [
  { name: "line 11 deleted (a heading unlisted)", list: [LIST[0] ?? "", LIST[2] ?? ""], codes: ["MDTLE-H302"], blockEnd: 11 },
  { name: "anchor typo (dead entry)", list: ["- [Setup](#setpu)", LIST[1] ?? "", LIST[2] ?? ""], codes: ["MDTLE-H302", "MDTLE-H303"], blockEnd: 12 },
  { name: "Install not nested", list: [LIST[0] ?? "", "- [Install](#install)", LIST[2] ?? ""], codes: ["MDTLE-H306"], blockEnd: 12 },
  { name: "entries in the order Usage, Setup, Install", list: [LIST[2] ?? "", LIST[0] ?? "", LIST[1] ?? ""], codes: ["MDTLE-H305"], blockEnd: 12 },
  { name: "entry text differs", list: ["- [Set up](#setup)", LIST[1] ?? "", LIST[2] ?? ""], codes: ["MDTLE-H304"], blockEnd: 12 },
  { name: "an entry added (listed twice)", list: [...LIST, "- [Setup](#setup)"], codes: ["MDTLE-H307"], blockEnd: 13 },
  { name: "star marker and four-space nesting (lenient check)", list: ["* [Setup](#setup)", "    * [Install](#install)", "* [Usage `run`](#usage-run)"], codes: [], blockEnd: 12 },
  { name: "tab nesting (lenient check)", list: [LIST[0] ?? "", "\t- [Install](#install)", LIST[2] ?? ""], codes: [], blockEnd: 12 },
];

describe("--fix-toc rewrites the list of worked example 1 (spec 2.14, steps 2 to 6)", () => {
  it.each(VARIANTS)("$name: the file equals the original target, only the list changed, second run a no-op, the check passes", async ({ list, codes, blockEnd }) => {
    const before = withList(list);
    expect(before).not.toBe(GUIDE);
    const project = guideProject(before);

    // The check alone reports what the spec says: a fix that did nothing would leave this.
    const check = await runJson(project, []);
    expect(fileOf(check.json, GUIDE_FILE).errors.map((error) => error.code)).toEqual(codes);

    const fixed = await runJson(project, ["--fix-toc"]);
    const after = project.read(GUIDE_FILE);
    expect(after).toBe(GUIDE);
    // Lines outside the list: before the block and after its last line stay as they were.
    expect(after.split("\n").slice(0, 9)).toEqual(before.split("\n").slice(0, 9));
    expect(after.split("\n").slice(12)).toEqual(before.split("\n").slice(blockEnd));
    const file = fileOf(fixed.json, GUIDE_FILE);
    expect(file).toMatchObject({ status: "pass", errors: [], warnings: [], tocFixed: [{ startLine: 10, endLine: 12 }] });
    expect(fixed.result.exitCode).toBe(0);
    expect(fixed.result.stderr).toBe("");

    // A second run writes nothing: no member, same bytes, same modification time.
    project.age(GUIDE_FILE);
    const second = await runJson(project, ["--fix-toc"]);
    expect(fileOf(second.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(second.result.exitCode).toBe(0);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());

    // Reverse direction: the check of the written file has no TOC finding.
    const reverse = await runJson(project, []);
    expect(fileOf(reverse.json, GUIDE_FILE).errors).toEqual([]);
    expect(reverse.result.exitCode).toBe(0);
  });
});

describe("--fix-toc refuses what it must not overwrite (spec 2.14 step 3)", () => {
  const refused: readonly { readonly name: string; readonly list: readonly string[]; readonly errors: readonly string[] }[] = [
    // Worked example 1, seventh and eighth variants.
    { name: "an item that is not a link", list: [LIST[0] ?? "", LIST[1] ?? "", "- Usage run"], errors: ["MDTLE-H301", "MDTLE-H302"] },
    { name: "no list at all", list: [], errors: ["MDTLE-H300"] },
  ];

  it.each(refused)("$name: the file is byte-identical, the finding is reported, exit 1", async ({ list, errors }) => {
    const before = withList(list);
    const project = guideProject(before);
    project.age(GUIDE_FILE);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
    const file = fileOf(fixed.json, GUIDE_FILE);
    expect(file).not.toHaveProperty("tocFixed");
    expect(file.status).toBe("fail");
    expect(errorsOf(file)).toEqual(errors);
    expect(fixed.result.exitCode).toBe(1);
    // Same result as the plain check: the refusal changes nothing.
    const check = await runJson(project, []);
    expect(errorsOf(fileOf(check.json, GUIDE_FILE))).toEqual(errors);
    // A second run is as the first.
    const again = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(again.result.exitCode).toBe(1);
  });

  it("nothing to list (empty range [toc:from:5], default end 4) with a list present: refused, every entry dead (MDTLE-H303)", async () => {
    const project = guideProject(GUIDE);
    project.write("templates/guide.template.md", fixtureText("fix-toc-guide", "templates/guide.template.md").replace("## Summary [toc]", "## Summary [toc:from:5]"));
    project.age(GUIDE_FILE);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
    const file = fileOf(fixed.json, GUIDE_FILE);
    expect(file).not.toHaveProperty("tocFixed");
    expect(errorsOf(file)).toEqual(["MDTLE-H303", "MDTLE-H303", "MDTLE-H303"]);
    expect(fixed.result.exitCode).toBe(1);
  });

  it("a prose list after the heading is never overwritten, a TOC list in the same file still is (two TOC headings)", async () => {
    const template = ["---", 'title: "string"', "---", "", "# Doc", "", "## First [toc]", "", "## Setup", "", "## Second [toc]", "", "## Usage"].join("\n");
    const target = (first: string, second: string): string => ["---", "title: Doc", "---", "", "# Doc", "", "## First", "", first, "", "## Setup", "", "## Second", "", second, "", "## Usage"].join("\n");
    const prose = target("- some prose", "- [Nothing](#nothing)");
    const project = tempProject({
      "md-template-lint.yml": "pairs:\n  - name: docs\n    template: templates/doc.template.md\n    include: docs/*.md\n",
      "templates/doc.template.md": template,
      "docs/doc.md": prose,
    });
    const fixed = await runJson(project, ["--fix-toc"]);
    const rows = ["- [First](#first)", "- [Setup](#setup)", "- [Second](#second)", "- [Usage](#usage)"];
    // First keeps its prose (refused); Second is rewritten, its range is line 15 to 18 of the written file.
    expect(project.read("docs/doc.md")).toBe(target("- some prose", rows.join("\n")));
    expect(fileOf(fixed.json, "docs/doc.md").tocFixed).toEqual([{ startLine: 15, endLine: 18 }]);
    expect(errorsOf(fileOf(fixed.json, "docs/doc.md"))).toEqual(["MDTLE-H301", "MDTLE-H302"]);
    expect(fixed.result.exitCode).toBe(1);
  });
});

describe("--fix-toc: the write is atomic (spec 2.14 step 6)", () => {
  it("after a successful fix the directories hold the same files as before: no temp file stays", async () => {
    const project = guideProject(withList(["- [Setup](#setup)"]));
    const listing = (): string[] => [...readdirSync(project.dir), ...readdirSync(join(project.dir, "docs")).map((name) => `docs/${name}`)].sort();
    const before = listing();
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(listing()).toEqual(before);
  });
});

/**
 * Contract of the block extent (spec 2.14 "Known limits of the generator", BLOCK EXTENT, cli.md):
 * a blank line followed by another item of the SAME list marker continues the block, so the
 * generator replaces those items, or refuses when one is not a link to a heading. Another marker
 * after the blank line is a second list and stays untouched.
 */
describe("--fix-toc block extent: a blank line then an item of the same marker is one block (spec 2.14 BLOCK EXTENT)", () => {
  it.each([
    { name: "an anchor-link item after a blank line", extra: ["", "- [Install](#install)"] },
    { name: "an anchor-link item to a heading outside the range (dead entry)", extra: ["", "- [Back to top](#guide)"] },
    { name: "two blank-separated anchor-link items", extra: ["", "- [Install](#install)", "", "- [Setup](#setup)"] },
  ])("$name: overwritten, the file ends with exactly the generated rows", async ({ extra }) => {
    const project = guideProject(withList([...LIST, ...extra]));
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    // The replaced range of the written file is the three generated rows.
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fileOf(fixed.json, GUIDE_FILE).errors).toEqual([]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it.each([
    { name: "a prose item", extra: ["", "- some prose"] },
    { name: "an external link item", extra: ["", "- [Docs](https://example.com/docs)"] },
  ])("$name after a blank line: MDTLE-H301, the fix refuses, the file is byte-identical", async ({ extra }) => {
    const before = withList([...LIST, ...extra]);
    const project = guideProject(before);
    project.age(GUIDE_FILE);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
    const file = fileOf(fixed.json, GUIDE_FILE);
    expect(file).not.toHaveProperty("tocFixed");
    expect(errorsOf(file)).toEqual(["MDTLE-H301"]);
    expect(fixed.result.exitCode).toBe(1);
  });

  it("a different marker after the blank line is a second list: untouched, the first block is rewritten", async () => {
    const second = ["", "* keep me", "* [Back to top](#guide)"];
    const project = guideProject(withList(["- [Setup](#setup)", ...second]));
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(withList([...LIST, ...second]));
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fileOf(fixed.json, GUIDE_FILE).errors).toEqual([]);
    expect(fixed.result.exitCode).toBe(0);
  });
});

describe("--fix-toc with tags and omit forms (spec 2.14, worked examples 1 and 4)", () => {
  it("an omit comment alone on the line above the heading: the list leaves the heading out", async () => {
    const before = withList(["- [Summary](#summary)", ...LIST]);
    const project = guideProject(before);
    const check = await runJson(project, []);
    // The entry of an omitted heading is dead.
    expect(errorsOf(fileOf(check.json, GUIDE_FILE))).toEqual(["MDTLE-H303"]);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("without the omit comment the TOC heading lists itself (worked example 4)", async () => {
    // The comment line removed: Summary is on line 7 and the list holds Setup, Install, Usage.
    const noComment = [...LINES.slice(0, 6), ...LINES.slice(7)].join("\n");
    const project = guideProject(noComment);
    const check = await runJson(project, []);
    expect(errorsOf(fileOf(check.json, GUIDE_FILE))).toEqual(["MDTLE-H302"]);
    const fixed = await runJson(project, ["--fix-toc"]);
    const rows = ["- [Summary](#summary)", ...LIST];
    expect(project.read(GUIDE_FILE)).toBe([...LINES.slice(0, 6), "## Summary", "", ...rows, ...LINES.slice(12)].join("\n"));
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 9, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("[toc:omit] on a template heading: the list leaves it out and the check passes", async () => {
    const project = guideProject(GUIDE);
    project.write("templates/guide.template.md", fixtureText("fix-toc-guide", "templates/guide.template.md").replace("### Install", "### Install [toc:omit]"));
    const check = await runJson(project, []);
    expect(errorsOf(fileOf(check.json, GUIDE_FILE))).toEqual(["MDTLE-H303"]);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(withList([LIST[0] ?? "", LIST[2] ?? ""]));
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 11 }]);
    expect(fixed.result.exitCode).toBe(0);
    const reverse = await runJson(project, []);
    expect(fileOf(reverse.json, GUIDE_FILE).errors).toEqual([]);
  });

  it("`## Summary [toc] [toc:omit]` with the plain heading and the three rows: a fixed point, nothing written", async () => {
    const project = guideProject([...LINES.slice(0, 6), ...LINES.slice(7)].join("\n"));
    project.write("templates/guide.template.md", fixtureText("fix-toc-guide", "templates/guide.template.md").replace("## Summary [toc]", "## Summary [toc] [toc:omit]"));
    const before = project.read(GUIDE_FILE);
    project.age(GUIDE_FILE);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(fileOf(fixed.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(fileOf(fixed.json, GUIDE_FILE).errors).toEqual([]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
  });

  /** A template and target pair with a Detail heading at level 4, to see the range arguments. */
  const rangeProject = (tocHeading: string, list: string): TempProject =>
    tempProject({
      "md-template-lint.yml": "pairs:\n  - name: docs\n    template: templates/doc.template.md\n    include: docs/*.md\n",
      "templates/doc.template.md": ["---", 'title: "string"', "---", "", "# Doc", "", tocHeading, "", "## Setup", "", "### Install", "", "#### Detail", "", "## Usage"].join("\n"),
      "docs/doc.md": ["---", "title: Doc", "---", "", "# Doc", "", "## Summary", "", list, "", "## Setup", "", "### Install", "", "#### Detail", "", "## Usage"].join("\n"),
    });

  it("[toc:from:3]: only levels 3 and 4 are listed, the deeper one nested", async () => {
    const project = rangeProject("## Summary [toc:from:3]", "- [Setup](#setup)");
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/doc.md")).toContain("## Summary\n\n- [Install](#install)\n  - [Detail](#detail)\n\n## Setup\n");
    expect(fileOf(fixed.json, "docs/doc.md").tocFixed).toEqual([{ startLine: 9, endLine: 10 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("[toc:depth:3]: the range is 2..3, Detail (level 4) is not listed", async () => {
    const project = rangeProject("## Summary [toc:depth:3]", "- [Setup](#setup)");
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/doc.md")).toContain("## Summary\n\n- [Summary](#summary)\n- [Setup](#setup)\n  - [Install](#install)\n- [Usage](#usage)\n\n## Setup\n");
    expect(fileOf(fixed.json, "docs/doc.md").tocFixed).toEqual([{ startLine: 9, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("[toc:from:3] [toc:depth:3] in one heading: only level 3", async () => {
    const project = rangeProject("## Summary [toc:from:3] [toc:depth:3]", "- [Setup](#setup)");
    await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/doc.md")).toContain("## Summary\n\n- [Install](#install)\n\n## Setup\n");
  });

  it("with no [toc] heading in the template nothing is rewritten, whatever the file holds", async () => {
    const project = rangeProject("## Summary", "- [Setup](#setup)");
    const before = project.read("docs/doc.md");
    project.age("docs/doc.md");
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/doc.md")).toBe(before);
    expect(project.mtime("docs/doc.md")).toBe(OLD_TIME.getTime());
    expect(fileOf(fixed.json, "docs/doc.md")).not.toHaveProperty("tocFixed");
    expect(fixed.result.exitCode).toBe(0);
  });
});

describe("--fix-toc leaves alone a target the lint cannot match (spec 2.14 step 1)", () => {
  it("a target without frontmatter (MDTLE-S001): not rewritten, the lint reports it, exit 1", async () => {
    // The list lacks Install: stale, so a rewrite would show.
    const before = LINES.slice(4).join("\n").replace("  - [Install](#install)\n", "");
    expect(before).not.toContain("title: Guide");
    const project = guideProject(before);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(fileOf(fixed.json, GUIDE_FILE).errors.map((error) => error.code)).toEqual(["MDTLE-S001"]);
    expect(fixed.result.exitCode).toBe(1);
  });

  it("a target where the TOC heading has no match (MDTLE-H001): the list is left as it is", async () => {
    const before = GUIDE.replace("<!-- omit in toc -->\n## Summary\n", "## Overview\n").replace("  - [Install](#install)\n", "");
    expect(before).not.toBe(GUIDE);
    const project = guideProject(before);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(fileOf(fixed.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(fileOf(fixed.json, GUIDE_FILE).errors.map((error) => error.code)).toContain("MDTLE-H001");
    expect(fixed.result.exitCode).toBe(1);
  });

  it("a broken template (no frontmatter): its files are not linted and not written, exit 1", async () => {
    const stale = withList(["- [Setup](#setup)"]);
    const project = guideProject(stale);
    project.write("templates/guide.template.md", "# Guide\n\n## Summary [toc]\n");
    const fixed = await run(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(stale);
    expect(fixed.exitCode).toBe(1);
    expect(fixed.stdout).toContain("TEMPLATE ERROR: templates/guide.template.md");
    expect(fixed.stdout).not.toContain("fixed [toc]");
  });
});
