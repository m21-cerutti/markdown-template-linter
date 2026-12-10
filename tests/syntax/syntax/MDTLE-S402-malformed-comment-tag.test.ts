/**
 * MDTLE-S402 malformed-comment-tag (src/rules/syntax.ts, docs/spec.md 2.6, 4.3), via `--verify`. A
 * known family with bad syntax as the WHOLE content of a body comment: `<!-- [content:nope] -->`
 * (bad type) or `<!-- [content] -->` (no type). A warning: the template stays ok. The heading
 * form is MDTLE-S102.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MDTLE-S402";
const DIR = "tests/fixtures/templates/MDTLE-S402";

const malformed = (tag: string) => ({ code: CODE, severity: "warning", message: `Comment at line 7: malformed tag ${tag}`, line: 7, column: expect.any(Number) as number, sourceLine: `<!-- ${tag} -->` }) as const;

/** Case -> fixture `<name>.md` -> expected `--verify` result. */
const CASES: readonly VerifyCase[] = [
  { name: "pass-well-formed-tag-comment", exitCode: 0, status: "ok", diagnostics: [] },
  { name: "fail-known-family-with-bad-type", exitCode: 0, status: "ok", diagnostics: [malformed("[content:nope]")] },
  { name: "fail-known-family-without-type", exitCode: 0, status: "ok", diagnostics: [malformed("[content]")] },
];

describe("MDTLE-S402 malformed-comment-tag (--verify)", { tags: ["MDTLE-S402", "syntax"] }, () => {
  it("is registered in category syntax, warning, phase template", () => {
    expect(createRegistry().byCode.get(CODE)).toMatchObject({ name: "malformed-comment-tag", category: "syntax", severity: "warning", phase: "template" });
  });

  it(`has at least 1 pass- case and at least 1 fail- case, one fixture file each in "${DIR}"`, () => {
    expectTemplateCases(CODE, CASES);
  });

  for (const testCase of CASES) {
    it(`${testCase.name}: ${DIR}/${testCase.name}.md`, async () => {
      expect(await verifyFixture(CODE, testCase.name)).toEqual({ exitCode: testCase.exitCode, status: testCase.status, diagnostics: testCase.diagnostics });
    });
  }
});
