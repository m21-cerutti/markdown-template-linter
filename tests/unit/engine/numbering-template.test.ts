/**
 * The TEMPLATE walker, the content of `MDTLE-H204` (docs/spec.md 2.15 "Numbering template numbers",
 * worked examples 1, 5 and 6; the `MDTLE-H204` template fixtures list). Built from loaded templates,
 * so the headings, tags and the numbering switch are the reader's. The message is
 * `Heading '{text}': template number: {detail}`; the column and the output belong to the caller
 * (phase N4c). Expected values are derived from the spec by hand.
 */
import { describe, expect, it } from "vitest";
import { numberingDetail, numberingTagText, walkNumbering, type NumberingFinding } from "../../../src/engine/numbering.js";
import { lines, load, lineOf, template, templateWalk } from "../../helpers/numbering.js";

const PATTERN = '## [pattern:"{digits}. {text}"] [repeat-rules:same-level]';
const NUMBERING = "[numbering:decimal]";

/** The MDTLE-H204 message of a finding, as the spec builds it. */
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

  it("an unnumbered heading before a gap takes the next slot, the gap takes none: the same result as after a numbered one", () => {
    const numbered = template(NUMBERING, "# Guide", "", "## 1. A", "", PATTERN, "", "## 7. B", "", "## 8. C", "", "## 10. D");
    const bare = template(NUMBERING, "# Guide", "", "## A", "", PATTERN, "", "## 7. B", "", "## 8. C", "", "## 10. D");
    const tail = { line: 16, heading: "10. D", cause: "sequence", found: "10", expected: "9", prev: "8" };
    expect(templateWalk(numbered).findings).toEqual([tail]);
    // `A` is missing (slot 1, expected '1'); `7. B` after the gap is not checked for sequence; `8.` and `10.` follow the written numbers.
    expect(templateWalk(bare).findings).toEqual([{ line: 8, heading: "A", cause: "missing", expected: "1" }, tail]);
  });
});

// ---------------------------------------------------------------------------------------------
// Change C17 (docs/spec.md 2.15): `start:N`, `[numbering:skip]` and the hints in the template walk.
// ---------------------------------------------------------------------------------------------

const START0 = "[numbering:decimal:start:0]";
const SKIP = "[numbering:skip]";
const ZERO_HINT = "a number part 0 needs :start:0 in the numbering tag";

describe("`start:N` in the template walk (worked examples 7 and 8)", () => {
  it("worked example 7: `0. Intro`, `1. Setup`, `2. Usage` under `start:0` is clean, the settings carry the start", () => {
    const source = template(START0, "# Guide", "", "## 0. Intro", "", "## 1. Setup", "", "## 2. Usage");
    const { settings, findings } = templateWalk(source);
    expect(settings).toEqual({ style: "decimal", form: "none", from: 2, start: 0 });
    expect(findings).toEqual([]);
  });

  it("worked example 7, variant without `start:0`: two MDTLE-H204 findings, the first with the zero hint", () => {
    const source = template(NUMBERING, "# Guide", "", "## 0. Intro", "", "## 1. Setup", "", "## 2. Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([
      { line: 8, heading: "0. Intro", cause: "malformed", found: "0.", hint: ZERO_HINT },
      { line: 10, heading: "1. Setup", cause: "sequence", found: "1", expected: "2", prev: "1" },
    ]);
    const [first, second] = findings;
    if (first === undefined || second === undefined) throw new Error("no finding");
    expect(message(first, NUMBERING)).toBe("Heading '0. Intro': template number: '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag");
    expect(message(second, NUMBERING)).toBe("Heading '1. Setup': template number: number '1' follows '1', expected '2'");
  });

  it("the first H2 `1. Setup` under `start:0` is `the first of its siblings, expected '0'`", () => {
    const { settings, findings } = templateWalk(template(START0, "# Guide", "", "## 1. Setup", "", "## 2. Usage"));
    expect(findings).toEqual([{ line: 8, heading: "1. Setup", cause: "sequence", found: "1", expected: "0", prev: undefined }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, numberingTagText(settings))).toBe("Heading '1. Setup': template number: number '1' is the first of its siblings, expected '0'");
  });

  it("`start:0` with `:dot`: the expected number is canonical and the tag is printed with `:start:0`", () => {
    const source = template("[numbering:decimal:dot:start:0]", "# Guide", "", "## 1. Setup");
    const { settings, findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 8, heading: "1. Setup", cause: "sequence", found: "1", expected: "0.", prev: undefined }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, numberingTagText(settings))).toBe("Heading '1. Setup': template number: number '1' is the first of its siblings, expected '0.'");
  });

  it("an unnumbered template heading under `start:0` expects '0', then '1'", () => {
    expect(templateWalk(template(START0, "# Guide", "", "## Setup", "", "## Usage")).findings).toEqual([
      { line: 8, heading: "Setup", cause: "missing", expected: "0" },
      { line: 10, heading: "Usage", cause: "missing", expected: "1" },
    ]);
  });

  it("`start:5` and `from:3:start:0`: every run starts at START, the H2 title restarts it", () => {
    expect(templateWalk(template("[numbering:decimal:start:5]", "# Guide", "", "## 5. A", "", "### 5.5 a", "", "## 6. B")).findings).toEqual([]);
    expect(templateWalk(template("[numbering:decimal:from:3:start:0]", "# Guide", "", "## Part one", "", "### 0. A", "", "### 1. B", "", "## Part two", "", "### 0. C")).findings).toEqual([]);
    expect(templateWalk(template("[numbering:decimal:from:3:start:0]", "# Guide", "", "## Part one", "", "### 0. A", "", "## Part two", "", "### 1. C")).findings).toEqual([
      { line: 14, heading: "1. C", cause: "sequence", found: "1", expected: "0", prev: undefined },
    ]);
  });

  it("the template heading text keeps its number under `start:0` (the matcher reads the exact text)", () => {
    const { model } = templateWalk(template(START0, "# Guide", "", "## 0. Intro", "", "### 0.0 Why"));
    expect(model.sections.map((section) => section.text)).toEqual(["Guide", "0. Intro", "0.0 Why"]);
  });
});

describe("`[numbering:skip]` in the template walk (worked examples 12, 13, 14 and 15)", () => {
  it("worked example 12: `## Appendix [numbering:skip]` needs no number and takes no slot, `2. Usage` is the second sibling", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 2. Usage");
    const { model, findings } = templateWalk(source);
    expect(findings).toEqual([]);
    expect(model.sections.map((section) => section.text)).toEqual(["Guide", "1. Setup", "Appendix", "2. Usage"]);
  });

  it("worked example 12, variant without the tag: `Appendix` is `no number (expected '2')`, `2. Usage` follows '2', expected '3'", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## Appendix", "", "## 2. Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([
      { line: 10, heading: "Appendix", cause: "missing", expected: "2" },
      { line: 12, heading: "2. Usage", cause: "sequence", found: "2", expected: "3", prev: "2" },
    ]);
    const [first, second] = findings;
    if (first === undefined || second === undefined) throw new Error("no finding");
    expect(message(first, NUMBERING)).toBe("Heading 'Appendix': template number: no number (expected '2')");
    expect(message(second, NUMBERING)).toBe("Heading '2. Usage': template number: number '2' follows '2', expected '3'");
  });

  it("the descendants of a skipped heading are left out, numbered or not, and a nested skip heading does not end the outer subtree", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "### junk", "", "#### 7.7.7 deep", "", `### Nested ${SKIP}`, "", "### more junk", "", "## 2. Usage");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("only the descendants are skipped: a later sibling of the same level is checked again", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "### junk", "", "## Usage");
    expect(templateWalk(source).findings).toEqual([{ line: 14, heading: "Usage", cause: "missing", expected: "2" }]);
  });

  it("skip at the start and at the end of a run leaves no gap in the sibling run", () => {
    expect(templateWalk(template(NUMBERING, "# Guide", "", `## Intro ${SKIP}`, "", "## 1. A", "", "## 2. B", "", `## Appendix ${SKIP}`)).findings).toEqual([]);
    expect(templateWalk(template(START0, "# Guide", "", `## Intro ${SKIP}`, "", "## 0. A", "", "## 1. B")).findings).toEqual([]);
  });

  it("NOT an unknown gap: the next template sibling is still checked for sequence against the heading before the skipped one", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 3. Usage");
    expect(templateWalk(source).findings).toEqual([{ line: 12, heading: "3. Usage", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
  });

  it("worked example 14: skip on a pattern and repeat heading is no gap (`3. Usage` is checked), without the skip tag it is a gap (`3. Usage` is not)", () => {
    const release = '## Release [pattern:"Release {semver}"] [repeat-rules:same-level]';
    const skipped = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `${release} ${SKIP}`, "", "## 3. Usage");
    expect(templateWalk(skipped).findings).toEqual([{ line: 12, heading: "3. Usage", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
    const reordered = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Release ${SKIP} [pattern:"Release {semver}"] [repeat-rules:same-level]`, "", "## 3. Usage");
    expect(templateWalk(reordered).findings).toEqual([{ line: 12, heading: "3. Usage", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
    const gap = template(NUMBERING, "# Guide", "", "## 1. Setup", "", release, "", "## 3. Usage");
    expect(templateWalk(gap).findings).toEqual([]);
    const clean = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `${release} ${SKIP}`, "", "## 2. Usage");
    expect(templateWalk(clean).findings).toEqual([]);
  });

  it("skip wins over the gap when both are on one heading: the descendants of the pattern heading are skipped, the next sibling is not unknown", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## [pattern:"{digits}. {text}"] ${SKIP}`, "", "### no number", "", "## Usage");
    expect(templateWalk(source).findings).toEqual([{ line: 14, heading: "Usage", cause: "missing", expected: "2" }]);
  });

  it("worked example 13 (`start:0`): `Changelog [numbering:skip]` between `0. Intro` and `1. Usage` is clean; without the tag two MDTLE-H204", () => {
    const skipped = template(START0, "# Guide", "", "## 0. Intro", "", `## Changelog ${SKIP}`, "", "## 1. Usage");
    expect(templateWalk(skipped).findings).toEqual([]);
    const bare = template(START0, "# Guide", "", "## 0. Intro", "", "## Changelog", "", "## 1. Usage");
    const { findings } = templateWalk(bare);
    expect(findings).toEqual([
      { line: 10, heading: "Changelog", cause: "missing", expected: "1" },
      { line: 12, heading: "1. Usage", cause: "sequence", found: "1", expected: "2", prev: "1" },
    ]);
    const [first, second] = findings;
    if (first === undefined || second === undefined) throw new Error("no finding");
    expect(message(first, "[numbering:decimal:start:0]")).toBe("Heading 'Changelog': template number: no number (expected '1')");
    expect(message(second, "[numbering:decimal:start:0]")).toBe("Heading '1. Usage': template number: number '1' follows '1', expected '2'");
  });

  it("worked example 15: a skipped `# Credits` above `from` does not restart, `Thanks` below it is skipped; without the tag `Thanks` is `no number (expected '1')`", () => {
    const skipped = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `# Credits ${SKIP}`, "", "## Thanks");
    expect(templateWalk(skipped).findings).toEqual([]);
    const bare = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "# Credits", "", "## Thanks");
    const { findings } = templateWalk(bare);
    expect(findings).toEqual([{ line: 12, heading: "Thanks", cause: "missing", expected: "1" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading 'Thanks': template number: no number (expected '1')");
  });

  it("the skip test is textual and needs no match: an optional heading carrying the tag is skipped like a required one", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", `## Notes [presence:optional] ${SKIP}`, "", "## 2. B");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("a template-only heading that also carries the tag is skipped once (worked example 16: no further effect in the template walk)", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", `## Draft notes [presence:template-only] ${SKIP}`, "", "### x", "", "## 2. B");
    expect(templateWalk(source).findings).toEqual([]);
  });

  it("without a numbering line the model has no switch, so the caller never walks it (skip alone has no effect)", () => {
    const source = lines("---", 'title: "string"', "---", "", "# Guide", "", `## Appendix ${SKIP}`);
    expect(load(source).numbering).toBeNull();
  });
});

describe("hints reach the template message (MDTLE-H204 carries the shared detail)", () => {
  it("each of the four shapes, in a template heading, prints `; hint: ...` after the detail", () => {
    const ROWS: readonly (readonly [heading: string, detail: string])[] = [
      ["## 1)Setup", "'1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number"],
      ["## 0. Intro", "'0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag"],
      ["## **1.** Setup", "no number (expected '1'); hint: write the number first, before any inline markup"],
      ["## \uFF11. Setup", "no number (expected '1'); hint: write the number with ASCII digits 0-9"],
    ];
    for (const [heading, detail] of ROWS) {
      const { findings } = templateWalk(template(NUMBERING, "# Guide", "", heading));
      expect(findings, heading).toHaveLength(1);
      const [finding] = findings;
      if (finding === undefined) throw new Error("no finding");
      expect(message(finding, NUMBERING), heading).toBe(`Heading '${heading.slice(3)}': template number: ${detail}`);
    }
  });

  it("after a gap an unnumbered heading with markup is `no number` with the hint and no expected number", () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. A", "", PATTERN, "", "## **2.** Usage");
    const { findings } = templateWalk(source);
    expect(findings).toEqual([{ line: 12, heading: "**2.** Usage", cause: "missing", hint: "write the number first, before any inline markup" }]);
    const [finding] = findings;
    if (finding === undefined) throw new Error("no finding");
    expect(message(finding, NUMBERING)).toBe("Heading '**2.** Usage': template number: no number; hint: write the number first, before any inline markup");
  });

  it("under `start:0` the zero hint is gone: `0. Intro` is clean and `01. Intro` is malformed with no hint", () => {
    expect(templateWalk(template(START0, "# Guide", "", "## 0. Intro")).findings).toEqual([]);
    expect(templateWalk(template(START0, "# Guide", "", "## 01. Intro")).findings).toEqual([{ line: 8, heading: "01. Intro", cause: "malformed", found: "01." }]);
  });
});
