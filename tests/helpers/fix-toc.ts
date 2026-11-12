/**
 * Helpers of the `--fix-toc` CLI tests (docs/spec.md 2.14 "TOC generator"). The generator writes
 * the targets in place, so every test works on a temporary copy of a project and removes it
 * afterwards (`removeProjects` in an `afterEach`). The expected texts live in the tests.
 */
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fixturePath, readFixture } from "./fixtures.js";
import { parseJson, runCliAt, type CliRun } from "./cli.js";

/** The time a file is given before a run, so a write shows in its modification time. */
export const OLD_TIME = new Date("2001-02-03T04:05:06Z");

/** A temporary project directory. */
export interface TempProject {
  readonly dir: string;
  /** Text of `relative`, exactly as stored (line endings and BOM kept). */
  read(relative: string): string;
  write(relative: string, content: string | Uint8Array): void;
  /** Give `relative` the old modification time. */
  age(relative: string): void;
  /** Modification time of `relative` in ms. */
  mtime(relative: string): number;
}

const made: string[] = [];

/** Remove every project made by the test file. */
export function removeProjects(): void {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
}

function wrap(dir: string): TempProject {
  const at = (relative: string): string => join(dir, relative);
  return {
    dir,
    read: (relative) => readFileSync(at(relative), "utf8"),
    write(relative, content) {
      mkdirSync(dirname(at(relative)), { recursive: true });
      writeFileSync(at(relative), content);
    },
    age: (relative) => utimesSync(at(relative), OLD_TIME, OLD_TIME),
    mtime: (relative) => statSync(at(relative)).mtimeMs,
  };
}

/** A project made of `files` (relative path to text). */
export function tempProject(files: Readonly<Record<string, string>>): TempProject {
  const dir = mkdtempSync(join(tmpdir(), "mtl-fix-toc-"));
  made.push(dir);
  const project = wrap(dir);
  for (const [relative, content] of Object.entries(files)) project.write(relative, content);
  return project;
}

/** A copy of `tests/fixtures/cli/<name>/`. */
export function fixtureProject(name: string): TempProject {
  const dir = mkdtempSync(join(tmpdir(), "mtl-fix-toc-"));
  made.push(dir);
  cpSync(fixturePath("cli", name), dir, { recursive: true });
  return wrap(dir);
}

/** A fixture file with LF line endings, whatever the checkout did to it. */
export const fixtureText = (name: string, file: string): string => readFixture("cli", name, file).replace(/\r\n/g, "\n");

/** The parts of the lint JSON document (spec 8.5) that the `--fix-toc` tests read. */
export interface FixJson {
  readonly schemaVersion: number;
  readonly results: readonly { readonly files: readonly FixJsonFile[] }[];
  readonly runErrors: readonly { readonly code: string; readonly message: string; readonly pair?: string; readonly root?: string }[];
  readonly unmatched: readonly string[];
  readonly summary: Readonly<Record<string, number>>;
}

export interface FixJsonFile {
  readonly path: string;
  readonly status: string;
  readonly errors: readonly { readonly code: string }[];
  readonly warnings: readonly unknown[];
  readonly tocFixed?: readonly { readonly startLine: number; readonly endLine: number }[];
}

export const run = (project: TempProject, args: readonly string[]): Promise<CliRun> => runCliAt(project.dir, args);

/** A JSON run: the result and the parsed document. */
export async function runJson(project: TempProject, args: readonly string[]): Promise<{ readonly result: CliRun; readonly json: FixJson }> {
  const result = await runCliAt(project.dir, ["--format", "json", ...args]);
  return { result, json: parseJson(result.stdout) as unknown as FixJson };
}

/** Every file object of a JSON run, in output order. */
export const filesOf = (json: FixJson): readonly FixJsonFile[] => json.results.flatMap((block) => block.files);

/** The file object of `path`; throws when the run did not lint it. */
export function fileOf(json: FixJson, path: string): FixJsonFile {
  const found = filesOf(json).find((file) => file.path === path);
  if (found === undefined) throw new Error(`${path} was not linted`);
  return found;
}

/** The codes of the errors of a file, sorted (a TOC finding has no `line` in JSON: its anchor is not reported there). */
export const errorsOf = (file: FixJsonFile): string[] => file.errors.map((error) => error.code).sort();
