/**
 * MDTLE-S401 unknown-comment-tag (src/rules/syntax.ts, docs/spec.md 2.6, 4.3), via `--verify`. A
 * tag-shaped bracket of no known family that is the WHOLE content of a body comment
 * (`<!-- [nope:x] -->`). A warning: the template stays ok. A bracket inside comment prose, in a
 * fence, or a directive comment is not reported. The heading form is MDTLE-S101.
 */
import { describe, expect, it } from "vitest";
import { createRegistry } from "../../../src/engine/registry.js";
import { expectTemplateCases, verifyFixture, type VerifyCase } from "../../helpers/verify.js";

const CODE = "MDTLE-S401";
const DIR = "tests/fixtures/templates/MDTLE-S401";

/** Case -> fixture `<name>.md` -> expected `--verify` result. */
const CASES: readonly VerifyCase[] = [
  // A known tag comment and a prose comment holding a bracket in text: nothing to report.
  { name: "pass-known-tag-comment-and-prose-comment", exitCode: 0, status: "ok", diagnostics: [] },
  // The comment on line 7 holds only `[nope:x]`; the tag's `[` is column 6.
  {
    name: "fail-unknown-tag-in-comment",
    exitCode: 0,
    status: "ok",
    diagnostics: [{ code: CODE, severity: "warning", message: "Comment at line 7: unknown tag [nope:x]", line: 7, column: 6, sourceLine: "<!-- [nope:x] -->" }],
  },
];

describe("MDTLE-S401 unknown-comment-tag (--verify)", { tags: ["MDTLE-S401", "syntax"] }, () => {
  it("is registered in category syntax, warning, phase template", () => {
    expect(createRegistry().byCode.get(CODE)).toMatchObject({ name: "unknown-comment-tag", category: "syntax", severity: "warning", phase: "template" });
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
