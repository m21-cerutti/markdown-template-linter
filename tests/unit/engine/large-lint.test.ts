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
 * - O1: the MDTLE-H101 findings of L2 alone, plus a small repeat-parent case written out in full.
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
    sequence: "MDTLE-F006 MDTLE-H100 MDTLE-C001",
    head: [
      ["MDTLE-F006", "error", "Field 'version': value 'x' is not a semantic version [format:semver]", null, null, 4],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 41': missing required heading 'Intro' (H3)", null, "Intro", 615],
      ["MDTLE-C001", "error", "Section 'Chapter 33 > Wrap-up': [content:non-empty] section body is empty", null, "Wrap-up", 502],
    ],
    tail: [
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 41': missing required heading 'Intro' (H3)", null, "Intro", 615],
      ["MDTLE-C001", "error", "Section 'Chapter 33 > Wrap-up': [content:non-empty] section body is empty", null, "Wrap-up", 502],
    ],
    digest: "8e59da8a986ea461228f41d5f7912b47",
  },
  {
    count: 23,
    suppressed: 2,
    sequence:
      "MDTLE-H006 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H006x2 MDTLE-H007 MDTLE-H009 MDTLE-H008 MDTLE-H100 MDTLE-H006 MDTLE-H009 MDTLE-H100 MDTLE-H006 MDTLE-H009 MDTLE-H102 MDTLE-H008 MDTLE-H102 MDTLE-H100 MDTLE-H008 MDTLE-H104 MDTLE-H006 MDTLE-H100",
    head: [
      ["MDTLE-H006", "error", "Heading: Section 'Chapter 2': heading 'Owner 12' does not match [pattern:\"Owner {text}\"] at {text}", null, "Owner 12", 57],
      ["MDTLE-H104", "error", "Heading: Section 'Chapter 3': 1 heading(s) match [pattern:\"v{semver}\"] after the end of its run [repeat-rules:same-level]: ['v9.9.9']", null, "v9.9.9", 72],
      ["MDTLE-H006", "error", "Heading: Section 'Chapter 3': heading 'Stray' does not match [pattern:\"Owner {text}\"] at 'Owner '", null, "Stray", 71],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 3': missing required heading 'Wrap-up' (H3)", null, "Wrap-up", 60],
    ],
    tail: [
      ["MDTLE-H006", "error", "Heading: Section 'Chapter 47': heading 'Stray' does not match [pattern:\"Owner {text}\"] at 'Owner '", null, "Stray", 737],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 47': missing required heading 'Wrap-up' (H3)", null, "Wrap-up", 722],
    ],
    digest: "37992f8f31bc302a07ef1eb2720e68bc",
  },
  {
    count: 34,
    suppressed: 10,
    sequence: "MDTLE-H102 MDTLE-H100x3 MDTLE-H007 MDTLE-H104 MDTLE-H100 MDTLE-H007 MDTLE-H100 MDTLE-H008 MDTLE-H007 MDTLE-H100x3 MDTLE-H102x2 MDTLE-H100x3 MDTLE-H007 MDTLE-H104x2 MDTLE-H100x2 MDTLE-H102 MDTLE-C001x5 MDTLE-P002 MDTLE-H106x3",
    head: [
      ["MDTLE-H102", "error", "Heading: Section 'Wrap-up': heading 'Footnote' at level H4 is not in the template [content:subheadings:disallow]", null, "Footnote", 65],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 9': missing required heading 'Intro' (H3)", null, "Intro", 149],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 10': missing required heading 'Intro' (H3)", null, "Intro", 161],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 19': missing required heading 'Intro' (H3)", null, "Intro", 278],
    ],
    tail: [
      ["MDTLE-H106", "warning", "Heading: Section 'Chapter 48': 1 extra heading(s) at level H3 after the template headings: ['Owner Sam']", null, "Owner Sam", 707],
      ["MDTLE-H106", "warning", "Heading: Section 'Chapter 49': 2 extra heading(s) at level H3 after the template headings: ['Extra', 'Wrap-up']", null, "Extra", 724],
    ],
    digest: "35450cba72687f36450d4e8ce3978bc8",
  },
  {
    count: 136,
    suppressed: 0,
    sequence:
      "MDTLE-P001 MDTLE-H100 MDTLE-H006 MDTLE-H008 MDTLE-H006x2 MDTLE-H007 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104x2 MDTLE-H006 MDTLE-H100 MDTLE-H003 MDTLE-H100 MDTLE-H006 MDTLE-H104 MDTLE-H006 MDTLE-H100x3 MDTLE-H006 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H009 MDTLE-H100x2 MDTLE-H006 MDTLE-H007 MDTLE-H104x2 MDTLE-H006 MDTLE-H100x3 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100x2 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H008 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H104 MDTLE-H006 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H006 MDTLE-H100x2 MDTLE-H008 MDTLE-H100 MDTLE-H104 MDTLE-H006 MDTLE-H100x2 MDTLE-H102 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100x2 MDTLE-H003 MDTLE-H102 MDTLE-H100 MDTLE-H006 MDTLE-H007 MDTLE-H104x2 MDTLE-H006 MDTLE-H100x2 MDTLE-H104 MDTLE-H006 MDTLE-H100x2 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100x2 MDTLE-H006 MDTLE-H007 MDTLE-H104 MDTLE-H006 MDTLE-H100x4 MDTLE-H004 MDTLE-C001x2 MDTLE-H106x20",
    head: [
      ["MDTLE-P001", "error", "Field 'title': required but empty or missing", null, null, 2],
      ["MDTLE-H100", "error", "Heading: Section 'Chapter 0': missing required heading 'Intro' (H3)", null, "Intro", 10],
      ["MDTLE-H006", "error", "Heading: Section 'Chapter 0': heading 'intro' does not match [pattern:\"Step {digits}\"] at 'Step '", null, "intro", 12],
      ["MDTLE-H008", "error", "Heading: Section 'Chapter 1': 3 heading(s) match [pattern:\"v{semver}\"], maximum is 2", null, "Release", 39],
    ],
    tail: [
      ["MDTLE-H106", "warning", "Heading: Section 'Chapter 49': 2 extra heading(s) at level H3 after the template headings: ['Extra', 'Wrap-up']", null, "Extra", 760],
      ["MDTLE-H106", "warning", "Heading: 1 extra heading(s) at level H2 after the template headings: ['Colophon']", null, "Colophon", 800],
    ],
    digest: "8174b747c3eb30286d4079a88fe43790",
  },
];

const WIDE_PIN: DiagnosticPin = {
  count: 102,
  suppressed: 0,
  sequence: "MDTLE-H101 MDTLE-H009 MDTLE-H101x6 MDTLE-H100x14 MDTLE-H006x9 MDTLE-H009x8 MDTLE-H104x13 MDTLE-H006x27 MDTLE-H104 MDTLE-H106x22",
  head: [
    ["MDTLE-H101", "error", "Heading: Section 'Guide': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Delta'] vs target order ['Alpha', 'B...", null, "Guide", 6],
    ["MDTLE-H009", "error", "Heading: heading 'Part 7' is not in ascending order after 'Part 119', 1 pair(s) out of order [order:first:number:ascending]", null, "Part 7", 2737],
    ["MDTLE-H101", "error", "Heading: Section 'Part 29': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Item', 'Owner'] vs target order ['...", null, "Part 29", 746],
    ["MDTLE-H101", "error", "Heading: Section 'Part 50': heading order mismatch: template order ['Prelude', 'Alpha', 'Beta', 'Gamma', 'Item', 'Owner'] vs target order ['...", null, "Part 50", 1218],
  ],
  tail: [
    ["MDTLE-H106", "warning", "Heading: Section 'Part 243': 1 extra heading(s) at level H3 after the template headings: ['Owner Kim']", null, "Owner Kim", 5471],
    ["MDTLE-H106", "warning", "Heading: 1 extra heading(s) at level H2 after the template headings: ['Release']", null, "Release", 5621],
  ],
  digest: "2d920c6c814b9533472913265db3591d",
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

  it("directives remove only what they cover: disable-file MDTLE-H106 and MDTLE-H006 keep nothing of those codes", async () => {
    const two = await lint(template, bookTarget(2, 1));
    expect(two.diagnostics.some((diagnostic) => diagnostic.code === "MDTLE-H106")).toBe(false);
    expect(two.suppressed).toBe(2);
    const three = await lint(template, bookTarget(3, 1));
    expect(three.diagnostics.some((diagnostic) => diagnostic.code === "MDTLE-H006")).toBe(false);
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

  it("the 22 extra-heading warnings (MDTLE-H106) come last, after every error", () => {
    const codes = result.diagnostics.map((diagnostic) => diagnostic.code);
    expect(codes.slice(-22).every((code) => code === "MDTLE-H106")).toBe(true);
    expect(result.diagnostics.slice(-22).every((diagnostic) => diagnostic.severity === "warning")).toBe(true);
  });
});

describe("O1: MDTLE-H101 on the wide target", () => {
  let found: readonly Diagnostic[];
  beforeAll(async () => {
    const result = await lint(await templateOf(wideTemplate()), wideTarget(250));
    found = result.diagnostics.filter((diagnostic) => diagnostic.code === "MDTLE-H101");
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
      "b8561c1ceb49a4b7ae6024289ec68f77",
      "e83dc362ca7704f4408afedd29a39928",
      "09b67d1acb51e5fbe37b18e59a443f77",
      "e73e12be17406aac06ff0d8b1e91d3d9",
      "3a315a9f9999884f7a8ada38ab7fe987",
      "2b589efb5b3c592378938a46704a9ca3",
      "9c8f48149b2ee266f50ed4f6c40c65de",
    ]);
  });
});

describe("O1: a repeat parent keeps one order result per instance (written out in full)", () => {
  const TEMPLATE = ["---", "title: x", "---", '## Release [pattern:"v{semver}"] [repeat-rules:same-level]', "#### Fix", "### Add", '### Bug [pattern:"{bogus}"]', ""].join("\n");
  // v1.0.0: `Add` before `Fix` (out of order). v0.9.0: in order. v0.8.0: out of order again.
  const TARGET = ["---", "title: x", "---", "## v1.0.0", "### Add", "#### Fix", "## v0.9.0", "#### Fix", "### Add", "## v0.8.0", "### Add", "#### Fix", ""].join("\n");

  it("reports v1.0.0 and v0.8.0, not v0.9.0; the invalid-pattern child is never listed", async () => {
    const result = await lint(await templateOf(TEMPLATE), TARGET);
    const found = result.diagnostics.filter((diagnostic) => diagnostic.code === "MDTLE-H101");
    expect(found.map((diagnostic) => [diagnostic.message, diagnostic.heading, anchorLineOf(diagnostic)])).toEqual([
      ["Heading: Section 'v1.0.0': heading order mismatch: template order ['Fix', 'Add'] vs target order ['Add', 'Fix']", "v1.0.0", 4],
      ["Heading: Section 'v0.8.0': heading order mismatch: template order ['Fix', 'Add'] vs target order ['Add', 'Fix']", "v0.8.0", 10],
    ]);
  });
});
