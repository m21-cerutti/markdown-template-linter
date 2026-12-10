/**
 * `[toc]`, `[toc:from:N]`, `[toc:depth:N]` parse contract (docs/spec.md 2.14 "TOC tag forms and
 * placement" and "TOC grammar at spec level and engine contract", ADR 0018): the visitor data
 * (`kind`, `form`, `level`, `raw`, position), the level predicate (exactly one digit from 1 to 6),
 * the placement table at tag level, and LF/CRLF equality. The MDTLE-S105 reasons and the
 * template-fixture cases are tested in `tests/syntax/syntax/`.
 */
import { describe, expect, it } from "vitest";
import { loadDocument } from "../../../src/engine/load.js";
import { checkTarget, checkTemplate } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { createEnv, createMemoryIo } from "../../../src/engine/rule.js";
import type { BodyHeading } from "../../../src/tags/ast.js";
import { parseDocument, parseHeadingSuffix } from "../../../src/tags/parser.js";

const lines = (...text: string[]) => text.join("\n");
const headingsOf = (text: string): BodyHeading[] => parseDocument(text).body.filter((b): b is BodyHeading => b.kind === "heading");
const loadedFindings = (text: string) => {
  const result = loadDocument(text);
  if (!result.ok) throw new Error(`load failed: ${result.failure.reason}`);
  return result.model.findings;
};

describe("[toc] forms (spec 2.14)", () => {
  it("parses the bare form with no level", () => {
    const result = parseHeadingSuffix("Summary [toc]");
    expect(result).toMatchObject({ text: "Summary", findings: [], tags: [{ region: "body", kind: "toc", form: "bare", raw: "[toc]" }] });
    expect(result.tags[0]).not.toHaveProperty("level");
  });

  it.each([
    ["[toc:from:2]", "from", 2],
    ["[toc:depth:3]", "depth", 3],
    ["[toc:from:1]", "from", 1],
    ["[toc:depth:6]", "depth", 6],
  ] as const)("parses %s as form %s, level %i", (written, form, level) => {
    expect(parseHeadingSuffix(`Overview ${written}`)).toMatchObject({
      text: "Overview",
      findings: [],
      tags: [{ region: "body", kind: "toc", form, level, raw: written }],
    });
  });

  it("is case-insensitive and keeps each tag as written in raw", () => {
    const result = parseHeadingSuffix("Overview [TOC] [Toc:From:3] [TOC:DEPTH:4]");
    expect(result.findings).toEqual([]);
    expect(result.text).toBe("Overview");
    expect(result.tags).toMatchObject([
      { kind: "toc", form: "bare", raw: "[TOC]" },
      { kind: "toc", form: "from", level: 3, raw: "[Toc:From:3]" },
      { kind: "toc", form: "depth", level: 4, raw: "[TOC:DEPTH:4]" },
    ]);
  });

  it("gives each tag of a heading its own line and column (the `[`)", () => {
    const [, summary] = headingsOf(lines("# Guide", "", "## Summary [toc] [toc:from:2] [TOC:DEPTH:3]"));
    expect(summary).toMatchObject({
      level: 2,
      text: "Summary",
      tags: [
        { raw: "[toc]", position: { line: 3, column: 12 } },
        { raw: "[toc:from:2]", position: { line: 3, column: 18 } },
        { raw: "[TOC:DEPTH:3]", position: { line: 3, column: 31 } },
      ],
    });
  });

  it.each([1, 2, 3, 4, 5, 6])("is peeled from an H%i heading, every form", (level) => {
    const marks = "#".repeat(level);
    const text = [`${marks} A [toc]`, `${marks} B [toc:from:2]`, `${marks} C [toc:depth:3]`].join("\n\n");
    expect(parseDocument(text).findings).toEqual([]);
    expect(headingsOf(text)).toMatchObject([
      { level, text: "A", tags: [{ kind: "toc", form: "bare" }] },
      { level, text: "B", tags: [{ kind: "toc", form: "from", level: 2 }] },
      { level, text: "C", tags: [{ kind: "toc", form: "depth", level: 3 }] },
    ]);
  });

  it("is peeled together with other trailing tags, in any order", () => {
    const after = parseHeadingSuffix("Usage [presence:required] [unique-headings-names] [toc:depth:3]");
    expect(after.findings).toEqual([]);
    expect(after.text).toBe("Usage");
    expect(after.tags.map((t) => t.kind)).toEqual(["presence", "unique-names", "toc"]);
    const before = parseHeadingSuffix("Usage [toc] [presence:optional] [content:non-empty]");
    expect(before.findings).toEqual([]);
    expect(before.text).toBe("Usage");
    expect(before.tags.map((t) => t.kind)).toEqual(["toc", "presence", "content"]);
    const withPattern = parseHeadingSuffix('Release [pattern:"[{semver}] - {date}"] [repeat-rules:same-level] [toc:from:2]');
    expect(withPattern.findings).toEqual([]);
    expect(withPattern.text).toBe("Release");
    expect(withPattern.tags.map((t) => t.kind)).toEqual(["pattern", "repeat", "toc"]);
  });

  it("keeps every copy as a tag with no parse finding (the MDTLE-S105 reasons belong to the rule)", () => {
    const result = parseHeadingSuffix("Notes [toc] [toc] [toc:depth:2] [toc:depth:3] [toc:from:4]");
    expect(result.findings).toEqual([]);
    expect(result.text).toBe("Notes");
    expect(result.tags.map((t) => t.raw)).toEqual(["[toc]", "[toc]", "[toc:depth:2]", "[toc:depth:3]", "[toc:from:4]"]);
  });

  it("is not peeled when it is not trailing", () => {
    for (const text of ["Notes [toc] tail", "[toc] Notes"]) {
      expect(parseHeadingSuffix(text)).toEqual({ text, tags: [], findings: [] });
    }
  });
});

describe("[toc:omit] form (spec 2.14, change C15)", () => {
  it("parses as form omit, with no level", () => {
    const result = parseHeadingSuffix("Setup [toc:omit]");
    expect(result).toMatchObject({ text: "Setup", findings: [], tags: [{ region: "body", kind: "toc", form: "omit", raw: "[toc:omit]" }] });
    expect(result.tags[0]).not.toHaveProperty("level");
  });

  it("is case-insensitive and keeps the tag as written in raw", () => {
    expect(parseHeadingSuffix("Setup [TOC:Omit]")).toMatchObject({ text: "Setup", findings: [], tags: [{ kind: "toc", form: "omit", raw: "[TOC:Omit]" }] });
  });

  it("combines with every other form on one heading, in any order, each tag at its own column", () => {
    const [summary] = headingsOf("## Summary [toc] [toc:omit] [toc:from:2]");
    expect(summary).toMatchObject({
      text: "Summary",
      tags: [
        { form: "bare", position: { line: 1, column: 12 } },
        { form: "omit", position: { line: 1, column: 18 } },
        { form: "from", level: 2, position: { line: 1, column: 29 } },
      ],
    });
    const before = parseHeadingSuffix("Summary [toc:omit] [toc:depth:3]");
    expect(before.findings).toEqual([]);
    expect(before.tags.map((tag) => (tag.kind === "toc" ? tag.form : tag.kind))).toEqual(["omit", "depth"]);
  });

  it("keeps a second copy as a tag with no parse finding (the MDTLE-S105 reason belongs to the rule)", () => {
    const result = parseHeadingSuffix("Setup [toc:omit] [toc:omit]");
    expect(result.findings).toEqual([]);
    expect(result.text).toBe("Setup");
    expect(result.tags.map((tag) => tag.raw)).toEqual(["[toc:omit]", "[toc:omit]"]);
  });

  it.each([1, 2, 3, 4, 5, 6])("is peeled from an H%i heading", (level) => {
    const text = `${"#".repeat(level)} A [toc:omit]`;
    expect(parseDocument(text).findings).toEqual([]);
    expect(headingsOf(text)).toMatchObject([{ level, text: "A", tags: [{ kind: "toc", form: "omit" }] }]);
  });

  it("takes no argument: `[toc:omit:3]` and `[toc:omit:x]` are malformed and stay in the heading text", () => {
    for (const written of ["[toc:omit:3]", "[toc:omit:x]"]) {
      const result = parseHeadingSuffix(`A ${written}`);
      expect(result.text).toBe(`A ${written}`);
      expect(result.tags).toEqual([]);
      expect(result.findings).toMatchObject([{ reason: "malformed", tag: written }]);
    }
  });

  it("is not peeled when it is not trailing", () => {
    for (const text of ["Notes [toc:omit] tail", "[toc:omit] Notes"]) {
      expect(parseHeadingSuffix(text)).toEqual({ text, tags: [], findings: [] });
    }
  });
});

/**
 * The predicate of `tocLevel` (spec 2.14 grammar): exactly one digit from 1 to 6. Every other
 * level is a malformed tag at the level token, the bracket stays in the heading text.
 */
describe("[toc] level predicate (spec 2.14)", () => {
  it.each(["1", "2", "3", "4", "5", "6"])("accepts the level %s for both bounds", (digit) => {
    for (const form of ["from", "depth"]) {
      const result = parseHeadingSuffix(`H [toc:${form}:${digit}]`);
      expect(result.findings, `${form}:${digit}`).toEqual([]);
      expect(result.tags).toMatchObject([{ kind: "toc", form, level: Number(digit) }]);
    }
  });

  // `## A ` is 5 characters, the `[` is column 6, the level starts at column 17 after
  // `[toc:depth:` and at column 16 after `[toc:from:`.
  it.each([["0"], ["7"], ["8"], ["9"], ["10"], ["12"], ["00"], ["03"], ["06"], ["16"], [""]])("refuses the level '%s' as malformed, at the level token", (level) => {
    for (const [form, column] of [
      ["depth", 17],
      ["from", 16],
    ] as const) {
      const written = `[toc:${form}:${level}]`;
      const text = `## A ${written}`;
      const result = parseDocument(text);
      expect(headingsOf(text), written).toMatchObject([{ level: 2, text: `A ${written}`, tags: [] }]);
      expect(result.findings, written).toMatchObject([{ region: "body", reason: "malformed", tag: written, position: { line: 1, column }, subject: { heading: `A ${written}` } }]);
    }
  });

  it("refuses a bound without its level: `[toc:depth]`, `[toc:from]`", () => {
    for (const written of ["[toc:depth]", "[toc:from]"]) {
      const result = parseHeadingSuffix(`A ${written}`);
      expect(result.tags).toEqual([]);
      expect(result.text).toBe(`A ${written}`);
      expect(result.findings).toMatchObject([{ region: "body", reason: "malformed", tag: written }]);
    }
  });

  it("refuses another argument: `[toc:x]`, `[toc:levels:2]`", () => {
    for (const written of ["[toc:x]", "[toc:levels:2]"]) {
      const result = parseHeadingSuffix(`A ${written}`);
      expect(result.tags).toEqual([]);
      expect(result.text).toBe(`A ${written}`);
      expect(result.findings).toMatchObject([{ region: "body", reason: "malformed", tag: written }]);
    }
  });

  it("stops peeling at a malformed tag: a recognized tag after it is peeled, one before it stays in the text", () => {
    const after = parseHeadingSuffix("A [toc:depth:0] [presence:required]");
    expect(after.text).toBe("A [toc:depth:0]");
    expect(after.tags.map((t) => t.kind)).toEqual(["presence"]);
    expect(after.findings).toMatchObject([{ reason: "malformed", tag: "[toc:depth:0]" }]);
    const before = parseHeadingSuffix("A [presence:required] [toc:depth:0]");
    expect(before.text).toBe("A [presence:required] [toc:depth:0]");
    expect(before.tags).toEqual([]);
    expect(before.findings).toMatchObject([{ reason: "malformed", tag: "[toc:depth:0]" }]);
  });

  it("a typo is an unknown tag (MDTLE-S101), not a toc tag", () => {
    for (const written of ["[tocs]", "[table-of-contents]"]) {
      const result = parseHeadingSuffix(`Notes ${written}`);
      expect(result.text).toBe(`Notes ${written}`);
      expect(result.tags).toEqual([]);
      expect(result.findings).toMatchObject([{ region: "body", reason: "unknown", tag: written }]);
    }
  });
});

describe("[toc] in the template frontmatter (spec 2.14 placement table)", () => {
  it("after a key, bare or with an argument, is a misplaced body tag: wrong-region, one per tag, no field tag", () => {
    const text = lines("---", 'title: "x" # [toc]', 'author: "y" # [toc:depth:3]', 'both: "z" # [toc] [toc:from:2]', "---");
    expect(loadedFindings(text)).toMatchObject([
      { region: "frontmatter", reason: "wrong-region", tag: "[toc]", subject: { field: "title" }, position: { line: 2, column: 14 } },
      { region: "frontmatter", reason: "wrong-region", tag: "[toc:depth:3]", subject: { field: "author" }, position: { line: 3, column: 15 } },
      { region: "frontmatter", reason: "wrong-region", tag: "[toc]", subject: { field: "both" }, position: { line: 4, column: 13 } },
      { region: "frontmatter", reason: "wrong-region", tag: "[toc:from:2]", subject: { field: "both" }, position: { line: 4, column: 19 } },
    ]);
    expect(loadedFindings(text)).toHaveLength(4);
    const fm = parseDocument(text).frontmatter;
    for (const line of fm?.lines ?? []) expect(line).toMatchObject({ kind: "key", comment: { tags: [] } });
  });

  it("after a key, a level that fails the predicate is malformed (MDTLE-S102), not misplaced (MDTLE-S103)", () => {
    const written = ["[toc:depth:0]", "[toc:from:7]", "[toc:depth:12]", "[toc:x]", "[toc:depth]", "[toc:depth:7]", "[toc:from:03]", "[toc:levels:2]"];
    const text = lines("---", ...written.map((tag, index) => `k${index}: x # ${tag}`), "---");
    expect(loadedFindings(text).map((f) => [f.reason, f.tag])).toEqual(written.map((tag) => ["malformed", tag]));
  });

  it("alone on a comment line, every form is a plain comment line: inert and not reported", () => {
    for (const written of ["# [toc]", "# [TOC]", "# [toc:depth:3]", "# [toc:from:2]", "# [TOC:Depth:3]"]) {
      const text = lines("---", written, "a: x", "---");
      expect(loadedFindings(text), written).toEqual([]);
      const fm = parseDocument(text).frontmatter;
      expect(fm?.uniqueHeadingNames).toBe(false);
      expect(fm?.lines[0], written).toMatchObject({ kind: "comment", line: 2, raw: written });
    }
  });

  it("alone on a comment line, a malformed form is not reported either", () => {
    for (const written of ["# [toc:x]", "# [toc:depth:0]", "# [toc:from:7]", "# [toc:depth:12]", "# [toc:from:03]", "# [toc:depth]", "# [toc:levels:2]"]) {
      expect(loadedFindings(lines("---", written, "a: x", "---")), written).toEqual([]);
    }
  });

  it("on a comment line with other text or tags, it is inert and not reported", () => {
    for (const comment of ["# note [toc]", "# [toc] note", "# before [toc] after", "# [toc] [toc:depth:3]", "# [presence:optional] [toc]"]) {
      expect(loadedFindings(lines("---", comment, "a: x", "---")), comment).toEqual([]);
    }
  });

  it("a typo is an unknown tag (MDTLE-S100) on a key line, a standalone line and a mixed line", () => {
    const text = lines("---", "# [tocs]", 'title: "x" # [table-of-contents]', "# note [tocs]", "---");
    expect(loadedFindings(text)).toMatchObject([
      { reason: "unknown", tag: "[tocs]", subject: { commentLine: 2 }, position: { line: 2, column: 3 } },
      { reason: "unknown", tag: "[table-of-contents]", subject: { field: "title" }, position: { line: 3, column: 14 } },
      { reason: "unknown", tag: "[tocs]", subject: { commentLine: 4 }, position: { line: 4, column: 8 } },
    ]);
  });

  it("the bare `[toc]` is never an unknown tag, in any frontmatter place", () => {
    const text = lines("---", "# [toc]", 'title: "x" # [toc]', "# note [toc]", "---");
    expect(loadedFindings(text).filter((f) => f.reason === "unknown")).toEqual([]);
  });
});

/**
 * Placement table, last row (spec 2.14): any form in a TARGET file is inert; on a target heading
 * the recognized tag is peeled from the stored text (2.6), the heading line (`raw`) keeps it.
 * The raw content of the TOC list builder (T3) is not built yet, so `raw` is the pin here.
 */
describe("[toc] in a target file (spec 2.14 placement table, last row)", () => {
  const registry = createRegistry();
  const target = (heading: string) => lines("---", "a: x", "---", "# Guide", "", heading, "", "Text.");

  it.each(["## Summary [toc]", "## Summary [toc:depth:3]", "## Summary [toc:from:2]", "## Summary [TOC:Depth:3]"])("%s: the tag is peeled from the stored text and the heading line keeps it", (heading) => {
    const text = target(heading);
    const result = loadDocument(text);
    if (!result.ok) throw new Error(`load failed: ${result.failure.reason}`);
    expect(result.model.sections).toMatchObject([{ text: "Guide" }, { level: 2, text: "Summary", line: 6 }]);
    expect(result.model.findings).toEqual([]);
    const summary = headingsOf(text).find((h) => h.line === 6);
    expect(summary).toMatchObject({ text: "Summary", raw: heading });
  });

  it.each(["## Summary [toc]", "## Summary [toc:depth:3]", "## Summary [toc:from:2]"])("%s: inert, the target matches the template heading and gives no diagnostic", async (heading) => {
    const status = await checkTemplate(registry, lines("---", "a: x", "---", "# Guide", "", "## Summary", "", "Text."));
    if (status.status !== "ok") throw new Error("template broken");
    const env = createEnv({ io: createMemoryIo([]) });
    expect(await checkTarget(registry, status.model, target(heading), "t.md", env)).toEqual([]);
  });
});

describe("[toc] with LF and CRLF line endings", () => {
  const template = lines(
    "---",
    "# [toc]",
    'title: "x" # [toc:depth:3]',
    'author: "y" # [toc:depth:0]',
    "# note [toc]",
    "---",
    "",
    "# Guide",
    "",
    "## Summary [toc]",
    "",
    "## Overview [toc:from:2] [TOC:DEPTH:3] [toc:depth:4]",
    "",
    "## Broken [toc:depth:0]",
  );

  const project = (text: string) => ({
    headings: headingsOf(text).map(({ level, line, text: heading, tags }) => ({ level, line, heading, tags: tags.map(({ kind, raw, position, ...rest }) => ({ kind, raw, position, rest })) })),
    findings: parseDocument(text).findings.map(({ reason, tag, position }) => ({ reason, tag, position })),
    loaded: loadedFindings(text).map(({ reason, tag, position }) => ({ reason, tag, position })),
  });

  it("gives the same tags, positions and findings", () => {
    const lf = project(template);
    const crlf = project(template.replaceAll("\n", "\r\n"));
    expect(crlf).toEqual(lf);
    expect(lf.headings.flatMap((h) => h.tags).map((t) => t.raw)).toEqual(["[toc]", "[toc:from:2]", "[TOC:DEPTH:3]", "[toc:depth:4]"]);
    expect(lf.findings.map((f) => f.tag)).toEqual(["[toc:depth:3]", "[toc:depth:0]", "[toc:depth:0]"]);
    expect(lf.loaded.map((f) => [f.reason, f.tag])).toEqual([
      ["wrong-region", "[toc:depth:3]"],
      ["malformed", "[toc:depth:0]"],
      ["malformed", "[toc:depth:0]"],
    ]);
  });
});
