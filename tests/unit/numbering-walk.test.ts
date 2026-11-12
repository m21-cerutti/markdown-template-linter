/**
 * The numbering WALKER over the headings of a loaded document (docs/spec.md 2.15 "Numbering check
 * and findings", the six causes in their order, RESYNC on the written number, `from`, the worked
 * examples 1 to 4 and 6, "Numbering and the other rules" (e); the finding details of the findings
 * table). Built from loaded documents, so fences, comments, setext lines and line ends are the
 * reader's. Expected values are derived from the spec by hand, never from the output of the code.
 */
import { describe, expect, it } from "vitest";
import { numberingDetail, numberingTagText, walkNumbering } from "../../src/engine/numbering.js";
import { DEFAULT, DOT, NODOT, config, doc, headingsOf, lines, targetMessage, walk } from "../helpers/numbering.js";

describe("clean documents give no finding", () => {
  it("worked example 1: the title is above `from`, the numbers follow the nesting", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "### 1.1 Install", "", "### 1.2 Configure", "", "## 2. Usage", "", "### 2.1 Options");
    expect(walk(source)).toEqual([]);
  });

  it("an empty document, a document with only the title, no heading at all", () => {
    expect(walk("")).toEqual([]);
    expect(walk(lines("# Guide"))).toEqual([]);
    expect(walk(doc("# Guide"))).toEqual([]);
    expect(walk(lines("plain text", "", "- item"))).toEqual([]);
    expect(walkNumbering([], DEFAULT)).toEqual([]);
  });

  it("every number 1 to 12 and its first child: the carry from 9 to 10 and 10.1", () => {
    const rows = Array.from({ length: 12 }, (_, index) => [`## ${index + 1}. Part`, `### ${index + 1}.1 Item`]).flat();
    expect(walk(lines("# Guide", ...rows))).toEqual([]);
  });

  it("multi-digit parts at every depth, compared as integers: 9.9, 9.10, 9.11 under `## 9.`, then 9.11.1", () => {
    const rows: string[] = [];
    for (let part = 1; part <= 11; part++) {
      rows.push(`## ${part}. Part`);
      if (part !== 9) continue;
      for (let child = 1; child <= 11; child++) rows.push(`### 9.${child} Item`);
      rows.push("#### 9.11.1 Detail");
    }
    expect(walk(lines(...rows))).toEqual([]);
  });

  it("deep nesting 1.1.1.1.1.1 with `from:1` (six numbered levels)", () => {
    const rows = ["# 1. a", "## 1.1 b", "### 1.1.1 c", "#### 1.1.1.1 d", "##### 1.1.1.1.1 e", "###### 1.1.1.1.1.1 f", "###### 1.1.1.1.1.2 g"];
    expect(walk(lines(...rows), config("none", 1))).toEqual([]);
  });

  it("the deepest level, wrong: the first of its siblings names the canonical expected number", () => {
    const rows = ["# 1. a", "## 1.1 b", "### 1.1.1 c", "#### 1.1.1.1 d", "##### 1.1.1.1.1 e", "###### 1.1.1.1.1.2 f"];
    expect(walk(lines(...rows), config("none", 1))).toEqual([{ line: 6, heading: "1.1.1.1.1.2 f", cause: "sequence", found: "1.1.1.1.1.2", expected: "1.1.1.1.1.1", prev: undefined }]);
  });

  it("depth counts nesting, not levels: an H3 straight under the H1 title is depth 1", () => {
    expect(walk(lines("# Guide", "### 1. A", "### 2. B", "#### 2.1 b"))).toEqual([]);
  });
});

describe("sequence (MTL622 cause): the last part is the previous sibling's plus one", () => {
  it("worked example 2: a deleted section is ONE finding, the walk resyncs on the written 3", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "## 3. Usage", "", "### 3.1 Options", "", "#### 3.1.1 Detail");
    expect(walk(source)).toEqual([{ line: 9, heading: "3. Usage", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
  });

  it("a duplicate number: one finding on the second copy, the next number is judged against the written one", () => {
    expect(walk(lines("## 1. A", "## 2. B", "## 2. C", "## 3. D"))).toEqual([{ line: 3, heading: "2. C", cause: "sequence", found: "2", expected: "3", prev: "2" }]);
  });

  it("a number going backwards: one finding, then the written 2 is the reference", () => {
    expect(walk(lines("## 1. A", "## 2. B", "## 3. C", "## 2. D", "## 3. E"))).toEqual([{ line: 4, heading: "2. D", cause: "sequence", found: "2", expected: "4", prev: "3" }]);
  });

  it("a gap: one finding, the headings after it follow the written numbers", () => {
    expect(walk(lines("## 1. A", "## 3. B", "## 4. C"))).toEqual([{ line: 2, heading: "3. B", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
  });

  it("the first sibling not 1 has no previous sibling", () => {
    expect(walk(lines("## 2. A", "## 3. B"))).toEqual([{ line: 1, heading: "2. A", cause: "sequence", found: "2", expected: "1", prev: undefined }]);
  });

  it("the first child not 1", () => {
    expect(walk(lines("## 1. A", "### 1.2 a", "### 1.3 b"))).toEqual([{ line: 2, heading: "1.2 a", cause: "sequence", found: "1.2", expected: "1.1", prev: undefined }]);
  });

  it("known gap: `2026 plans` reads as the number 2026, a sequence finding and not a malformed one", () => {
    expect(walk(lines("## 2026 plans", "## 2027 more"))).toEqual([{ line: 1, heading: "2026 plans", cause: "sequence", found: "2026", expected: "1", prev: undefined }]);
  });

  it("children restart at 1 under every new parent", () => {
    expect(walk(lines("## 1. A", "### 1.1 a", "### 1.2 b", "## 2. B", "### 2.1 c", "### 2.2 d"))).toEqual([]);
    expect(walk(lines("## 1. A", "### 1.1 a", "### 1.2 b", "## 2. B", "### 2.2 c"))).toEqual([{ line: 5, heading: "2.2 c", cause: "sequence", found: "2.2", expected: "2.1", prev: undefined }]);
  });

  it("under :dot the expected and previous numbers are canonical, with the final dot", () => {
    expect(walk(lines("## 1. A", "### 1.1. a", "### 1.3. b"), DOT)).toEqual([{ line: 3, heading: "1.3. b", cause: "sequence", found: "1.3", expected: "1.2.", prev: "1.1." }]);
  });
});

describe("the six causes: ONE finding per heading, the first in the order of the spec", () => {
  it("missing: no number, with the canonical expected number", () => {
    expect(walk(lines("## Setup"))).toEqual([{ line: 1, heading: "Setup", cause: "missing", expected: "1" }]);
    expect(walk(lines("## 1. A", "### Install"))).toEqual([{ line: 2, heading: "Install", cause: "missing", expected: "1.1" }]);
    expect(walk(lines("## Setup"), DOT)).toEqual([{ line: 1, heading: "Setup", cause: "missing", expected: "1." }]);
  });

  const MALFORMED: readonly (readonly [row: string, heading: string, prefix: string, hint?: string])[] = [
    ["## 1)Setup", "1)Setup", "1)Setup", "use a dot, not a parenthesis, after the number"],
    ["## 1.Setup", "1.Setup", "1.Setup"],
    ["## 01. Setup", "01. Setup", "01."],
    ["## 1..2 Setup", "1..2 Setup", "1..2"],
    ["## 1.", "1.", "1."],
    ["## 3D models", "3D models", "3D"],
    ["## 1.0 Setup", "1.0 Setup", "1.0", "a number part 0 needs :start:0 in the numbering tag"],
  ];
  for (const [row, heading, prefix, hint] of MALFORMED) {
    it(`malformed: ${row}`, () => {
      expect(walk(lines(row))).toEqual([{ line: 1, heading, cause: "malformed", found: prefix, hint }]);
    });
  }

  it("depth: too many parts, too few parts, the number printed without its final dot", () => {
    expect(walk(lines("## 1. A", "### 1.1.1 b"))).toEqual([{ line: 2, heading: "1.1.1 b", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
    expect(walk(lines("## 1. A", "### 2 b"))).toEqual([{ line: 2, heading: "2 b", cause: "depth", found: "2", parts: 1, depth: 2 }]);
    expect(walk(lines("## 1.2. A"))).toEqual([{ line: 1, heading: "1.2. A", cause: "depth", found: "1.2", parts: 2, depth: 1 }]);
  });

  it("worked example 3: a level skip is judged by nesting, `1.1.1` under the H2 is depth 2", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "#### 1.1.1 Details", "", "### 1.2 Install");
    // The depth is resynced on the expected last part 1, so the H3 `1.2` passes.
    expect(walk(source)).toEqual([{ line: 9, heading: "1.1.1 Details", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
  });

  it("worked example 3, variant: `#### 1.1 Details` has two parts for depth 2, the skip itself is no finding", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "#### 1.1 Details", "", "### 1.2 Install");
    expect(walk(source)).toEqual([]);
  });

  it("parent: the parts before the last are not the reference number of the parent", () => {
    expect(walk(lines("## 1. A", "### 2.5 b"))).toEqual([{ line: 2, heading: "2.5 b", cause: "parent", found: "2.5", parent: "1", parentText: "1. A" }]);
    expect(walk(lines("## 1. A", "### 1.1 a", "#### 1.2.1 x"))).toEqual([{ line: 3, heading: "1.2.1 x", cause: "parent", found: "1.2.1", parent: "1.1", parentText: "1.1 a" }]);
  });

  it("under the root a wrong prefix is a depth finding, never a parent finding", () => {
    expect(walk(lines("## 2.1 A"))).toEqual([{ line: 1, heading: "2.1 A", cause: "depth", found: "2.1", parts: 2, depth: 1 }]);
  });

  it("order of causes: missing first, then malformed, depth, parent, sequence, form", () => {
    // Each heading has every LATER cause too; only the first shows.
    const source = lines("## 1. A", "## Setup", "## 1)B", "### 1.1.1 c", "### 2.9 d", "## 9 e");
    expect(walk(source, DOT)).toEqual([
      { line: 2, heading: "Setup", cause: "missing", expected: "2." },
      { line: 3, heading: "1)B", cause: "malformed", found: "1)B", hint: "use a dot, not a parenthesis, after the number" },
      { line: 4, heading: "1.1.1 c", cause: "depth", found: "1.1.1", parts: 3, depth: 2 },
      { line: 5, heading: "2.9 d", cause: "parent", found: "2.9", parent: "3.", parentText: "1)B" },
      { line: 6, heading: "9 e", cause: "sequence", found: "9", expected: "4.", prev: "3." },
    ]);
  });

  it("sequence before form: a wrong number and a wrong form on one heading report the number only", () => {
    expect(walk(lines("## 1. A", "## 3 B"), DOT)).toEqual([{ line: 2, heading: "3 B", cause: "sequence", found: "3", expected: "2.", prev: "1." }]);
    // The form shows once the number is fixed.
    expect(walk(lines("## 1. A", "## 2 B"), DOT)).toEqual([{ line: 2, heading: "2 B", cause: "form", found: "2", form: "dot" }]);
  });
});

describe("RESYNC on the written number and no cascade to the children", () => {
  it("missing resyncs on the EXPECTED part: the next heading is judged against it", () => {
    expect(walk(lines("## 1. A", "## B", "## 3. C"))).toEqual([{ line: 2, heading: "B", cause: "missing", expected: "2" }]);
    expect(walk(lines("## 1. A", "## B", "## 2. C"))).toEqual([
      { line: 2, heading: "B", cause: "missing", expected: "2" },
      { line: 3, heading: "2. C", cause: "sequence", found: "2", expected: "3", prev: "2" },
    ]);
  });

  it("malformed resyncs on the EXPECTED part", () => {
    expect(walk(lines("## 1. A", "## 1)B", "## 3. C"))).toEqual([{ line: 2, heading: "1)B", cause: "malformed", found: "1)B", hint: "use a dot, not a parenthesis, after the number" }]);
  });

  it("depth resyncs on the EXPECTED part", () => {
    expect(walk(lines("## 1. A", "### 1.1.1 b", "### 1.2 c"))).toEqual([{ line: 2, heading: "1.1.1 b", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
  });

  it("parent resyncs on the WRITTEN last part: `1.6` after `2.5` passes", () => {
    expect(walk(lines("## 1. A", "### 2.5 b", "### 1.6 c"))).toEqual([{ line: 2, heading: "2.5 b", cause: "parent", found: "2.5", parent: "1", parentText: "1. A" }]);
  });

  it("sequence resyncs on the WRITTEN last part", () => {
    expect(walk(lines("## 1. A", "## 5. B", "## 6. C", "## 7. D"))).toEqual([{ line: 2, heading: "5. B", cause: "sequence", found: "5", expected: "2", prev: "1" }]);
  });

  it("form resyncs on the written last part (the number was right)", () => {
    expect(walk(lines("## 1. A", "## 2 B", "## 3. C"), DOT)).toEqual([{ line: 2, heading: "2 B", cause: "form", found: "2", form: "dot" }]);
  });

  it("a wrong heading does not cascade onto its subtree: the children follow the reference number", () => {
    // `## 5.` is wrong (expected 1); its children are judged against 5.
    expect(walk(lines("## 5. A", "### 5.1 a", "### 5.2 b", "## 6. B", "### 6.1 c"))).toEqual([{ line: 1, heading: "5. A", cause: "sequence", found: "5", expected: "1", prev: undefined }]);
    // A wrong number kept as written: the children extend the written 4.
    expect(walk(lines("## 1. A", "## 4. B", "### 4.1 b"))).toEqual([{ line: 2, heading: "4. B", cause: "sequence", found: "4", expected: "2", prev: "1" }]);
  });

  it("a missing heading gives its children the expected reference", () => {
    expect(walk(lines("## Setup", "### 1.1 a", "### 1.2 b"))).toEqual([{ line: 1, heading: "Setup", cause: "missing", expected: "1" }]);
  });

  it("a malformed heading gives its children the expected reference", () => {
    expect(walk(lines("## 1)Setup", "### 1.1 a"))).toEqual([{ line: 1, heading: "1)Setup", cause: "malformed", found: "1)Setup", hint: "use a dot, not a parenthesis, after the number" }]);
  });

  it("a depth finding gives its children the resynced reference", () => {
    expect(walk(lines("## 1. A", "### 1.1.1 b", "#### 1.1.1 c"))).toEqual([{ line: 2, heading: "1.1.1 b", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
  });

  it("a wrong parent chain: one finding, its children and its siblings pass (pass-parent-chain-resynced)", () => {
    // `1.1` under `2. B` extends the written chain `2` wrongly; z extends x (`2.1`), y follows x.
    const source = lines("## 1. A", "## 2. B", "### 1.1 x", "#### 2.1.1 z", "### 2.2 y");
    expect(walk(source)).toEqual([{ line: 3, heading: "1.1 x", cause: "parent", found: "1.1", parent: "2", parentText: "2. B" }]);
  });

  it("a finding suppressed by a directive still moves the reference, and the heading text drops the comment", () => {
    const source = lines("## 1. A", "## 3. B <!-- md-template-lint disable-line MTL622 -->", "## 4. C");
    expect(walk(source)).toEqual([{ line: 2, heading: "3. B", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
  });
});

describe("`from` and the headings above it", () => {
  it("`from:2` (default): two H1 titles, each restarts the numbering", () => {
    expect(walk(lines("# A", "## 1. X", "### 1.1 a", "# B", "## 1. X", "### 1.1 a"))).toEqual([]);
  });

  it("without the restart the second `1.` would be a sequence finding (same level, no H1 between)", () => {
    expect(walk(lines("# A", "## 1. X", "## 1. Y"))).toEqual([{ line: 3, heading: "1. Y", cause: "sequence", found: "1", expected: "2", prev: "1" }]);
  });

  it("`from:3`: the H1 and the H2 titles are not numbered, each H2 restarts", () => {
    const source = lines("# Guide", "## Part one", "### 1. A", "### 2. B", "## Part two", "### 1. C", "#### 1.1 D");
    expect(walk(source, config("none", 3))).toEqual([]);
  });

  it("`from:3`: a restart after a lower-level heading (fail-restart-after-lower-level-heading)", () => {
    const source = lines("## Part one", "### 1. A", "### 2. B", "## Part two", "### 3. C");
    expect(walk(source, config("none", 3))).toEqual([{ line: 5, heading: "3. C", cause: "sequence", found: "3", expected: "1", prev: undefined }]);
  });

  it("headings above `from` are never checked, whatever their text", () => {
    const source = lines("# Guide", "## Setup", "## 12 plans", "## 1)x", "### 1. A");
    expect(walk(source, config("none", 3))).toEqual([]);
  });

  it("`from:3`: an H4 straight under an H2 title is depth 1 (pass-from-3-root-depth-1)", () => {
    expect(walk(lines("## Part", "#### 1. A", "#### 2. B"), config("none", 3))).toEqual([]);
  });

  it("`from:1`: the title is numbered too", () => {
    expect(walk(lines("# 1. Guide", "## 1.1 Setup", "## 1.2 Usage", "# 2. Appendix", "## 2.1 X"), config("none", 1))).toEqual([]);
    expect(walk(lines("# Guide", "## 1. Setup"), config("none", 1))).toEqual([
      { line: 1, heading: "Guide", cause: "missing", expected: "1" },
      { line: 2, heading: "1. Setup", cause: "depth", found: "1", parts: 1, depth: 2 },
    ]);
  });

  it("`from:6`: only the deepest level is numbered", () => {
    const source = lines("# Guide", "## Setup", "##### junk", "###### 1. A", "###### 2. B");
    expect(walk(source, config("none", 6))).toEqual([]);
  });

  it("worked example 6 (`from:3`): `2.1 Notes` under `1. Install` is a parent finding", () => {
    const source = doc("# Guide", "", "## Part one", "", "### 1. Setup", "", "### 2. Usage", "", "## Part two", "", "### 1. Install", "", "#### 2.1 Notes");
    expect(walk(source, config("none", 3))).toEqual([{ line: 17, heading: "2.1 Notes", cause: "parent", found: "2.1", parent: "1", parentText: "1. Install" }]);
  });

  it("worked example 6, variant `from:2`: the H2 titles are numbered too, their children shift one depth", () => {
    const source = doc("# Guide", "", "## Part one", "", "### 1. Setup", "", "### 2. Usage", "", "## Part two", "", "### 1. Install", "", "#### 2.1 Notes");
    expect(walk(source, DEFAULT)).toEqual([
      { line: 7, heading: "Part one", cause: "missing", expected: "1" },
      { line: 9, heading: "1. Setup", cause: "depth", found: "1", parts: 1, depth: 2 },
      { line: 11, heading: "2. Usage", cause: "depth", found: "2", parts: 1, depth: 2 },
      { line: 13, heading: "Part two", cause: "missing", expected: "2" },
      { line: 15, heading: "1. Install", cause: "depth", found: "1", parts: 1, depth: 2 },
      { line: 17, heading: "2.1 Notes", cause: "depth", found: "2.1", parts: 2, depth: 3 },
    ]);
  });
});

describe("the final-dot form", () => {
  it("worked example 4 (`:dot`): `1.1 Install` lacks the dot, `1.2. Configure` passes", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "### 1.1 Install", "", "### 1.2. Configure", "", "## 2. Usage");
    expect(walk(source, DOT)).toEqual([{ line: 9, heading: "1.1 Install", cause: "form", found: "1.1", form: "dot" }]);
  });

  it("worked example 4, variant without `:dot`: the form is not checked", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "### 1.1 Install", "", "### 1.2. Configure", "", "## 2. Usage");
    expect(walk(source, DEFAULT)).toEqual([]);
  });

  it("worked example 4, variant `:nodot`: `1.2. Configure` has a forbidden final dot, printed whole", () => {
    const source = doc("# Guide", "", "## 1 Setup", "", "### 1.1 Install", "", "### 1.2. Configure", "", "## 2 Usage");
    expect(walk(source, NODOT)).toEqual([{ line: 11, heading: "1.2. Configure", cause: "form", found: "1.2.", form: "nodot" }]);
  });

  it("a mix of `1.` and `2` without an argument is clean (pass-form-unchecked-without-argument)", () => {
    expect(walk(lines("## 1. A", "## 2 B", "## 3. C", "### 3.1. c", "### 3.2 d"))).toEqual([]);
  });

  it("all dotted under :dot and all undotted under :nodot are clean", () => {
    expect(walk(lines("## 1. A", "### 1.1. a", "## 2. B"), DOT)).toEqual([]);
    expect(walk(lines("## 1 A", "### 1.1 a", "## 2 B"), NODOT)).toEqual([]);
  });

  it("a missing number under :dot expects the dotted form", () => {
    expect(walk(lines("## 1. A", "### Install"), DOT)).toEqual([{ line: 2, heading: "Install", cause: "missing", expected: "1.1." }]);
  });

  it("the form is judged on every heading with a clean number, one finding each", () => {
    expect(walk(lines("## 1 A", "### 1.1 a", "## 2. B", "### 2.1. b"), DOT)).toEqual([
      { line: 1, heading: "1 A", cause: "form", found: "1", form: "dot" },
      { line: 2, heading: "1.1 a", cause: "form", found: "1.1", form: "dot" },
    ]);
  });
});

describe("what is a heading of the file (spec 2.15 Terms, `Numbering and the other rules` (e))", () => {
  it("a numbered line in a fenced code block is not a heading and takes no part", () => {
    const source = lines("## 1. A", "```text", "## 7. Fake", "### nothing", "```", "~~~", "## 9. Tilde", "~~~", "## 2. B");
    expect(walk(source)).toEqual([]);
  });

  it("a one-line HTML comment holding a heading is not a heading", () => {
    expect(walk(lines("## 1. A", "<!-- ## 7. Fake -->", "## 2. B"))).toEqual([]);
  });

  it("known limitation kept on purpose (2.6): a `#` line inside a multi-line HTML comment IS a heading", () => {
    const source = lines("## 1. A", "<!--", "## Hidden", "-->", "## 2. B");
    expect(walk(source)).toEqual([
      { line: 3, heading: "Hidden", cause: "missing", expected: "2" },
      { line: 5, heading: "2. B", cause: "sequence", found: "2", expected: "3", prev: "2" },
    ]);
  });

  it("a setext heading is not a heading: not numbered, not a parent, no scope reset", () => {
    expect(walk(lines("## 1. A", "Setext", "------", "## 2. B"))).toEqual([]);
    expect(walk(lines("## 1. A", "Title", "=====", "## 2. B"))).toEqual([]);
  });

  it("an ATX line indented by a blank is not a heading (column 0 only)", () => {
    expect(walk(lines("## 1. A", " ## 7. Indented", "## 2. B"))).toEqual([]);
  });

  it("a recognized tag is peeled from the stored text, the number is read from what is left", () => {
    const source = lines("## 1. A [presence:optional]", "## 2 B");
    expect(headingsOf(source).map((heading) => heading.text)).toEqual(["1. A", "2 B"]);
    expect(walk(source)).toEqual([]);
  });

  it("line ends: CRLF and LF give identical findings, lines and heading texts", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "## 3. Usage", "", "### 3.1 Options", "", "#### 3.1.1 Detail", "", "## Notes");
    const crlf = source.replaceAll("\n", "\r\n");
    const found = walk(source);
    expect(found.map((finding) => [finding.line, finding.cause, finding.heading])).toEqual([
      [9, "sequence", "3. Usage"],
      [15, "missing", "Notes"],
    ]);
    expect(walk(crlf)).toEqual(found);
  });
});

describe("walkNumbering on a plain heading list", () => {
  it("findings come in heading order and carry the heading line and stored text", () => {
    const headings = [
      { line: 3, level: 2, text: "Setup" },
      { line: 8, level: 2, text: "3 Usage" },
      { line: 12, level: 3, text: "3.2 Detail" },
    ];
    expect(walkNumbering(headings, DEFAULT)).toEqual([
      { line: 3, heading: "Setup", cause: "missing", expected: "1" },
      { line: 8, heading: "3 Usage", cause: "sequence", found: "3", expected: "2", prev: "1" },
      { line: 12, heading: "3.2 Detail", cause: "sequence", found: "3.2", expected: "3.1", prev: undefined },
    ]);
  });

  it("the walk does not mutate or reorder its input", () => {
    const headings = [
      { line: 1, level: 2, text: "2 A" },
      { line: 2, level: 2, text: "1 B" },
    ];
    const copy = headings.map((heading) => ({ ...heading }));
    walkNumbering(headings, DEFAULT);
    expect(headings).toEqual(copy);
  });
});

describe("finding details and the tag text (spec 2.15 findings table)", () => {
  const MESSAGES: readonly (readonly [name: string, source: string, settings: ReturnType<typeof config>, message: string])[] = [
    ["missing", lines("## Setup"), DEFAULT, "'Setup': no number (expected '1')"],
    ["missing under :dot", lines("## Setup"), DOT, "'Setup': no number (expected '1.')"],
    ["malformed", lines("## 1)Setup"), DEFAULT, "'1)Setup': '1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number"],
    ["malformed names the tag as the configuration prints it", lines("## Part", "### 1)Setup"), config("dot", 3), "'1)Setup': '1)Setup' is not a valid number for [numbering:decimal:dot:from:3]; hint: use a dot, not a parenthesis, after the number"],
    ["depth", lines("## 1. A", "### 1.1.1 Details"), DEFAULT, "'1.1.1 Details': number '1.1.1' has 3 part(s), expected 2"],
    ["depth, the final dot of the written number is not printed", lines("## 1.2. A"), DEFAULT, "'1.2. A': number '1.2' has 2 part(s), expected 1"],
    ["parent", lines("## 1. Install", "### 2.1 Notes"), DEFAULT, "'2.1 Notes': number '2.1' does not extend the number '1' of its parent '1. Install'"],
    ["parent, canonical parent number under :dot", lines("## 1. A", "### 2.1. b"), DOT, "'2.1. b': number '2.1' does not extend the number '1.' of its parent '1. A'"],
    ["sequence with a previous sibling", lines("## 1. Setup", "## 3. Usage"), DEFAULT, "'3. Usage': number '3' follows '1', expected '2'"],
    ["sequence without a previous sibling", lines("## 2. Setup"), DEFAULT, "'2. Setup': number '2' is the first of its siblings, expected '1'"],
    ["sequence, canonical numbers under :dot", lines("## 1. A", "## 3. B"), DOT, "'3. B': number '3' follows '1.', expected '2.'"],
    ["sequence on a nested number", lines("## 1. A", "### 1.1 a", "### 1.3 b"), DEFAULT, "'1.3 b': number '1.3' follows '1.1', expected '1.2'"],
    ["form :dot", lines("## 1. A", "### 1.1 Install"), DOT, "'1.1 Install': number '1.1' lacks the final dot required by [numbering:decimal:dot]"],
    ["form :nodot", lines("## 1 A", "### 1.1. Configure"), NODOT, "'1.1. Configure': number '1.1.' has a final dot, forbidden by [numbering:decimal:nodot]"],
  ];

  for (const [name, source, settings, message] of MESSAGES) {
    it(`${name}: ${message}`, () => {
      const [finding, ...rest] = walk(source, settings);
      expect(rest).toEqual([]);
      if (finding === undefined) throw new Error("no finding");
      expect(targetMessage(finding, settings)).toBe(message);
    });
  }

  it("worked examples 2, 3 and 4 print the messages of the spec", () => {
    const sequence = walk(doc("# Guide", "", "## 1. Setup", "", "## 3. Usage"))[0];
    const depth = walk(doc("# Guide", "", "## 1. Setup", "", "#### 1.1.1 Details"))[0];
    const form = walk(doc("# Guide", "", "## 1. Setup", "", "### 1.1 Install"), DOT)[0];
    if (sequence === undefined || depth === undefined || form === undefined) throw new Error("no finding");
    expect(numberingDetail(sequence, "[numbering:decimal]")).toBe("number '3' follows '1', expected '2'");
    expect(numberingDetail(depth, "[numbering:decimal]")).toBe("number '1.1.1' has 3 part(s), expected 2");
    expect(numberingDetail(form, "[numbering:decimal:dot]")).toBe("number '1.1' lacks the final dot required by [numbering:decimal:dot]");
  });

  it("numberingDetail prints the tag it is given as written (a caller holding the written line passes it)", () => {
    const [finding] = walk(lines("## 1)Setup"));
    if (finding === undefined) throw new Error("no finding");
    expect(numberingDetail(finding, "[numbering:decimal:from:2]")).toBe("'1)Setup' is not a valid number for [numbering:decimal:from:2]; hint: use a dot, not a parenthesis, after the number");
  });

  it("a missing number whose expected number is unknown prints `no number` (template gap)", () => {
    expect(numberingDetail({ line: 1, heading: "Usage", cause: "missing" }, "[numbering:decimal]")).toBe("no number");
  });

  it("numberingTagText rebuilds the tag from the configuration (`from` 2 is left out)", () => {
    const ROWS: readonly (readonly [ReturnType<typeof config>, string])[] = [
      [config("none", 2), "[numbering:decimal]"],
      [config("dot", 2), "[numbering:decimal:dot]"],
      [config("nodot", 2), "[numbering:decimal:nodot]"],
      [config("none", 3), "[numbering:decimal:from:3]"],
      [config("dot", 3), "[numbering:decimal:dot:from:3]"],
      [config("nodot", 1), "[numbering:decimal:nodot:from:1]"],
      [config("none", 6), "[numbering:decimal:from:6]"],
    ];
    for (const [settings, text] of ROWS) expect(numberingTagText(settings)).toBe(text);
  });
});
