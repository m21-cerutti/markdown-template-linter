/**
 * `--fix-toc` write failure, MDTLE-E104 (docs/spec.md 2.14, 4.3 table, 7.5): a file that cannot be
 * written is a run error (exit 2), the file is linted as it is on disk and the other files are
 * still processed (D14). The write is injected: `writeUtf8` of the runner fails for `locked.md`
 * and is the real one for every other file. A second test uses a real read-only file when the
 * platform enforces it (Windows read-only attribute, a non-root POSIX user); it is skipped
 * otherwise, with the reason in its title.
 */
import { accessSync, chmodSync, constants, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fileOf, fixtureProject, fixtureText, removeProjects, run, runJson, type TempProject } from "../../helpers/fix-toc.js";

vi.mock("../../../src/runner/files.js", async (importOriginal) => {
  const original = await importOriginal<typeof import("../../../src/runner/files.js")>();
  return {
    ...original,
    writeUtf8: async (path: string, text: string): Promise<string | null> => (/[\\/]locked\.md$/.test(path) ? "cannot write file (EACCES)" : original.writeUtf8(path, text)),
  };
});

afterEach(removeProjects);

const GUIDE = fixtureText("fix-toc-guide", "docs/guide.md");
const LINES = GUIDE.split("\n");
const STALE = [...LINES.slice(0, 9), LINES[9] ?? "", LINES[11] ?? "", ...LINES.slice(12)].join("\n");

const twoFiles = (): TempProject => {
  const project = fixtureProject("fix-toc-guide");
  project.write("docs/free.md", STALE);
  project.write("docs/locked.md", STALE);
  return project;
};

describe("--fix-toc write failure (MDTLE-E104)", () => {
  it("plain: the error is on stderr, exit 2, the unwritable file is linted as it is, the other file is still fixed", async () => {
    const project = twoFiles();
    const fixed = await run(project, ["--fix-toc", "--format", "plain"]);
    expect(fixed.exitCode).toBe(2);
    expect(fixed.stderr).toBe("error MDTLE-E104: cannot write fixed TOC: docs/locked.md (cannot write file (EACCES))\n");
    expect(project.read("docs/locked.md")).toBe(STALE);
    expect(project.read("docs/free.md")).toBe(GUIDE);
    // The real atomic write of free.md left no temp file behind.
    expect(readdirSync(join(project.dir, "docs")).sort()).toEqual(["free.md", "guide.md", "locked.md"]);
    // free.md: fixed and passing, with the row; locked.md: no row (nothing was written), its finding stays.
    expect(fixed.stdout).toContain("  PASS docs/free.md\n      fixed [toc] lines 10-12\n");
    expect(fixed.stdout).toContain("  FAIL docs/locked.md\n      error MDTLE-H302");
    expect(fixed.stdout).toContain("Run errors:   1");
  });

  it("JSON: the run error carries the pair and the root, the unwritable file has no tocFixed, summary.exitCode is 2", async () => {
    const project = twoFiles();
    const { json, result } = await runJson(project, ["--fix-toc"]);
    expect(result.exitCode).toBe(2);
    expect(result.stderr).toBe("");
    expect(json.runErrors).toEqual([{ code: "MDTLE-E104", severity: "error", message: "cannot write fixed TOC: docs/locked.md (cannot write file (EACCES))", pair: "guides", root: "project" }]);
    expect(fileOf(json, "docs/locked.md")).toMatchObject({ status: "fail", errors: [expect.objectContaining({ code: "MDTLE-H302" })] });
    expect(fileOf(json, "docs/locked.md")).not.toHaveProperty("tocFixed");
    expect(fileOf(json, "docs/free.md")).toMatchObject({ status: "pass", tocFixed: [{ startLine: 10, endLine: 12 }] });
    expect(json.summary).toMatchObject({ runErrors: 1, exitCode: 2 });
  });
});

/** True when a read-only file refuses a write here (not the case for root on POSIX). */
function readOnlyIsEnforced(): boolean {
  const dir = mkdtempSync(join(tmpdir(), "mtl-fix-toc-probe-"));
  const file = join(dir, "probe.md");
  try {
    writeFileSync(file, "x");
    chmodSync(file, 0o444);
    try {
      accessSync(file, constants.W_OK);
      return false;
    } catch {
      return true;
    }
  } finally {
    chmodSync(file, 0o644);
    rmSync(dir, { recursive: true, force: true });
  }
}

describe("--fix-toc write failure on a real read-only file", () => {
  it.skipIf(!readOnlyIsEnforced())("a read-only file: MDTLE-E104, exit 2, file unchanged (skipped where the platform lets a read-only file be written, e.g. root)", async () => {
    const project = fixtureProject("fix-toc-guide");
    project.write("docs/guide.md", STALE);
    chmodSync(join(project.dir, "docs", "guide.md"), 0o444);
    try {
      const { json, result } = await runJson(project, ["--fix-toc"]);
      expect(result.exitCode).toBe(2);
      expect(json.runErrors).toHaveLength(1);
      expect(json.runErrors[0]).toMatchObject({ code: "MDTLE-E104" });
      expect(json.runErrors[0]?.message).toMatch(/^cannot write fixed TOC: docs\/guide\.md \(cannot write file \(E[A-Z]+\)\)$/);
      expect(project.read("docs/guide.md")).toBe(STALE);
      // The atomic write left no temp file next to the target.
      expect(readdirSync(join(project.dir, "docs"))).toEqual(["guide.md"]);
      expect(fileOf(json, "docs/guide.md")).not.toHaveProperty("tocFixed");
    } finally {
      chmodSync(join(project.dir, "docs", "guide.md"), 0o644);
    }
  });
});
