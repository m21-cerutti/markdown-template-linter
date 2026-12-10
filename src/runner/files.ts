/**
 * File system helpers of the runner: strict UTF-8 reads and the checks the run
 * does on template, root and target paths. Nothing here throws for a missing or
 * unreadable path.
 */
import { randomBytes } from "node:crypto";
import { constants } from "node:fs";
import { access, chmod, readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";

/** `bom`: the file starts with a UTF-8 BOM, which the decoder drops from `text` (`--fix-toc` writes it back). */
export type ReadResult = { readonly ok: true; readonly text: string; readonly bom: boolean } | { readonly ok: false; readonly detail: string };

/** Strict UTF-8 read. The detail is path free (no personal path in a message). */
export async function readUtf8(path: string): Promise<ReadResult> {
  try {
    const bytes = await readFile(path);
    return {
      ok: true,
      text: new TextDecoder("utf-8", { fatal: true }).decode(bytes),
      bom: bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf,
    };
  } catch (error) {
    if (error instanceof TypeError) return { ok: false, detail: "file is not valid UTF-8" };
    const code = (error as { code?: unknown }).code;
    return {
      ok: false,
      detail: typeof code === "string" ? `cannot read file (${code})` : "cannot read file",
    };
  }
}

/**
 * Atomic UTF-8 write (`--fix-toc`): the text goes to a temp file in the directory of the real
 * target (a symlink is resolved first, so the link is kept) and is renamed over it, so a crash
 * never leaves a half-written file. A read-only target is refused as a plain write would (the
 * rename alone would replace it), the permission bits of the target are kept, a hard link is
 * not (the target becomes a new file). `null` on success, else a path-free detail as
 * `readUtf8` gives; the temp file is removed on any failure (only one this call created: an
 * existing file at the temp name, EEXIST, is left alone).
 */
export async function writeUtf8(path: string, text: string): Promise<string | null> {
  let temp: string | null = null;
  try {
    const real = await realpath(path);
    const mode = (await stat(real)).mode & 0o7777;
    await access(real, constants.W_OK);
    const candidate = join(dirname(real), `.${basename(real)}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`);
    try {
      await writeFile(candidate, text, { encoding: "utf8", flag: "wx", mode });
    } catch (error) {
      // EEXIST: the file is not ours, so it must survive the cleanup below.
      if ((error as { code?: unknown }).code !== "EEXIST") temp = candidate;
      throw error;
    }
    temp = candidate;
    await chmod(temp, mode);
    await rename(temp, real);
    return null;
  } catch (error) {
    if (temp !== null) await rm(temp, { force: true }).catch(() => undefined);
    const code = (error as { code?: unknown }).code;
    return typeof code === "string" ? `cannot write file (${code})` : "cannot write file";
  }
}

export const isDirectory = async (path: string): Promise<boolean> => {
  try {
    return (await stat(path)).isDirectory();
  } catch {
    return false;
  }
};

export const isRegularFile = async (path: string): Promise<boolean> => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

/** `MDTLE-E100` when the path does not exist, `MDTLE-E101` when it is not a regular file (spec 4.3). */
export async function templateProblem(path: string): Promise<"MDTLE-E100" | "MDTLE-E101" | null> {
  try {
    return (await stat(path)).isFile() ? null : "MDTLE-E101";
  } catch {
    return "MDTLE-E100";
  }
}

/** Comparison key of a folded path: case-insensitive on Windows only. */
export const pathKey = (path: string): string => (process.platform === "win32" ? path.toLowerCase() : path);

export const samePath = (a: string, b: string): boolean => pathKey(a) === pathKey(b);
