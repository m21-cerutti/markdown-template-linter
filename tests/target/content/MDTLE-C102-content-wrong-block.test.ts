/**
 * MDTLE-C102 content-wrong-block (src/rules/content.ts, docs/spec.md 2.6, 4.2, 4.3). A next-block tag
 * comment whose next block has another kind than the tag names: `[content:table]` before a list,
 * a fenced code block or a paragraph, `[content:list]` before a table. A tag comment never binds
 * into a fence: a fence is one block of kind `fence`. A target error, reported once per tag comment.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkTarget, checkTemplate } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { createEnv } from "../../../src/engine/rule.js";
import { expectNameSplit } from "../../helpers/fixtures.js";

const registry = createRegistry();
const CODE = "MDTLE-C102";
const DIR = "tests/fixtures/pairs/MDTLE-C102";

/** Case -> expected MDTLE-C102 messages. The fixture of a case is `DIR/<name>`. */
const CASES = [
  { name: "pass-list-tag-before-a-list", expected: [] },
  { name: "fail-table-tag-before-a-list", expected: ["Section 'Results': [content:table] tag comment on line 7 is followed by a list, not a table"] },
  { name: "fail-list-tag-before-a-table", expected: ["Section 'Results': [content:list] tag comment on line 7 is followed by a table, not a list"] },
  { name: "fail-table-tag-before-a-fence", expected: ["Section 'Results': [content:table] tag comment on line 7 is followed by a fenced code block, not a table"] },
  { name: "fail-list-tag-before-a-paragraph", expected: ["Section 'Results': [content:list] tag comment on line 7 is followed by a paragraph, not a list"] },
] as const;

const read = (path: string): string => readFileSync(fileURLToPath(new URL(`../../../${path}`, import.meta.url)), "utf8");

async function lint(name: string) {
  const fixture = `${DIR}/${name}`;
  const status = await checkTemplate(registry, read(`${fixture}/template.md`));
  if (status.status !== "ok") throw new Error(`${fixture}: template is broken`);
  const found = await checkTarget(registry, status.model, read(`${fixture}/target.md`), `${fixture}/target.md`, createEnv());
  return { found, warnings: status.warnings };
}

describe("MDTLE-C102 content-wrong-block", { tags: ["MDTLE-C102", "content"] }, () => {
  it("is registered in category content, error, target step content", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "content-wrong-block", category: "content", severity: "error", phase: "target", step: "content" });
  });

  it(`has at least 1 pass- case and at least 1 fail- case, one fixture dir each in "${DIR}"`, () => {
    expectNameSplit(CASES);
  });

  for (const testCase of CASES) {
    it(`${testCase.name}: ${DIR}/${testCase.name}`, async () => {
      const { found, warnings } = await lint(testCase.name);
      expect(found.filter((diagnostic) => diagnostic.code === CODE).map((diagnostic) => diagnostic.message)).toEqual(testCase.expected);
      for (const diagnostic of found.filter((item) => item.code === CODE)) expect(diagnostic.severity).toBe("error");
      expect(warnings).toEqual([]);
    });
  }

  it("a wrong-kind tag checks nothing else: no MDTLE-C201 or MDTLE-C301 for it", async () => {
    const { found } = await lint("fail-table-tag-before-a-list");
    expect(found.map((diagnostic) => diagnostic.code)).toEqual([CODE]);
  });
});
