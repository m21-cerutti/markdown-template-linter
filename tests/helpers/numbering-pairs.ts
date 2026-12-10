/**
 * Shared harness of the numbering finding tests (`MDTLE-H108` to `MDTLE-H203`, docs/spec.md 2.15
 * "Numbering check and findings"): lint a fixture pair or two texts with the real registry, read
 * the numbering findings of the result as plain rows, and build the expected rows from the spec
 * message forms. The expected values live in the tests, never here: this file only formats them.
 */
import { expect } from "vitest";
import type { Diagnostic } from "../../src/engine/model.js";
import type { TargetResult } from "../../src/engine/pipeline.js";
import { anchorLineOf } from "../../src/engine/rule.js";

export { caseDirs, codesOf, lintPair, lintTexts, read, registry } from "./toc-pairs.js";

/** True for the six numbering target codes. */
export const isNumberingCode = (code: string): boolean => /^MDTLE-H(10[89]|20[0-3])$/.test(code);

/** One numbering finding as the tests compare it: code, target anchor line, message, `heading` member. */
export interface NumberingRow {
  readonly code: string;
  readonly line: number | null;
  readonly message: string;
  readonly heading: string | undefined;
}

/** The expected finding: `text` is the stored heading text, `detail` the part after `'{text}': `. */
export const numbered = (code: string, line: number, text: string, detail: string): NumberingRow => ({
  code,
  line,
  message: `Heading: '${text}': ${detail}`,
  heading: text,
});

const rowOf = (diagnostic: Diagnostic): NumberingRow => ({ code: diagnostic.code, line: anchorLineOf(diagnostic), message: diagnostic.message, heading: diagnostic.heading });

/** The numbering findings of a result, in emission order. */
export const numberingRows = (result: TargetResult): NumberingRow[] => result.diagnostics.filter((diagnostic) => isNumberingCode(diagnostic.code)).map(rowOf);

/** The codes of every other diagnostic of a result, in emission order. */
export const otherCodes = (result: TargetResult): string[] => result.diagnostics.filter((diagnostic) => !isNumberingCode(diagnostic.code)).map((diagnostic) => diagnostic.code);

/** One fixture case of a rule test: the full list of numbering findings, and the codes of the others. */
export interface PairCase {
  readonly name: string;
  /** Every numbering finding the pair gives, in emission order. A `pass-` case holds none of the file's code. */
  readonly findings: readonly NumberingRow[];
  /** The diagnostics that are not numbering findings (default none), as codes. */
  readonly others?: readonly string[];
}

/** The checks every numbering rule test file shares, on the case table of the file. */
export function expectPairCase(code: string, testCase: PairCase, result: TargetResult): void {
  expect(numberingRows(result)).toEqual(testCase.findings);
  expect(otherCodes(result)).toEqual(testCase.others ?? []);
  const own = testCase.findings.filter((row) => row.code === code);
  if (testCase.name.startsWith("pass-")) expect(own).toEqual([]);
  else expect(own.length).toBeGreaterThan(0);
  for (const diagnostic of result.diagnostics.filter((entry) => isNumberingCode(entry.code))) {
    expect(diagnostic.severity).toBe("error");
  }
}
