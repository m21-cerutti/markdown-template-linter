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
import { checkTemplate, lintTarget } from "../../src/engine/pipeline.js";
import { createEnv } from "../../src/engine/rule.js";
import { doc, lines, template } from "../helpers/numbering.js";
import { codesOf, numbered, numberingRows, registry } from "../helpers/numbering-pairs.js";

const NUMBERING = "[numbering:decimal]";
const START0 = "[numbering:decimal:start:0]";
const SKIP = "[numbering:skip]";

/** The lint of `target` against `source`: the numbering rows, every code, the suppressed count, the MTL624 messages and the template warning codes. */
async function run(source: string, target: string) {
  const status = await checkTemplate(registry, source);
  if (status.status !== "ok") throw new Error("template is broken");
  const result = await lintTarget(registry, status.model, target, "target.md", createEnv());
  return {
    rows: numberingRows(result),
    codes: codesOf(result),
    suppressed: result.suppressed,
    templateErrors: status.errors.filter((diagnostic) => diagnostic.code === "MTL624").map((diagnostic) => diagnostic.message),
    templateWarnings: status.warnings.map((diagnostic) => diagnostic.code),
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
    expect(found.rows).toEqual([numbered("MTL618", 9, "Appendix", "no number (expected '2')"), numbered("MTL618", 11, "Notes", "no number (expected '2.1')"), numbered("MTL622", 13, "2. Usage", "number '2' follows '2', expected '3'")]);
    expect(found.templateErrors).toEqual(["Heading 'Appendix': template number: no number (expected '2')", "Heading '2. Usage': template number: number '2' follows '2', expected '3'"]);
  });

  it("the target section of M ends at the next heading of its level or lower: every deeper heading inside it is skipped, at any depth", async () => {
    const target = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "### Notes", "", "#### 9.9.9 Deep", "", "### 7 More", "", "## 2. Usage");
    expect((await run(SKIPPED, target)).rows).toEqual([]);
  });

  it("a heading after the section is judged again: a sibling that no skip heading covers is numbered, and the skipped one takes no slot", async () => {
    const target = doc("# Guide", "", "## 1. Setup", "", "## Appendix", "", "## Extra", "", "## 2. Usage");
    expect((await run(SKIPPED, target)).rows).toEqual([numbered("MTL618", 11, "Extra", "no number (expected '2')"), numbered("MTL622", 13, "2. Usage", "number '2' follows '2', expected '3'")]);
  });

  it("an absent optional skip heading skips nothing in the target, and the template walk still leaves it out", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Appendix [presence:optional] ${SKIP}`, "", "## 2. Usage");
    const found = await run(source, doc("# Guide", "", "## 1. Setup", "", "## 2. Usage"));
    expect(found.rows).toEqual([]);
    expect(found.templateErrors).toEqual([]);
  });

  it("a target never declares a skip: `[numbering:skip]` on a target heading is peeled and has no effect", async () => {
    const found = await run(PLAIN, doc("# Guide", "", "## 1. Setup", "", `## Appendix ${SKIP}`, "", "## 2. Usage"));
    expect(found.rows).toEqual([numbered("MTL618", 9, "Appendix", "no number (expected '2')"), numbered("MTL622", 11, "2. Usage", "number '2' follows '2', expected '3'")]);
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
      numbered("MTL618", 9, "Changelog", "no number (expected '1')"),
      numbered("MTL620", 11, "2026 plans", "number '2026' has 1 part(s), expected 2"),
      numbered("MTL622", 13, "1. Usage", "number '1' follows '1', expected '2'"),
    ]);
    expect(found.templateErrors).toEqual(TEMPLATE_ERRORS);
  });

  it("variant, `disable-line MTL622` on `1. Usage`: only that finding goes, the other two stay, and the template errors are not suppressible", async () => {
    const target = doc("# Guide", "", "## 0. Intro", "", "## Changelog", "", "### 2026 plans", "", "## 1. Usage <!-- md-template-lint disable-line MTL622 -->");
    const found = await run(PLAIN, target);
    expect(found.rows).toEqual([numbered("MTL618", 9, "Changelog", "no number (expected '1')"), numbered("MTL620", 11, "2026 plans", "number '2026' has 1 part(s), expected 2")]);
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
      numbered("MTL618", 9, "Release 1.2.0", "no number (expected '2')"),
      numbered("MTL618", 11, "Added", "no number (expected '2.1')"),
      numbered("MTL618", 13, "Release 1.1.0", "no number (expected '3')"),
      numbered("MTL622", 15, "2. Usage", "number '2' follows '3', expected '4'"),
    ]);
    expect(found.templateErrors).toEqual([]);
    expect(found.codes.filter((code) => !/^MTL6(1[89]|2[0-3])$/.test(code))).toEqual([]);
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
    expect(found.rows).toEqual([numbered("MTL618", 11, "Thanks", "no number (expected '1')")]);
    expect(found.templateErrors).toEqual(["Heading 'Thanks': template number: no number (expected '1')"]);
  });
});

describe("worked example 16: `skip` where it has no effect", () => {
  it("a `[presence:template-only]` heading skips nothing in the target: the set-aside text is numbered like any other (MTL603 as before)", async () => {
    const source = template(NUMBERING, "# Guide", "", "## 1. Setup", "", `## Draft notes [presence:template-only] ${SKIP}`, "", "## 2. Usage");
    const found = await run(source, doc("# Guide", "", "## 1. Setup", "", "## Draft notes", "", "## 2. Usage"));
    expect(found.rows).toEqual([numbered("MTL618", 9, "Draft notes", "no number (expected '2')"), numbered("MTL622", 11, "2. Usage", "number '2' follows '2', expected '3'")]);
    expect(found.codes.filter((code) => code === "MTL603")).toEqual(["MTL603"]);
    expect(found.templateWarnings).toEqual(["MTL015"]);
    expect(found.templateErrors).toEqual([]);
  });
});

describe("a suppressed finding still moves the reference (spec 2.15, 4.4)", () => {
  it("`disable-line MTL618` on an unnumbered heading removes only that finding: the follow-on sequence finding on the next heading stays", async () => {
    const source = template(NUMBERING, "# Guide");
    const target = doc("# Guide", "", "## 1. A", "", "## B <!-- md-template-lint disable-line MTL618 -->", "", "## 2. C");
    const found = await run(source, target);
    expect(found.rows).toEqual([numbered("MTL622", 11, "2. C", "number '2' follows '2', expected '3'")]);
    expect(found.suppressed).toBe(1);
  });
});
