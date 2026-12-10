/**
 * Shared harness of the TOC finding tests (`MDTLE-H300` to `MDTLE-H307`, docs/spec.md 2.14 "TOC check and
 * findings"): lint a template text and a target text with the real registry, read the TOC findings
 * of the result as plain rows, and build the expected rows from the spec message forms. The
 * expected values live in the tests, never here: this file only formats them.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect } from "vitest";
import type { Diagnostic } from "../../src/engine/model.js";
import { checkTemplate, lintTarget, type TargetResult } from "../../src/engine/pipeline.js";
import { createRegistry } from "../../src/engine/registry.js";
import { anchorLineOf, createEnv, type RuleEnv } from "../../src/engine/rule.js";

export const registry = createRegistry();

const root = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));

/** A repository file as text. */
export const read = (path: string): string => readFileSync(root(path), "utf8");

/** The case folder names of a pair fixture folder, sorted. */
export const caseDirs = (dir: string): string[] => readdirSync(root(dir)).sort();

/** True for the eight TOC codes. */
export const isTocCode = (code: string): boolean => /^MDTLE-H30[0-7]$/.test(code);

/** One TOC finding as the tests compare it: code, target anchor line, message, `heading` member. */
export interface TocRow {
  readonly code: string;
  readonly line: number | null;
  readonly message: string;
  readonly heading: string | undefined;
}

/**
 * The expected finding. `label` is the `{label}` of the message (`Section '{text}'`, or the
 * `'{parent} > {text}'` form); `heading` of the diagnostic is the stored text of the TOC heading M,
 * which is the last part of the label.
 */
export const finding = (code: string, line: number, text: string, label = "Summary"): TocRow => ({
  code,
  line,
  message: `Heading: Section '${label}': [toc] ${text}`,
  heading: label.split(" > ").at(-1),
});

/** Lint a template text and a target text. Throws on a broken template. */
export async function lintTexts(templateText: string, targetText: string, env: RuleEnv = createEnv()): Promise<TargetResult> {
  const status = await checkTemplate(registry, templateText);
  if (status.status !== "ok") throw new Error(`template is broken: ${status.diagnostics.map((diagnostic) => diagnostic.code).join(", ")}`);
  return lintTarget(registry, status.model, targetText, "target.md", env);
}

/** The pair of a fixture folder, linted. */
export const lintPair = (dir: string, name: string, env?: RuleEnv): Promise<TargetResult> => lintTexts(read(`${dir}/${name}/template.md`), read(`${dir}/${name}/target.md`), env);

/** The TOC findings of a result, in emission order. */
export function tocRows(result: TargetResult): TocRow[] {
  return result.diagnostics.filter((diagnostic) => isTocCode(diagnostic.code)).map(rowOf);
}

/** The codes of every other diagnostic of a result, in emission order. */
export const otherCodes = (result: TargetResult): string[] => result.diagnostics.filter((diagnostic) => !isTocCode(diagnostic.code)).map((diagnostic) => diagnostic.code);

/** Every diagnostic code of a result, in emission order. */
export const codesOf = (result: TargetResult): string[] => result.diagnostics.map((diagnostic) => diagnostic.code);

function rowOf(diagnostic: Diagnostic): TocRow {
  return { code: diagnostic.code, line: anchorLineOf(diagnostic), message: diagnostic.message, heading: diagnostic.heading };
}

/** One fixture case of a rule test: the full list of TOC findings, and the codes of the others. */
export interface PairCase {
  readonly name: string;
  /** Every TOC finding the pair gives, in emission order. A `pass-` case holds none of the file's code. */
  readonly findings: readonly TocRow[];
  /** The diagnostics that are not TOC findings (default none), as codes. */
  readonly others?: readonly string[];
}

/** The checks every TOC rule test file shares, on the case table of the file. */
export function expectPairCase(code: string, testCase: PairCase, result: TargetResult): void {
  expect(tocRows(result)).toEqual(testCase.findings);
  expect(otherCodes(result)).toEqual(testCase.others ?? []);
  const own = testCase.findings.filter((row) => row.code === code);
  if (testCase.name.startsWith("pass-")) expect(own).toEqual([]);
  else expect(own.length).toBeGreaterThan(0);
  for (const diagnostic of result.diagnostics.filter((entry) => isTocCode(entry.code))) {
    expect(diagnostic.severity).toBe("error");
  }
}
