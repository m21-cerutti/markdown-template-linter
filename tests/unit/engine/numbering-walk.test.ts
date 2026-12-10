/**
 * The numbering WALKER over the headings of a loaded document (docs/spec.md 2.15 "Numbering check
 * and findings", the six causes in their order, RESYNC on the written number, `from`, the worked
 * examples 1 to 4 and 6, "Numbering and the other rules" (e); the finding details of the findings
 * table). Built from loaded documents, so fences, comments, setext lines and line ends are the
 * reader's. Expected values are derived from the spec by hand, never from the output of the code.
 */
import { describe, expect, it } from "vitest";
import { numberingDetail, numberingTagText, walkNumbering } from "../../../src/engine/numbering.js";
import { DEFAULT, DOT, NODOT, config, doc, headingsOf, lines, targetMessage, walk } from "../../helpers/numbering.js";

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

describe("sequence (MDTLE-H202 cause): the last part is the previous sibling's plus one", () => {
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
    const source = lines("## 1. A", "## 3. B <!-- md-template-lint disable-line MDTLE-H202 -->", "## 4. C");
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

// ---------------------------------------------------------------------------------------------
// Change C17 (docs/spec.md 2.15): `start:N`, `[numbering:skip]`, the hints, small decisions m5.
// ---------------------------------------------------------------------------------------------

const START0 = config("none", 2, 0);
const START0_DOT = config("dot", 2, 0);

const ZERO_HINT = "a number part 0 needs :start:0 in the numbering tag";
const PARENTHESIS_HINT = "use a dot, not a parenthesis, after the number";
const ASCII_HINT = "write the number with ASCII digits 0-9";
const MARKUP_HINT = "write the number first, before any inline markup";

describe("`start:0` (worked examples 7, 8 and 10)", () => {
  const WORKED_7 = doc("# Guide", "", "## 0. Intro", "", "### 0.0 Why", "", "### 0.1 Scope", "", "## 1. Setup", "", "### 1.0 Install", "", "### 1.1 Configure", "", "## 2. Usage");

  it("worked example 7: every run starts at 0, the zero part is valid, the document is clean", () => {
    expect(walk(WORKED_7, START0)).toEqual([]);
  });

  it("worked example 7, variant without `start:0`: the complete list, six findings in line order", () => {
    expect(walk(WORKED_7, DEFAULT)).toEqual([
      { line: 7, heading: "0. Intro", cause: "malformed", found: "0.", hint: ZERO_HINT },
      { line: 9, heading: "0.0 Why", cause: "malformed", found: "0.0", hint: ZERO_HINT },
      { line: 11, heading: "0.1 Scope", cause: "malformed", found: "0.1", hint: ZERO_HINT },
      { line: 13, heading: "1. Setup", cause: "sequence", found: "1", expected: "2", prev: "1" },
      { line: 15, heading: "1.0 Install", cause: "malformed", found: "1.0", hint: ZERO_HINT },
      { line: 17, heading: "1.1 Configure", cause: "sequence", found: "1.1", expected: "1.2", prev: "1.1" },
    ]);
  });

  it("worked example 7, variant `start:1` written: the same six findings as without a `start` part", () => {
    expect(walk(WORKED_7, config("none", 2, 1))).toEqual(walk(WORKED_7, DEFAULT));
  });

  it("worked example 8: the first sibling written 1 is `the first of its siblings, expected '0'`, `2. Usage` then passes", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "## 2. Usage");
    const found = walk(source, START0);
    expect(found).toEqual([{ line: 7, heading: "1. Setup", cause: "sequence", found: "1", expected: "0", prev: undefined }]);
    const [finding] = found;
    if (finding === undefined) throw new Error("no finding");
    expect(targetMessage(finding, START0)).toBe("'1. Setup': number '1' is the first of its siblings, expected '0'");
  });

  it("worked example 8, variant `:dot`: the expected number is canonical, `expected '0.'`, and the tag is printed with `:start:0`", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "## 2. Usage");
    const found = walk(source, START0_DOT);
    expect(found).toEqual([{ line: 7, heading: "1. Setup", cause: "sequence", found: "1", expected: "0.", prev: undefined }]);
    const [finding] = found;
    if (finding === undefined) throw new Error("no finding");
    expect(targetMessage(finding, START0_DOT)).toBe("'1. Setup': number '1' is the first of its siblings, expected '0.'");
  });

  it("worked example 8, variant `start:1`: the tag prints as `[numbering:decimal]` and expects '1'", () => {
    const [finding, ...rest] = walk(lines("## 2. Setup"), config("none", 2, 1));
    expect(rest).toEqual([]);
    if (finding === undefined) throw new Error("no finding");
    expect(finding).toEqual({ line: 1, heading: "2. Setup", cause: "sequence", found: "2", expected: "1", prev: undefined });
    expect(targetMessage(finding, config("none", 2, 1))).toBe("'2. Setup': number '2' is the first of its siblings, expected '1'");
  });

  it("worked example 10 (`from:3:start:0`): `Part two` restarts the run at 0, `### 1. Install` is the first of its siblings, expected '0'", () => {
    const settings = config("none", 3, 0);
    const source = doc("# Guide", "", "## Part one", "", "### 0. Setup", "", "### 1. Usage", "", "## Part two", "", "### 1. Install");
    const found = walk(source, settings);
    expect(found).toEqual([{ line: 15, heading: "1. Install", cause: "sequence", found: "1", expected: "0", prev: undefined }]);
    const [finding] = found;
    if (finding === undefined) throw new Error("no finding");
    expect(targetMessage(finding, settings)).toBe("'1. Install': number '1' is the first of its siblings, expected '0'");
  });

  it("worked example 10, variant `### 0. Install`: no finding", () => {
    const source = doc("# Guide", "", "## Part one", "", "### 0. Setup", "", "### 1. Usage", "", "## Part two", "", "### 0. Install");
    expect(walk(source, config("none", 3, 0))).toEqual([]);
  });

  it("`from:3:start:0`: each H2 restarts, and the H4 children of the H3 `1` carry `1.0`, `1.1`", () => {
    const source = lines("## Part one", "### 0. A", "### 1. B", "#### 1.0 x", "#### 1.1 y", "## Part two", "### 0. C", "#### 0.0 z");
    expect(walk(source, config("none", 3, 0))).toEqual([]);
  });

  it("sequences with `start:0`: H2 0, 1, 2; the children of `0` are 0.0, 0.1, 0.2, those of `1` are 1.0, 1.1", () => {
    const source = lines("## 0. A", "### 0.0 a", "### 0.1 b", "### 0.2 c", "## 1. B", "### 1.0 d", "### 1.1 e", "## 2. C");
    expect(walk(source, START0)).toEqual([]);
  });

  it("`from:3:dot:start:0`: each H2 restarts, the H3 carry `0.`, `1.`, the H4 children of the H3 `1.` carry `1.0.`, `1.1.`", () => {
    const settings = config("dot", 3, 0);
    const source = lines("## Part one", "### 0. A", "### 1. B", "#### 1.0. x", "#### 1.1. y", "## Part two", "### 0. C", "#### 0.0. z");
    expect(walk(source, settings)).toEqual([]);
    // A sub-run whose first expected number is `0.0.`: written without the dots or starting at 1 it is wrong.
    expect(walk(lines("## Part one", "### 0. A", "#### 0.0 x"), settings)).toEqual([{ line: 3, heading: "0.0 x", cause: "form", found: "0.0", form: "dot" }]);
    expect(walk(lines("## Part one", "### 0. A", "#### 0.1. x"), settings)).toEqual([{ line: 3, heading: "0.1. x", cause: "sequence", found: "0.1", expected: "0.0.", prev: undefined }]);
    expect(walk(lines("## Part one", "### 0. A", "## Part two", "### 1. B"), settings)).toEqual([{ line: 4, heading: "1. B", cause: "sequence", found: "1", expected: "0.", prev: undefined }]);
  });

  it("`dot:start:99`: `99.`, `100.`, the children of `99.` start at `99.99.`", () => {
    const settings = config("dot", 2, 99);
    expect(walk(lines("## 99. A", "### 99.99. a", "### 99.100. b", "## 100. B", "### 100.99. c"), settings)).toEqual([]);
    expect(walk(lines("## 99. A", "### 99.1. a"), settings)).toEqual([{ line: 2, heading: "99.1. a", cause: "sequence", found: "99.1", expected: "99.99.", prev: undefined }]);
  });

  it("sequences with `start:0:dot`: 0., 1., 2.; 0.0., 0.1.; 1.0.", () => {
    const source = lines("## 0. A", "### 0.0. a", "### 0.1. b", "## 1. B", "### 1.0. c", "## 2. C");
    expect(walk(source, START0_DOT)).toEqual([]);
  });

  it("`start:0:dot`: the final dot is still checked once the number is right", () => {
    expect(walk(lines("## 0 A", "## 1. B"), START0_DOT)).toEqual([{ line: 1, heading: "0 A", cause: "form", found: "0", form: "dot" }]);
    expect(walk(lines("## 0. A", "### 0.0 a"), START0_DOT)).toEqual([{ line: 2, heading: "0.0 a", cause: "form", found: "0.0", form: "dot" }]);
  });

  it("`start:0:nodot`: 0, 1; 0.0, 0.1; a final dot is forbidden", () => {
    const settings = config("nodot", 2, 0);
    expect(walk(lines("## 0 A", "### 0.0 a", "### 0.1 b", "## 1 B", "### 1.0 c"), settings)).toEqual([]);
    expect(walk(lines("## 0. A"), settings)).toEqual([{ line: 1, heading: "0. A", cause: "form", found: "0.", form: "nodot" }]);
  });

  it("`from:1:start:0`: the title is numbered too and every level starts at 0", () => {
    expect(walk(lines("# 0. A", "## 0.0 b", "## 0.1 c", "# 1. B", "## 1.0 d"), config("none", 1, 0))).toEqual([]);
  });

  it("two H1 titles (`from:2`): each restarts the run at 0", () => {
    expect(walk(lines("# A", "## 0. X", "### 0.0 a", "# B", "## 0. X", "### 0.0 a"), START0)).toEqual([]);
    expect(walk(lines("# A", "## 0. X", "# B", "## 1. X"), START0)).toEqual([{ line: 4, heading: "1. X", cause: "sequence", found: "1", expected: "0", prev: undefined }]);
  });

  it("\"none yet\" is not \"the last part is 0\": a second `0.` follows '0', expected '1'", () => {
    expect(walk(lines("## 0. A", "## 0. B"), START0)).toEqual([{ line: 2, heading: "0. B", cause: "sequence", found: "0", expected: "1", prev: "0" }]);
    expect(walk(lines("## 0. A", "### 0.0 a", "### 0.0 b"), START0)).toEqual([{ line: 3, heading: "0.0 b", cause: "sequence", found: "0.0", expected: "0.1", prev: "0.0" }]);
  });

  it("a level skip (an H4 straight under the H2) adds one part and the next H3 follows the H4 as a sibling", () => {
    expect(walk(lines("## 0. A", "#### 0.0 d", "### 0.1 e"), START0)).toEqual([]);
  });

  it("resync on the WRITTEN last part: one finding for a jump, the next headings follow", () => {
    expect(walk(lines("## 0. A", "## 3. B", "## 4. C"), START0)).toEqual([{ line: 2, heading: "3. B", cause: "sequence", found: "3", expected: "1", prev: "0" }]);
  });

  it("the other causes with `start:0`: depth, parent, missing and malformed expect START-based numbers", () => {
    expect(walk(lines("## 0. A", "### 0 b"), START0)).toEqual([{ line: 2, heading: "0 b", cause: "depth", found: "0", parts: 1, depth: 2 }]);
    expect(walk(lines("## 1.0 A"), START0)).toEqual([{ line: 1, heading: "1.0 A", cause: "depth", found: "1.0", parts: 2, depth: 1 }]);
    expect(walk(lines("## 0. A", "### 1.0 b"), START0)).toEqual([{ line: 2, heading: "1.0 b", cause: "parent", found: "1.0", parent: "0", parentText: "0. A" }]);
    expect(walk(lines("## Setup", "## Usage"), START0)).toEqual([
      { line: 1, heading: "Setup", cause: "missing", expected: "0" },
      { line: 2, heading: "Usage", cause: "missing", expected: "1" },
    ]);
    expect(walk(lines("## 0. A", "### Install"), START0)).toEqual([{ line: 2, heading: "Install", cause: "missing", expected: "0.0" }]);
    expect(walk(lines("## Setup", "### Install"), START0_DOT)).toEqual([
      { line: 1, heading: "Setup", cause: "missing", expected: "0." },
      { line: 2, heading: "Install", cause: "missing", expected: "0.0." },
    ]);
  });

  it("under `start:0` the zero hint is gone, and `00`, `01.` and a lone `0.` are still malformed, with no hint", () => {
    expect(walk(lines("## 0. A"), START0)).toEqual([]);
    expect(walk(lines("## 00. A"), START0)).toEqual([{ line: 1, heading: "00. A", cause: "malformed", found: "00." }]);
    expect(walk(lines("## 01. A"), START0)).toEqual([{ line: 1, heading: "01. A", cause: "malformed", found: "01." }]);
    expect(walk(lines("## 0."), START0)).toEqual([{ line: 1, heading: "0.", cause: "malformed", found: "0." }]);
    const found = walk(lines("## 01. A"), START0);
    expect(found[0]).not.toHaveProperty("hint");
  });

  it("under `start:0` the parenthesis hint stays", () => {
    expect(walk(lines("## 0)A"), START0)).toEqual([{ line: 1, heading: "0)A", cause: "malformed", found: "0)A", hint: PARENTHESIS_HINT }]);
  });
});

describe("`start:N` with N other than 0 and 1 (worked example 9, boundaries 2, 5, 10 and 99)", () => {
  it("worked example 9 (`:dot:start:5`): the only finding is the missing dot of `6.5`, printed with the canonical tag", () => {
    const settings = config("dot", 2, 5);
    const source = doc("# Guide", "", "## 5. Setup", "", "### 5.5. Install", "", "### 5.6. Configure", "", "## 6. Usage", "", "### 6.5 Options");
    const found = walk(source, settings);
    expect(found).toEqual([{ line: 15, heading: "6.5 Options", cause: "form", found: "6.5", form: "dot" }]);
    const [finding] = found;
    if (finding === undefined) throw new Error("no finding");
    expect(targetMessage(finding, settings)).toBe("'6.5 Options': number '6.5' lacks the final dot required by [numbering:decimal:dot:start:5]");
  });

  it("`start:5`: 5, 6, 7; 5.5, 5.6; 6.5", () => {
    expect(walk(lines("## 5. A", "### 5.5 a", "### 5.6 b", "## 6. B", "### 6.5 c", "## 7. C"), config("none", 2, 5))).toEqual([]);
  });

  // [start, first sibling written one too high, expected, first child written one too high, expected child]
  const FIRST: readonly (readonly [start: number, written: string, expected: string, child: string, expectedChild: string])[] = [
    [0, "1", "0", "1.1", "1.0"],
    [2, "3", "2", "3.3", "3.2"],
    [5, "6", "5", "6.6", "6.5"],
    [10, "11", "10", "11.11", "11.10"],
    [99, "100", "99", "100.100", "100.99"],
  ];
  for (const [start, written, expected, child, expectedChild] of FIRST) {
    it(`start:${start}: the first sibling of a run is expected '${expected}', the first child '${expectedChild}'`, () => {
      const settings = config("none", 2, start);
      expect(walk(lines(`## ${written}. A`), settings)).toEqual([{ line: 1, heading: `${written}. A`, cause: "sequence", found: written, expected, prev: undefined }]);
      // The child extends the WRITTEN parent number and is itself one too high.
      expect(walk(lines(`## ${written}. A`, `### ${child} a`), settings)).toEqual([
        { line: 1, heading: `${written}. A`, cause: "sequence", found: written, expected, prev: undefined },
        { line: 2, heading: `${child} a`, cause: "sequence", found: child, expected: expectedChild, prev: undefined },
      ]);
    });
    it(`start:${start}: a missing number expects '${expected}'`, () => {
      expect(walk(lines("## Setup"), config("none", 2, start))).toEqual([{ line: 1, heading: "Setup", cause: "missing", expected }]);
    });
  }

  it("`start:99`: the carry from 99 to 100, children restart at 99 under every parent", () => {
    const settings = config("none", 2, 99);
    expect(walk(lines("## 99. A", "### 99.99 a", "### 99.100 b", "## 100. B", "### 100.99 c", "### 100.100 d"), settings)).toEqual([]);
    expect(walk(lines("## 99. A", "## 101. B"), settings)).toEqual([{ line: 2, heading: "101. B", cause: "sequence", found: "101", expected: "100", prev: "99" }]);
  });

  it("`start:10`: the second child is 10.11 and the message reads the previous sibling", () => {
    const settings = config("none", 2, 10);
    const [finding, ...rest] = walk(lines("## 10. A", "### 10.10 a", "### 10.12 b"), settings);
    expect(rest).toEqual([]);
    if (finding === undefined) throw new Error("no finding");
    expect(finding).toEqual({ line: 3, heading: "10.12 b", cause: "sequence", found: "10.12", expected: "10.11", prev: "10.10" });
    expect(targetMessage(finding, settings)).toBe("'10.12 b': number '10.12' follows '10.10', expected '10.11'");
  });

  it("`start:5`: resync on the written number, `{prev}` of the second sibling is the number whose last part is 5", () => {
    const settings = config("none", 2, 5);
    expect(walk(lines("## 5. A", "## 9. B", "## 10. C"), settings)).toEqual([{ line: 2, heading: "9. B", cause: "sequence", found: "9", expected: "6", prev: "5" }]);
  });

  it("combination with `from:3`: the headings above restart at 5", () => {
    const settings = config("none", 3, 5);
    expect(walk(lines("## Part one", "### 5. A", "### 6. B", "#### 6.5 x", "## Part two", "### 5. C"), settings)).toEqual([]);
    expect(walk(lines("## Part one", "### 5. A", "## Part two", "### 6. C"), settings)).toEqual([{ line: 4, heading: "6. C", cause: "sequence", found: "6", expected: "5", prev: undefined }]);
  });

  it("combination with `nodot` and `dot`", () => {
    expect(walk(lines("## 5 A", "### 5.5 a", "## 6 B"), config("nodot", 2, 5))).toEqual([]);
    expect(walk(lines("## 5. A"), config("nodot", 2, 5))).toEqual([{ line: 1, heading: "5. A", cause: "form", found: "5.", form: "nodot" }]);
    expect(walk(lines("## 5. A", "### 5.5. a", "## 6. B"), config("dot", 2, 5))).toEqual([]);
  });

  it("`start:2`: a number part 0 is still BAD, with the zero hint", () => {
    expect(walk(lines("## 0. A"), config("none", 2, 2))).toEqual([{ line: 1, heading: "0. A", cause: "malformed", found: "0.", hint: ZERO_HINT }]);
  });

  it("messages carry the canonical tag with `:start:N`", () => {
    const ROWS: readonly (readonly [string, ReturnType<typeof config>, string])[] = [
      ["## 01. A", config("none", 2, 0), "'01. A': '01.' is not a valid number for [numbering:decimal:start:0]"],
      ["## 01. A", config("dot", 3, 0), "'01. A': '01.' is not a valid number for [numbering:decimal:dot:from:3:start:0]"],
      ["## 01. A", config("nodot", 2, 5), "'01. A': '01.' is not a valid number for [numbering:decimal:nodot:start:5]"],
      ["## 01. A", config("none", 2, 99), "'01. A': '01.' is not a valid number for [numbering:decimal:start:99]"],
      ["## 01. A", config("none", 6, 1), "'01. A': '01.' is not a valid number for [numbering:decimal:from:6]"],
    ];
    for (const [row, settings, message] of ROWS) {
      const level = settings.from;
      const [finding, ...rest] = walk(lines(`${"#".repeat(level)}${row.slice(row.indexOf(" "))}`), settings);
      expect(rest, row).toEqual([]);
      if (finding === undefined) throw new Error("no finding");
      expect(targetMessage(finding, settings), row).toBe(message);
    }
  });
});

describe("hints (spec 2.15 `Numbering messages and hints`): four shapes, exact texts, at most one", () => {
  type Expected = { readonly cause: "malformed"; readonly found: string; readonly hint?: string } | { readonly cause: "missing"; readonly hint?: string };

  const run = (text: string, settings = DEFAULT) => walk(lines(`## ${text}`), settings);
  const finding = (text: string, expected: Expected) =>
    expected.cause === "malformed" ? { line: 1, heading: text, cause: "malformed", found: expected.found, hint: expected.hint } : { line: 1, heading: text, cause: "missing", expected: "1", hint: expected.hint };

  const ROWS: readonly (readonly [text: string, expected: Expected])[] = [
    // parenthesis (MDTLE-H109)
    ["1)", { cause: "malformed", found: "1)", hint: PARENTHESIS_HINT }],
    ["1)Setup", { cause: "malformed", found: "1)Setup", hint: PARENTHESIS_HINT }],
    ["1) Setup", { cause: "malformed", found: "1)", hint: PARENTHESIS_HINT }],
    ["1.2) Setup", { cause: "malformed", found: "1.2)", hint: PARENTHESIS_HINT }],
    ["1.) Setup", { cause: "malformed", found: "1.)", hint: PARENTHESIS_HINT }],
    ["10) Setup", { cause: "malformed", found: "10)", hint: PARENTHESIS_HINT }],
    ["1.2.3) Setup", { cause: "malformed", found: "1.2.3)", hint: PARENTHESIS_HINT }],
    ["0) Setup", { cause: "malformed", found: "0)", hint: PARENTHESIS_HINT }],
    ["1)\tSetup", { cause: "malformed", found: "1)", hint: PARENTHESIS_HINT }],
    // zero part without start:0 (MDTLE-H109)
    ["0. Intro", { cause: "malformed", found: "0.", hint: ZERO_HINT }],
    ["0 Intro", { cause: "malformed", found: "0", hint: ZERO_HINT }],
    ["1.0 Intro", { cause: "malformed", found: "1.0", hint: ZERO_HINT }],
    ["0.1 Intro", { cause: "malformed", found: "0.1", hint: ZERO_HINT }],
    ["0.0 Intro", { cause: "malformed", found: "0.0", hint: ZERO_HINT }],
    ["10.0. Intro", { cause: "malformed", found: "10.0.", hint: ZERO_HINT }],
    ["1.0.1 Intro", { cause: "malformed", found: "1.0.1", hint: ZERO_HINT }],
    // no hint: the zero is not the whole defect
    ["0.", { cause: "malformed", found: "0." }],
    ["0", { cause: "malformed", found: "0" }],
    ["1.0", { cause: "malformed", found: "1.0" }],
    ["01. Setup", { cause: "malformed", found: "01." }],
    ["00 Setup", { cause: "malformed", found: "00" }],
    ["1.00 Setup", { cause: "malformed", found: "1.00" }],
    ["0.01 Setup", { cause: "malformed", found: "0.01" }],
    ["0.Setup", { cause: "malformed", found: "0.Setup" }],
    ["0a Setup", { cause: "malformed", found: "0a" }],
    // no hint: other malformed shapes
    ["3D models", { cause: "malformed", found: "3D" }],
    ["1.Setup", { cause: "malformed", found: "1.Setup" }],
    ["1..2 Setup", { cause: "malformed", found: "1..2" }],
    ["1: Setup", { cause: "malformed", found: "1:" }],
    ["1] Setup", { cause: "malformed", found: "1]" }],
    ["1a) Setup", { cause: "malformed", found: "1a)" }],
    ["1\u0661 Setup", { cause: "malformed", found: "1\u0661" }],
    ["2026plans", { cause: "malformed", found: "2026plans" }],
    // non-ASCII digit first (MDTLE-H108)
    ["\uFF11. Setup", { cause: "missing", hint: ASCII_HINT }],
    ["\u0663. Setup", { cause: "missing", hint: ASCII_HINT }],
    ["\uFF11\uFF12 plans", { cause: "missing", hint: ASCII_HINT }],
    ["\uD835\uDFCF. Setup", { cause: "missing", hint: ASCII_HINT }],
    ["\u0661", { cause: "missing", hint: ASCII_HINT }],
    // inline markup before the number (MDTLE-H108)
    ["**1.** Setup", { cause: "missing", hint: MARKUP_HINT }],
    ["_2_ Usage", { cause: "missing", hint: MARKUP_HINT }],
    ["`3.` Notes", { cause: "missing", hint: MARKUP_HINT }],
    ["~4~ Notes", { cause: "missing", hint: MARKUP_HINT }],
    ["***1*** Notes", { cause: "missing", hint: MARKUP_HINT }],
    ["*_`~1 Notes", { cause: "missing", hint: MARKUP_HINT }],
    ["**1)** Notes", { cause: "missing", hint: MARKUP_HINT }],
    ["`1`", { cause: "missing", hint: MARKUP_HINT }],
    // known gap: the hint follows the text only, so a heading that is not a number by intent gets it too
    ["*3D* printing", { cause: "missing", hint: MARKUP_HINT }],
    ["_3D_ models", { cause: "missing", hint: MARKUP_HINT }],
    // missing with no hint
    ["Setup", { cause: "missing" }],
    ["(1) Setup", { cause: "missing" }],
    ["I. Setup", { cause: "missing" }],
    ["a1. Setup", { cause: "missing" }],
    [".1 Setup", { cause: "missing" }],
    ["\u2163. Setup", { cause: "missing" }],
    ["\u2460. Setup", { cause: "missing" }],
    ["**Setup**", { cause: "missing" }],
    ["**x1** Setup", { cause: "missing" }],
    ["* 1. Setup", { cause: "missing" }],
    ["**", { cause: "missing" }],
    ["~~ 1 Setup", { cause: "missing" }],
    ["**\uFF11.** Setup", { cause: "missing" }],
  ];

  for (const [text, expected] of ROWS) {
    it(`${JSON.stringify(text)}: ${expected.cause}${expected.hint === undefined ? ", no hint" : `, hint '${expected.hint}'`}`, () => {
      expect(run(text)).toEqual([finding(text, expected)]);
      const [found] = run(text);
      if (expected.hint === undefined) expect(found).not.toHaveProperty("hint");
      else expect(found).toHaveProperty("hint", expected.hint);
    });
  }

  it("the zero hint needs a configuration without `start:0`: `start:2`, `start:5` and `start:1` written all keep it, `start:0` removes it", () => {
    for (const start of [1, 2, 5, 99]) expect(run("0. Intro", config("none", 2, start)), String(start)).toEqual([{ line: 1, heading: "0. Intro", cause: "malformed", found: "0.", hint: ZERO_HINT }]);
    expect(run("0. Intro", START0)).toEqual([]);
  });

  it("the hint depends on the text, not on `from`, the form or the position in the document", () => {
    expect(walk(lines("## Part", "### 1. A", "### 0. B"), config("dot", 3))).toEqual([{ line: 3, heading: "0. B", cause: "malformed", found: "0.", hint: ZERO_HINT }]);
    expect(walk(lines("## 1 A", "### 1)x"), config("nodot", 2))).toEqual([{ line: 2, heading: "1)x", cause: "malformed", found: "1)x", hint: PARENTHESIS_HINT }]);
    expect(walk(lines("## 1. A", "### **1.1** x"), DOT)).toEqual([{ line: 2, heading: "**1.1** x", cause: "missing", expected: "1.1.", hint: MARKUP_HINT }]);
  });

  it("never on MDTLE-H200 to MDTLE-H203: a clean number followed by hint-shaped bare text has no hint", () => {
    const depth = walk(lines("## 1. A", "### 1.1.1 0. x"));
    const sequence = walk(lines("## 5. 1) x"));
    const parent = walk(lines("## 1. A", "### 2.1 \uFF11. x"));
    const form = walk(lines("## 1 **1.** x"), DOT);
    expect(depth).toEqual([{ line: 2, heading: "1.1.1 0. x", cause: "depth", found: "1.1.1", parts: 3, depth: 2 }]);
    expect(sequence).toEqual([{ line: 1, heading: "5. 1) x", cause: "sequence", found: "5", expected: "1", prev: undefined }]);
    expect(parent).toEqual([{ line: 2, heading: "2.1 \uFF11. x", cause: "parent", found: "2.1", parent: "1", parentText: "1. A" }]);
    expect(form).toEqual([{ line: 1, heading: "1 **1.** x", cause: "form", found: "1", form: "dot" }]);
    for (const found of [...depth, ...sequence, ...parent, ...form]) expect(found).not.toHaveProperty("hint");
  });

  it("a hint changes no resync and no count: the next sibling is judged as for any malformed or missing heading", () => {
    expect(walk(lines("## 1. A", "## 0. B", "## 3. C"))).toEqual([{ line: 2, heading: "0. B", cause: "malformed", found: "0.", hint: ZERO_HINT }]);
    expect(walk(lines("## 1. A", "## **2.** B", "## 3. C"))).toEqual([{ line: 2, heading: "**2.** B", cause: "missing", expected: "2", hint: MARKUP_HINT }]);
    expect(walk(lines("## 1. A", "## \uFF12. B", "## 3. C"))).toEqual([{ line: 2, heading: "\uFF12. B", cause: "missing", expected: "2", hint: ASCII_HINT }]);
  });

  it("the four complete messages of the spec (`{detail}; hint: {text}`)", () => {
    const ROWS2: readonly (readonly [string, string])[] = [
      ["1)Setup", "'1)Setup': '1)Setup' is not a valid number for [numbering:decimal]; hint: use a dot, not a parenthesis, after the number"],
      ["0. Intro", "'0. Intro': '0.' is not a valid number for [numbering:decimal]; hint: a number part 0 needs :start:0 in the numbering tag"],
      ["**1.** Setup", "'**1.** Setup': no number (expected '1'); hint: write the number first, before any inline markup"],
      ["*3D* printing", "'*3D* printing': no number (expected '1'); hint: write the number first, before any inline markup"],
      ["\uFF11. Setup", "'\uFF11. Setup': no number (expected '1'); hint: write the number with ASCII digits 0-9"],
    ];
    for (const [text, message] of ROWS2) {
      const [found, ...rest] = run(text);
      expect(rest, text).toEqual([]);
      if (found === undefined) throw new Error("no finding");
      expect(targetMessage(found, DEFAULT), text).toBe(message);
    }
  });

  it("a hint on a finding without an expected number (template gap) follows `no number`", () => {
    expect(numberingDetail({ line: 1, heading: "**2.** Usage", cause: "missing", hint: MARKUP_HINT }, "[numbering:decimal]")).toBe("no number; hint: write the number first, before any inline markup");
    expect(numberingDetail({ line: 1, heading: "x", cause: "missing" }, "[numbering:decimal]")).toBe("no number");
    expect(numberingDetail({ line: 1, heading: "0. x", cause: "malformed", found: "0.", hint: ZERO_HINT }, "[numbering:decimal:dot]")).toBe(
      "'0.' is not a valid number for [numbering:decimal:dot]; hint: a number part 0 needs :start:0 in the numbering tag",
    );
  });

  it("the hint under :dot keeps the canonical expected number", () => {
    const [found] = run("\uFF11. Setup", DOT);
    if (found === undefined) throw new Error("no finding");
    expect(targetMessage(found, DOT)).toBe("'\uFF11. Setup': no number (expected '1.'); hint: write the number with ASCII digits 0-9");
  });
});

describe("`skip` marks on the target walk (spec 2.15 `Numbering skip`, worked examples 12, 13 and 15)", () => {
  /** The walker over `source` with the headings whose stored text is in `texts` marked `skip`, as the rule layer does. */
  const walkSkipping = (source: string, texts: readonly string[], settings = DEFAULT) =>
    walkNumbering(
      headingsOf(source).map((heading) => (texts.includes(heading.text) ? { ...heading, skip: true } : heading)),
      settings,
    );

  const WORKED_12 = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "### Notes", "", "## 2. Usage");

  it("worked example 12: `Appendix` and `Notes` are skipped, `2. Usage` follows `1`", () => {
    expect(walkSkipping(WORKED_12, ["Appendix", "Notes"])).toEqual([]);
  });

  it("worked example 12, variant without skip: the complete list, three findings", () => {
    expect(walk(WORKED_12)).toEqual([
      { line: 9, heading: "Appendix", cause: "missing", expected: "2" },
      { line: 11, heading: "Notes", cause: "missing", expected: "2.1" },
      { line: 13, heading: "2. Usage", cause: "sequence", found: "2", expected: "3", prev: "2" },
    ]);
  });

  it("worked example 13 (`start:0`): `Changelog` and `2026 plans` are skipped, `1. Usage` is the second sibling after `0. Intro`", () => {
    const source = doc("# Guide", "", "## 0. Intro", "", "## Changelog", "", "### 2026 plans", "", "## 1. Usage");
    expect(walkSkipping(source, ["Changelog", "2026 plans"], START0)).toEqual([]);
    expect(walk(source, START0)).toEqual([
      { line: 9, heading: "Changelog", cause: "missing", expected: "1" },
      { line: 11, heading: "2026 plans", cause: "depth", found: "2026", parts: 1, depth: 2 },
      { line: 13, heading: "1. Usage", cause: "sequence", found: "1", expected: "2", prev: "1" },
    ]);
  });

  it("worked example 13, message of the depth finding: `number '2026' has 1 part(s), expected 2`", () => {
    const source = doc("# Guide", "", "## 0. Intro", "", "## Changelog", "", "### 2026 plans", "", "## 1. Usage");
    const finding = walk(source, START0)[1];
    if (finding === undefined) throw new Error("no finding");
    expect(targetMessage(finding, START0)).toBe("'2026 plans': number '2026' has 1 part(s), expected 2");
  });

  it("worked example 15: a skipped `# Credits` above `from` does not restart the numbering, `Thanks` inside it is skipped", () => {
    const source = doc("# Guide", "", "## 1. Setup", "", "# Credits", "", "## Thanks");
    expect(walkSkipping(source, ["Credits", "Thanks"])).toEqual([]);
    expect(walk(source)).toEqual([{ line: 11, heading: "Thanks", cause: "missing", expected: "1" }]);
  });

  it("a skipped heading above `from` does not restart: the next numbered heading goes on counting", () => {
    const source = lines("## 1. A", "# Credits", "## 2. B");
    expect(walkSkipping(source, ["Credits"])).toEqual([]);
    expect(walk(source)).toEqual([{ line: 3, heading: "2. B", cause: "sequence", found: "2", expected: "1", prev: undefined }]);
  });

  it("a skipped heading takes no slot, whatever its text (a wrong number, a malformed one, none)", () => {
    for (const text of ["9. X", "1)X", "X", "1. Dup", "0. Z"]) {
      const source = lines("## 1. A", `## ${text}`, "## 2. B");
      expect(walkSkipping(source, [text]), text).toEqual([]);
    }
  });

  it("skip at the start of a run, at the end of a run, in the middle and several in a row", () => {
    expect(walkSkipping(lines("## Intro", "## 1. A", "## 2. B"), ["Intro"])).toEqual([]);
    expect(walkSkipping(lines("## 1. A", "## 2. B", "## Appendix"), ["Appendix"])).toEqual([]);
    expect(walkSkipping(lines("## 1. A", "## X", "## Y", "## Z", "## 2. B"), ["X", "Y", "Z"])).toEqual([]);
    expect(walkSkipping(lines("## Intro", "## 0. A", "## 1. B"), ["Intro"], START0)).toEqual([]);
  });

  it("a skipped heading is not a parent: the next deeper heading is judged under the last numbered parent", () => {
    const source = lines("## 1. A", "## Appendix", "### 1.1 x", "### 1.2 y");
    expect(walkSkipping(source, ["Appendix"])).toEqual([]);
    // Without the mark `Appendix` is the numbered parent '2': both children extend the wrong chain.
    expect(walk(source)).toEqual([
      { line: 2, heading: "Appendix", cause: "missing", expected: "2" },
      { line: 3, heading: "1.1 x", cause: "parent", found: "1.1", parent: "2", parentText: "Appendix" },
      { line: 4, heading: "1.2 y", cause: "parent", found: "1.2", parent: "2", parentText: "Appendix" },
    ]);
  });

  it("every heading of the subtree carries the mark (the rule layer sets it): nested skipped headings change nothing more", () => {
    const source = lines("## 1. A", "## Appendix", "### Notes", "#### 9.9.9 Deep", "### 7 More", "## 2. B");
    expect(walkSkipping(source, ["Appendix", "Notes", "9.9.9 Deep", "7 More"])).toEqual([]);
    expect(walkSkipping(source, ["Appendix", "Notes", "9.9.9 Deep"])).toEqual([{ line: 5, heading: "7 More", cause: "depth", found: "7", parts: 1, depth: 2 }]);
  });

  it("a skip flag on the plain heading list: findings of the other headings keep their lines and texts", () => {
    const headings = [
      { line: 3, level: 2, text: "Setup" },
      { line: 8, level: 2, text: "3 Usage", skip: true },
      { line: 12, level: 2, text: "Detail" },
    ];
    expect(walkNumbering(headings, DEFAULT)).toEqual([
      { line: 3, heading: "Setup", cause: "missing", expected: "1" },
      { line: 12, heading: "Detail", cause: "missing", expected: "2" },
    ]);
  });

  it("skip: false and an absent mark are the same walk", () => {
    const base = headingsOf(lines("## 1. A", "## 3. B"));
    expect(
      walkNumbering(
        base.map((heading) => ({ ...heading, skip: false })),
        DEFAULT,
      ),
    ).toEqual(walkNumbering(base, DEFAULT));
  });

  it("a finding of a heading that is not skipped still moves the reference past a skipped one", () => {
    // `3. B` is wrong (expected 2) and resyncs on 3; the skipped heading between is invisible.
    expect(walkSkipping(lines("## 1. A", "## S", "## 3. B", "## 4. C"), ["S"])).toEqual([{ line: 3, heading: "3. B", cause: "sequence", found: "3", expected: "2", prev: "1" }]);
  });
});

describe("what is a heading of the file, m5 (spec 2.15 small decisions): restarts", () => {
  it("a `#` line in a MULTI-LINE HTML comment is a heading and restarts the numbering when its level is below `from`", () => {
    expect(walk(lines("## 1. A", "<!--", "# Hidden title", "-->", "## 1. B"))).toEqual([]);
    expect(walk(lines("## 1. A", "<!--", "# Hidden title", "-->", "## 2. B"))).toEqual([{ line: 5, heading: "2. B", cause: "sequence", found: "2", expected: "1", prev: undefined }]);
  });

  it("a `#` line in a fenced block restarts nothing and takes no slot", () => {
    expect(walk(lines("## 1. A", "```text", "# Fake title", "## 9. Fake", "```", "## 2. B"))).toEqual([]);
  });

  it("a `#` text inside a ONE-LINE HTML comment restarts nothing", () => {
    expect(walk(lines("## 1. A", "<!-- # x -->", "## 2. B"))).toEqual([]);
  });

  it("a setext heading underlined with `===` or `---` restarts nothing, is never a parent", () => {
    expect(walk(lines("## 1. A", "Title", "=====", "### 1.1 a", "Sub", "-----", "### 1.2 b"))).toEqual([]);
  });

  it("a multi-line comment heading under `start:0` takes slot 0 like a visible heading", () => {
    // `Hidden` is slot 0 (missing, resynced on the expected 0), so `1. B` is slot 1 and passes.
    expect(walk(lines("<!--", "## Hidden", "-->", "## 1. B"), START0)).toEqual([{ line: 2, heading: "Hidden", cause: "missing", expected: "0" }]);
    expect(walk(lines("<!--", "## Hidden", "-->", "## 0. B"), START0)).toEqual([
      { line: 2, heading: "Hidden", cause: "missing", expected: "0" },
      { line: 4, heading: "0. B", cause: "sequence", found: "0", expected: "1", prev: "0" },
    ]);
  });
});
