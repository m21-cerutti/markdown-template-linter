/**
 * Characterization of `lintTarget` on large synthetic documents (A4 of the perf plan, tmp/PLAN_perf-bench.md).
 * The expected values were produced by the code at the time of writing and are NOT derived from the
 * spec: they pin the diagnostics (code, severity, message, position, heading, anchor line), their
 * ORDER and the suppressed count, so a later performance change must not move any of them. Rule
 * semantics are tested elsewhere (tests/target/heading/, tests/unit/engine/heading-run.test.ts).
 *
 * - L1: a 600-heading, 6-level template against five generated targets, from a conforming one to a
 *   very faulty one (tests/helpers/large-docs.ts `bookTemplate`, `bookTarget`).
 * - L2: a small template against a 5308-heading target of 250 repeated parts (`wideTemplate`, `wideTarget`).
 * - O1: the MTL-H0101 findings of L2 alone, plus a small repeat-parent case written out in full.
 *
 * Each large output is pinned by count, code sequence, head and tail rows, and a digest of every row
 * (tests/helpers/characterize.ts); the sequence makes a reorder readable, the digest makes it certain.
 */
import { beforeAll, describe, expect, it } from "vitest";
import { loadDocument } from "../../../src/engine/load.js";
import type { Diagnostic, DocumentModel } from "../../../src/engine/model.js";
import { checkTemplate, lintTarget, type TargetResult } from "../../../src/engine/pipeline.js";
import { createRegistry } from "../../../src/engine/registry.js";
import { anchorLineOf, createEnv } from "../../../src/engine/rule.js";
import { digestOf, pinOf, rowOf, type DiagnosticPin } from "../../helpers/characterize.js";
import { bookTarget, bookTemplate, wideTarget, wideTemplate } from "../../helpers/large-docs.js";

const registry = createRegistry();

async function templateOf(text: string): Promise<DocumentModel> {
  const status = await checkTemplate(registry, text);
  if (status.status !== "ok") throw new Error("template is broken");
  return status.model;
}

const lint = (template: DocumentModel, text: string): Promise<TargetResult> => lintTarget(registry, template, text, "doc.md", createEnv());

/** Errors come before warnings, each group in emission order (spec 4.1). */
const errorsFirst = (diagnostics: readonly Diagnostic[]): boolean => {
  const firstWarning = diagnostics.findIndex((diagnostic) => diagnostic.severity === "warning");
  return firstWarning < 0 || diagnostics.slice(firstWarning).every((diagnostic) => diagnostic.severity === "warning");
};

/** Fault levels 0 to 4 of `bookTarget`, seed 1 (inline rows hold the first 140 characters of a message). */
const BOOK_PINS: readonly DiagnosticPin[] = [
  { count: 0, suppressed: 0, sequence: "", head: [], tail: [], digest: "4f53cda18c2baa0c0354bb5f9a3ecbe5" },
  {
    count: 3,
    suppressed: 0,
    sequence: "MTL-F0006 MTL-H0100 MTL-C0001",
    head: [
      ["MTL-F0006", "error", "Field 'version': value 'x' is not a semantic version [format:semver]", null, null, 4],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 41': missing required heading 'Intro' (H3)", null, "Intro", 615],
      ["MTL-C0001", "error", "Section 'Chapter 33 > Wrap-up': [content:non-empty] section body is empty", null, "Wrap-up", 502],
    ],
    tail: [
      ["MTL-H0100", "error", "Heading: Section 'Chapter 41': missing required heading 'Intro' (H3)", null, "Intro", 615],
      ["MTL-C0001", "error", "Section 'Chapter 33 > Wrap-up': [content:non-empty] section body is empty", null, "Wrap-up", 502],
    ],
    digest: "2da3b2b26527d95af69a032f07a77444",
  },
  {
    count: 23,
    suppressed: 2,
    sequence: "MTL-H0006 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0006x2 MTL-H0007 MTL-H0009 MTL-H0008 MTL-H0100 MTL-H0006 MTL-H0009 MTL-H0100 MTL-H0006 MTL-H0009 MTL-H0102 MTL-H0008 MTL-H0102 MTL-H0100 MTL-H0008 MTL-H0104 MTL-H0006 MTL-H0100",
    head: [
      ["MTL-H0006", "error", "Heading: Section 'Chapter 2': heading 'Owner 12' does not match [pattern:\"Owner {text}\"] at {text}", null, "Owner 12", 57],
      ["MTL-H0104", "error", "Heading: Section 'Chapter 3': 1 heading(s) match [pattern:\"v{semver}\"] after the end of its run [repeat-rules:same-level]: ['v9.9.9']", null, "v9.9.9", 72],
      ["MTL-H0006", "error", "Heading: Section 'Chapter 3': heading 'Stray' does not match [pattern:\"Owner {text}\"] at 'Owner '", null, "Stray", 71],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 3': missing required heading 'Wrap-up' (H3)", null, "Wrap-up", 60],
    ],
    tail: [
      ["MTL-H0006", "error", "Heading: Section 'Chapter 47': heading 'Stray' does not match [pattern:\"Owner {text}\"] at 'Owner '", null, "Stray", 737],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 47': missing required heading 'Wrap-up' (H3)", null, "Wrap-up", 722],
    ],
    digest: "da628ba17825719b329fb93892d25efc",
  },
  {
    count: 34,
    suppressed: 10,
    sequence: "MTL-H0102 MTL-H0100x3 MTL-H0007 MTL-H0104 MTL-H0100 MTL-H0007 MTL-H0100 MTL-H0008 MTL-H0007 MTL-H0100x3 MTL-H0102x2 MTL-H0100x3 MTL-H0007 MTL-H0104x2 MTL-H0100x2 MTL-H0102 MTL-C0001x5 MTL-P0002 MTL-H0106x3",
    head: [
      ["MTL-H0102", "error", "Heading: Section 'Wrap-up': heading 'Footnote' at level H4 is not in the template [content:subheadings:disallow]", null, "Footnote", 65],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 9': missing required heading 'Intro' (H3)", null, "Intro", 149],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 10': missing required heading 'Intro' (H3)", null, "Intro", 161],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 19': missing required heading 'Intro' (H3)", null, "Intro", 278],
    ],
    tail: [
      ["MTL-H0106", "warning", "Heading: Section 'Chapter 48': 1 extra heading(s) at level H3 after the template headings: ['Owner Sam']", null, "Owner Sam", 707],
      ["MTL-H0106", "warning", "Heading: Section 'Chapter 49': 2 extra heading(s) at level H3 after the template headings: ['Extra', 'Wrap-up']", null, "Extra", 724],
    ],
    digest: "cac9738bbcf9ced79e6acc8cfe83d0b8",
  },
  {
    count: 136,
    suppressed: 0,
    sequence:
      "MTL-P0001 MTL-H0100 MTL-H0006 MTL-H0008 MTL-H0006x2 MTL-H0007 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104x2 MTL-H0006 MTL-H0100 MTL-H0003 MTL-H0100 MTL-H0006 MTL-H0104 MTL-H0006 MTL-H0100x3 MTL-H0006 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0009 MTL-H0100x2 MTL-H0006 MTL-H0007 MTL-H0104x2 MTL-H0006 MTL-H0100x3 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100x2 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0008 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0104 MTL-H0006 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0006 MTL-H0100x2 MTL-H0008 MTL-H0100 MTL-H0104 MTL-H0006 MTL-H0100x2 MTL-H0102 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100x2 MTL-H0003 MTL-H0102 MTL-H0100 MTL-H0006 MTL-H0007 MTL-H0104x2 MTL-H0006 MTL-H0100x2 MTL-H0104 MTL-H0006 MTL-H0100x2 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100x2 MTL-H0006 MTL-H0007 MTL-H0104 MTL-H0006 MTL-H0100x4 MTL-H0004 MTL-C0001x2 MTL-H0106x20",
    head: [
      ["MTL-P0001", "error", "Field 'title': required but empty or missing", null, null, 2],
      ["MTL-H0100", "error", "Heading: Section 'Chapter 0': missing required heading 'Intro' (H3)", null, "Intro", 10],
      ["MTL-H0006", "error", "Heading: Section 'Chapter 0': heading 'intro' does not match [pattern:\"Step {digits}\"] at 'Step '", null, "intro", 12],
      ["MTL-H0008", "error", "Heading: Section 'Chapter 1': 3 heading(s) match [pattern:\"v{semver}\"], maximum is 2", null, "Release", 39],
    ],
    tail: [
      ["MTL-H0106", "warning", "Heading: Section 'Chapter 49': 2 extra heading(s) at level H3 after the template headings: ['Extra', 'Wrap-up']", null, "Extra", 760],
      ["MTL-H0106", "warning", "Heading: 1 extra heading(s) at level H2 after the template headings: ['Colophon']", null, "Colophon", 800],
    ],
    digest: "048332ad8015d9c63cef6b6e954ce2bc",
  },
];

const WIDE_PIN: DiagnosticPin = {
  count: 102,
  suppressed: 0,
  sequence: "MTL-H0101 MTL-H0009 MTL-H0101x6 MTL-H0100x14 MTL-H0006x9 MTL-H0009x8 MTL-H0104x13 MTL-H0006x27 MTL-H0104 MTL-H0106x22",
  head: [
    ["MTL-H0101", "error", "Heading: Section 'Guide': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Delta'] vs target order ['Alpha', 'B...", null, "Guide", 6],
    ["MTL-H0009", "error", "Heading: heading 'Part 7' is not in ascending order after 'Part 119', 1 pair(s) out of order [order:first:number:ascending]", null, "Part 7", 2737],
    ["MTL-H0101", "error", "Heading: Section 'Part 29': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Item', 'Owner'] vs target order ['...", null, "Part 29", 746],
    ["MTL-H0101", "error", "Heading: Section 'Part 50': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Item', 'Owner'] vs target order ['...", null, "Part 50", 1218],
  ],
  tail: [
    ["MTL-H0106", "warning", "Heading: Section 'Part 243': 1 extra heading(s) at level H3 after the template headings: ['Owner Kim']", null, "Owner Kim", 5471],
    ["MTL-H0106", "warning", "Heading: 1 extra heading(s) at level H2 after the template headings: ['Release']", null, "Release", 5621],
  ],
  digest: "1d5684a82dd53e30693e181ff50f8a52",
};

describe("L1: lintTarget on a 600-heading template and five generated targets", () => {
  let template: DocumentModel;
  beforeAll(async () => {
    template = await templateOf(bookTemplate());
  });

  it("the template has 600 sections over six levels", () => {
    expect(template.sections).toHaveLength(600);
    expect(new Set(template.sections.map((section) => section.level))).toEqual(new Set([1, 2, 3, 4, 5, 6]));
  });

  it.each([0, 1, 2, 3, 4])(
    "target of fault level %i: same diagnostics, same order, same suppressed count",
    async (level) => {
      const result = await lint(template, bookTarget(level, 1));
      expect(pinOf(result.diagnostics, result.suppressed)).toEqual(BOOK_PINS[level]);
      expect(errorsFirst(result.diagnostics)).toBe(true);
    },
    30_000,
  );

  it("the conforming target gives no diagnostic; a faulty one is reproducible (same text, same output)", async () => {
    expect(bookTarget(3, 1)).toBe(bookTarget(3, 1));
    expect(bookTarget(3, 1)).not.toBe(bookTarget(3, 2));
    const first = await lint(template, bookTarget(3, 1));
    const second = await lint(template, bookTarget(3, 1));
    expect(second.diagnostics.map(rowOf)).toEqual(first.diagnostics.map(rowOf));
  }, 30_000);

  it("directives remove only what they cover: disable-file MTL-H0106 and MTL-H0006 keep nothing of those codes", async () => {
    const two = await lint(template, bookTarget(2, 1));
    expect(two.diagnostics.some((diagnostic) => diagnostic.code === "MTL-H0106")).toBe(false);
    expect(two.suppressed).toBe(2);
    const three = await lint(template, bookTarget(3, 1));
    expect(three.diagnostics.some((diagnostic) => diagnostic.code === "MTL-H0006")).toBe(false);
    expect(three.suppressed).toBe(10);
  }, 30_000);
});

describe("L2: lintTarget on a 5308-heading target of 250 repeated parts", () => {
  let template: DocumentModel;
  let result: TargetResult;
  beforeAll(async () => {
    template = await templateOf(wideTemplate());
    result = await lint(template, wideTarget(250));
  }, 60_000);

  it("the target has 5308 sections", () => {
    const loaded = loadDocument(wideTarget(250));
    if (!loaded.ok) throw new Error("load failed");
    expect(loaded.model.sections).toHaveLength(5308);
  });

  it("same diagnostics, same order, nothing suppressed", () => {
    expect(pinOf(result.diagnostics, result.suppressed)).toEqual(WIDE_PIN);
    expect(errorsFirst(result.diagnostics)).toBe(true);
  });

  it("the 22 extra-heading warnings (MTL-H0106) come last, after every error", () => {
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes.slice(-22).every((code) => code === "MTL-H0106")).toBe(true);
    expect(result.diagnostics.slice(-22).every((diagnostic) => diagnostic.severity === "warning")).toBe(true);
  });
});

describe("O1: MTL-H0101 on the wide target", () => {
  let found: readonly Diagnostic[];
  beforeAll(async () => {
    const result = await lint(await templateOf(wideTemplate()), wideTarget(250));
    found = result.diagnostics.filter((diagnostic) => diagnostic.code === "MTL-H0101");
  }, 60_000);

  it("one finding per faulty parent: the guide, then the parts in file order, with the target parent as heading and anchor", () => {
    expect(found.map((diagnostic) => [diagnostic.heading, anchorLineOf(diagnostic)])).toEqual([
      ["Guide", 6],
      ["Part 29", 746],
      ["Part 50", 1218],
      ["Part 94", 2164],
      ["Part 96", 2211],
      ["Part 124", 2827],
      ["Part 225", 5072],
    ]);
  });

  it("the messages name the template children (never the invalid-pattern one) and the target headings in file order", () => {
    expect(found.map((diagnostic) => diagnostic.message.length)).toEqual([765, 324, 291, 324, 344, 345, 325]);
    expect(found[0]?.message.startsWith("Heading: Section 'Guide': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Delta'] vs target order ['Alpha', 'Beta', 'Prelude', 'Gamma', 'Delta', 'Log 1', 'Log 2', 'Log 3'")).toBe(
      true,
    );
    expect(found[0]?.message.endsWith("'Log 59', 'Log 60']")).toBe(true);
    for (const diagnostic of found.slice(1)) {
      expect(diagnostic.message).toContain("template order ['Prelude', 'Alpha', 'Beta', ");
      expect(diagnostic.message).toContain("'Item', 'Owner'] vs target order ['Alpha', 'Beta', 'Prelude', ");
      expect(diagnostic.message).not.toContain("Oops");
    }
    expect(found.map((diagnostic) => digestOf(rowOf(diagnostic)))).toEqual([
      "7ca95bf30f0401464e758ce952606439",
      "ade96215dffe139705e10a91defe942a",
      "4e3c3b373f70b084a146f875892091ad",
      "66306663e3ce766b6117880ae0fd5c22",
      "0da2b98080a58d62d2f8180db1a85999",
      "2547af0e72857acb13b8e7e238550214",
      "69dd3e828dcb2a9f236f7dbec3939fdd",
    ]);
  });
});

describe("O1: a repeat parent keeps one order result per instance (written out in full)", () => {
  const TEMPLATE = ["---", "title: x", "---", '## Release [pattern:"v{semver}"] [repeat-rules:same-level]', "#### Fix", "### Add", '### Bug [pattern:"{bogus}"]', ""].join("\n");
  // v1.0.0: `Add` before `Fix` (out of order). v0.9.0: in order. v0.8.0: out of order again.
  const TARGET = ["---", "title: x", "---", "## v1.0.0", "### Add", "#### Fix", "## v0.9.0", "#### Fix", "### Add", "## v0.8.0", "### Add", "#### Fix", ""].join("\n");

  it("reports v1.0.0 and v0.8.0, not v0.9.0; the invalid-pattern child is never listed", async () => {
    const result = await lint(await templateOf(TEMPLATE), TARGET);
    const found = result.diagnostics.filter((diagnostic) => diagnostic.code === "MTL-H0101");
    expect(found.map((diagnostic) => [diagnostic.message, diagnostic.heading, anchorLineOf(diagnostic)])).toEqual([
      ["Heading: Section 'v1.0.0': heading order mismatch: template order ['Fix', 'Add'] vs target order ['Add', 'Fix']", "v1.0.0", 4],
      ["Heading: Section 'v0.8.0': heading order mismatch: template order ['Fix', 'Add'] vs target order ['Add', 'Fix']", "v0.8.0", 10],
    ]);
  });
});
