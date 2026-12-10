/**
 * `[numbering:skip]` through the rule layer (docs/spec.md 2.15 "Numbering skip", change C17,
 * worked examples 12 to 16): the target headings that the match M of a tagged template heading and
 * its target section cover are left out of the target walk, per instance of a pattern or repeat
 * heading; a template-only heading skips nothing; an absent heading skips nothing; a target never
 * declares a skip. The walker itself (the `skip` mark) and the template walk are in
 * `numbering-walk.test.ts` and `numbering-template.test.ts`. Run through `checkTemplate` and
 * `lintTarget` on inline texts so the matcher, the region function and the rules are the real
 * ones. Expected values are derived from the spec worked examples by hand.
 */
import { describe, expect, it } from "vitest";
import { checkTemplate, lintTarget } from "../../../src/engine/pipeline.js";
import { createEnv } from "../../../src/engine/rule.js";
import { doc, lines, template } from "../../helpers/numbering.js";
import { codesOf, numbered, numberingRows, registry } from "../../helpers/numbering-pairs.js";

const NUMBERING = "[numbering:decimal]";
const START0 = "[numbering:decimal:start:0]";
const SKIP = "[numbering:skip]";

/** The lint of `target` against `source`: the numbering rows, every code, the suppressed count, the MDTLE-H204 messages and the template warning codes. */
async function run(source: string, target: string) {
  const status = await checkTemplate(registry, source);
  if (status.status !== "ok") throw new Error("template is broken");
  const result = await lintTarget(registry, status.model, target, "target.md", createEnv());
  return {
    rows: numberingRows(result),
    codes: codesOf(result),
    suppressed: result.suppressed,
    templateErrors: status.errors.filter((diagnostic) => diagnostic.code === "MDTLE-H204").map((diagnostic) => diagnostic.message),
    templateWarnings: status.warnings.map((diagnostic) => diagnostic.code),
    duplicates: result.diagnostics.filter((diagnostic) => diagnostic.code === "MDTLE-H103").map((diagnostic) => diagnostic.message),
  };
}

describe("worked example 12: an unnumbered heading skipped", () => {
  const SKIPPED = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 2. Usage");
  const PLAIN = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## Appendix", "", "## 2. Usage");
  const TARGET = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "### Notes", "", "## 2. Usage");

  it("`Appendix` is the match and `Notes` is inside its section: both skipped, `2. Usage` follows `1`, the template walk is clean too", async () => {
    const found = await run(SKIPPED, TARGET);
    expect(found.codes).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("variant, no `[numbering:skip]`: the complete list, three target findings and two template errors", async () => {
    const found = await run(PLAIN, TARGET);
    expect(found.rows).toEqual([numbered("MDTLE-H108", 9, "Appendix", "no number (expected '2')"), numbered("MDTLE-H108", 11, "Notes", "no number (expected '2.1')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")]);
    expect(found.templateErrors).toEqual(["Heading 'Appendix': template number: no number (expected '2')", "Heading '2. Usage': template number: number '2' follows '2', expected '3'"]);
  });

  it("the target section of M ends at the next heading of its level or lower: every deeper heading inside it is skipped, at any depth", async () => {
    const target = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "### Notes", "", "#### 9.9.9 Deep", "", "### 7 More", "", "## 2. Usage");
    expect((await run(SKIPPED, target)).rows).toEqual([]);
  });

  it("a heading after the section is judged again: a sibling that no skip heading covers is numbered, and the skipped one takes no slot", async () => {
    const target = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "## Extra", "", "## 2. Usage");
    expect((await run(SKIPPED, target)).rows).toEqual([numbered("MDTLE-H108", 11, "Extra", "no number (expected '2')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")]);
  });

  it("an absent optional skip heading skips nothing in the target, and the template walk still leaves it out", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix [presence:optional] ${SKIP}`, "", "## 2. Usage");
    const found = await run(source, doc("# Guide", "", "## 1. Setup", "", "## 2. Usage"));
    expect(found.rows).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("a target never declares a skip: `[numbering:skip]` on a target heading is peeled and has no effect", async () => {
    const found = await run(PLAIN, doc("# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 2. Usage"));
    expect(found.rows).toEqual([numbered("MDTLE-H108", 9, "Appendix", "no number (expected '2')"), numbered("MDTLE-H202", 11, "2. Usage", "number '2' follows '2', expected '3'")]);
  });

  it("a template without a switch line: the tag has no effect and no diagnostic", async () => {
    const source = lines("---", 'title: "string"', "---", "", "# Guide", "", `## Appendix ${SKIP}`);
    const found = await run(source, doc("# Guide", "", "## Appendix"));
    expect(found.codes).toEqual([]);
    expect(found.templateWarnings).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });
});

describe("worked example 13: `skip` with `start:0`, a heading that starts with a number by nature", () => {
  const SKIPPED = template(START0, "# Guide", "", "## 0. Intro", "", `## Changelog ${SKIP}`, "", "## 1. Usage");
  const PLAIN = template(START0, "# Guide", "", "## 0. Intro", "", "## Changelog", "", "## 1. Usage");
  const TARGET = doc("# Guide", "", "## 0. Intro", "", "## Changelog", "", "### 2026 plans", "", "## 1. Usage");
  const TEMPLATE_ERRORS = ["Heading 'Changelog': template number: no number (expected '1')", "Heading '1. Usage': template number: number '1' follows '1', expected '2'"];

  it("no finding: `Changelog` and `2026 plans` are skipped and `1. Usage` is the second sibling", async () => {
    const found = await run(SKIPPED, TARGET);
    expect(found.codes).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("variant, no skip tag: three target findings and two template errors", async () => {
    const found = await run(PLAIN, TARGET);
    expect(found.rows).toEqual([
      numbered("MDTLE-H108", 9, "Changelog", "no number (expected '1')"),
      numbered("MDTLE-H200", 11, "2026 plans", "number '2026' has 1 part(s), expected 2"),
      numbered("MDTLE-H202", 13, "1. Usage", "number '1' follows '1', expected '2'"),
    ]);
    expect(found.templateErrors).toEqual(TEMPLATE_ERRORS);
  });

  it("variant, `disable-line MDTLE-H202` on `1. Usage`: only that finding goes, the other two stay, and the template errors are not suppressible", async () => {
    const target = doc("# Guide", "", "## 0. Intro", "", "## Changelog", "", "### 2026 plans", "", "## 1. Usage <!-- md-template-lint disable-line MDTLE-H202 -->");
    const found = await run(PLAIN, target);
    expect(found.rows).toEqual([numbered("MDTLE-H108", 9, "Changelog", "no number (expected '1')"), numbered("MDTLE-H200", 11, "2026 plans", "number '2026' has 1 part(s), expected 2")]);
    expect(found.suppressed).toBe(1);
    expect(found.templateErrors).toEqual(TEMPLATE_ERRORS);
  });
});

describe("worked example 14: `skip` on a pattern and repeat heading, per instance, no gap", () => {
  const RELEASE = '## Release [pattern:"Release {semver}"] [repeat-rules:same-level]';
  const TARGET = doc("# Guide", "", "## 1. Setup", "", "## Release 1.2.0", "", "### Added", "", "## Release 1.1.0", "", "## 2. Usage");

  it("both instances and `### Added` (inside the section of the first) are skipped, `2. Usage` follows `1`: no diagnostic at all", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `${RELEASE} ${SKIP}`, "", "## 2. Usage");
    const found = await run(source, TARGET);
    expect(found.codes).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("the tags combine in any order: the skip tag first gives the same result", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Release ${SKIP} [pattern:"Release {semver}"] [repeat-rules:same-level]`, "", "## 2. Usage");
    expect((await run(source, TARGET)).codes).toEqual([]);
  });

  it("template walk: the skip heading is no gap, so a template `## 3. Usage` is `follows '1', expected '2'`; without the tag the pattern heading is a gap", async () => {
    const skipped = await run(template(NUMBERING, "# Guide", "", "## 1. Setup", "", `${RELEASE} ${SKIP}`, "", "## 3. Usage"), TARGET);
    expect(skipped.templateErrors).toEqual(["Heading '3. Usage': template number: number '3' follows '1', expected '2'"]);
    const gap = await run(template(NUMBERING, "# Guide", "", "## 1. Setup", "", RELEASE, "", "## 3. Usage"), TARGET);
    expect(gap.templateErrors).toEqual([]);
  });

  it("variant, no skip tag: four target findings (the instances take slots 2 and 3), and the pattern is matched as before", async () => {
    const found = await run(template(NUMBERING, "# Guide", "", "## 1. Setup", "", RELEASE, "", "## 2. Usage"), TARGET);
    expect(found.rows).toEqual([
      numbered("MDTLE-H108", 9, "Release 1.2.0", "no number (expected '2')"),
      numbered("MDTLE-H108", 11, "Added", "no number (expected '2.1')"),
      numbered("MDTLE-H108", 13, "Release 1.1.0", "no number (expected '3')"),
      numbered("MDTLE-H202", 15, "2. Usage", "number '2' follows '3', expected '4'"),
    ]);
    expect(found.templateErrors).toEqual([]);
    expect(found.codes.filter((code) => !/^MDTLE-H(10[89]|20[0-3])$/.test(code))).toEqual([]);
  });
});

describe("worked example 15: `skip` above `from`", () => {
  const SKIPPED = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `# Credits ${SKIP}`, "", "## Thanks");
  const PLAIN = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "# Credits", "", "## Thanks");
  const TARGET = doc("# Guide", "", "## 1. Setup", "", "# Credits", "", "## Thanks");

  it("`Credits` is not walked, so it does not restart the numbering, and `Thanks` inside its section is skipped: no finding", async () => {
    const found = await run(SKIPPED, TARGET);
    expect(found.codes).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("variant, no skip tag: `# Credits` restarts the scope and `Thanks` is `no number (expected '1')` in the target and in the template (2 findings)", async () => {
    const found = await run(PLAIN, TARGET);
    expect(found.rows).toEqual([numbered("MDTLE-H108", 11, "Thanks", "no number (expected '1')")]);
    expect(found.templateErrors).toEqual(["Heading 'Thanks': template number: no number (expected '1')"]);
  });
});

describe("worked example 16: `skip` where it has no effect", () => {
  it("a `[presence:template-only]` heading skips nothing in the target: the set-aside text is numbered like any other (MDTLE-H003 as before)", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Draft notes [presence:template-only] ${SKIP}`, "", "## 2. Usage");
    const found = await run(source, doc("# Guide", "", "## 1. Setup", "", "## Draft notes", "", "## 2. Usage"));
    expect(found.rows).toEqual([numbered("MDTLE-H108", 9, "Draft notes", "no number (expected '2')"), numbered("MDTLE-H202", 11, "2. Usage", "number '2' follows '2', expected '3'")]);
    expect(found.codes.filter((code) => code === "MDTLE-H003")).toEqual(["MDTLE-H003"]);
    expect(found.templateWarnings).toEqual(["MDTLE-S105"]);
    expect(found.templateErrors).toEqual([]);
  });
});

describe('a skip heading without a match skips nothing (spec 2.15 "Numbering skip" EFFECTIVE, known gap on lost matches)', () => {
  // Template: `## Appendix [numbering:skip]` between `1. Setup` and `2. Usage`; the target loses the match in three ways.
  const SKIPPED = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 2. Usage");
  const RELEASE = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Release [pattern:"Release {semver}"] ${SKIP}`, "", "## 2. Usage");
  const NESTED = template(NUMBERING, "# Guide", "", "## 1. Setup", "", "## 2. Reference", "", `### Appendix ${SKIP}`);

  // [name, template, target, the complete numbering findings, the template findings (code) that come with them]
  const CASES: readonly (readonly [string, string, string, ReturnType<typeof numbered>[], string[]])[] = [
    [
      "D renamed (`Annex`): nothing is skipped, the unmatched heading and its subtree are walked and take the slot",
      SKIPPED,
      doc("# Guide", "", "## 1. Setup", "", "## Annex", "", "### Notes", "", "## 2. Usage"),
      [numbered("MDTLE-H108", 9, "Annex", "no number (expected '2')"), numbered("MDTLE-H108", 11, "Notes", "no number (expected '2.1')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")],
      // `Appendix` is missing, `2. Usage` is found later and out of order, the tail `Annex`, `2. Usage` is extra
      ["MDTLE-H001", "MDTLE-H001", "MDTLE-H106"],
    ],
    [
      "a pattern heading D whose sibling is a mismatch (MDTLE-H006): the mismatch is walked, the next sibling gets MDTLE-H202",
      RELEASE,
      doc("# Guide", "", "## 1. Setup", "", "## Release latest", "", "### Added", "", "## 2. Usage"),
      [numbered("MDTLE-H108", 9, "Release latest", "no number (expected '2')"), numbered("MDTLE-H108", 11, "Added", "no number (expected '2.1')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")],
      ["MDTLE-H006"],
    ],
    [
      "D under an unmatched parent (`2. References` for `2. Reference`): D is unchecked, so `Appendix` and `Deep` are walked",
      NESTED,
      doc("# Guide", "", "## 1. Setup", "", "## 2. References", "", "### Appendix", "", "#### Deep"),
      [numbered("MDTLE-H108", 11, "Appendix", "no number (expected '2.1')"), numbered("MDTLE-H108", 13, "Deep", "no number (expected '2.1.1')")],
      // `2. Reference` is missing and the unmatched `2. References` is an extra H2
      ["MDTLE-H001", "MDTLE-H106"],
    ],
  ];

  for (const [name, source, target, rows, others] of CASES) {
    it(name, async () => {
      const found = await run(source, target);
      expect(found.rows).toEqual(rows);
      expect(found.codes.filter((code) => !/^MDTLE-H(10[89]|20[0-3])$/.test(code))).toEqual(others);
      expect(found.templateErrors).toEqual([]);
    });
  }

  it("the control: with the match in place (`Appendix`, `Notes`) the same template gives no finding at all", async () => {
    const found = await run(SKIPPED, doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "### Notes", "", "## 2. Usage"));
    expect(found.codes).toEqual([]);
  });
});

describe("a skip heading with zero instances skips nothing and raises nothing", () => {
  const RELEASE = `## Release [pattern:"Release {semver}"] [repeat-rules:same-level] [presence:optional] ${SKIP}`;
  const SOURCE = template(NUMBERING, "# Guide", "", "## 1. Setup", "", RELEASE, "", "## 2. Usage");

  it("no instance in the target: no MDTLE-H204 (the template test is textual), no MDTLE-S105, no finding in a clean target", async () => {
    const found = await run(SOURCE, doc("# Guide", "", "## 1. Setup", "", "## 2. Usage"));
    expect(found.codes).toEqual([]);
    expect(found.templateErrors).toEqual([]);
    expect(found.templateWarnings).toEqual([]);
  });

  it("no instance: a neighbour is numbered as before, the absent skip heading takes no slot and skips no extra heading", async () => {
    const found = await run(SOURCE, doc("# Guide", "", "## 1. Setup", "", "## Extra", "", "### Detail", "", "## 2. Usage"));
    expect(found.rows).toEqual([numbered("MDTLE-H108", 9, "Extra", "no number (expected '2')"), numbered("MDTLE-H108", 11, "Detail", "no number (expected '2.1')"), numbered("MDTLE-H202", 13, "2. Usage", "number '2' follows '2', expected '3'")]);
  });
});

describe("`[numbering:skip]` on the H1 title covers the whole file (spec known gap)", () => {
  const SKIPPED = template(NUMBERING, `# Guide ${SKIP}`, "", "## Setup", "", "### Detail");
  const PLAIN = template(NUMBERING, "# Guide", "", "## Setup", "", "### Detail");
  const TARGET = doc("# Guide", "", "## Setup", "", "### Detail", "", "## 7. Weird", "", "#### 9.9.9 Deep");

  it("target: the title, its section and everything inside are skipped, so no numbering finding whatever the headings say", async () => {
    const found = await run(SKIPPED, TARGET);
    expect(found.rows).toEqual([]);
    // `7. Weird` is an extra H2 after the template headings (MDTLE-H106): not a numbering code, and the only finding
    expect(found.codes).toEqual(["MDTLE-H106"]);
  });

  it("template: the descendants of the title are left out too, so unnumbered `Setup` and `Detail` raise no MDTLE-H204, without a warning", async () => {
    const found = await run(SKIPPED, TARGET);
    expect(found.templateErrors).toEqual([]);
    expect(found.templateWarnings).toEqual([]);
  });

  it("variant, no skip tag: the same template and target give the numbering findings and the template errors", async () => {
    const found = await run(PLAIN, TARGET);
    expect(found.rows).toEqual([
      numbered("MDTLE-H108", 7, "Setup", "no number (expected '1')"),
      numbered("MDTLE-H108", 9, "Detail", "no number (expected '1.1')"),
      numbered("MDTLE-H202", 11, "7. Weird", "number '7' follows '1', expected '2'"),
      numbered("MDTLE-H200", 13, "9.9.9 Deep", "number '9.9.9' has 3 part(s), expected 2"),
    ]);
    expect(found.templateErrors).toEqual(["Heading 'Setup': template number: no number (expected '1')", "Heading 'Detail': template number: no number (expected '1.1')"]);
  });

  it("a second title is outside the section (it ends at the next heading of level 1 or lower): it is walked and restarts the numbering", async () => {
    const target = doc("# Guide", "", "## Setup", "", "# Other", "", "## Plain");
    const found = await run(SKIPPED, target);
    expect(found.rows).toEqual([numbered("MDTLE-H108", 11, "Plain", "no number (expected '1')")]);
  });
});

describe("a skipped heading is still compared by `compare-numbering` (spec 2.11 and the known gap)", () => {
  const SOURCE = lines("---", "# [numbering:decimal]", "# [unique-headings-names:compare-numbering]", 'title: "string"', "---", "", "# Guide", "", "## 1. Setup", "", `## 2026 plans ${SKIP}`);

  it("`2026 plans` (skipped) and `plans` inside its section are the same name: one MDTLE-H103 on `plans`, naming the line of `2026 plans`, and no numbering finding", async () => {
    // target lines: 5 `# Guide`, 7 `1. Setup`, 9 `2026 plans`, 11 `plans`
    const found = await run(SOURCE, doc("# Guide", "", "## 1. Setup", "", "## 2026 plans", "", "### plans"));
    expect(found.rows).toEqual([]);
    expect(found.duplicates).toEqual(["Heading: duplicate heading name 'plans' (first at line 9)"]);
  });

  it("the key strips an OK prefix only: `2026plans` (malformed) is another name", async () => {
    const found = await run(SOURCE, doc("# Guide", "", "## 1. Setup", "", "## 2026 plans", "", "### 2026plans"));
    expect(found.duplicates).toEqual([]);
  });
});

describe("a suppressed finding still moves the reference (spec 2.15, 4.4)", () => {
  it("`disable-line MDTLE-H108` on an unnumbered heading removes only that finding: the follow-on sequence finding on the next heading stays", async () => {
    const source = template(NUMBERING, "# Guide");
    const target = doc("# Guide", "", "## 1. A", "", "## B <!-- md-template-lint disable-line MDTLE-H108 -->", "", "## 2. C");
    const found = await run(source, target);
    expect(found.rows).toEqual([numbered("MDTLE-H202", 11, "2. C", "number '2' follows '2', expected '3'")]);
    expect(found.suppressed).toBe(1);
  });
});
