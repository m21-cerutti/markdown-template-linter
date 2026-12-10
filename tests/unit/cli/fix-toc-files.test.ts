/**
 * CLI `--fix-toc`, what happens to the file and which files are touched (docs/spec.md 2.14 steps 4
 * to 6, "TOC settings", CLI fixtures list): line endings, BOM, final newline, a list at the end of
 * the file, disable directives, file-list mode (lint-staged), files with no TOC heading, the
 * `toc:` block of the config (each key, each config error) and `.vscode/settings.json`.
 * The target is the one of worked example 1 (tests/fixtures/cli/fix-toc-guide/), copied to a
 * temporary directory.
 */
import { afterEach, describe, expect, it } from "vitest";
import { errorsOf, fileOf, filesOf, fixtureProject, fixtureText, OLD_TIME, removeProjects, run, runJson, tempProject, type TempProject } from "../../helpers/fix-toc.js";

afterEach(removeProjects);

const GUIDE_FILE = "docs/guide.md";
const GUIDE = fixtureText("fix-toc-guide", GUIDE_FILE);
const LINES = GUIDE.split("\n");
const LIST = ["- [Setup](#setup)", "  - [Install](#install)", "- [Usage `run`](#usage-run)"];
const STALE = [LIST[0] ?? "", LIST[2] ?? ""];
const CONFIG = fixtureText("fix-toc-guide", "md-template-lint.yml");

const withList = (list: readonly string[]): string => [...LINES.slice(0, 9), ...list, ...LINES.slice(12)].join("\n");
const crlf = (text: string): string => text.replace(/\n/g, "\r\n");

const guideProject = (target: string, config = CONFIG): TempProject => {
  const project = fixtureProject("fix-toc-guide");
  project.write(GUIDE_FILE, target);
  project.write("md-template-lint.yml", config);
  return project;
};

describe("--fix-toc keeps the bytes outside the list (spec 2.14 steps 4 and 5)", () => {
  it("a CRLF file keeps CRLF on every line", async () => {
    const project = guideProject(crlf(withList(STALE)));
    const fixed = await runJson(project, ["--fix-toc"]);
    const after = project.read(GUIDE_FILE);
    expect(after).toBe(crlf(GUIDE));
    expect(after).not.toMatch(/(?<!\r)\n/);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("a CRLF file is a fixed point: a second run writes nothing", async () => {
    const project = guideProject(crlf(GUIDE));
    project.age(GUIDE_FILE);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(fileOf(fixed.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(project.read(GUIDE_FILE)).toBe(crlf(GUIDE));
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
  });

  it("an LF file stays LF", async () => {
    const project = guideProject(withList(STALE));
    await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).not.toContain("\r");
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
  });

  it("the new rows take the FIRST line ending of the file, the last row keeps the ending of the last line it replaces", async () => {
    // First line ends in CRLF, every other line in LF; the block is lines 10 and 11 (Install missing).
    const project = guideProject(withList(STALE).replace("\n", "\r\n"));
    await runJson(project, ["--fix-toc"]);
    const crlfLines = new Set([1, 10, 11]);
    const expected = LINES.slice(0, -1)
      .map((line, index) => line + (crlfLines.has(index + 1) ? "\r\n" : "\n"))
      .join("");
    expect(project.read(GUIDE_FILE)).toBe(expected);
  });

  it("a BOM stays, and the list is rewritten behind it", async () => {
    const project = guideProject(`\uFEFF${withList(STALE)}`);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(`\uFEFF${GUIDE}`);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("a BOM file that needs nothing is not written", async () => {
    const project = guideProject(`\uFEFF${GUIDE}`);
    project.age(GUIDE_FILE);
    await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(`\uFEFF${GUIDE}`);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
  });

  it("no final newline: the file still has none", async () => {
    const project = guideProject(withList(STALE).slice(0, -1));
    await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE.slice(0, -1));
  });

  it("a final newline stays one newline", async () => {
    const project = guideProject(withList(STALE));
    await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE).endsWith("## Usage `run`\n")).toBe(true);
    expect(project.read(GUIDE_FILE).endsWith("\n\n")).toBe(false);
  });

  it("a list that ends the file without a final newline: rewritten, still no final newline", async () => {
    const template = ["---", 'title: "string"', "---", "", "# Doc", "", "## Setup", "", "## Contents [toc]"].join("\n");
    const target = (list: string): string => ["---", "title: Doc", "---", "", "# Doc", "", "## Setup", "", "## Contents", "", list].join("\n");
    const project = tempProject({
      "md-template-lint.yml": "pairs:\n  - name: docs\n    template: templates/doc.template.md\n    include: docs/*.md\n",
      "templates/doc.template.md": template,
      "docs/doc.md": target("- [Setup](#setup)"),
    });
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/doc.md")).toBe(target("- [Setup](#setup)\n- [Contents](#contents)"));
    expect(fileOf(fixed.json, "docs/doc.md").tocFixed).toEqual([{ startLine: 11, endLine: 12 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("frontmatter before the heading is not touched", async () => {
    const project = guideProject(withList(STALE).replace("title: Guide", "title: Guide # a comment"));
    await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE.replace("title: Guide", "title: Guide # a comment"));
  });
});

describe("--fix-toc and the disable directives (spec 4.4)", () => {
  const guarded = (list: readonly string[], codes: string): string => {
    const lines = withList(list).split("\n");
    lines[5] = `<!-- md-template-lint begin disable ${codes} -->`;
    lines[9 + list.length] = `<!-- md-template-lint end disable ${codes} -->`;
    return lines.join("\n");
  };

  it("a refused list: the findings in the disable range stay suppressed, the file is untouched, exit 0", async () => {
    const before = guarded([LIST[0] ?? "", LIST[1] ?? "", "- Usage run"], "MDTLE-H301, MDTLE-H302");
    const project = guideProject(before);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(fileOf(fixed.json, GUIDE_FILE)).toMatchObject({ status: "pass", errors: [], warnings: [] });
    expect(fixed.json.summary).toMatchObject({ suppressed: 2, exitCode: 0 });
    // Without the directives the same file fails: the suppression is what makes it pass.
    const bare = guideProject(withList([LIST[0] ?? "", LIST[1] ?? "", "- Usage run"]));
    expect(errorsOf(fileOf((await runJson(bare, ["--fix-toc"])).json, GUIDE_FILE))).toEqual(["MDTLE-H301", "MDTLE-H302"]);
  });

  it("the directive lines survive a rewrite, and the lint step sees the fixed text (nothing left to suppress)", async () => {
    const before = guarded(STALE, "MDTLE-H302");
    const project = guideProject(before);
    // The check alone: the finding is suppressed once.
    const check = await runJson(project, []);
    expect(check.json.summary).toMatchObject({ suppressed: 1, exitCode: 0 });
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(guarded(LIST, "MDTLE-H302"));
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(fixed.json.summary).toMatchObject({ suppressed: 0, exitCode: 0 });
  });
});

describe("--fix-toc and the set of files (spec 7.2, 2.14)", () => {
  const STALE_TEXT = withList(STALE);

  it("file arguments (lint-staged mode): only the listed files are fixed, a file that matches no pair is skipped", async () => {
    const project = guideProject(GUIDE);
    project.write("docs/a.md", STALE_TEXT);
    project.write("docs/b.md", STALE_TEXT);
    project.write("other/c.md", STALE_TEXT);
    for (const file of ["docs/b.md", "other/c.md"]) project.age(file);
    const fixed = await runJson(project, ["--fix-toc", "docs/a.md", "other/c.md"]);
    expect(filesOf(fixed.json).map((file) => file.path)).toEqual(["docs/a.md"]);
    expect(fileOf(fixed.json, "docs/a.md").tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(project.read("docs/a.md")).toBe(GUIDE);
    for (const file of ["docs/b.md", "other/c.md"]) {
      expect(project.read(file)).toBe(STALE_TEXT);
      expect(project.mtime(file)).toBe(OLD_TIME.getTime());
    }
    expect(fixed.json.unmatched).toEqual(["other/c.md"]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("lint-staged line `--fix-toc --quiet <file>`: the file is rewritten, nothing is printed, exit 0", async () => {
    const project = guideProject(GUIDE);
    project.write("docs/b.md", STALE_TEXT);
    const fixed = await run(project, ["--fix-toc", "--quiet", "docs/b.md"]);
    expect(fixed).toMatchObject({ stdout: "", stderr: "", exitCode: 0 });
    expect(project.read("docs/b.md")).toBe(GUIDE);
  });

  it("a full run fixes every target of the pair and only the files the pair includes", async () => {
    const project = guideProject(GUIDE);
    project.write("docs/a.md", STALE_TEXT);
    project.write("docs/b.md", STALE_TEXT);
    project.write("other/c.md", STALE_TEXT);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(filesOf(fixed.json).map((file) => [file.path, file.tocFixed !== undefined])).toEqual([
      ["docs/a.md", true],
      ["docs/b.md", true],
      ["docs/guide.md", false],
    ]);
    expect(project.read("other/c.md")).toBe(STALE_TEXT);
    expect(fixed.result.exitCode).toBe(0);
  });

  it("a file whose template has no [toc] heading is untouched, in the same run that fixes the others", async () => {
    const project = guideProject(STALE_TEXT, `${CONFIG}  - name: plain\n    template: templates/plain.template.md\n    include: notes/*.md\n`);
    const plain = ["---", "title: P", "---", "", "# Plain", "", "## Summary", "", "- [Nothing](#nothing)", ""].join("\n");
    project.write("templates/plain.template.md", ["---", 'title: "string"', "---", "", "# Plain", "", "## Summary", ""].join("\n"));
    project.write("notes/plain.md", plain);
    project.age("notes/plain.md");
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(fileOf(fixed.json, "notes/plain.md")).not.toHaveProperty("tocFixed");
    expect(project.read("notes/plain.md")).toBe(plain);
    expect(project.mtime("notes/plain.md")).toBe(OLD_TIME.getTime());
    expect(fixed.result.exitCode).toBe(0);
  });

  it("without the flag nothing is written, even a file the check fails", async () => {
    const project = guideProject(STALE_TEXT);
    project.age(GUIDE_FILE);
    const check = await runJson(project, []);
    expect(project.read(GUIDE_FILE)).toBe(STALE_TEXT);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
    expect(fileOf(check.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(check.result.exitCode).toBe(1);
  });
});

describe("--fix-toc and the toc: block of the config (spec 2.14 'TOC settings')", () => {
  const withToc = (toc: string): string => `${CONFIG}toc:\n${toc}\n`;

  const KEYS: readonly { readonly name: string; readonly toc: string; readonly list: readonly string[]; readonly range: readonly [number, number] }[] = [
    { name: "marker *", toc: '  marker: "*"', list: ["* [Setup](#setup)", "  * [Install](#install)", "* [Usage `run`](#usage-run)"], range: [10, 12] },
    { name: "marker +", toc: '  marker: "+"', list: ["+ [Setup](#setup)", "  + [Install](#install)", "+ [Usage `run`](#usage-run)"], range: [10, 12] },
    { name: "indentSize 4", toc: "  indentSize: 4", list: ["- [Setup](#setup)", "    - [Install](#install)", "- [Usage `run`](#usage-run)"], range: [10, 12] },
    { name: "orderedList (child indent 3)", toc: "  orderedList: true", list: ["1. [Setup](#setup)", "   1. [Install](#install)", "2. [Usage `run`](#usage-run)"], range: [10, 12] },
    { name: "levels 3..4", toc: '  levels: "3..4"', list: ["- [Install](#install)"], range: [10, 10] },
    { name: "levels 2..2", toc: '  levels: "2..2"', list: ["- [Setup](#setup)", "- [Usage `run`](#usage-run)"], range: [10, 11] },
  ];

  it.each(KEYS)("$name: the list is written in that style and the check, under the same config, passes", async ({ toc, list, range }) => {
    const project = guideProject(GUIDE, withToc(toc));
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(withList(list));
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: range[0], endLine: range[1] }]);
    expect(fixed.result.exitCode).toBe(0);
    project.age(GUIDE_FILE);
    const second = await runJson(project, ["--fix-toc"]);
    expect(fileOf(second.json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
    const check = await runJson(project, []);
    expect(fileOf(check.json, GUIDE_FILE).errors).toEqual([]);
  });

  /** Template with a heading whose slug depends on the mode (`## A & B`, spec 'Slug modes'). */
  const slugProject = (toc: string): TempProject => {
    const config = toc === "" ? CONFIG : withToc(toc);
    const project = tempProject({
      "md-template-lint.yml": config,
      "templates/guide.template.md": ["---", 'title: "string"', "---", "", "# S", "", "## Summary [toc]", "", "## A & B"].join("\n"),
      "docs/s.md": ["---", "title: S", "---", "", "# S", "", "<!-- omit in toc -->", "## Summary", "", "- [Nothing](#nothing)", "", "## A & B"].join("\n"),
    });
    return project;
  };
  const slugTarget = (row: string): string => ["---", "title: S", "---", "", "# S", "", "<!-- omit in toc -->", "## Summary", "", row, "", "## A & B"].join("\n");

  it.each([
    ["github (default)", "", "- [A \\& B](#a--b)"],
    ["gitlab", "  slugifyMode: gitlab", "- [A \\& B](#a-b)"],
    ["bitbucket-cloud", "  slugifyMode: bitbucket-cloud", "- [A \\& B](#markdown-header-a-b)"],
  ])("slugifyMode %s: the anchor is the one of the mode", async (_name, toc, row) => {
    const project = slugProject(toc);
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read("docs/s.md")).toBe(slugTarget(row));
    expect(fileOf(fixed.json, "docs/s.md").tocFixed).toEqual([{ startLine: 10, endLine: 10 }]);
    expect(fixed.result.exitCode).toBe(0);
  });

  it(".vscode/settings.json with other settings changes nothing: it is never read", async () => {
    const project = guideProject(withList(STALE));
    project.write(".vscode/settings.json", JSON.stringify({ "markdown.extension.toc.levels": "1..6", "markdown.extension.toc.unorderedList.marker": "*", "markdown.extension.toc.orderedList": true, "markdown.extension.toc.slugifyMode": "gitlab" }));
    const fixed = await runJson(project, ["--fix-toc"]);
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
    expect(fileOf(fixed.json, GUIDE_FILE).tocFixed).toEqual([{ startLine: 10, endLine: 12 }]);
  });

  const BAD: readonly { readonly name: string; readonly toc: string; readonly code: "MDTLE-E003" | "MDTLE-E004"; readonly message: string }[] = [
    { name: "an unknown key", toc: '  leveles: "2..4"', code: "MDTLE-E003", message: "toc.leveles: unknown key 'leveles'" },
    { name: "levels reversed", toc: '  levels: "5..2"', code: "MDTLE-E004", message: "toc.levels: expected a range 'A..B' with 1 <= A <= B <= 6, got '5..2'" },
    { name: "marker #", toc: '  marker: "#"', code: "MDTLE-E004", message: "toc.marker: expected one of -, *, +, got '#'" },
    { name: "slugifyMode zola", toc: "  slugifyMode: zola", code: "MDTLE-E004", message: "toc.slugifyMode: expected one of github, azureDevops, bitbucket-cloud, gitea, gitlab, vscode, got" },
    { name: "indentSize 9", toc: "  indentSize: 9", code: "MDTLE-E004", message: "toc.indentSize: expected an integer from 1 to 8" },
    { name: "orderedList not a boolean", toc: "  orderedList: maybe", code: "MDTLE-E004", message: "toc.orderedList: expected a boolean" },
  ];

  it.each(BAD)("config error, $name: exit 2 with the code on stderr, no file is read or written", async ({ toc, code, message }) => {
    const before = withList(STALE);
    const project = guideProject(before, withToc(toc));
    project.age(GUIDE_FILE);
    const fixed = await run(project, ["--fix-toc"]);
    expect(fixed.exitCode).toBe(2);
    expect(fixed.stderr).toContain(`error ${code}: ${message}`);
    expect(fixed.stdout).not.toContain("fixed [toc]");
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
  });
});
