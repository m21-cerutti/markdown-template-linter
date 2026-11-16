/**
 * CLI `--verify` of a template with the TOC tags (docs/spec.md 2.14 "TOC output", 8.3, 8.5): the
 * heading rule tokens `toc`, `toc:from:N`, `toc:depth:N` and `toc:omit` print last in the rules
 * list, after `unique-headings-names`, in the order toc, from, depth, omit (text and JSON `rules`),
 * and the verify JSON template keys are unchanged. The template is written to a temporary
 * directory, so no `verify-` fixture group is touched.
 */
import { afterEach, describe, expect, it } from "vitest";
import { removeProjects, run, tempProject, type TempProject } from "../../helpers/fix-toc.js";
import { parseJson } from "../../helpers/cli.js";

afterEach(removeProjects);

const TEMPLATE = [
  "---",
  'title: "string"',
  "---",
  "",
  "# Doc",
  "",
  "## A [toc]",
  "",
  "## B [toc:from:2]",
  "",
  "## C [toc:depth:3]",
  "",
  "## D [toc:omit]",
  "",
  "## E [toc:omit] [TOC:Depth:3] [toc:from:2] [toc]",
  "",
  "## F",
  "",
  "## G [toc:depth:3] [content:non-empty] [unique-headings-names] [presence:optional]",
].join("\n");

/** Heading, then the rule tokens spec 8.3 gives it, in order (presence first, TOC tokens last). */
const EXPECTED: readonly (readonly [number, string, readonly string[]])[] = [
  [1, "Doc", ["presence:required"]],
  [2, "A", ["presence:required", "toc"]],
  [2, "B", ["presence:required", "toc:from:2"]],
  [2, "C", ["presence:required", "toc:depth:3"]],
  [2, "D", ["presence:required", "toc:omit"]],
  [2, "E", ["presence:required", "toc", "toc:from:2", "toc:depth:3", "toc:omit"]],
  [2, "F", ["presence:required"]],
  [2, "G", ["presence:optional", "content:non-empty", "unique-headings-names", "toc:depth:3"]],
];

const project = (): TempProject => tempProject({ "templates/doc.template.md": TEMPLATE });

describe("--verify prints the TOC tokens (spec 8.3)", () => {
  it("text: each heading line ends with its tokens, the first tag of each form, canonical lower case, TOC tokens last", async () => {
    const verified = await run(project(), ["--verify", "--format", "plain", "templates/doc.template.md"]);
    expect(verified.exitCode).toBe(0);
    expect(verified.stderr).toBe("");
    for (const [level, text, rules] of EXPECTED) {
      expect(verified.stdout).toContain(`  ${"#".repeat(level)} ${text} (${rules.join(", ")})\n`);
    }
    // No section for a well-formed, non-conflicting tag: no new section (spec 2.14 TOC output).
    for (const section of ["Malformed tags:", "Misplaced tags:", "Conflicting tags:", "Unknown tags"]) expect(verified.stdout).not.toContain(section);
  });

  it("JSON: the heading `rules` arrays carry the tokens, in order", async () => {
    const verified = await run(project(), ["--verify", "--format", "json", "templates/doc.template.md"]);
    expect(verified.exitCode).toBe(0);
    const json = parseJson(verified.stdout);
    const [template] = json.templates ?? [];
    expect(template?.headings.map((heading) => [heading.level, heading.text, heading.rules])).toEqual(EXPECTED.map(([level, text, rules]) => [level, text, rules]));
  });

  it("JSON: the template keys are unchanged, and schemaVersion stays 1", async () => {
    const verified = await run(project(), ["--verify", "--format", "json", "templates/doc.template.md"]);
    const document = JSON.parse(verified.stdout) as { schemaVersion: number; templates: Record<string, unknown>[] };
    expect(document.schemaVersion).toBe(1);
    expect(Object.keys(document.templates[0] ?? {})).toEqual(["path", "status", "filenameCase", "uniqueHeadingNames", "frontmatterOptional", "numbering", "fields", "headings", "diagnostics"]);
    expect(Object.keys((document.templates[0]?.["headings"] as object[])[1] ?? {})).toEqual(["level", "text", "rules"]);
  });

  it("a template without TOC tags prints none of the tokens", async () => {
    const plain = tempProject({ "templates/plain.template.md": ["---", 'title: "string"', "---", "", "# Doc", "", "## A"].join("\n") });
    const verified = await run(plain, ["--verify", "--format", "plain", "templates/plain.template.md"]);
    expect(verified.stdout).toContain("  ## A (presence:required)\n");
    expect(verified.stdout).not.toContain("toc");
  });
});
