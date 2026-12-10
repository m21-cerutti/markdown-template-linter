/**
 * CLI `--fix-toc`, what the run prints and returns (docs/spec.md 2.14 "TOC generator", 7.1, 7.5,
 * 8.2, 8.5, docs/cli.md): the `fixed [toc] lines S-E` row in text and plain, `--quiet`, the JSON
 * member `tocFixed` and the key order of the document, the usage errors (`--fix-toc --verify` is
 * MDTLE-E203, an unknown flag is still MDTLE-E200), `--help`, stdout, stderr and exit codes.
 */
import { afterEach, describe, expect, it } from "vitest";
import { USAGE } from "../../../src/cli/args.js";
import { fileOf, fixtureProject, fixtureText, OLD_TIME, removeProjects, run, runJson, tempProject, type TempProject } from "../../helpers/fix-toc.js";
import { VERSION } from "../../helpers/cli.js";

afterEach(removeProjects);

const GUIDE_FILE = "docs/guide.md";
const GUIDE = fixtureText("fix-toc-guide", GUIDE_FILE);
const LINES = GUIDE.split("\n");
const STALE = [LINES[9] ?? "", LINES[11] ?? ""];
const withList = (list: readonly string[]): string => [...LINES.slice(0, 9), ...list, ...LINES.slice(12)].join("\n");
const HINT = "Try 'mdtl --help' for usage.";

const guideProject = (target: string): TempProject => {
  const project = fixtureProject("fix-toc-guide");
  project.write(GUIDE_FILE, target);
  return project;
};

/** Plain-format report of one passing file (the layout of spec 8.2), with `rows` under the file line. */
const plainReport = (rows: readonly string[]): string =>
  [
    `mdtl ${VERSION}`,
    "Config: md-template-lint.yml",
    "========================",
    "",
    "Template: templates/guide.template.md",
    "Target:   docs/*.md (1 file(s))",
    "",
    "  PASS docs/guide.md",
    ...rows,
    "",
    "========================",
    "Summary",
    "========================",
    "Total files:  1",
    "Passed:       1",
    "Failed:       0",
    "Warnings:     0 (in 0 file(s))",
    "Templates:    1 checked, 0 broken",
    "",
    "All files passed!",
    "========================",
    "",
  ].join("\n");

describe("--fix-toc text output (spec 8.2)", () => {
  it("plain: one `fixed [toc] lines S-E` row under the file line, before its diagnostics; stderr empty, exit 0", async () => {
    const project = guideProject(withList(STALE));
    const fixed = await run(project, ["--fix-toc", "--format", "plain"]);
    expect(fixed.stdout).toBe(plainReport(["      fixed [toc] lines 10-12"]));
    expect(fixed.stderr).toBe("");
    expect(fixed.exitCode).toBe(0);
  });

  it("plain: the second run prints no row (nothing was rewritten)", async () => {
    const project = guideProject(withList(STALE));
    await run(project, ["--fix-toc"]);
    const second = await run(project, ["--fix-toc", "--format", "plain"]);
    expect(second.stdout).toBe(plainReport([]));
    expect(second.exitCode).toBe(0);
  });

  it("plain: a run without the flag prints no row even for a file that needs a rewrite", async () => {
    const project = guideProject(withList(STALE));
    const check = await run(project, ["--format", "plain"]);
    expect(check.stdout).not.toContain("fixed [toc]");
    expect(check.exitCode).toBe(1);
  });

  it("text (pretty): the same row under the ✓ file line", async () => {
    const project = guideProject(withList(STALE));
    const fixed = await run(project, ["--fix-toc"]);
    expect(fixed.stdout).toContain("  ✓ docs/guide.md\n      fixed [toc] lines 10-12\n");
    expect(fixed.exitCode).toBe(0);
  });

  it("--quiet: a fixed file that passes prints nothing at all, the file is still rewritten", async () => {
    const project = guideProject(withList(STALE));
    const fixed = await run(project, ["--fix-toc", "--quiet"]);
    expect(fixed).toMatchObject({ stdout: "", stderr: "", exitCode: 0 });
    expect(project.read(GUIDE_FILE)).toBe(GUIDE);
  });

  describe("a fixed file that still fails (exit 1)", () => {
    // The frontmatter lacks the required `title`: the list is rewritten and the lint of the written text fails.
    const failing = (): TempProject => guideProject(withList(STALE).replace("title: Guide", "other: x"));

    it("the row comes after the file line and before the error line", async () => {
      const project = failing();
      const fixed = await run(project, ["--fix-toc", "--format", "plain"]);
      const file = fixed.stdout.indexOf("  FAIL docs/guide.md\n");
      const row = fixed.stdout.indexOf("      fixed [toc] lines 10-12\n");
      const error = fixed.stdout.indexOf("      error MDTLE-P001");
      expect(file).toBeGreaterThanOrEqual(0);
      expect(row).toBeGreaterThan(file);
      expect(error).toBeGreaterThan(row);
      expect(fixed.stderr).toBe("");
      expect(fixed.exitCode).toBe(1);
      expect(project.read(GUIDE_FILE)).toBe(GUIDE.replace("title: Guide", "other: x"));
    });

    it("--quiet prints the failing file and its error, never the row", async () => {
      const fixed = await run(failing(), ["--fix-toc", "--quiet", "--format", "plain"]);
      expect(fixed.stdout).toContain("  FAIL docs/guide.md\n      error MDTLE-P001");
      expect(fixed.stdout).not.toContain("fixed [toc]");
      expect(fixed.exitCode).toBe(1);
    });

    it("JSON keeps tocFixed with --quiet (--quiet does not shrink JSON)", async () => {
      const { json, result } = await runJson(failing(), ["--fix-toc", "--quiet"]);
      expect(fileOf(json, GUIDE_FILE)).toMatchObject({ status: "fail", tocFixed: [{ startLine: 10, endLine: 12 }] });
      expect(result.exitCode).toBe(1);
      expect(json.summary).toMatchObject({ exitCode: 1, failed: 1 });
    });
  });

  it("two [toc] headings in one file: one row per rewritten list, in line order, ranges in the written file", async () => {
    const template = ["---", 'title: "string"', "---", "", "# Guide", "", "## First [toc]", "", "## Setup", "", "### Install", "", "## Second [toc] [toc:from:3]", "", "## Usage"].join("\n");
    const target = (first: string, second: string): string => ["---", "title: Doc", "---", "", "# Guide", "", "## First", "", first, "", "## Setup", "", "### Install", "", "## Second", "", second, "", "## Usage"].join("\n");
    const project = tempProject({
      "md-template-lint.yml": "pairs:\n  - name: docs\n    template: templates/doc.template.md\n    include: docs/*.md\n",
      "templates/doc.template.md": template,
      "docs/doc.md": target("- [Setup](#setup)", "- [Nothing](#nothing)"),
    });
    const fixed = await run(project, ["--fix-toc", "--format", "plain"]);
    const first = ["- [First](#first)", "- [Setup](#setup)", "  - [Install](#install)", "- [Second](#second)", "- [Usage](#usage)"].join("\n");
    expect(project.read("docs/doc.md")).toBe(target(first, "- [Install](#install)"));
    expect(fixed.stdout).toContain("  PASS docs/doc.md\n      fixed [toc] lines 9-13\n      fixed [toc] lines 21-21\n");
    expect(fixed.exitCode).toBe(0);
    // Second run: a fixed point.
    project.age("docs/doc.md");
    const second = await runJson(project, ["--fix-toc"]);
    expect(fileOf(second.json, "docs/doc.md")).not.toHaveProperty("tocFixed");
    expect(project.mtime("docs/doc.md")).toBe(OLD_TIME.getTime());
  });
});

describe("--fix-toc JSON output (spec 8.5)", () => {
  it("tocFixed is an array of {startLine, endLine}, right after warnings; schemaVersion stays 1", async () => {
    const project = guideProject(withList(STALE));
    const { json, result } = await runJson(project, ["--fix-toc"]);
    const document = JSON.parse(result.stdout) as { schemaVersion: number; results: { files: Record<string, unknown>[] }[] };
    expect(json.schemaVersion).toBe(1);
    expect(Object.keys(document)).toEqual(["schemaVersion", "tool", "version", "mode", "config", "results", "runErrors", "runWarnings", "unmatched", "summary"]);
    const file = document.results[0]?.files[0] ?? {};
    expect(Object.keys(file)).toEqual(["path", "status", "errors", "warnings", "tocFixed"]);
    expect(file["tocFixed"]).toEqual([{ startLine: 10, endLine: 12 }]);
    expect(Object.keys((file["tocFixed"] as object[])[0] ?? {})).toEqual(["startLine", "endLine"]);
    expect(result.stderr).toBe("");
    expect(result.exitCode).toBe(0);
  });

  it("the member is absent when nothing was rewritten: after a second run, without the flag, and for a refused list", async () => {
    const project = guideProject(withList(STALE));
    await runJson(project, ["--fix-toc"]);
    for (const args of [["--fix-toc"], []]) {
      const { result } = await runJson(project, args);
      const file = (JSON.parse(result.stdout) as { results: { files: Record<string, unknown>[] }[] }).results[0]?.files[0] ?? {};
      expect(Object.keys(file)).toEqual(["path", "status", "errors", "warnings"]);
    }
    const refused = guideProject(withList([]));
    const { json } = await runJson(refused, ["--fix-toc"]);
    expect(fileOf(json, GUIDE_FILE)).not.toHaveProperty("tocFixed");
  });

  it("the summary and exit code are those of the lint of the written files", async () => {
    const { json, result } = await runJson(guideProject(withList(STALE)), ["--fix-toc"]);
    expect(json.summary).toMatchObject({ files: 1, passed: 1, failed: 0, runErrors: 0, exitCode: 0 });
    expect(result.exitCode).toBe(0);
  });
});

describe("--fix-toc usage (spec 7.1)", () => {
  it("--fix-toc with --verify is MDTLE-E203: exit 2 on stderr, nothing on stdout, no file read or written", async () => {
    const before = withList(STALE);
    const project = guideProject(before);
    project.age(GUIDE_FILE);
    for (const args of [
      ["--fix-toc", "--verify"],
      ["--verify", "--fix-toc"],
      ["--fix-toc", "--verify", "--format", "json"],
      ["--fix-toc", "--verify", "templates/guide.template.md"],
    ]) {
      const fixed = await run(project, args);
      expect(fixed.exitCode).toBe(2);
      expect(fixed.stdout).toBe("");
      expect(fixed.stderr).toBe(`error MDTLE-E203: --fix-toc cannot be used with --verify\n${HINT}\n`);
      expect(fixed.ioCalls).toEqual([]);
    }
    expect(project.read(GUIDE_FILE)).toBe(before);
    expect(project.mtime(GUIDE_FILE)).toBe(OLD_TIME.getTime());
  });

  it("an unknown flag next to --fix-toc is still MDTLE-E200 and nothing is written", async () => {
    const before = withList(STALE);
    const project = guideProject(before);
    for (const [args, message] of [
      [["--fix-toc", "--bogus"], "unknown option: --bogus"],
      [["--fix-toc=1"], "unknown option: --fix-toc=1"],
    ] as const) {
      const fixed = await run(project, args);
      expect(fixed).toMatchObject({ stdout: "", stderr: `error MDTLE-E200: ${message}\n${HINT}\n`, exitCode: 2 });
    }
    const format = await run(project, ["--fix-toc", "--format", "xml"]);
    expect(format.stderr).toBe(`error MDTLE-E202: invalid value 'xml' for --format (expected text, plain or json)\n${HINT}\n`);
    expect(project.read(GUIDE_FILE)).toBe(before);
  });

  it("--help lists the flag and wins over everything", async () => {
    const help = await run(guideProject(GUIDE), ["--fix-toc", "--verify", "--help"]);
    expect(help).toMatchObject({ stderr: "", exitCode: 0, stdout: USAGE });
    expect(help.stdout).toContain("  --fix-toc         Rewrite the [toc] lists of the targets, then lint\n");
  });

  it("exit codes of the whole run: clean 0, a lint failure after the fix 1, a usage error 2", async () => {
    const clean = await run(guideProject(withList(STALE)), ["--fix-toc"]);
    expect([clean.exitCode, clean.stderr]).toEqual([0, ""]);
    const failing = await run(guideProject(withList([])), ["--fix-toc"]);
    expect([failing.exitCode, failing.stderr]).toEqual([1, ""]);
    const usage = await run(guideProject(GUIDE), ["--fix-toc", "--verify"]);
    expect(usage.exitCode).toBe(2);
  });
});
