/**
 * Cross-tag integration (docs/spec.md 4.1, 8.4): one many-tag template (field
 * presence, format, count, range, type, enum, order, scheme, io and filename
 * tags; heading presence tags; content tags) run through `checkTemplate` and
 * `checkTarget` with the real registry and an in-memory env (no network). Each
 * case asserts the FULL ordered diagnostic list, not one code. At least 1
 * passing case and 1 failing case, one fixture dir each.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { Diagnostic } from "../../src/engine/model.js";
import { checkTarget, checkTemplate } from "../../src/engine/pipeline.js";
import { createRegistry } from "../../src/engine/registry.js";
import { anchorLineOf, createEnv, createMemoryIo } from "../../src/engine/rule.js";

const registry = createRegistry();
const DIR = "tests/fixtures/integration";

/**
 * What a case expects of a diagnostic: nothing else is compared. A content
 * finding (`MDTLE-C`) also carries its target anchor line (spec 4.4 DIR5), so a
 * check of the wrong target section cannot hide behind a right message.
 */
interface Expected {
  readonly code: string;
  readonly severity: "error" | "warning";
  readonly message: string;
  readonly anchor?: number | null;
}

const error = (code: string, message: string): Expected => ({ code, severity: "error", message });
const contentError = (code: string, message: string, anchor: number): Expected => ({
  code,
  severity: "error",
  message,
  anchor,
});
const warning = (code: string, message: string): Expected => ({
  code,
  severity: "warning",
  message,
});

/** Spec 2.9: `milestones` is a list-of-date field without [format:elements:date]. */
const MILESTONES_NO_FORMAT = warning("MDTLE-S106", "Field 'milestones' (type=list-of-date): no [format:elements:date], default date formats apply");

/**
 * Case -> target path given to the engine, template warnings and the full
 * ordered target diagnostic list (errors first, then warnings, each in
 * emission order, spec 4.1 and 8.4).
 */
const CASES: readonly {
  readonly name: string;
  readonly targetPath: string;
  readonly templateWarnings: readonly Expected[];
  readonly expected: readonly Expected[];
}[] = [
  {
    name: "pass-release-notes",
    targetPath: "release-notes.md",
    templateWarnings: [MILESTONES_NO_FORMAT],
    expected: [],
  },
  {
    // One finding per tag family. Per field the steps run in spec order
    // (slug: value-filename before case; tags: count before elements;
    // homepage: scheme before io); unknown keys last; warnings after errors.
    name: "fail-frontmatter-rules",
    targetPath: "release-notes.md",
    templateWarnings: [MILESTONES_NO_FORMAT],
    expected: [
      error("MDTLE-N002", "Field 'slug': expected value to equal filename 'release-notes' ([value:filename]), got 'Release_Notes'"),
      error("MDTLE-F002", "Field 'slug': value 'Release_Notes' does not match required format [kebab-case]"),
      error("MDTLE-B002", "Field 'tags': list has 4 item(s), maximum is 3"),
      error("MDTLE-F003", "Field 'tags': list contains entries not matching [format:elements:kebab-case]: ['Alpha']"),
      error("MDTLE-B004", "Field 'rating': value 9 is above range:max 5"),
      error("MDTLE-B007", "Field 'milestones': dates are not in ascending order ('2026-06' comes before '2026-01') [order:ascending]"),
      error("MDTLE-F004", "Field 'homepage': URL scheme of 'ftp://example.org' is not allowed [format:scheme:https]"),
      warning("MDTLE-T107", "Field 'status' (type=enum): value 'published' is not one of the allowed options ['draft', 'accepted']"),
      warning("MDTLE-I005", "Field 'homepage': URL 'ftp://example.org' not reachable (not probed)"),
      warning("MDTLE-P002", "Unknown key 'extra' not present in template"),
    ],
  },
  {
    // File name first, then the field, then headings (template heading order), then
    // content in template SECTION order across codes (Changes MDTLE-C201, Overview MDTLE-C001).
    // Positional run (spec 2.6, 2.10, ADR 0012), level 2: `## Authoring checklist` is set
    // aside (MDTLE-H003), the free siblings are Steps (13), Overview (20), Changes (24).
    // `## Changes [pattern:"{text}"]` (a required placeholder position, spec 2.10 step 3c) takes
    // the next sibling, `## Steps` (line 13), and its content is checked there (MDTLE-C201, anchor
    // line 13; a pattern heading's label is the target text plus the pattern, spec 2.6).
    // `## Overview` takes line 20 (MDTLE-C001). Template `## Steps` then looks at `## Changes`
    // (line 24): missing (MDTLE-H001), so its list and max-lines tags are not checked. `## Summary`
    // looks at the same sibling: missing (MDTLE-H001). The H2 order is a run: no MDTLE-H004. Line 24
    // `## Changes` is left after the last position: the tail, one MDTLE-H106 warning (spec 2.6).
    name: "fail-filename-headings-content",
    targetPath: "Release_Notes.md",
    templateWarnings: [warning("MDTLE-S100", "Field 'reviewer': unknown tag [nope:y]"), MILESTONES_NO_FORMAT],
    expected: [
      error("MDTLE-N001", "Filename 'Release_Notes' does not match required case [filename:case:kebab-case]"),
      error("MDTLE-N002", "Field 'slug': expected value to equal filename 'Release_Notes' ([value:filename]), got 'release-notes'"),
      error("MDTLE-H001", "Heading: Missing required heading: 'Steps'"),
      error("MDTLE-H001", "Heading: Missing required heading: 'Summary'"),
      error("MDTLE-H003", "Heading: Heading 'Authoring checklist' is marked [presence:template-only] and must not appear in the linted file"),
      contentError("MDTLE-C201", `Section 'Steps' (pattern "{text}"): [content:table] no markdown table row found`, 13),
      contentError("MDTLE-C001", "Section 'Overview': [content:non-empty] section body is empty", 20),
      warning("MDTLE-H106", "Heading: 1 extra heading(s) at level H2 after the template headings: ['Changes']"),
    ],
  },
  {
    // `## Steps` is present in its place (the third sibling after Changes and Overview), so its
    // content tags are checked end to end (spec 2.6 "Content tags", 2.10 step 3b): the body
    // (lines 24 to 28) has no list item (MDTLE-C301) and 4 non-blank lines against max 3 (MDTLE-C003),
    // both anchored on the heading line 23, in code order inside the one section. The
    // template-only `## Authoring checklist` is absent: silent.
    name: "fail-steps-present-list-and-max-lines",
    targetPath: "release-notes.md",
    templateWarnings: [MILESTONES_NO_FORMAT],
    expected: [contentError("MDTLE-C301", "Section 'Steps': [content:list] no markdown list item found", 23), contentError("MDTLE-C003", "Section 'Steps': [content:max-lines:3] 4 non-blank line(s)", 23)],
  },
];

const read = (path: string): string => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)), "utf8");

/** Every directory and file under DIR, at any depth, as sorted `/`-separated relative paths. */
function listTree(): { dirs: string[]; files: string[] } {
  const root = fileURLToPath(new URL(`../../${DIR}`, import.meta.url));
  const dirs: string[] = [];
  const files: string[] = [];
  for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
    const path = relative(root, join(entry.parentPath, entry.name)).replaceAll("\\", "/");
    (entry.isDirectory() ? dirs : files).push(path);
  }
  return { dirs: dirs.sort(), files: files.sort() };
}

const summary = (diagnostics: readonly Diagnostic[]): Expected[] =>
  diagnostics.map((diagnostic) => {
    const { code, severity, message } = diagnostic;
    if (!code.startsWith("MDTLE-C")) return { code, severity, message };
    return { code, severity, message, anchor: anchorLineOf(diagnostic) };
  });

/** In-memory env: only the https homepage of the fixtures is reachable. */
const env = createEnv({
  io: createMemoryIo([], new Map([["https://example.org", { reachable: true }]])),
});

describe("rule set: many-tag template, real registry, in-memory io", () => {
  it("has at least 1 pass- case and at least 1 fail- case, one fixture dir each", () => {
    const passing = CASES.filter((testCase) => testCase.name.startsWith("pass-"));
    const failing = CASES.filter((testCase) => testCase.name.startsWith("fail-"));
    expect(passing.length).toBeGreaterThanOrEqual(1);
    expect(failing.length).toBeGreaterThanOrEqual(1);
    expect(passing.length + failing.length).toBe(CASES.length);
    expect(CASES.filter((testCase) => testCase.expected.length === 0)).toEqual(passing);
    // Orphan detection: no directory at any depth besides the cases, and each holds only the pair.
    const names = CASES.map((testCase) => testCase.name).sort();
    const tree = listTree();
    expect(tree.dirs).toEqual(names);
    expect(tree.files).toEqual(names.flatMap((name) => [`${name}/target.md`, `${name}/template.md`]).sort());
  });

  for (const testCase of CASES) {
    it(`${testCase.name}: ${DIR}/${testCase.name}`, async () => {
      const fixture = `${DIR}/${testCase.name}`;
      const status = await checkTemplate(registry, read(`${fixture}/template.md`));
      if (status.status !== "ok") throw new Error(`${fixture}: template is broken`);
      expect(summary(status.warnings)).toEqual(testCase.templateWarnings);
      const found = await checkTarget(registry, status.model, read(`${fixture}/target.md`), testCase.targetPath, env);
      expect(summary(found)).toEqual(testCase.expected);
    });
  }
});
