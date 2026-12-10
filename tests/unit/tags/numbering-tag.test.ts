/**
 * `[numbering:decimal...]` and `[unique-headings-names:compare-numbering]` parse contract
 * (docs/spec.md 2.15 "Numbering tag forms and placement", 2.11 "OPTION compare-numbering",
 * ADR 0019): the visitor data (`form`, `from`, `compareNumbering`), the document model fields
 * (`numbering`, `uniqueHeadingNamesCompareNumbering`), the placement table at tag level, the
 * columns of the MDTLE-S102 findings and LF/CRLF equality. The template-fixture cases (the `--verify`
 * diagnostics) are tested in `tests/syntax/syntax/`.
 */
import { describe, expect, it } from "vitest";
import { loadDocument } from "../../../src/engine/load.js";
import { numberingTagText } from "../../../src/engine/numbering.js";
import { checkTarget, checkTemplate } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { createEnv, createMemoryIo } from "../../../src/engine/rule.js";
import type { BodyHeading, NumberingConfig } from "../../../src/tags/ast.js";
import { parseDocument, parseHeadingSuffix } from "../../../src/tags/parser.js";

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
const config = (form: NumberingConfig["form"], from: number, start = 1): NumberingConfig => ({ style: "decimal", form, from, start });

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
  // Change C17: the table "Exact columns of the MDTLE-S102 finding" of spec 2.15 (`start` and `skip`).
  ["[numbering:decimal:start:100]", 28, 33],
  ["[numbering:decimal:start:00]", 28, 33],
  ["[numbering:decimal:start:01]", 28, 33],
  ["[numbering:decimal:start:-1]", 28, 33],
  ["[numbering:decimal:start:+1]", 28, 33],
  ["[numbering:decimal:start:x]", 28, 33],
  ["[numbering:decimal:start:1.5]", 29, 34],
  ["[numbering:decimal:start:]", 28, 33],
  ["[numbering:decimal:start]", 27, 32],
  ["[numbering:decimal:start:0:from:3]", 29, 34],
  ["[numbering:decimal:start:0:dot]", 29, 34],
  ["[numbering:decimal:start:1:start:2]", 29, 34],
  ["[numbering:skip:x]", 14, 19],
  ["[numbering:skip:]", 14, 19],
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

  it("a typo is an unknown tag (MDTLE-S101), not the numbering family", () => {
    const result = parseHeadingSuffix("Setup [numberng:decimal]");
    expect(result.text).toBe("Setup [numberng:decimal]");
    expect(result.tags).toEqual([]);
    expect(result.findings).toMatchObject([{ region: "body", reason: "unknown", tag: "[numberng:decimal]" }]);
  });
});

describe("[numbering] malformed forms (spec 2.15 placement table and MDTLE-S102 column paragraph)", () => {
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

  it("a typo is an unknown tag (MDTLE-S100) on a standalone line, a key line and a mixed line, and gives no switch", () => {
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

describe("[numbering:...:start:N] (spec 2.15 `start:N`, change C17)", () => {
  it.each([
    ["[numbering:decimal:start:0]", "none", 2, 0],
    ["[numbering:decimal:start:1]", "none", 2, 1],
    ["[numbering:decimal:start:5]", "none", 2, 5],
    ["[numbering:decimal:start:10]", "none", 2, 10],
    ["[numbering:decimal:start:99]", "none", 2, 99],
    ["[numbering:decimal:dot:start:5]", "dot", 2, 5],
    ["[numbering:decimal:dot:from:3:start:0]", "dot", 3, 0],
    ["[numbering:decimal:nodot:start:2]", "nodot", 2, 2],
    ["[numbering:decimal:nodot:from:6:start:99]", "nodot", 6, 99],
    ["[numbering:decimal:from:2:start:1]", "none", 2, 1],
    ["[numbering:decimal:from:3:start:0]", "none", 3, 0],
    ["[numbering:decimal:from:1:start:7]", "none", 1, 7],
    ["[NUMBERING:DECIMAL:NoDot:FROM:4:START:7]", "nodot", 4, 7],
  ] as const)("%s: form %s, from %i, start %i, in the AST and in the model", (written, form, from, start) => {
    const text = template(`# ${written}`, "title: x");
    const document = parseDocument(text);
    expect(document.findings).toEqual([]);
    expect(document.frontmatter?.numbering).toEqual(config(form, from, start));
    expect(document.frontmatter?.lines[0]).toMatchObject({
      kind: "numbering",
      line: 2,
      raw: `# ${written}`,
      tag: { region: "frontmatter", kind: "numbering", form, from, start, raw: written, position: { line: 2, column: 3 } },
    });
    const model = loaded(text);
    expect(model.numbering).toEqual(config(form, from, start));
    expect(model.findings).toEqual([]);
  });

  it("defaults `start` to 1 when the part is absent, whatever the form and `from`", () => {
    for (const written of ["[numbering:decimal]", "[numbering:decimal:dot]", "[numbering:decimal:nodot:from:3]", "[numbering:decimal:from:6]"]) {
      expect(parseDocument(template(`# ${written}`)).frontmatter?.lines[0], written).toMatchObject({ tag: { start: 1 } });
      expect(loaded(template(`# ${written}`)).numbering?.start, written).toBe(1);
    }
  });

  it("`start:1` and an absent part give the same configuration", () => {
    expect(loaded(template("# [numbering:decimal:from:2:start:1]")).numbering).toEqual(loaded(template("# [numbering:decimal]")).numbering);
  });

  it("after a key it is an inert tag with its start: no finding, no switch", () => {
    const document = parseDocument(template("n: x # [numbering:decimal:dot:from:3:start:0]"));
    expect(document.findings).toEqual([]);
    expect(document.frontmatter?.numbering).toBeNull();
    expect(document.frontmatter?.lines[0]).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [{ kind: "numbering", form: "dot", from: 3, start: 0 }] } });
  });

  it("a well-formed `start` on a heading is the misplaced frontmatter tag (wrong-region), the bracket stays in the text", () => {
    const text = "## Setup [numbering:decimal:start:0]";
    expect(headingsOf(text)).toMatchObject([{ level: 2, text: "Setup [numbering:decimal:start:0]", tags: [] }]);
    expect(parseDocument(text).findings).toMatchObject([{ region: "body", reason: "wrong-region", tag: "[numbering:decimal:start:0]", position: { line: 1, column: 10 } }]);
  });

  it("a malformed line before a well-formed one gives one finding and the later line is the switch (m3)", () => {
    const model = loaded(template("# [numbering:decimal:start:100]", "# [numbering:decimal:start:0]"));
    expect(model.numbering).toEqual(config("none", 2, 0));
    expect(model.findings).toMatchObject([{ reason: "malformed", tag: "[numbering:decimal:start:100]", position: { line: 2, column: 28 } }]);
    expect(model.findings).toHaveLength(1);
  });

  it("the first well-formed line wins, its start included; a later line is ignored with no finding", () => {
    const model = loaded(template("# [numbering:decimal:start:0]", "# [numbering:decimal:start:5]", "# [numbering:decimal]"));
    expect(model.numbering).toEqual(config("none", 2, 0));
    expect(model.findings).toEqual([]);
  });

  // The columns of the spec forms (`100`, `00`, `01`, `-1`, `+1`, `x`, `1.5`, ...) are pinned in the
  // MALFORMED table above, in the three placements; this loop pins the accepted range and extra values.
  it("`start` accepts 0 to 99 without a leading zero: every other number is malformed at the number token", () => {
    for (const bad of ["100", "999", "00", "01", "05", "007", "-1", "+1", "x", "1x", "1.5"]) {
      const model = loaded(template(`# [numbering:decimal:start:${bad}]`));
      expect(model.numbering, bad).toBeNull();
      expect(model.findings, bad).toMatchObject([{ reason: "malformed", tag: `[numbering:decimal:start:${bad}]` }]);
    }
    for (let start = 0; start <= 99; start++) {
      expect(loaded(template(`# [numbering:decimal:start:${start}]`)).numbering, String(start)).toEqual(config("none", 2, start));
    }
  });
});

describe("[numbering:skip] (spec 2.15 `Numbering skip`, change C17)", () => {
  it.each([1, 2, 3, 4, 5, 6])("on an H%i heading: a body tag peeled from the text, at the column of its bracket", (level) => {
    const text = `${"#".repeat(level)} Appendix [numbering:skip]`;
    expect(parseDocument(text).findings).toEqual([]);
    // `Appendix ` is 9 characters, after `#... `.
    expect(headingsOf(text)).toMatchObject([{ level, text: "Appendix", tags: [{ region: "body", kind: "numbering-skip", raw: "[numbering:skip]", position: { line: 1, column: level + 11 } }] }]);
  });

  it("is case-insensitive and keeps the tag as written in raw", () => {
    for (const written of ["[NUMBERING:SKIP]", "[Numbering:Skip]"]) {
      const result = parseHeadingSuffix(`Appendix ${written}`);
      expect(result.findings, written).toEqual([]);
      expect(result.text, written).toBe("Appendix");
      expect(result.tags, written).toMatchObject([{ region: "body", kind: "numbering-skip", raw: written }]);
    }
  });

  it("combines with the other heading tags in any position", () => {
    const result = parseHeadingSuffix('Release [numbering:skip] [pattern:"Release {semver}"] [repeat-rules:same-level] [order:descending] [toc:omit] [presence:optional]');
    expect(result.findings).toEqual([]);
    expect(result.text).toBe("Release");
    expect(result.tags.map((tag) => tag.kind)).toEqual(["numbering-skip", "pattern", "repeat", "order", "toc", "presence"]);
    const last = parseHeadingSuffix("Release [presence:optional] [toc] [numbering:skip]");
    expect(last.findings).toEqual([]);
    expect(last.tags.map((tag) => tag.kind)).toEqual(["presence", "toc", "numbering-skip"]);
  });

  it("keeps every copy on a heading, in order, each at its own column (the engine and MDTLE-S105 decide)", () => {
    const result = parseHeadingSuffix("A [numbering:skip] [NUMBERING:Skip]");
    expect(result.findings).toEqual([]);
    expect(result.tags).toMatchObject([
      { kind: "numbering-skip", raw: "[numbering:skip]" },
      { kind: "numbering-skip", raw: "[NUMBERING:Skip]" },
    ]);
  });

  it("is in the loaded template model: the section carries the tag, the model has no switch", () => {
    const model = loaded(lines("---", "a: x", "---", "# Guide", "", "## Appendix [numbering:skip]"));
    expect(model.numbering).toBeNull();
    expect(model.findings).toEqual([]);
    expect(model.sections).toMatchObject([
      { text: "Guide", tags: [] },
      { text: "Appendix", level: 2, line: 6, tags: [{ region: "body", kind: "numbering-skip" }] },
    ]);
  });

  it("after a key it is the misplaced heading tag (wrong-region) at its bracket, no switch and no tag", () => {
    for (const [written, column] of [
      ["[numbering:skip]", 8],
      ["[NUMBERING:Skip]", 8],
    ] as const) {
      const text = template(`n: x # ${written}`);
      const document = parseDocument(text);
      expect(document.findings, written).toMatchObject([{ region: "frontmatter", reason: "wrong-region", tag: written, position: { line: 2, column }, subject: { field: "n" } }]);
      expect(document.findings, written).toHaveLength(1);
      expect(document.frontmatter?.numbering, written).toBeNull();
      expect(document.frontmatter?.lines[0], written).toMatchObject({ kind: "key", comment: { tags: [], inertTags: [] } });
      expect(loaded(text).numbering, written).toBeNull();
    }
  });

  it("alone on a frontmatter line it is misplaced too (no subject: the `Filename comment:` label), it is no switch", () => {
    const text = template("# [numbering:skip]", "title: x");
    const document = parseDocument(text);
    expect(document.findings).toMatchObject([{ region: "frontmatter", reason: "wrong-region", tag: "[numbering:skip]", position: { line: 2, column: 3 }, subject: null }]);
    expect(document.findings).toHaveLength(1);
    expect(document.frontmatter?.numbering).toBeNull();
    expect(loaded(text).numbering).toBeNull();
  });

  it("alone on a line it does not count as the first numbering line: a later switch still wins", () => {
    const model = loaded(template("# [numbering:skip]", "# [numbering:decimal:dot:start:0]", "title: x"));
    expect(model.numbering).toEqual(config("dot", 2, 0));
    expect(model.findings).toMatchObject([{ reason: "wrong-region", tag: "[numbering:skip]", position: { line: 2, column: 3 } }]);
    expect(model.findings).toHaveLength(1);
  });

  it("in mixed comment text it is inert and not reported", () => {
    for (const comment of ["# note [numbering:skip]", "# [numbering:skip] note", "# before [numbering:skip] after", "# [numbering:skip] [numbering:skip]", "# [presence:optional] [numbering:skip]"]) {
      const text = template(comment, "a: x");
      const model = loaded(text);
      expect(model.findings, comment).toEqual([]);
      expect(model.numbering, comment).toBeNull();
      expect(parseDocument(text).frontmatter?.lines[0], comment).toMatchObject({ kind: "comment", line: 2, raw: comment });
    }
  });

  it("with an argument it is malformed on a heading at the word `numbering` (column 7), the bracket stays in the text", () => {
    for (const written of ["[numbering:skip:x]", "[numbering:skip:]"]) {
      const text = `## A ${written}`;
      expect(headingsOf(text), written).toMatchObject([{ level: 2, text: `A ${written}`, tags: [] }]);
      expect(parseDocument(text).findings, written).toMatchObject([{ region: "body", reason: "malformed", tag: written, position: { line: 1, column: 7 } }]);
    }
  });

  it("a typo is an unknown tag (MDTLE-S101), not the numbering family", () => {
    const result = parseHeadingSuffix("Appendix [numberng:skip]");
    expect(result.text).toBe("Appendix [numberng:skip]");
    expect(result.tags).toEqual([]);
    expect(result.findings).toMatchObject([{ region: "body", reason: "unknown", tag: "[numberng:skip]" }]);
  });

  it("`[numbering:skip]` alone in the template BODY is an H1 with empty text carrying the tag, and each lint run reports MDTLE-H001 for ''", async () => {
    const text = lines("---", "a: x", "---", "", "# [numbering:skip]");
    expect(headingsOf(text)).toMatchObject([{ level: 1, text: "", line: 5, tags: [{ region: "body", kind: "numbering-skip" }] }]);
    const model = loaded(text);
    expect(model.findings).toEqual([]);
    expect(model.numbering).toBeNull();
    expect(model.sections).toMatchObject([{ level: 1, text: "", line: 5, tags: [{ region: "body", kind: "numbering-skip" }] }]);
    const registry = createRegistry();
    const status = await checkTemplate(registry, text);
    if (status.status !== "ok") throw new Error("template broken");
    const env = createEnv({ io: createMemoryIo([]) });
    const found = await checkTarget(registry, status.model, lines("---", "a: x", "---", "", "# Guide", "", "Text."), "t.md", env);
    expect(found.filter((d) => d.code === "MDTLE-H001").map((d) => d.message)).toEqual(["Heading: Missing required heading: ''"]);
  });

  it("is inert in a TARGET (spec 2.7): no diagnostic, and the recognized tag is peeled from the stored heading text", async () => {
    const registry = createRegistry();
    const status = await checkTemplate(registry, lines("---", "a: x", "---", "", "# Guide", "", "## Setup"));
    if (status.status !== "ok") throw new Error("template broken");
    const env = createEnv({ io: createMemoryIo([]) });
    const target = lines("---", "# [numbering:skip]", "a: x # [numbering:skip]", "# note [numbering:skip]", "---", "", "# Guide", "", "## Setup [numbering:skip]");
    expect(loaded(target).sections).toMatchObject([{ text: "Guide" }, { text: "Setup" }]);
    expect(await checkTarget(registry, status.model, target, "t.md", env)).toEqual([]);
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

  it("a typo of the name stays unknown (MDTLE-S100 / MDTLE-S101)", () => {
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

describe("the canonical printed tag `numberingTagText` (spec 2.15, change C17: defaults `from:2` and `start:1` left out)", () => {
  it.each([
    [config("none", 2), "[numbering:decimal]"],
    [config("none", 2, 0), "[numbering:decimal:start:0]"],
    [config("none", 2, 5), "[numbering:decimal:start:5]"],
    [config("none", 2, 99), "[numbering:decimal:start:99]"],
    [config("dot", 2), "[numbering:decimal:dot]"],
    [config("dot", 2, 0), "[numbering:decimal:dot:start:0]"],
    [config("dot", 2, 5), "[numbering:decimal:dot:start:5]"],
    [config("nodot", 2), "[numbering:decimal:nodot]"],
    [config("nodot", 2, 0), "[numbering:decimal:nodot:start:0]"],
    [config("nodot", 2, 99), "[numbering:decimal:nodot:start:99]"],
    [config("none", 1), "[numbering:decimal:from:1]"],
    [config("none", 1, 0), "[numbering:decimal:from:1:start:0]"],
    [config("none", 3), "[numbering:decimal:from:3]"],
    [config("none", 3, 0), "[numbering:decimal:from:3:start:0]"],
    [config("none", 3, 99), "[numbering:decimal:from:3:start:99]"],
    [config("none", 4), "[numbering:decimal:from:4]"],
    [config("none", 5, 7), "[numbering:decimal:from:5:start:7]"],
    [config("none", 6), "[numbering:decimal:from:6]"],
    [config("none", 6, 0), "[numbering:decimal:from:6:start:0]"],
    [config("dot", 1), "[numbering:decimal:dot:from:1]"],
    [config("dot", 3), "[numbering:decimal:dot:from:3]"],
    [config("dot", 3, 0), "[numbering:decimal:dot:from:3:start:0]"],
    [config("dot", 6, 99), "[numbering:decimal:dot:from:6:start:99]"],
    [config("nodot", 1), "[numbering:decimal:nodot:from:1]"],
    [config("nodot", 1, 99), "[numbering:decimal:nodot:from:1:start:99]"],
    [config("nodot", 3, 5), "[numbering:decimal:nodot:from:3:start:5]"],
    [config("nodot", 6, 0), "[numbering:decimal:nodot:from:6:start:0]"],
  ] as const)("%j prints as %s", (settings, text) => {
    expect(numberingTagText(settings)).toBe(text);
  });

  it.each([
    ["[numbering:decimal:from:2:start:1]", "[numbering:decimal]"],
    ["[numbering:decimal:start:1]", "[numbering:decimal]"],
    ["[numbering:decimal:dot:from:2]", "[numbering:decimal:dot]"],
    ["[numbering:decimal:from:2:start:0]", "[numbering:decimal:start:0]"],
    ["[numbering:decimal:nodot:from:6:start:1]", "[numbering:decimal:nodot:from:6]"],
    ["[numbering:decimal:dot:from:3:start:0]", "[numbering:decimal:dot:from:3:start:0]"],
    ["[NUMBERING:DECIMAL:DOT:FROM:3:START:0]", "[numbering:decimal:dot:from:3:start:0]"],
    ["[Numbering:Decimal:NoDot:From:1:Start:99]", "[numbering:decimal:nodot:from:1:start:99]"],
  ] as const)("a template written %s prints as %s (the written text is not stored)", (written, printed) => {
    const settings = loaded(template(`# ${written}`)).numbering;
    if (settings === null) throw new Error("no switch");
    expect(numberingTagText(settings)).toBe(printed);
  });
});

describe("m3, which numbering line is the switch (spec 2.15 small decisions)", () => {
  it("a malformed line AFTER the switch is reported once and changes nothing", () => {
    const model = loaded(template("# [numbering:decimal:dot]", "# [numbering:roman]"));
    expect(model.numbering).toEqual(config("dot", 2));
    expect(model.findings).toMatchObject([{ reason: "malformed", tag: "[numbering:roman]", position: { line: 3, column: 14 } }]);
    expect(model.findings).toHaveLength(1);
  });

  it("every malformed line is reported once, and the first well-formed line after them is the switch", () => {
    const model = loaded(template("# [numbering:roman]", "# [numbering:decimal:start:100]", "# [numbering]", "# [NUMBERING:DECIMAL:NODOT:START:3]", "# [numbering:decimal:dot]"));
    expect(model.numbering).toEqual(config("nodot", 2, 3));
    expect(model.findings.map((finding) => [finding.reason, finding.tag, finding.position.line])).toEqual([
      ["malformed", "[numbering:roman]", 2],
      ["malformed", "[numbering:decimal:start:100]", 3],
      ["malformed", "[numbering]", 4],
    ]);
  });

  it("a later well-formed line, equal or different, is ignored with no diagnostic; the first line's `start` is the switch's", () => {
    for (const later of ["# [numbering:decimal:start:0]", "# [numbering:decimal:start:5]", "# [numbering:decimal:dot:from:4:start:9]", "# [NUMBERING:DECIMAL:START:0]"]) {
      const model = loaded(template("# [numbering:decimal:start:0]", later, "a: x"));
      expect(model.numbering, later).toEqual(config("none", 2, 0));
      expect(model.findings, later).toEqual([]);
    }
  });

  it("a numbering word after a key or in other comment text is not a numbering line: the first standalone line is the switch", () => {
    const model = loaded(lines("---", "a: x # [numbering:decimal:start:5]", "# note [numbering:decimal:dot]", "# [numbering:decimal:from:3]", "---", "", "# Guide"));
    expect(model.numbering).toEqual(config("none", 3));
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
