/**
 * MDTLE-C101 content-dangling-tag (src/rules/content.ts, docs/spec.md 2.6, 4.2, 4.3). A next-block tag
 * comment (`<!-- [content:table] -->`) with no block after it: a heading or the end of the file
 * follows. Blank lines and other comments between the tag and its block are skipped. A target
 * error, reported once per tag comment of the template, never per matched section.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { checkTarget, checkTemplate } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { anchorLineOf, createEnv } from "../../../src/engine/rule.js";
import { expectNameSplit } from "../../helpers/fixtures.js";

const registry = createRegistry();
const CODE = "MDTLE-C101";
const DIR = "tests/fixtures/pairs/MDTLE-C101";

/** Case -> expected MDTLE-C101 messages. The fixture of a case is `DIR/<name>`. */
const CASES = [
  { name: "pass-tag-comment-before-its-block", expected: [] },
  { name: "fail-tag-comment-before-child-heading", expected: ["Section 'Results': [content:table] tag comment on line 7 has no block after it (a heading follows)"] },
  { name: "fail-tag-comment-before-sibling-heading", expected: ["Section 'Results': [content:list] tag comment on line 7 has no block after it (a heading follows)"] },
  { name: "fail-tag-comment-at-end-of-file", expected: ["Section 'Results': [content:table] tag comment on line 7 has no block after it (the file ends)"] },
  // Before the first heading there is no section: the label names the template line.
  { name: "fail-tag-comment-before-first-heading", expected: ["Template line 5: [content:table] tag comment on line 5 has no block after it (a heading follows)"] },
] as const;

const read = (path: string): string => readFileSync(fileURLToPath(new URL(`../../../${path}`, import.meta.url)), "utf8");

async function lint(name: string) {
  const fixture = `${DIR}/${name}`;
  const status = await checkTemplate(registry, read(`${fixture}/template.md`));
  if (status.status !== "ok") throw new Error(`${fixture}: template is broken`);
  const found = await checkTarget(registry, status.model, read(`${fixture}/target.md`), `${fixture}/target.md`, createEnv());
  return { found: found.filter((diagnostic) => diagnostic.code === CODE), warnings: status.warnings };
}

describe("MDTLE-C101 content-dangling-tag", { tags: ["MDTLE-C101", "content"] }, () => {
  it("is registered in category content, error, target step content", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "content-dangling-tag", category: "content", severity: "error", phase: "target", step: "content" });
  });

  it(`has at least 1 pass- case and at least 1 fail- case, one fixture dir each in "${DIR}"`, () => {
    expectNameSplit(CASES);
  });

  for (const testCase of CASES) {
    it(`${testCase.name}: ${DIR}/${testCase.name}`, async () => {
      const { found, warnings } = await lint(testCase.name);
      expect(found.map((diagnostic) => diagnostic.message)).toEqual(testCase.expected);
      for (const diagnostic of found) expect(diagnostic.severity).toBe("error");
      expect(warnings).toEqual([]);
    });
  }

  it("anchors the finding on the target heading of the section, none before the first heading", async () => {
    expect((await lint("fail-tag-comment-before-child-heading")).found.map((diagnostic) => anchorLineOf(diagnostic))).toEqual([5]);
    expect((await lint("fail-tag-comment-before-first-heading")).found.map((diagnostic) => anchorLineOf(diagnostic))).toEqual([null]);
  });

  it("reports a dangling tag comment once, however many sections of the target match", async () => {
    const template = '---\ntitle: "string"\n---\n\n## Step [pattern:"Step {digits}"] [repeat-rules:same-level]\n\n<!-- [content:table] -->\n';
    const target = '---\ntitle: "x"\n---\n\n## Step 1\n\n## Step 2\n\n## Step 3\n';
    const status = await checkTemplate(registry, template);
    if (status.status !== "ok") throw new Error("template is broken");
    const found = await checkTarget(registry, status.model, target, "t.md", createEnv());
    expect(found.filter((diagnostic) => diagnostic.code === CODE)).toHaveLength(1);
  });
});
