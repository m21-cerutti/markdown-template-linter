/**
 * Epic B, phase B1 (red first): the content tags `table` and `list` as NEXT-BLOCK comment tags
 * (`<!-- [content:table] -->` binds to the next block, PLAN assumptions 2, 8, 9).
 *
 * Codes chosen for the new findings (not registered yet, so these tests use inline templates and
 * no fixture directories):
 * - MDTLE-C101 dangling tag comment (a heading, the end of a section or EOF follows);
 * - MDTLE-C102 wrong block kind (`[content:table]` before a list, a fence or a paragraph);
 * - MDTLE-S401 unknown tag in a body comment; MDTLE-S402 malformed tag in a body comment.
 * The heading form `## T [content:table]` is no longer a content tag: it reports MDTLE-S102
 * (malformed tag, the same code as `## T [content:nope]` today).
 *
 * `lint` merges the template warnings, the template errors and the target diagnostics, because
 * the plan does not say which phase reports the new codes.
 */
import { describe, expect, it } from "vitest";
import { checkTemplate, lintTarget } from "../../src/engine/pipeline.js";
import { createRegistry } from "../../src/engine/registry.js";
import { createEnv } from "../../src/engine/rule.js";

const registry = createRegistry();

const TEMPLATE_HEAD = '---\ntitle: "string"\n---\n\n';
const TARGET_HEAD = '---\ntitle: "Release notes"\n---\n\n';
const TABLE = "| Column | Value |\n| ------ | ----- |\n";
const LIST = "- one\n- two\n";
const TARGET_TABLE = `${TARGET_HEAD}## Results\n\n| a | b |\n| - | - |\n| 1 | 2 |\n`;
const TARGET_LIST = `${TARGET_HEAD}## Results\n\n- one\n- two\n`;
const TARGET_PROSE = `${TARGET_HEAD}## Results\n\nMeasured on the reference machine, no block yet.\n`;

/** A template with one section `## Results` holding `body`. */
const template = (body: string): string => `${TEMPLATE_HEAD}## Results\n\n${body}`;

async function lint(templateText: string, targetText: string): Promise<{ readonly codes: string[]; readonly suppressed: number }> {
  const status = await checkTemplate(registry, templateText);
  if (status.status !== "ok") return { codes: status.diagnostics.map((diagnostic) => diagnostic.code), suppressed: 0 };
  const result = await lintTarget(registry, status.model, targetText, "notes/target.md", createEnv());
  const all = [...status.warnings, ...status.errors, ...result.diagnostics];
  return { codes: all.map((diagnostic) => diagnostic.code), suppressed: result.suppressed };
}

const crlf = (text: string): string => text.replaceAll("\n", "\r\n");

describe("content next-block comment tags: heading form is no longer a content tag", () => {
  it("pins `## T [content:table]`: malformed tag MDTLE-S102, as `## T [content:nope]` reports today", async () => {
    // Real result before the change (probe): the heading form is a valid content tag and reports
    // nothing. After the change it must report MDTLE-S102 (malformed tag) and never reach the
    // content visitor, so even a target without a table raises no MDTLE-C201.
    const { codes } = await lint(`${TEMPLATE_HEAD}## Results [content:table]\n`, TARGET_PROSE);
    // Plan assumption 2: pin the real result. A malformed heading tag leaves the heading text as
    // `Results [content:table]`, so the target heading `Results` also reports MDTLE-H001 and
    // MDTLE-H106, exactly as `## T [content:nope]` does at HEAD.
    expect(codes).toEqual(["MDTLE-S102", "MDTLE-H001", "MDTLE-H106"]);
  });

  it("pins `## T [content:list]`: malformed tag MDTLE-S102, no MDTLE-C301", async () => {
    const { codes } = await lint(`${TEMPLATE_HEAD}## Results [content:list]\n`, TARGET_PROSE);
    // Real result, same reason as the `table` pin above (plan assumption 2).
    expect(codes).toEqual(["MDTLE-S102", "MDTLE-H001", "MDTLE-H106"]);
  });
});

describe("content next-block comment tags: comment form", () => {
  it("pass: `<!-- [content:table] -->` before a table, the target has a table", async () => {
    expect((await lint(template(`<!-- [content:table] -->\n\n${TABLE}`), TARGET_TABLE)).codes).toEqual([]);
  });

  it("fail: `<!-- [content:table] -->` before a table, the target has none: MDTLE-C201", async () => {
    expect((await lint(template(`<!-- [content:table] -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual(["MDTLE-C201"]);
  });

  it("pass: `<!-- [content:list] -->` before a list, the target has a list", async () => {
    expect((await lint(template(`<!-- [content:list] -->\n\n${LIST}`), TARGET_LIST)).codes).toEqual([]);
  });

  it("fail: `<!-- [content:list] -->` before a list, the target has none: MDTLE-C301", async () => {
    expect((await lint(template(`<!-- [content:list] -->\n\n${LIST}`), TARGET_PROSE)).codes).toEqual(["MDTLE-C301"]);
  });
});

describe("content next-block comment tags: binding semantics (assumption 8)", () => {
  it("skips blank lines between the comment and the block", async () => {
    const body = `<!-- [content:table] -->\n\n\n\n${TABLE}`;
    expect((await lint(template(body), TARGET_PROSE)).codes).toEqual(["MDTLE-C201"]);
    expect((await lint(template(body), TARGET_TABLE)).codes).toEqual([]);
  });

  it("binds a comment with no blank line to the very next line", async () => {
    expect((await lint(template(`<!-- [content:table] -->\n${TABLE}`), TARGET_PROSE)).codes).toEqual(["MDTLE-C201"]);
  });

  it("stacks consecutive tag comments on the same block: no dangling finding for the first", async () => {
    const body = `<!-- [content:table] -->\n<!-- [content:table] -->\n\n${TABLE}`;
    const failing = (await lint(template(body), TARGET_PROSE)).codes;
    expect(failing).toContain("MDTLE-C201");
    expect(failing).not.toContain("MDTLE-C101");
    expect((await lint(template(body), TARGET_TABLE)).codes).toEqual([]);
  });

  it("a prose comment is inert: no tag, no finding", async () => {
    expect((await lint(template(`<!-- some note -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual([]);
  });

  it("a comment is a tag comment only if its whole content is brackets: prose around a bracket is inert", async () => {
    expect((await lint(template(`<!-- see [content:table] for details -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual([]);
    expect((await lint(template(`<!-- see [nope:x] -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual([]);
  });

  it("a comment starting with `md-template-lint` stays a directive: disable-file in the target suppresses the finding", async () => {
    const target = `${TARGET_HEAD}<!-- md-template-lint disable-file MDTLE-C201 -->\n\n## Results\n\nNo table here.\n`;
    const { codes, suppressed } = await lint(template(`<!-- [content:table] -->\n\n${TABLE}`), target);
    expect(codes).toEqual([]);
    expect(suppressed).toBe(1);
  });

  it("a directive comment is not reported as an unknown or malformed tag", async () => {
    const body = `<!-- md-template-lint disable-next-line MDTLE-C201 -->\n\n${TABLE}`;
    expect((await lint(template(body), TARGET_PROSE)).codes).toEqual([]);
  });

  it("a tag comment inside a fenced code block is inert: no tag, no dangling finding, no unknown finding", async () => {
    const body = "```md\n<!-- [content:table] -->\n<!-- [content:nope] -->\n```\n\n" + TABLE;
    expect((await lint(template(body), TARGET_PROSE)).codes).toEqual([]);
  });

  it("a tag comment never binds into a fence: `[content:table]` before a fence is a wrong block kind", async () => {
    const body = "<!-- [content:table] -->\n\n```\n| a | b |\n| - | - |\n```\n";
    expect((await lint(template(body), TARGET_TABLE)).codes).toEqual(["MDTLE-C102"]);
  });

  it("a tag never scans a fence: table rows inside a fenced block of the target are not a table", async () => {
    const target = `${TARGET_HEAD}## Results\n\n\`\`\`\n| a | b |\n| - | - |\n| 1 | 2 |\n\`\`\`\n`;
    expect((await lint(template(`<!-- [content:table] -->\n\n${TABLE}`), target)).codes).toEqual(["MDTLE-C201"]);
  });

  it("a tag never scans a fence: list items inside a fenced block of the target are not a list", async () => {
    const target = `${TARGET_HEAD}## Results\n\n\`\`\`\n- one\n- two\n\`\`\`\n`;
    expect((await lint(template(`<!-- [content:list] -->\n\n${LIST}`), target)).codes).toEqual(["MDTLE-C301"]);
  });
});

describe("content next-block comment tags: the template side and the target side share one line classifier", () => {
  const ARABIC_ONE = String.fromCodePoint(0x661);

  it.each([
    ["a `1)` marker", "1) Step one.\n"],
    ["an Arabic-Indic digit ordinal", `${ARABIC_ONE}. item\n`],
    ["a 10-digit ordinal", "1234567890. item\n"],
  ])("`[content:list]` before %s: no MDTLE-C102, MDTLE-C301 still checks the target", async (_label, block) => {
    const text = template(`<!-- [content:list] -->\n\n${block}`);
    expect((await lint(text, TARGET_LIST)).codes).toEqual([]);
    expect((await lint(text, TARGET_PROSE)).codes).toEqual(["MDTLE-C301"]);
    // The target side accepts the same shapes: a target written with the template's own marker passes.
    expect((await lint(text, `${TARGET_HEAD}## Results\n\n${block}`)).codes).toEqual([]);
  });

  it("`[content:table]` before a row padded with Unicode whitespace: no MDTLE-C102", async () => {
    const pad = String.fromCodePoint(0x3000);
    const text = template(`<!-- [content:table] -->\n\n${pad}| a | b |${pad}\n`);
    expect((await lint(text, TARGET_TABLE)).codes).toEqual([]);
    expect((await lint(text, TARGET_PROSE)).codes).toEqual(["MDTLE-C201"]);
  });
});

describe("content next-block comment tags: a tag never scans a fence, whatever the fence", () => {
  const FENCES: readonly [string, string][] = [
    ["a tilde fence", "~~~\nINNER\n~~~\n"],
    ["a 4-backtick fence holding ``` lines", "````\n```\nINNER\n```\n````\n"],
    ["an unclosed fence", "```\nINNER\n"],
  ];
  const targetWith = (fence: string, inner: string): string => `${TARGET_HEAD}## Results\n\n${fence.replace("INNER", inner)}`;

  it.each(FENCES)("list items inside %s do not satisfy `[content:list]`", async (_label, fence) => {
    const text = template(`<!-- [content:list] -->\n\n${LIST}`);
    expect((await lint(text, targetWith(fence, "- one\n- two"))).codes).toEqual(["MDTLE-C301"]);
  });

  it.each(FENCES)("table rows inside %s do not satisfy `[content:table]`", async (_label, fence) => {
    const text = template(`<!-- [content:table] -->\n\n${TABLE}`);
    expect((await lint(text, targetWith(fence, "| a | b |\n| - | - |"))).codes).toEqual(["MDTLE-C201"]);
  });

  it("a list after a closed fence still satisfies the tag", async () => {
    const text = template(`<!-- [content:list] -->\n\n${LIST}`);
    expect((await lint(text, `${targetWith(FENCES[1]?.[1] ?? "", "- in fence")}\n- real item\n`)).codes).toEqual([]);
  });
});

describe("content next-block comment tags: errors (assumption 9)", () => {
  it("dangling: a tag comment followed by a child heading is MDTLE-C101", async () => {
    const body = "<!-- [content:table] -->\n\n### Child\n";
    const target = `${TARGET_HEAD}## Results\n\n### Child\n`;
    expect((await lint(template(body), target)).codes).toEqual(["MDTLE-C101"]);
  });

  it("dangling: a tag comment at the end of a section (next heading is a sibling) is MDTLE-C101", async () => {
    const text = `${TEMPLATE_HEAD}## Results\n\n<!-- [content:table] -->\n\n## Other\n`;
    const target = `${TARGET_HEAD}## Results\n\n## Other\n`;
    expect((await lint(text, target)).codes).toEqual(["MDTLE-C101"]);
  });

  it("dangling: a tag comment at EOF is MDTLE-C101", async () => {
    const target = `${TARGET_HEAD}## Results\n`;
    expect((await lint(template("<!-- [content:table] -->\n"), target)).codes).toEqual(["MDTLE-C101"]);
    expect((await lint(template("<!-- [content:table] -->"), target)).codes).toEqual(["MDTLE-C101"]);
  });

  it("wrong kind: `[content:table]` before a list is MDTLE-C102", async () => {
    expect((await lint(template(`<!-- [content:table] -->\n\n${LIST}`), TARGET_TABLE)).codes).toEqual(["MDTLE-C102"]);
  });

  it("wrong kind: `[content:list]` before a table is MDTLE-C102", async () => {
    expect((await lint(template(`<!-- [content:list] -->\n\n${TABLE}`), TARGET_LIST)).codes).toEqual(["MDTLE-C102"]);
  });

  it("wrong kind: `[content:table]` before a paragraph is MDTLE-C102", async () => {
    expect((await lint(template("<!-- [content:table] -->\n\nJust a paragraph.\n"), TARGET_TABLE)).codes).toEqual(["MDTLE-C102"]);
  });

  it("unknown tag in a body comment: `<!-- [nope:x] -->` is MDTLE-S401", async () => {
    expect((await lint(template(`<!-- [nope:x] -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual(["MDTLE-S401"]);
  });

  it("malformed tag in a body comment: known family, bad type `<!-- [content:nope] -->` is MDTLE-S402", async () => {
    expect((await lint(template(`<!-- [content:nope] -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual(["MDTLE-S402"]);
  });

  it("malformed tag in a body comment: `<!-- [content] -->` (no type) is MDTLE-S402", async () => {
    expect((await lint(template(`<!-- [content] -->\n\n${TABLE}`), TARGET_PROSE)).codes).toEqual(["MDTLE-S402"]);
  });
});

describe("content next-block comment tags: edge cases", () => {
  it("a tag comment before a heading is dangling (MDTLE-C101), the heading is not tagged", async () => {
    const text = `${TEMPLATE_HEAD}<!-- [content:table] -->\n\n## Results\n\n${TABLE}`;
    expect((await lint(text, TARGET_TABLE)).codes).toEqual(["MDTLE-C101"]);
  });

  it("an inline comment after a list item's text is inert (not a standalone tag comment)", async () => {
    const body = "- item <!-- [content:table] -->\n- other\n";
    expect((await lint(template(body), TARGET_LIST)).codes).toEqual([]);
  });

  it("CRLF: the comment form works and binds across blank lines", async () => {
    const body = `<!-- [content:table] -->\n\n${TABLE}`;
    expect((await lint(crlf(template(body)), crlf(TARGET_PROSE))).codes).toEqual(["MDTLE-C201"]);
    expect((await lint(crlf(template(body)), crlf(TARGET_TABLE))).codes).toEqual([]);
  });

  it("CRLF: a dangling tag comment is MDTLE-C101", async () => {
    const text = `${TEMPLATE_HEAD}## Results\n\n<!-- [content:table] -->\n\n## Other\n`;
    const target = `${TARGET_HEAD}## Results\n\n## Other\n`;
    expect((await lint(crlf(text), crlf(target))).codes).toEqual(["MDTLE-C101"]);
  });
});
