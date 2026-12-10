/**
 * Anchor lines (docs/spec.md 4.4 DIR5): every diagnostic `lintTarget` returns can be resolved
 * to its target anchor line through `anchorLineOf` (a side table, never a field of the
 * diagnostic): 1-based for a finding about one target line, null for a finding about the whole
 * file. Data for the reporters (offending-line display); nothing is printed from it here.
 */
import { describe, expect, it } from "vitest";
import { checkTemplate, checkTarget, lintTarget } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { anchorLineOf, createEnv } from "../../../src/engine/rule.js";
import { anchorLineOf as exported } from "../../../src/index.js";

const registry = createRegistry();

const TEMPLATE = [
  "---",
  "# [filename:case:snake_case]",
  "title: Notes",
  "status: draft # [format:constant:draft]",
  "owner: x",
  "---",
  "",
  "# Notes",
  "",
  "## Overview [content:non-empty]",
  "",
  '## Details [pattern:"{text}"]',
  "",
  "## Draft [presence:template-only]",
  "",
  "## Context",
  "",
].join("\n");

/** code -> anchor line of each diagnostic, in output order. */
async function anchors(target: string, path = "notes.md"): Promise<[string, number | null][]> {
  const status = await checkTemplate(registry, TEMPLATE);
  if (status.status !== "ok") throw new Error("template is broken");
  const { diagnostics } = await lintTarget(registry, status.model, target, path, createEnv());
  return diagnostics.map((diagnostic) => [diagnostic.code, anchorLineOf(diagnostic)]);
}

describe("anchor lines of target diagnostics (spec 4.4 DIR5)", () => {
  it("field findings anchor on the target key line, an empty value too; a missing key has none", async () => {
    const target = ["---", "title:", "status: final", "---", "", "# Notes", ""].join("\n");
    expect(await anchors(target, "Bad-Name.md")).toEqual(
      expect.arrayContaining([
        ["MDTLE-N001", null],
        ["MDTLE-P001", 2],
        ["MDTLE-F001", 3],
        ["MDTLE-P001", null],
      ]),
    );
  });

  it("MDTLE-P002 anchors on the key line; a duplicate key on its last occurrence", async () => {
    const target = ["---", "title: Notes", "status: draft", "owner: a", "extra: 1", "extra: 2", "other: y", "---", "", "# Notes", "", "## Overview", "", "Text.", "", "## Context", ""].join("\n");
    const found = await anchors(target);
    expect(found.filter(([code]) => code === "MDTLE-P002")).toEqual([
      ["MDTLE-P002", 6],
      ["MDTLE-P002", 7],
    ]);
  });

  it("MDTLE-H001, MDTLE-H005 and MDTLE-H004 have none; MDTLE-H003 the first target heading with its level and text", async () => {
    // Levels match exactly (spec 2.6, change C10): a target without H2 gives MDTLE-H005 for the
    // required `{text}` pattern heading (spec 2.10 step 3c), while MDTLE-H003 needs an H2 `Draft`,
    // so the codes come from two targets.
    const head = ["---", "title: Notes", "status: draft", "owner: a", "---", ""];
    const noH2 = [...head, "# Notes", ""].join("\n");
    expect(await anchors(noH2)).toEqual([
      ["MDTLE-H001", null],
      ["MDTLE-H005", null],
      ["MDTLE-H001", null],
    ]);
    // Positional run (spec 2.10), level 2: both `## Draft` are set aside (step 1, MDTLE-H003 on the
    // first, line 11); the free sibling is `Context` (line 7). `Overview` looks at it: missing
    // (MDTLE-H001). `Details` (`{text}` pattern) takes it. `Context` has no sibling left: missing
    // (MDTLE-H001). `Details` (an H2) is then matched before `# Notes` (line 9) which precedes it
    // in the template: an order across levels, MDTLE-H004, listed after the heading findings.
    const target = [...head, "## Context", "", "# Notes", "", "## Draft", "", "## Draft", ""].join("\n");
    expect(await anchors(target)).toEqual([
      ["MDTLE-H001", null],
      ["MDTLE-H003", 11],
      ["MDTLE-H001", null],
      ["MDTLE-H004", null],
    ]);
  });

  it("MDTLE-C001 to MDTLE-C003 anchor on the first target heading of the checked section", async () => {
    const target = ["---", "title: Notes", "status: draft", "owner: a", "---", "", "# Notes", "", "## Overview", "", "## Details", "", "## Context", "", "## Overview", "", "Text.", ""].join("\n");
    // The run takes line 9 (`Overview`, empty body), 11 (`Details`), 13 (`Context`); the second
    // `## Overview` (line 15, with text) is in the tail: not the match, so line 9 is checked.
    // The tail heading is the warning MDTLE-H106, anchored on it (docs/grammar.md "Extra", DIR5).
    expect(await anchors(target)).toEqual([
      ["MDTLE-C001", 9],
      ["MDTLE-H106", 15],
    ]);
  });

  it("directive warnings anchor on their directive line", async () => {
    const target = [
      "---",
      "title: Notes",
      "status: draft # md-template-lint disable-line MTL2O1",
      "owner: a",
      "---",
      "",
      "# Notes",
      "",
      "## Overview",
      "",
      "Text.",
      "",
      "## Details",
      "",
      "## Context",
      "<!-- md-template-lint end disable MDTLE-P002 -->",
      "",
    ].join("\n");
    expect(await anchors(target)).toEqual([
      ["MDTLE-S201", 3],
      ["MDTLE-S203", 16],
    ]);
  });

  it("a target parse failure has no anchor", async () => {
    expect(await anchors("no frontmatter\n")).toEqual([["MDTLE-S001", null]]);
  });

  it("the anchor is not a field of the diagnostic, and checkTarget keeps it", async () => {
    const status = await checkTemplate(registry, TEMPLATE);
    if (status.status !== "ok") throw new Error("template is broken");
    const target = "---\ntitle: Notes\nstatus: draft\nowner: a\nextra: x\n---\n\n# Notes\n";
    const found = await checkTarget(registry, status.model, target, "notes.md", createEnv());
    const extra = found.find((diagnostic) => diagnostic.code === "MDTLE-P002");
    expect(extra).toEqual({
      code: "MDTLE-P002",
      severity: "warning",
      message: "Unknown key 'extra' not present in template",
      position: null,
    });
    expect(extra === undefined ? null : exported(extra)).toBe(5);
    // A diagnostic the pipeline did not return has none.
    expect(anchorLineOf({ code: "MDTLE-P002", severity: "warning", message: "", position: null })).toBe(null);
  });

  it("template diagnostics have none", async () => {
    const status = await checkTemplate(registry, "---\ntitle: x # [optionl]\n---\n");
    if (status.status !== "ok") throw new Error("template is broken");
    expect(status.warnings.map(anchorLineOf)).toEqual([null]);
  });
});
