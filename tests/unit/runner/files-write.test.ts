/**
 * `writeUtf8` of the runner, the write of `--fix-toc` (docs/spec.md 2.14 "TOC generator" step 6):
 * ATOMIC (a temp file in the directory of the real target, renamed over it), a symlink is written
 * through (the link is kept), the permission bits stay, a read-only target is refused, and on any
 * failure the original is untouched and no temp file stays. The tests read the directory listing,
 * so a leftover temp file shows whatever its name is. Capability guards: symlinks (a file symlink
 * needs a privilege on Windows), read-only enforcement (not for root on POSIX) and permission
 * bits (not on Windows).
 */
import { chmodSync, constants, accessSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { writeUtf8 } from "../../../src/runner/files.js";

let dir = "";

beforeEach(() => {
  dir = realpathSync.native(mkdtempSync(join(tmpdir(), "mtl-write-utf8-")));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

const names = (path: string): string[] => readdirSync(path).sort();

/** True when a read-only file refuses a write here (not the case for root on POSIX). */
function readOnlyIsEnforced(): boolean {
  const probeDir = mkdtempSync(join(tmpdir(), "mtl-write-utf8-probe-"));
  const file = join(probeDir, "probe.md");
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
    rmSync(probeDir, { recursive: true, force: true });
  }
}

/** Create a file symlink; false when the OS refuses (a privilege is needed on Windows). */
function fileLink(target: string, path: string): boolean {
  try {
    symlinkSync(target, path, "file");
    return true;
  } catch {
    return false;
  }
}

describe("writeUtf8: a successful write", () => {
  it("returns null, replaces the text, and leaves no temp file in the directory", async () => {
    const file = join(dir, "a.md");
    writeFileSync(file, "old\n");
    expect(await writeUtf8(file, "new \u00e9\n")).toBeNull();
    expect(readFileSync(file, "utf8")).toBe("new \u00e9\n");
    expect(names(dir)).toEqual(["a.md"]);
  });

  it("writes the text as given: no BOM is added, no line ending is changed", async () => {
    const file = join(dir, "a.md");
    writeFileSync(file, "x");
    expect(await writeUtf8(file, "a\r\nb\n")).toBeNull();
    expect([...readFileSync(file)]).toEqual([0x61, 0x0d, 0x0a, 0x62, 0x0a]);
  });

  it.skipIf(process.platform === "win32")("keeps the permission bits of the target (skipped on Windows: no POSIX mode bits)", async () => {
    const file = join(dir, "a.md");
    writeFileSync(file, "old");
    chmodSync(file, 0o600);
    expect(await writeUtf8(file, "new")).toBeNull();
    expect(statSync(file).mode & 0o777).toBe(0o600);
    expect(names(dir)).toEqual(["a.md"]);
  });
});

describe("writeUtf8: a symlinked target is written through", () => {
  it("the real file gets the text, the link stays a link, no temp file in either directory", async (context) => {
    const realDir = join(dir, "real");
    const linkDir = join(dir, "links");
    mkdirSync(realDir);
    mkdirSync(linkDir);
    const real = join(realDir, "doc.md");
    const link = join(linkDir, "doc.md");
    writeFileSync(real, "old");
    if (!fileLink(real, link)) context.skip();
    expect(await writeUtf8(link, "new")).toBeNull();
    expect(lstatSync(link).isSymbolicLink()).toBe(true);
    expect(lstatSync(real).isSymbolicLink()).toBe(false);
    expect(readFileSync(real, "utf8")).toBe("new");
    expect(readFileSync(link, "utf8")).toBe("new");
    expect(names(realDir)).toEqual(["doc.md"]);
    expect(names(linkDir)).toEqual(["doc.md"]);
  });
});

describe("writeUtf8: a failure leaves the original untouched and no temp file", () => {
  it("a read-only target is refused with a path-free detail, content and directory unchanged (skipped where read-only is not enforced, e.g. root)", async (context) => {
    if (!readOnlyIsEnforced()) context.skip();
    const file = join(dir, "a.md");
    writeFileSync(file, "keep");
    chmodSync(file, 0o444);
    try {
      expect(await writeUtf8(file, "new")).toMatch(/^cannot write file \(E[A-Z]+\)$/);
      expect(readFileSync(file, "utf8")).toBe("keep");
      expect(names(dir)).toEqual(["a.md"]);
    } finally {
      chmodSync(file, 0o644);
    }
  });

  it("a failing rename (the target is a directory): the detail is path-free, the directory is intact, the temp file is removed", async () => {
    const target = join(dir, "target.md");
    mkdirSync(target);
    writeFileSync(join(target, "inner.md"), "keep");
    const detail = await writeUtf8(target, "new");
    expect(detail).toMatch(/^cannot write file \(E[A-Z]+\)$/);
    expect(detail).not.toContain(dir);
    expect(names(dir)).toEqual(["target.md"]);
    expect(names(target)).toEqual(["inner.md"]);
    expect(readFileSync(join(target, "inner.md"), "utf8")).toBe("keep");
  });

  it("a missing target is an error, nothing is created", async () => {
    expect(await writeUtf8(join(dir, "missing.md"), "new")).toBe("cannot write file (ENOENT)");
    expect(names(dir)).toEqual([]);
  });
});
