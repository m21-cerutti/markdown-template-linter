/**
 * `[numbering:decimal...]` and `[unique-headings-names:compare-numbering]` parse contract
 * (docs/spec.md 2.15 "Numbering tag forms and placement", 2.11 "OPTION compare-numbering",
 * ADR 0018): the visitor data (`form`, `from`, `compareNumbering`), the document model fields
 * (`numbering`, `uniqueHeadingNamesCompareNumbering`), the placement table at tag level, the
 * columns of the MTL012 findings and LF/CRLF equality. The template-fixture cases (the `--verify`
 * diagnostics) are tested in `tests/syntax/syntax/`.
 */
import { describe, expect, it } from "vitest";
import { loadDocument } from "../../src/engine/load.js";
import { checkTarget, checkTemplate } from "../../src/engine/pipeline.js";
import { createRegistry } from "../../src/engine/registry.js";
import { createEnv, createMemoryIo } from "../../src/engine/rule.js";
import type { BodyHeading, NumberingConfig } from "../../src/tags/ast.js";
import { parseDocument, parseHeadingSuffix } from "../../src/tags/parser.js";

const lines = (...text: string[]) => text.join("\n");
const template = (...frontmatter: string[]) => lines("---", ...frontmatter, "---", "", "# Guide");
const headingsOf = (text: string): BodyHeading[] => parseDocument(text).body.filter((b): b is BodyHeading => b.kind === "heading");
const loaded = (text: string) => {
  const result = loadDocument(text);
  if (!result.ok) throw new Error(`load failed: ${result.failure.reason}`);
  return result.model;
};
/** A document without frontmatter loads only with the optional-frontmatter option (ADR 0015). */
const loadedBodyOnly = (text: string) => {
  const result = loadDocument(text, { frontmatterOptional: true });
  if (!result.ok) throw new Error(`load failed: ${result.failure.reason}`);
  return result.model;
};
const config = (form: NumberingConfig["form"], from: number): NumberingConfig => ({ style: "decimal", form, from, start: 1 });

/** The malformed forms of the spec 2.15 placement table: [tag, standalone column, key-line column]. */
const MALFORMED = [
  ["[numbering:roman]", 14, 19],
  ["[numbering:alpha]", 14, 19],
  ["[numbering]", 13, 18],
  ["[numbering:]", 14, 19],
  ["[numbering:decimal:x]", 22, 27],
  ["[numbering:decimal:from:0]", 27, 32],
  ["[numbering:decimal:from:7]", 27, 32],
  ["[numbering:decimal:from:03]", 27, 32],
  ["[numbering:decimal:from:12]", 27, 32],
  ["[numbering:decimal:dot:nodot]", 26, 31],
  ["[numbering:decimal:from:3:dot]", 29, 34],
] as const;

describe("[numbering] forms on a standalone frontmatter line (spec 2.15 forms table)", () => {
  it.each([
    ["[numbering:decimal]", "none", 2],
    ["[numbering:decimal:dot]", "dot", 2],
    ["[numbering:decimal:nodot]", "nodot", 2],
    ["[numbering:decimal:from:3]", "none", 3],
    ["[numbering:decimal:dot:from:3]", "dot", 3],
    ["[numbering:decimal:nodot:from:3]", "nodot", 3],
  ] as const)("%s: form %s, from %i, in the AST and in the model", (written, form, from) => {
    const text = template(`# ${written}`, "title: x");
    const document = parseDocument(text);
    expect(document.findings).toEqual([]);
    expect(document.frontmatter?.numbering).toEqual(config(form, from));
    expect(document.frontmatter?.lines[0]).toMatchObject({
      kind: "numbering",
      line: 2,
      raw: `# ${written}`,
      tag: { region: "frontmatter", kind: "numbering", form, from, raw: written, position: { line: 2, column: 3 } },
    });
    const model = loaded(text);
    expect(model.numbering).toEqual(config(form, from));
    expect(model.findings).toEqual([]);
  });

  it.each([1, 2, 3, 4, 5, 6])("accepts from:%i, with and without a form", (from) => {
    for (const [written, form] of [
      [`[numbering:decimal:from:${from}]`, "none"],
      [`[numbering:decimal:dot:from:${from}]`, "dot"],
      [`[numbering:decimal:nodot:from:${from}]`, "nodot"],
    ] as const) {
      const model = loaded(template(`# ${written}`));
      expect(model.numbering, written).toEqual(config(form, from));
      expect(model.findings, written).toEqual([]);
    }
  });

  it("defaults `from` to 2 and the form to none: the H1 title is not numbered", () => {
    expect(loaded(template("# [numbering:decimal]")).numbering).toEqual({ style: "decimal", form: "none", from: 2, start: 1 });
    expect(loaded(template("# [numbering:decimal:dot]")).numbering).toEqual({ style: "decimal", form: "dot", from: 2, start: 1 });
  });

  it("is case-insensitive and keeps the tag as written in raw", () => {
    for (const [written, form, from] of [
      ["[NUMBERING:DECIMAL]", "none", 2],
      ["[Numbering:Decimal:Dot]", "dot", 2],
      ["[numbering:DECIMAL:NoDot:From:4]", "nodot", 4],
    ] as const) {
      const document = parseDocument(template(`# ${written}`));
      expect(document.findings, written).toEqual([]);
      expect(document.frontmatter?.numbering, written).toEqual(config(form, from));
      expect(document.frontmatter?.lines[0], written).toMatchObject({ kind: "numbering", tag: { form, from, raw: written } });
    }
  });

  it("binds to no key: the line is effective between keys, before or after them", () => {
    for (const frontmatter of [
      ["# [numbering:decimal:dot]", "a: x", "b: y"],
      ["a: x", "# [numbering:decimal:dot]", "b: y"],
      ["a: x", "b: y", "# [numbering:decimal:dot]"],
    ]) {
      const model = loaded(template(...frontmatter));
      expect(model.numbering).toEqual(config("dot", 2));
      expect([...model.fields.keys()]).toEqual(["a", "b"]);
    }
  });

  it("the first well-formed line wins; a second or later line is ignored with no finding", () => {
    for (const text of [template("# [numbering:decimal:dot]", "a: x", "# [numbering:decimal:nodot:from:3]"), template("# [numbering:decimal:dot]", "# [numbering:decimal:dot]", "# [NUMBERING:DECIMAL:FROM:6]", "a: x")]) {
      const document = parseDocument(text);
      expect(document.findings).toEqual([]);
      expect(document.frontmatter?.numbering).toEqual(config("dot", 2));
      expect(loaded(text).numbering).toEqual(config("dot", 2));
      expect(loaded(text).findings).toEqual([]);
    }
  });

  it("keeps every numbering line as a line of the AST, the later ones with their own tag", () => {
    const fm = parseDocument(template("# [numbering:decimal:dot]", "# [numbering:decimal:nodot:from:3]")).frontmatter;
    expect(fm?.lines).toMatchObject([
      { kind: "numbering", line: 2, tag: { form: "dot", from: 2 } },
      { kind: "numbering", line: 3, tag: { form: "nodot", from: 3 } },
    ]);
  });

  it("a malformed line before a well-formed one gives one finding and the later line is the switch", () => {
    const model = loaded(template("# [numbering:roman]", "# [numbering:decimal:from:4]"));
    expect(model.numbering).toEqual(config("none", 4));
    expect(model.findings).toMatchObject([{ reason: "malformed", tag: "[numbering:roman]", position: { line: 2, column: 14 } }]);
    expect(model.findings).toHaveLength(1);
  });

  it("is absent (null) without a numbering line, in a document without frontmatter too", () => {
    expect(loaded(template("a: x")).numbering).toBeNull();
    expect(loadedBodyOnly("# Guide\n\n## Setup").numbering).toBeNull();
    expect(parseDocument(template("a: x")).frontmatter?.numbering).toBeNull();
  });
});

describe("[numbering] inert placements (spec 2.15 placement table)", () => {
  it("after a key, any form is an inert tag: no finding, no switch, no field tag", () => {
    const written = ["[numbering:decimal]", "[NUMBERING:DECIMAL:DOT:FROM:3]", "[numbering:decimal:nodot] [numbering:decimal:from:2]"];
    const text = template(...written.map((tag, index) => `k${index}: x # ${tag}`));
    const document = parseDocument(text);
    expect(document.findings).toEqual([]);
    expect(document.frontmatter?.numbering).toBeNull();
    const keys = document.frontmatter?.lines ?? [];
    expect(keys[0]).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [{ kind: "numbering", form: "none", from: 2, position: { line: 2, column: 9 } }] } });
    expect(keys[1]).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [{ kind: "numbering", form: "dot", from: 3 }] } });
    expect(keys[2]).toMatchObject({
      kind: "key",
      comment: {
        tags: [],
        inertTags: [
          { form: "nodot", from: 2 },
          { form: "none", from: 2 },
        ],
      },
    });
    const model = loaded(text);
    expect(model.numbering).toBeNull();
    expect(model.findings).toEqual([]);
  });

  it("on a comment line with other text or tags, it is inert and not reported", () => {
    for (const comment of ["# note [numbering:decimal]", "# [numbering:decimal] note", "# before [numbering:decimal] after", "# [numbering:decimal] [numbering:decimal:dot]", "# [presence:optional] [numbering:decimal]"]) {
      const text = template(comment, "a: x");
      const model = loaded(text);
      expect(model.findings, comment).toEqual([]);
      expect(model.numbering, comment).toBeNull();
      expect(parseDocument(text).frontmatter?.lines[0], comment).toMatchObject({ kind: "comment", line: 2, raw: comment });
    }
  });

  it("a key line and a mixed line do not stop a later standalone line from being the switch", () => {
    const model = loaded(template('title: "x" # [numbering:decimal:nodot]', "# note [numbering:decimal]", "# [numbering:decimal:dot:from:3]"));
    expect(model.numbering).toEqual(config("dot", 3));
    expect(model.findings).toEqual([]);
  });

  it("any form in a TARGET frontmatter is inert: the target gives no diagnostic", async () => {
    const registry = createRegistry();
    const status = await checkTemplate(registry, template("a: x"));
    if (status.status !== "ok") throw new Error("template broken");
    const env = createEnv({ io: createMemoryIo([]) });
    const target = lines("---", "# [numbering:decimal:dot]", "a: x # [numbering:decimal]", "# note [numbering:decimal]", "---", "", "# Guide", "", "Text.");
    expect(await checkTarget(registry, status.model, target, "t.md", env)).toEqual([]);
  });
});

describe("[numbering] on a heading (spec 2.15 placement table)", () => {
  it.each(["[numbering:decimal]", "[numbering:decimal:dot]", "[numbering:decimal:nodot:from:3]", "[NUMBERING:DECIMAL:FROM:6]"])("%s is a misplaced frontmatter tag: wrong-region, the bracket stays in the heading text", (written) => {
    const text = `## Setup ${written}`;
    const [heading] = headingsOf(text);
    expect(heading).toMatchObject({ level: 2, text: `Setup ${written}`, tags: [] });
    expect(parseDocument(text).findings).toMatchObject([{ region: "body", reason: "wrong-region", tag: written, position: { line: 1, column: 10 }, subject: { heading: `Setup ${written}` } }]);
    const result = parseHeadingSuffix(`Setup ${written}`);
    expect(result.text).toBe(`Setup ${written}`);
    expect(result.tags).toEqual([]);
    expect(result.findings).toMatchObject([{ reason: "wrong-region", tag: written }]);
  });

  it.each([1, 2, 3, 4, 5, 6])("is misplaced on an H%i heading", (level) => {
    const text = `${"#".repeat(level)} A [numbering:decimal]`;
    expect(headingsOf(text)).toMatchObject([{ level, text: "A [numbering:decimal]", tags: [] }]);
    expect(parseDocument(text).findings).toMatchObject([{ reason: "wrong-region", tag: "[numbering:decimal]" }]);
  });

  it("`# [numbering:decimal]` in the template BODY is an H1 whose text is the bracket, not the switch", () => {
    const text = lines("---", "title: x", "---", "", "# [numbering:decimal]");
    expect(headingsOf(text)).toMatchObject([{ level: 1, text: "[numbering:decimal]", tags: [], line: 5 }]);
    expect(parseDocument(text).findings).toMatchObject([{ reason: "wrong-region", tag: "[numbering:decimal]", position: { line: 5, column: 3 }, subject: { heading: "[numbering:decimal]" } }]);
    const model = loaded(text);
    expect(model.numbering).toBeNull();
    expect(model.sections).toMatchObject([{ level: 1, text: "[numbering:decimal]", line: 5 }]);
  });

  it("a typo is an unknown tag (MTL011), not the numbering family", () => {
    const result = parseHeadingSuffix("Setup [numberng:decimal]");
    expect(result.text).toBe("Setup [numberng:decimal]");
    expect(result.tags).toEqual([]);
    expect(result.findings).toMatchObject([{ region: "body", reason: "unknown", tag: "[numberng:decimal]" }]);
  });
});

describe("[numbering] malformed forms (spec 2.15 placement table and MTL012 column paragraph)", () => {
  it.each(MALFORMED)("%s: on a heading, malformed at the word `numbering` (column 7), the bracket stays in the text", (written) => {
    const text = `## A ${written}`;
    expect(headingsOf(text)).toMatchObject([{ level: 2, text: `A ${written}`, tags: [] }]);
    expect(parseDocument(text).findings).toMatchObject([{ region: "body", reason: "malformed", tag: written, position: { line: 1, column: 7 }, subject: { heading: `A ${written}` } }]);
  });

  it.each(MALFORMED)("%s: after a key, malformed at the first refused argument token, no inert tag", (written, _standalone, keyColumn) => {
    const text = template(`n: x # ${written}`);
    const document = parseDocument(text);
    expect(document.findings).toMatchObject([{ region: "frontmatter", reason: "malformed", tag: written, position: { line: 2, column: keyColumn }, subject: { field: "n" } }]);
    expect(document.findings).toHaveLength(1);
    expect(document.frontmatter?.lines[0]).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [] } });
    expect(loaded(text).numbering).toBeNull();
  });

  it.each(MALFORMED)("%s: alone on a line, malformed with no subject (the `Filename comment:` form) and no switch", (written, standaloneColumn) => {
    const text = template(`# ${written}`, "title: x");
    const document = parseDocument(text);
    expect(document.findings).toMatchObject([{ region: "frontmatter", reason: "malformed", tag: written, position: { line: 2, column: standaloneColumn }, subject: null }]);
    expect(document.findings).toHaveLength(1);
    expect(document.frontmatter?.numbering).toBeNull();
    expect(document.frontmatter?.lines[0]).toMatchObject({ kind: "numbering", line: 2, tag: null });
    expect(loaded(text).numbering).toBeNull();
  });

  it("`from` accepts exactly one digit 1 to 6: 0, 7, 8, 9, 03, 10 and 12 are malformed", () => {
    for (const level of ["0", "7", "8", "9", "00", "03", "06", "10", "12", "16"]) {
      const text = template(`# [numbering:decimal:from:${level}]`);
      expect(loaded(text).numbering, level).toBeNull();
      expect(loaded(text).findings, level).toMatchObject([{ reason: "malformed", position: { line: 2, column: 27 } }]);
    }
  });

  it("the argument parts come in the order style, form, from, each at most once", () => {
    for (const written of ["[numbering:dot]", "[numbering:from:3]", "[numbering:decimal:from:3:nodot]", "[numbering:decimal:dot:dot]", "[numbering:decimal:from:3:from:4]", "[numbering:decimal:dot:from]", "[numbering:decimal:from]"]) {
      const model = loaded(template(`# ${written}`));
      expect(model.numbering, written).toBeNull();
      expect(
        model.findings.map((f) => [f.reason, f.tag]),
        written,
      ).toEqual([["malformed", written]]);
    }
  });

  it("the findings of several malformed tags come in source order, one per tag", () => {
    const model = loaded(lines("---", "# [numbering:roman]", "n: x # [numbering:decimal:from:0]", "---", "", "## A [numbering:alpha]"));
    expect(model.findings.map((f) => [f.reason, f.tag, f.position.line, f.position.column])).toEqual([
      ["malformed", "[numbering:roman]", 2, 14],
      ["malformed", "[numbering:decimal:from:0]", 3, 32],
      ["malformed", "[numbering:alpha]", 6, 7],
    ]);
  });

  it("a typo is an unknown tag (MTL010) on a standalone line, a key line and a mixed line, and gives no switch", () => {
    const text = template("# [numberng:decimal]", 'title: "x" # [numberng:decimal]', "# note [numberng:decimal]");
    const model = loaded(text);
    expect(model.numbering).toBeNull();
    expect(model.findings).toMatchObject([
      { reason: "unknown", tag: "[numberng:decimal]", subject: { commentLine: 2 }, position: { line: 2, column: 3 } },
      { reason: "unknown", tag: "[numberng:decimal]", subject: { field: "title" }, position: { line: 3, column: 14 } },
      { reason: "unknown", tag: "[numberng:decimal]", subject: { commentLine: 4 }, position: { line: 4, column: 8 } },
    ]);
    expect(model.findings).toHaveLength(3);
  });
});

describe("[unique-headings-names:compare-numbering] (spec 2.11, change C16)", () => {
  it("on a heading suffix: parses with compareNumbering true; the plain form is false", () => {
    const option = parseHeadingSuffix("Notes [unique-headings-names:compare-numbering]");
    expect(option).toMatchObject({ text: "Notes", findings: [], tags: [{ region: "body", kind: "unique-names", compareNumbering: true, raw: "[unique-headings-names:compare-numbering]" }] });
    const plain = parseHeadingSuffix("Notes [unique-headings-names]");
    expect(plain).toMatchObject({ text: "Notes", findings: [], tags: [{ region: "body", kind: "unique-names", compareNumbering: false, raw: "[unique-headings-names]" }] });
  });

  it("is case-insensitive and peeled with other tags in any order, at its own column", () => {
    const result = parseHeadingSuffix("Usage [presence:optional] [Unique-Headings-Names:Compare-Numbering] [content:non-empty]");
    expect(result.findings).toEqual([]);
    expect(result.text).toBe("Usage");
    expect(result.tags.map((tag) => (tag.kind === "unique-names" ? ["unique-names", tag.compareNumbering] : [tag.kind]))).toEqual([["presence"], ["unique-names", true], ["content"]]);
    const [heading] = headingsOf("## Usage [unique-headings-names:compare-numbering]");
    expect(heading).toMatchObject({ text: "Usage", tags: [{ compareNumbering: true, position: { line: 1, column: 10 } }] });
  });

  it.each([1, 2, 3, 4, 5, 6])("is peeled from an H%i heading", (level) => {
    const text = `${"#".repeat(level)} A [unique-headings-names:compare-numbering]`;
    expect(parseDocument(text).findings).toEqual([]);
    expect(headingsOf(text)).toMatchObject([{ level, text: "A", tags: [{ kind: "unique-names", compareNumbering: true }] }]);
  });

  it("keeps every copy on a heading, in order (the first copy decides at the engine, spec 2.11)", () => {
    const both = parseHeadingSuffix("Notes [unique-headings-names] [unique-headings-names:compare-numbering]");
    expect(both.findings).toEqual([]);
    expect(both.tags.map((tag) => (tag.kind === "unique-names" ? tag.compareNumbering : null))).toEqual([false, true]);
    const reversed = parseHeadingSuffix("Notes [unique-headings-names:compare-numbering] [unique-headings-names]");
    expect(reversed.tags.map((tag) => (tag.kind === "unique-names" ? tag.compareNumbering : null))).toEqual([true, false]);
  });

  it("on the template-wide standalone line: the switch with the option, in the AST and in the model", () => {
    const text = template("# [unique-headings-names:compare-numbering]", "title: x");
    const document = parseDocument(text);
    expect(document.findings).toEqual([]);
    expect(document.frontmatter).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: true });
    expect(document.frontmatter?.lines[0]).toMatchObject({ kind: "unique-names", line: 2, tag: { kind: "unique-names", compareNumbering: true, position: { line: 2, column: 3 } } });
    const model = loaded(text);
    expect(model).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: true });
    expect(model.findings).toEqual([]);
  });

  it("the plain line is the switch without the option; no line gives both false", () => {
    expect(loaded(template("# [unique-headings-names]"))).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: false });
    expect(loaded(template("a: x"))).toMatchObject({ uniqueHeadingNames: false, uniqueHeadingNamesCompareNumbering: false });
    expect(loadedBodyOnly("# Guide")).toMatchObject({ uniqueHeadingNames: false, uniqueHeadingNamesCompareNumbering: false });
    expect(parseDocument(template("# [unique-headings-names]")).frontmatter?.lines[0]).toMatchObject({ kind: "unique-names", tag: { compareNumbering: false } });
  });

  it("is case-insensitive on the line", () => {
    expect(loaded(template("# [UNIQUE-HEADINGS-NAMES:COMPARE-NUMBERING]"))).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: true });
  });

  it("the FIRST copy decides on the frontmatter line, whatever the later copies say", () => {
    const plainFirst = loaded(template("# [unique-headings-names]", "# [unique-headings-names:compare-numbering]"));
    expect(plainFirst).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: false });
    const optionFirst = loaded(template("# [unique-headings-names:compare-numbering]", "# [unique-headings-names]"));
    expect(optionFirst).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: true });
    expect(plainFirst.findings).toEqual([]);
    expect(optionFirst.findings).toEqual([]);
  });

  it("is inert after a key and on a mixed comment line: no switch, no finding", () => {
    for (const frontmatter of [['title: "x" # [unique-headings-names:compare-numbering]'], ["# note [unique-headings-names:compare-numbering]", "a: x"]]) {
      const model = loaded(template(...frontmatter));
      expect(model, frontmatter.join()).toMatchObject({ uniqueHeadingNames: false, uniqueHeadingNamesCompareNumbering: false });
      expect(model.findings, frontmatter.join()).toEqual([]);
    }
    const key = parseDocument(template('title: "x" # [unique-headings-names:compare-numbering]')).frontmatter?.lines[0];
    expect(key).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [{ kind: "unique-names", compareNumbering: true }] } });
  });

  it("a malformed line before a valid one gives one finding; the valid line decides the option", () => {
    const model = loaded(template("# [unique-headings-names:x]", "# [unique-headings-names:compare-numbering]"));
    expect(model).toMatchObject({ uniqueHeadingNames: true, uniqueHeadingNamesCompareNumbering: true });
    expect(model.findings).toMatchObject([{ reason: "malformed", tag: "[unique-headings-names:x]", position: { line: 2, column: 26 } }]);
    expect(model.findings).toHaveLength(1);
  });

  // `# [unique-headings-names:` is 25 characters, `n: x # [unique-headings-names:` 30,
  // `## A [unique-headings-names:` 28; the extra argument adds `compare-numbering` (17).
  it.each([
    ["[unique-headings-names:x]", 26, 31, 29],
    ["[unique-headings-names:]", 26, 31, 29],
    ["[unique-headings-names:compare-numbering:x]", 43, 48, 46],
    ["[unique-headings-names:compare-numbering:]", 43, 48, 46],
    ["[unique-headings-names:compare]", 26, 31, 29],
  ] as const)("%s is malformed in every placement, at the first refused token", (written, standaloneColumn, keyColumn, headingColumn) => {
    const standalone = loaded(template(`# ${written}`));
    expect(standalone.uniqueHeadingNames).toBe(false);
    expect(standalone.findings).toMatchObject([{ reason: "malformed", tag: written, position: { line: 2, column: standaloneColumn }, subject: null }]);
    const onKey = loaded(template(`n: x # ${written}`));
    expect(onKey.findings).toMatchObject([{ reason: "malformed", tag: written, position: { line: 2, column: keyColumn }, subject: { field: "n" } }]);
    const text = `## A ${written}`;
    expect(headingsOf(text)).toMatchObject([{ text: `A ${written}`, tags: [] }]);
    expect(parseDocument(text).findings).toMatchObject([{ region: "body", reason: "malformed", tag: written, position: { line: 1, column: headingColumn } }]);
  });

  it("a typo of the name stays unknown (MTL010 / MTL011)", () => {
    const model = loaded(template("# [unique-heading-names:compare-numbering]", 'title: "x" # [unique-heading-names:compare-numbering]'));
    expect(model.uniqueHeadingNames).toBe(false);
    expect(model.findings.map((f) => f.reason)).toEqual(["unknown", "unknown"]);
    expect(parseHeadingSuffix("Notes [unique-heading-names:compare-numbering]").findings).toMatchObject([{ reason: "unknown" }]);
  });

  it("`# [unique-headings-names:compare-numbering]` in the template BODY is an empty-text H1 carrying the per-heading tag", () => {
    const text = lines("---", "a: x", "---", "# [unique-headings-names:compare-numbering]");
    const model = loaded(text);
    expect(model).toMatchObject({ uniqueHeadingNames: false, uniqueHeadingNamesCompareNumbering: false });
    expect(model.findings).toEqual([]);
    expect(model.sections).toMatchObject([{ level: 1, text: "", line: 4, tags: [{ region: "body", kind: "unique-names", compareNumbering: true }] }]);
  });

  it("a TARGET heading carrying the option has it peeled from the stored text", () => {
    const model = loaded(lines("---", "a: x", "---", "# Guide [unique-headings-names:compare-numbering]"));
    expect(model.sections).toMatchObject([{ text: "Guide" }]);
    expect(model.findings).toEqual([]);
  });
});

describe("numbering and compare-numbering with LF and CRLF line endings", () => {
  const text = lines(
    "---",
    "# [numbering:decimal:dot:from:3]",
    'title: "x" # [numbering:decimal]',
    'author: "y" # [numbering:decimal:from:0]',
    "# [numbering:roman]",
    "# [unique-headings-names:compare-numbering]",
    "# [numbering:decimal:nodot]",
    "---",
    "",
    "# Guide",
    "",
    "## Setup [numbering:decimal]",
    "",
    "## Usage [numbering:alpha]",
    "",
    "## Notes [unique-headings-names:compare-numbering]",
  );

  const project = (source: string) => {
    const model = loaded(source);
    return {
      numbering: model.numbering,
      compare: model.uniqueHeadingNamesCompareNumbering,
      findings: model.findings.map(({ reason, tag, position, subject }) => ({ reason, tag, position, subject })),
      lines: (parseDocument(source).frontmatter?.lines ?? []).map((line) => ({ kind: line.kind, line: line.line })),
    };
  };

  it("gives the same switch, option, findings and positions", () => {
    const lf = project(text);
    expect(project(text.replaceAll("\n", "\r\n"))).toEqual(lf);
    expect(lf.numbering).toEqual(config("dot", 3));
    expect(lf.compare).toBe(true);
    expect(lf.findings.map((f) => [f.reason, f.tag])).toEqual([
      ["malformed", "[numbering:decimal:from:0]"],
      ["malformed", "[numbering:roman]"],
      ["wrong-region", "[numbering:decimal]"],
      ["malformed", "[numbering:alpha]"],
    ]);
  });
});
