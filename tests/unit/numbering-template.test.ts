/**
 * The TEMPLATE walker, the content of `MTL624` (docs/spec.md 2.15 "Numbering template numbers",
 * worked examples 1, 5 and 6; the `MTL624` template fixtures list). Built from loaded templates,
 * so the headings, tags and the numbering switch are the reader's. The message is
 * `Heading '{text}': template number: {detail}`; the column and the output belong to the caller
 * (phase N4c). Expected values are derived from the spec by hand.
 */
import { describe, expect, it } from "vitest";
import { numberingDetail, numberingTagText, walkNumbering, type NumberingFinding } from "../../src/engine/numbering.js";
import { lines, load, lineOf, template, templateWalk } from "../helpers/numbering.js";

const PATTERN = '## [pattern:"{digits}. {text}"] [repeat-rules:same-level]';
const NUMBERING = "[numbering:decimal]";

/** The MTL624 message of a finding, as the spec builds it. */
const message = (finding: NumberingFinding, tag: string): string => `Heading '${finding.heading}': template number: ${numberingDetail(finding, tag)}`;

describe("a clean template", () => {
  it("worked example 1: `# Guide` is above `from`, `1.` and `2.` are siblings, `2.1` is the first child of `2`", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## 2. Usage", "", "### 2.1 Options");
    const { settings, findings } = templateWalk(source);
    expect(settings).toEqual({ style: "decimal", form: "none", from: 2, start: 1 });
    expect(findings).toEqual([]);
  });

  it("a template with the line and no heading of level `from` or deeper has nothing to report", () => {
    expect(templateWalk(template(NUMBERING, "# Guide")).findings).toEqual([]);
    expect(templateWalk(template(NUMBERING)).findings).toEqual([]);
  });

  it("a template without the numbering line has no switch, so the caller never walks it", () => {
    const source = lines("---", 'title: "string"', "---", "", "# Guide", "", "## Setup");
    expect(load(source).numbering).toBeNull();
  });

  it("a numbered template heading in a fenced code block is not a heading", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "```text", "## 9. Fake", "```", "", "## 2. Usage");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("worked example 6 (`from:3`): the H2 titles restart the numbering, nothing to report", () => {
    const source = template("[numbering:decimal:from:3]", "# Guide", "", "## Part one", "", "### 1. Setup", "", "### 2. Usage", "", "## Part two", "", "### 1. Install");
    const { settings, findings } = templateWalk(source);
    expect(settings).toEqual({ style: "decimal", form: "none", from: 3, start: 1 });
    expect(findings).toEqual([]);
  });
});

describe("the findings, one cause per template heading, in template line order", () => {
  it("worked example 5 (fail-gap): `3. Usage` follows `1`, expected `2`, on template line 10", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## 3. Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 10, heading: "3. Usage", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading '3. Usage': template number: number '3' follows '1', expected '2'");
  });

  it("worked example 5, variant `## Usage` (fail-no-number): no number, expected 2", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 10, heading: "Usage", cause: "missing", expected: "2" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading 'Usage': template number: no number (expected '2')");
  });

  it("fail-malformed", () => {
    const { findings } = templateWalk(template(NUMBERING, "# Guide", "", "## 1)Setup"));
    expect(findings).toEqual([{ line: 8, heading: "1)Setup", cause: "malformed", found: "1)Setup", hint: "use a dot, not a parenthesis, after the number" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading '1)Setup': template number: '1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number");
  });

  it("fail-depth: three parts under a depth-2 heading", () => {
    const { findings } = templateWalk(template(NUMBERING, "# Guide", "", "## 1. Setup", "", "### 1.1.1 Install"));
    expect(findings).toEqual([{ line: 10, heading: "1.1.1 Install", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
  });

  it("fail-parent: `1.1` under `2. B`", () => {
    const { findings } = templateWalk(template(NUMBERING, "# Guide", "", "## 1. A", "", "## 2. B", "", "### 1.1 x"));
    expect(findings).toEqual([{ line: 12, heading: "1.1 x", cause: "parent", found: "1.1", parent: "2", parentText: "2. B" }]);
  });

  it("fail-form-dot: `[numbering:decimal:dot]` and `## 1 Setup`, the tag is printed as the switch reads", () => {
    const source = template("[numbering:decimal:dot]", "# Guide", "", "## 1 Setup", "", "## 2. Usage");
    const { settings, findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 8, heading: "1 Setup", cause: "form", found: "1", form: "dot" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, numberingTagText(settings))).toBe("Heading '1 Setup': template number: number '1' lacks the final dot required by [numbering:decimal:dot]");
  });

  it("fail-form `:nodot`: a final dot is forbidden", () => {
    const source = template("[numbering:decimal:nodot]", "# Guide", "", "## 1. Setup", "", "## 2 Usage");
    expect(templateWalk(source).findings).toEqual([{ line: 8, heading: "1. Setup", cause: "form", found: "1.", form: "nodot" }]);
  });

  it("one cause per heading: a wrong number and a wrong form report the number only", () => {
    const source = template("[numbering:decimal:dot]", "# Guide", "", "## 1. A", "", "## 3 B");
    expect(templateWalk(source).findings).toEqual([{ line: 10, heading: "3 B", cause: "sequence", found: "3", expected: "2.", prev: "1." }]);
  });

  it("findings come in template line order, one per heading, and the walk resyncs", () => {
    const source = template(NUMBERING, "# Guide", "", "## Setup", "", "## 3. B", "", "## 4. C");
    expect(templateWalk(source).findings).toEqual([
      { line: 8, heading: "Setup", cause: "missing", expected: "1" },
      { line: 10, heading: "3. B", cause: "sequence", found: "3", expected: "2", prev: "1" },
    ]);
  });

  it("worked example 6, variant `from:2`: the H2 titles are numbered, `no number (expected '1')` and `'2'`, their children shift a depth", () => {
    const source = template(NUMBERING, "# Guide", "", "## Part one", "", "### 1. Setup", "", "### 2. Usage", "", "## Part two", "", "### 1. Install");
    expect(templateWalk(source).findings).toEqual([
      { line: 8, heading: "Part one", cause: "missing", expected: "1" },
      { line: 10, heading: "1. Setup", cause: "depth", found: "1", parts: 1, depth: 2 },
      { line: 12, heading: "2. Usage", cause: "depth", found: "2", parts: 1, depth: 2 },
      { line: 14, heading: "Part two", cause: "missing", expected: "2" },
      { line: 16, heading: "1. Install", cause: "depth", found: "1", parts: 1, depth: 2 },
    ]);
  });

  it("an optional heading takes part like a required one, and the tags are not part of the printed text", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", "## 2. B [presence:optional]", "", "## 4. C", "", "## 4. D [presence:optional]");
    expect(templateWalk(source).findings).toEqual([
      { line: 12, heading: "4. C", cause: "sequence", found: "4", expected: "3", prev: "2" },
      { line: 14, heading: "4. D", cause: "sequence", found: "4", expected: "5", prev: "4" },
    ]);
  });
});

describe("`[presence:template-only]`: skipped with its descendants, no scope reset", () => {
  const SKIPPED = ["# Guide", "", "## 1. Setup", "", "## Draft [presence:template-only]", "", "### 9. Hidden", "", "#### junk", ""];

  it("pass-template-only-heading-skipped: neither the unnumbered heading nor its numbered children are reported", () => {
    const source = template(NUMBERING, ...SKIPPED, "## 2. Usage");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("the skipped heading is not a sibling: the next heading is still the second one", () => {
    const source = template(NUMBERING, ...SKIPPED, "## 5. Usage");
    expect(templateWalk(source).findings).toEqual([{ line: lineOf(source, "## 5. Usage"), heading: "5. Usage", cause: "sequence", found: "5", expected: "2", prev: "1" }]);
  });

  it("only its descendants are skipped: a later sibling of the same level is checked again", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## Draft [presence:template-only]", "", "### skipped", "", "## Usage");
    expect(templateWalk(source).findings).toEqual([{ line: 14, heading: "Usage", cause: "missing", expected: "2" }]);
  });
});

describe("`[pattern:...]` headings: skipped with their descendants, an UNKNOWN GAP among the siblings", () => {
  it("pass-pattern-heading-is-a-gap: the heading after it is not checked for sequence, the ones after that are", () => {
    const body = ["# Guide", "", "## 1. Setup", "", PATTERN, "", "## 3. Usage", "", "## 4. More", "", "## 6. Last"];
    const source = template(NUMBERING, ...body);
    // `3.` would be a sequence finding without the gap (expected 2); `6.` follows the written 4.
    expect(templateWalk(source).findings).toEqual([{ line: lineOf(source, "## 6. Last"), heading: "6. Last", cause: "sequence", found: "6", expected: "5", prev: "4" }]);
  });

  it("a pattern heading is no finding itself, whatever its text, and a gap first among siblings leaves the next unchecked", () => {
    const source = template(NUMBERING, "# Guide", "", PATTERN, "", "## 2. B", "", "## 3. C");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("the descendants of a pattern heading are skipped, numbered or not", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", PATTERN, "", "### no number", "", "#### 7.7.7 junk", "", "## 3. Usage");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("an unnumbered heading right after a gap is `no number` with no expected number", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", PATTERN, "", "## Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 12, heading: "Usage", cause: "missing" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading 'Usage': template number: no number");
  });

  it("after a gap the numbers below an unnumbered heading have no reference to check (parent and sequence skipped, depth kept)", () => {
    // Spec: an expected number that depends on the gap is left out; here the reference of `Usage` is unknown.
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", PATTERN, "", "## Usage", "", "### 9.9 x", "", "### 1 y");
    expect(templateWalk(source).findings).toEqual([
      { line: 12, heading: "Usage", cause: "missing" },
      { line: 16, heading: "1 y", cause: "depth", found: "1", parts: 1, depth: 2 },
    ]);
  });

  it("a gap marks the sequence unknown in walkNumbering itself (the `gap` member of a heading)", () => {
    const headings = [
      { line: 1, level: 2, text: "1. A" },
      { line: 2, level: 2, text: "", gap: true },
      { line: 3, level: 2, text: "3. C" },
      { line: 4, level: 2, text: "4. D" },
      { line: 5, level: 2, text: "6. E" },
    ];
    expect(walkNumbering(headings, { style: "decimal", form: "none", from: 2, start: 1 })).toEqual([{ line: 5, heading: "6. E", cause: "sequence", found: "6", expected: "5", prev: "4" }]);
  });

  it("pass-heading-above-from-not-checked: a pattern heading below `from` skips its descendants and restarts the scope", () => {
    const body = ["# Guide", "", "## Part one", "", "### 1. A", "", "### 2. B", "", '## [pattern:"{digits}. {text}"]', "", "### skipped, no number", "", "## Part two", "", "### 1. C"];
    expect(templateWalk(template("[numbering:decimal:from:3]", ...body)).findings).toEqual([]);
  });

  it("pass-heading-above-from-not-checked: unnumbered titles above `from` are never reported", () => {
    const source = template("[numbering:decimal:from:3]", "# Guide", "", "## Part one", "", "### 1. A", "", "## Part two", "", "### 1. B");
    expect(templateWalk(source).findings).toEqual([]);
  });
});
