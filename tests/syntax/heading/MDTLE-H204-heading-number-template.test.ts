/**
 * MDTLE-H204 heading-number-template (src/rules/heading.ts, docs/spec.md 2.15 "Numbering template
 * numbers", worked example 5, 4.3, 7.5, 8.3, 8.5, DIR6), via `--verify` and a lint run. Phase N4c: the
 * minimal pass and fail cases; the full fixture matrix is phase N4f and the dedicated `--verify`
 * section `Template heading numbers:` is phase N5. A wrong or missing number written in a template
 * heading is a TEMPLATE ERROR like `MDTLE-S107`: `--verify` FAILS the template (exit 1, JSON status
 * `fail`), a lint run prints it on the template file, exits 1 and still lints the targets, and a
 * target directive cannot disable it (`MDTLE-S202`). Expected values come from the spec, not from the code.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkTemplate, lintTarget } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { createEnv } from "../../../src/engine/rule.js";
import { runCliAt } from "../../helpers/cli.js";
import { expectTemplateCases, verifyFixture, type VerifyCase, type VerifyDiagnostic } from "../../helpers/verify.js";

const CODE = "MDTLE-H204";
const DIR = "tests/fixtures/templates/MDTLE-H204";

/** The MDTLE-H204 finding of spec 2.15: heading `text`, `detail`, at template `line`, on the first character of the text (column `level` + 2). */
const numberError = (line: number, text: string, detail: string, level = 2): VerifyDiagnostic => ({
  code: CODE,
  severity: "error",
  message: `Heading '${text}': template number: ${detail}`,
  line,
  column: level + 2,
  sourceLine: `${"#".repeat(level)} ${text}`,
});

/** A failing case: template FAIL, exit 1, its template errors in source order. */
const fail = ({ name }: { readonly name: string }, ...diagnostics: VerifyDiagnostic[]): VerifyCase => ({ name, exitCode: 1, status: "fail", diagnostics });
/** A passing case: no MDTLE-H204, so ok and exit 0, no diagnostic at all. */
const pass = ({ name }: { readonly name: string }): VerifyCase => ({ name, exitCode: 0, status: "ok", diagnostics: [] });

/** Case -> fixture `<name>.md` -> expected `--verify` result. At least 1 pass- and 1 fail- */
const CASES: readonly VerifyCase[] = [
  // Worked example 5: `3. Usage` follows `1`, expected `2`, on template line 10, column 4.
  fail({ name: "fail-gap" }, numberError(10, "3. Usage", "number '3' follows '1', expected '2'")),
  // Worked example 5, variant `## Usage`: no number, the expected number is the second sibling.
  fail({ name: "fail-no-number" }, numberError(10, "Usage", "no number (expected '2')")),
  // `:dot` asks for the final dot: `1 Setup` lacks it, `2. Usage` has it.
  fail({ name: "fail-form-dot" }, numberError(8, "1 Setup", "number '1' lacks the final dot required by [numbering:decimal:dot]")),
  // Worked example 1: `# Guide` above `from`, `1.` and `2.` siblings, `2.1` first child of `2`.
  pass({ name: "pass-clean-template" }),
  // Worked example 5, variant: a pattern heading is an unknown gap, `3. Usage` after it is not checked.
  pass({ name: "pass-pattern-heading-is-a-gap" }),
  // A `[presence:template-only]` heading and its descendants are skipped, and are not counted as siblings.
  pass({ name: "pass-template-only-heading-skipped" }),
  // No numbering line: the numbers are plain text, never checked.
  pass({ name: "pass-no-switch-no-check" }),
  // Prefix parser step 4: `2)Usage` is a BAD prefix, printed as the word; `{tag}` is the tag as written.
  fail({ name: "fail-malformed" }, numberError(10, "2)Usage", "'2)Usage' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number")),
  // H3 `1.1.1 Detail` under `1. Setup`: depth 2, 3 parts; column 5 (`### ` then the text).
  fail({ name: "fail-depth" }, numberError(10, "1.1.1 Detail", "number '1.1.1' has 3 part(s), expected 2", 3)),
  // H3 `2.1 Install` under `1. Setup`: the first part is not the parent's reference number 1.
  fail({ name: "fail-parent" }, numberError(10, "2.1 Install", "number '2.1' does not extend the number '1' of its parent '1. Setup'", 3)),
  // `from:3`: the H1 and the H2 `Usage` are above `from`, numbered or not they are never checked.
  pass({ name: "pass-heading-above-from-not-checked" }),
  // Worked example 6 variant with the default `from` (2): the H2 parts are numbered and carry no number, their H3 children are judged under them (depth 2, one part written).
  fail(
    { name: "fail-from-2-unnumbered-parts" },
    numberError(8, "Part one", "no number (expected '1')"),
    numberError(10, "1. Setup", "number '1' has 1 part(s), expected 2", 3),
    numberError(12, "2. Usage", "number '2' has 1 part(s), expected 2", 3),
    numberError(14, "Part two", "no number (expected '2')"),
    numberError(16, "1. Install", "number '1' has 1 part(s), expected 2", 3),
  ),
  // Worked example 6: `from:3`, each H2 restarts the numbering, the template walk finds nothing.
  pass({ name: "pass-from-3-parts-and-numbers" }),
  // `:nodot`: `1. Setup` has a final dot, printed whole as '1.' (the form step, the last cause).
  fail({ name: "fail-nodot-form" }, numberError(8, "1. Setup", "number '1.' has a final dot, forbidden by [numbering:decimal:nodot]")),
  // `from:1`: the H1 `1. Guide` is numbered too, `1.1` and `1.2` extend it.
  pass({ name: "pass-from-1-title-numbered" }),
  // Change C17, worked example 7: `start:0`, `0. Intro` is the first sibling and a zero part is valid.
  pass({ name: "pass-start-zero-template" }),
  // Change C17: under `start:0` the first sibling is expected '0'.
  fail({ name: "fail-start-zero-first-sibling-one" }, numberError(8, "1. Setup", "number '1' is the first of its siblings, expected '0'")),
  // Change C17, worked example 7 variant without `start:0`: two errors, the second after the BAD `0.` took slot 1.
  fail(
    { name: "fail-zero-part-without-start" },
    numberError(8, "0. Intro", "'0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag"),
    numberError(10, "1. Setup", "number '1' follows '1', expected '2'"),
  ),
  // Change C17, worked example 12: `Appendix [numbering:skip]` and its descendant `Notes` need no number and take no slot.
  pass({ name: "pass-skip-heading-needs-no-number" }),
  // Change C17, worked example 12 variant without the tag: the complete list, two template errors.
  fail({ name: "fail-without-skip-tag-appendix" }, numberError(10, "Appendix", "no number (expected '2')"), numberError(12, "2. Usage", "number '2' follows '2', expected '3'")),
  // Change C17, worked example 14: the skip pattern heading is no gap, so `3. Usage` is checked against `1`.
  fail({ name: "fail-skip-pattern-heading-is-no-gap" }, numberError(12, "3. Usage", "number '3' follows '1', expected '2'")),
  // Change C17, worked example 13: skip and the zero part together.
  pass({ name: "pass-skip-and-start-zero" }),
  // Change C17, worked example 15: a skipped H1 above `from` does not restart the numbering, `Thanks` is left out with it.
  pass({ name: "pass-skip-above-from" }),
  // Change C17: the hints of `MDTLE-H108` reach the template message.
  fail({ name: "fail-hint-inline-markup" }, numberError(8, "**1.** Usage", "no number (expected '1'); hint: write the number first, before any inline markup")),
  fail({ name: "fail-hint-non-ascii-digit" }, numberError(8, "\uFF11. Usage", "no number (expected '1'); hint: write the number with ASCII digits 0-9")),
];

const registry = createRegistry();

describe("MDTLE-H204 heading-number-template (--verify)", { tags: ["MDTLE-H204", "heading"] }, () => {
  it("is registered in category heading, error, phase template", () => {
    expect(registry.byCode.get(CODE)).toMatchObject({ name: "heading-number-template", category: "heading", severity: "error", phase: "template" });
  });

  it("has at least 1 pass- and 1 fail- case, one fixture file each; MDTLE-H204 in fail- only", () => {
    expectTemplateCases(CODE, CASES);
  });

  for (const { name, ...expected } of CASES) {
    it(`${name}: ${DIR}/${name}.md`, async () => {
      expect(await verifyFixture(CODE, name)).toEqual(expected);
    });
  }

  it("is counted as a template error, apart from the warnings (checkTemplate)", async () => {
    const text = '---\n# [numbering:decimal]\ntitle: "string"\n---\n\n# Guide\n\n## 1. Setup\n\n## 3. Usage\n';
    const status = await checkTemplate(registry, text);
    if (status.status !== "ok") throw new Error("template is broken");
    expect(status.errors.map(({ code, message }) => ({ code, message }))).toEqual([{ code: CODE, message: "Heading '3. Usage': template number: number '3' follows '1', expected '2'" }]);
    expect(status.warnings).toEqual([]);
  });

  it("the tag in the message is the numbering tag with its form and `from`", async () => {
    const text = '---\n# [numbering:decimal:nodot:from:3]\ntitle: "string"\n---\n\n# Guide\n\n### 1. Setup\n';
    const status = await checkTemplate(registry, text);
    if (status.status !== "ok") throw new Error("template is broken");
    expect(status.errors.map(({ message }) => message)).toEqual(["Heading '1. Setup': template number: number '1.' has a final dot, forbidden by [numbering:decimal:nodot:from:3]"]);
  });

  /** The MDTLE-H204 messages and the warning codes of a template with the numbering `tag` and the body `rows` after `# Guide`. */
  async function templateResult(tag: string, ...rows: string[]) {
    const text = ["---", `# ${tag}`, 'title: "string"', "---", "", "# Guide", "", ...rows, ""].join("\n");
    const status = await checkTemplate(registry, text);
    if (status.status !== "ok") throw new Error("template is broken");
    return { errors: status.errors.map(({ code, message }) => ({ code, message })), warnings: status.warnings.map(({ code }) => code) };
  }
  const error = (message: string) => ({ code: CODE, message });

  it("change C17: the hint of the shared detail reaches the template message, `Heading '{text}': template number: {detail}; hint: {text}`", async () => {
    const ROWS: readonly (readonly [string, string])[] = [
      ["## 2)Usage", "Heading '2)Usage': template number: '2)Usage' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number"],
      ["## 0. Intro", "Heading '0. Intro': template number: '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag"],
      ["## **1.** Usage", "Heading '**1.** Usage': template number: no number (expected '1'); hint: write the number first, before any inline markup"],
      ["## \uFF11. Usage", "Heading '\uFF11. Usage': template number: no number (expected '1'); hint: write the number with ASCII digits 0-9"],
    ];
    for (const [row, message] of ROWS) expect((await templateResult("[numbering:decimal]", row)).errors, row).toEqual([error(message)]);
  });

  it("worked example 7 (`start:0`): `0. Intro`, `1. Setup`, `2. Usage` is clean; without `start:0` two errors, the second after the BAD `0.` took slot 1", async () => {
    const rows = ["## 0. Intro", "", "## 1. Setup", "", "## 2. Usage"];
    expect((await templateResult("[numbering:decimal:start:0]", ...rows)).errors).toEqual([]);
    expect((await templateResult("[numbering:decimal]", ...rows)).errors).toEqual([
      error("Heading '0. Intro': template number: '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag"),
      error("Heading '1. Setup': template number: number '1' follows '1', expected '2'"),
    ]);
  });

  it("under `start:0` a template whose first H2 reads `1. Setup` is `the first of its siblings, expected '0'`; the tag in a malformed message carries `:start:0`", async () => {
    expect((await templateResult("[numbering:decimal:start:0]", "## 1. Setup")).errors).toEqual([error("Heading '1. Setup': template number: number '1' is the first of its siblings, expected '0'")]);
    expect((await templateResult("[numbering:decimal:dot:from:3:start:0]", "### 01. Setup")).errors).toEqual([error("Heading '01. Setup': template number: '01.' is not a valid number for [numbering:decimal:dot:from:3:start:0]")]);
  });

  it("change C17, worked example 12: `## Appendix [numbering:skip]` needs no number and takes no slot", async () => {
    const found = await templateResult("[numbering:decimal]", "## 1. Setup", "", "## Appendix [numbering:skip]", "", "### Notes", "", "## 2. Usage");
    expect(found.errors).toEqual([]);
    expect(found.warnings).toEqual([]);
    const gap = await templateResult("[numbering:decimal]", "## 1. Setup", "", "## Appendix [numbering:skip]", "", "## 3. Usage");
    expect(gap.errors).toEqual([error("Heading '3. Usage': template number: number '3' follows '1', expected '2'")]);
  });

  it("change C17, worked example 14: the skip heading is no gap even with a pattern, the pattern heading without it is", async () => {
    const release = '## Release [pattern:"Release {semver}"] [repeat-rules:same-level]';
    expect((await templateResult("[numbering:decimal]", "## 1. Setup", "", `${release} [numbering:skip]`, "", "## 3. Usage")).errors).toEqual([error("Heading '3. Usage': template number: number '3' follows '1', expected '2'")]);
    expect((await templateResult("[numbering:decimal]", "## 1. Setup", "", release, "", "## 3. Usage")).errors).toEqual([]);
  });

  it("change C17, worked example 16: the tag on a `[presence:template-only]` heading is `MDTLE-S105`, a warning, and the heading is skipped by the walk as before", async () => {
    const found = await templateResult("[numbering:decimal]", "## 1. Setup", "", "## Draft notes [presence:template-only] [numbering:skip]", "", "## 2. Usage");
    expect(found.errors).toEqual([]);
    expect(found.warnings).toEqual(["MDTLE-S105"]);
  });

  it("a target directive cannot disable it (DIR6: MDTLE-S202), though the code lies in the suppressible category H", async () => {
    const status = await checkTemplate(registry, '---\n# [numbering:decimal]\ntitle: "string"\n---\n\n# Guide\n\n## 1. Setup\n\n## 3. Usage\n');
    if (status.status !== "ok") throw new Error("template is broken");
    const target = "---\ntitle: x\n---\n\n# Guide\n\n## 1. Setup\n\n## 2. Usage <!-- md-template-lint disable-line MDTLE-H204 -->\n";
    const result = await lintTarget(registry, status.model, target, "target.md", createEnv());
    expect(result.diagnostics.map(({ code, message }) => ({ code, message }))).toContainEqual({ code: "MDTLE-S202", message: "Directive on line 9: rule code MDTLE-H204 cannot be disabled" });
  });
});

describe("MDTLE-H204 in a lint run (spec 2.15 worked example 5, 7.5, 8.2)", { tags: ["MDTLE-H204", "heading"] }, () => {
  const TEMPLATE = ["---", "# [numbering:decimal]", 'title: "string"', "---", "", "# Guide", "", "## 1. Setup", "", "## 3. Usage", ""].join("\n");
  const TARGET = ["---", "title: x", "---", "", "# Guide", "", "## 1. Setup", "", "## 3. Usage", ""].join("\n");

  /** A temporary project (config, template, target) run with `args`. */
  async function lint(template: string, ...args: string[]) {
    const folder = mkdtempSync(join(tmpdir(), "mtl-624-"));
    try {
      mkdirSync(join(folder, "templates"));
      mkdirSync(join(folder, "notes"));
      writeFileSync(join(folder, "md-template-lint.yml"), "pairs:\n  - name: guide\n    template: templates/guide.template.md\n    include: notes/*.md\n");
      writeFileSync(join(folder, "templates", "guide.template.md"), template);
      writeFileSync(join(folder, "notes", "guide.md"), TARGET);
      return await runCliAt(folder, ["--format", "plain", ...args]);
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  }

  it("prints the error on the template file with its excerpt, still lints the target, exit 1", async () => {
    const run = await lint(TEMPLATE);
    expect(run.exitCode).toBe(1);
    const out = run.stdout.split("\n");
    const start = out.indexOf("  FAIL templates/guide.template.md (template)");
    expect(start).toBeGreaterThan(0);
    expect(out.slice(start, start + 8)).toEqual([
      "  FAIL templates/guide.template.md (template)",
      "      error MDTLE-H204 Heading '3. Usage': template number: number '3' follows '1', expected '2'",
      "        10 | ## 3. Usage",
      "           |    ^",
      "  FAIL notes/guide.md",
      "      error MDTLE-H202 Heading: '3. Usage': number '3' follows '1', expected '2'",
      "        9 | ## 3. Usage",
      "",
    ]);
    expect(out).toContain("Failed templates:");
  });

  it("a template without the numbering line gives no MDTLE-H204 and the run passes", async () => {
    const run = await lint(TEMPLATE.replace("# [numbering:decimal]\n", ""));
    expect(run.exitCode).toBe(0);
    expect(run.stdout).not.toContain(CODE);
  });

  it("--quiet never hides it", async () => {
    const run = await lint(TEMPLATE, "--quiet");
    expect(run.exitCode).toBe(1);
    expect(run.stdout).toContain("error MDTLE-H204 Heading '3. Usage': template number: number '3' follows '1', expected '2'");
  });
});
