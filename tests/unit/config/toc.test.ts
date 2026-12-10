/**
 * The `toc:` block of the config (docs/spec.md 2.14 "TOC settings", 6.3, 6.6): defaults, each key
 * with its valid values, every invalid value as a config error with the code (MDTLE-E003 unknown key,
 * MDTLE-E004 bad type or value) and the message of the spec, and the rule that `.vscode/settings.json`
 * is never read. Fixtures: tests/fixtures/config/toc-<case>/ (group prefix `toc-`). Expected
 * values are written from the spec, not from the code.
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { loadConfig } from "../../../src/config/load.js";
import type { TocSettings } from "../../../src/engine/toc.js";
import { SLUGIFY_MODES } from "../../../src/engine/toc-slug.js";
import { expectSplit, fixturePath } from "../../helpers/fixtures.js";

const GROUP = "toc-";
const HOME = "/home/test";
const FILE = "md-template-lint.yml";

const DEFAULTS: TocSettings = { levels: { start: 2, end: 4 }, slugifyMode: "github", marker: "-", indentSize: 2, orderedList: false };

interface Expected {
  readonly code: "MDTLE-E003" | "MDTLE-E004";
  readonly line?: number;
  readonly key: string;
  readonly message: string;
  /** `message` is a prefix (the part of the message that names the actual value type). */
  readonly prefix?: boolean;
}

type Case = { readonly name: `pass-${string}`; readonly toc: TocSettings } | { readonly name: `fail-${string}`; readonly errors: readonly Expected[] };

const levelsError = (text: string): string => `toc.levels: expected a range 'A..B' with 1 <= A <= B <= 6, got ${text}`;
const MARKER = "toc.marker: expected one of -, *, +, got";
const MODE = "toc.slugifyMode: expected one of github, azureDevops, bitbucket-cloud, gitea, gitlab, vscode, got";
const INDENT = "toc.indentSize: expected an integer from 1 to 8";
const ORDERED = "toc.orderedList: expected a boolean";

const mode = (slugifyMode: TocSettings["slugifyMode"]): TocSettings => ({ ...DEFAULTS, slugifyMode });

/** At least 1 passing and 1 failing case; one fixture directory per case. */
const CASES: readonly Case[] = [
  { name: "pass-no-block", toc: DEFAULTS },
  { name: "pass-empty-block", toc: DEFAULTS },
  { name: "pass-full-block", toc: { levels: { start: 3, end: 5 }, slugifyMode: "gitlab", marker: "*", indentSize: 4, orderedList: true } },
  { name: "pass-ordered-default-indent", toc: { ...DEFAULTS, orderedList: true, indentSize: 3 } },
  { name: "pass-ordered-explicit-indent", toc: { ...DEFAULTS, orderedList: true, indentSize: 2 } },
  { name: "pass-marker-plus", toc: { ...DEFAULTS, marker: "+" } },
  { name: "pass-marker-star", toc: { ...DEFAULTS, marker: "*" } },
  { name: "pass-levels-widest", toc: { ...DEFAULTS, levels: { start: 1, end: 6 }, indentSize: 1 } },
  { name: "pass-levels-single", toc: { ...DEFAULTS, levels: { start: 6, end: 6 }, indentSize: 8 } },
  { name: "pass-mode-github", toc: mode("github") },
  { name: "pass-mode-azure-devops", toc: mode("azureDevops") },
  { name: "pass-mode-bitbucket-cloud", toc: mode("bitbucket-cloud") },
  { name: "pass-mode-gitea", toc: mode("gitea") },
  { name: "pass-mode-gitlab", toc: mode("gitlab") },
  { name: "pass-mode-vscode", toc: mode("vscode") },
  { name: "fail-unknown-key", errors: [{ code: "MDTLE-E003", line: 2, key: "toc.leveles", message: "toc.leveles: unknown key 'leveles'" }] },
  { name: "fail-not-mapping-list", errors: [{ code: "MDTLE-E004", line: 1, key: "toc", message: "toc: expected a mapping, got list" }] },
  { name: "fail-not-mapping-string", errors: [{ code: "MDTLE-E004", line: 1, key: "toc", message: "toc: expected a mapping, got string" }] },
  { name: "fail-not-mapping-null", errors: [{ code: "MDTLE-E004", line: 1, key: "toc", message: "toc: expected a mapping, got null" }] },
  { name: "fail-levels-reversed", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'5..2'") }] },
  { name: "fail-levels-zero", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'0..4'") }] },
  { name: "fail-levels-seven", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'2..7'") }] },
  { name: "fail-levels-dash", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'2-4'") }] },
  { name: "fail-levels-open-end", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'2..'") }] },
  { name: "fail-levels-two-digits", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'1..12'") }] },
  { name: "fail-levels-number", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError(""), prefix: true }] },
  { name: "fail-marker-hash", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.marker", message: `${MARKER} '#'` }] },
  { name: "fail-marker-word", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.marker", message: `${MARKER} 'dash'` }] },
  { name: "fail-marker-number", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.marker", message: MARKER, prefix: true }] },
  { name: "fail-mode-zola", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.slugifyMode", message: `${MODE} 'zola'` }] },
  { name: "fail-mode-case", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.slugifyMode", message: `${MODE} 'GitHub'` }] },
  { name: "fail-mode-number", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.slugifyMode", message: MODE, prefix: true }] },
  { name: "fail-indent-zero", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.indentSize", message: INDENT }] },
  { name: "fail-indent-nine", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.indentSize", message: INDENT }] },
  { name: "fail-indent-fractional", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.indentSize", message: INDENT }] },
  { name: "fail-indent-string", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.indentSize", message: INDENT }] },
  { name: "fail-ordered-string", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.orderedList", message: ORDERED }] },
  { name: "fail-ordered-number", errors: [{ code: "MDTLE-E004", line: 2, key: "toc.orderedList", message: ORDERED }] },
  {
    // Every error of the block is reported (no stop at the first); the order is not part of the contract.
    name: "fail-several-errors",
    errors: [
      { code: "MDTLE-E004", line: 2, key: "toc.levels", message: levelsError("'5..2'") },
      { code: "MDTLE-E004", line: 3, key: "toc.marker", message: `${MARKER} '#'` },
      { code: "MDTLE-E003", line: 4, key: "toc.leveles", message: "toc.leveles: unknown key 'leveles'" },
      { code: "MDTLE-E004", line: 5, key: "toc.orderedList", message: ORDERED },
    ],
  },
  {
    // A bad `toc:` block does not hide the other errors of the file.
    name: "fail-with-pair-error",
    errors: [
      { code: "MDTLE-E004", line: 2, key: "toc.marker", message: `${MARKER} '#'` },
      { code: "MDTLE-E004", key: "pairs[0].include", message: "pairs[0].include: required key is missing" },
    ],
  },
];

const load = (name: string) => loadConfig({ cwd: fixturePath("config", `${GROUP}${name}`), configPath: FILE, home: HOME });

describe("toc config: layout", () => {
  it("has at least 1 pass- case, at least 1 fail- case, one directory each", () => {
    expectSplit("config", GROUP, CASES);
  });

  it("every slug mode of the spec has a pass- case", () => {
    const covered = CASES.flatMap((testCase) => ("toc" in testCase ? [testCase.toc.slugifyMode] : []));
    for (const slugifyMode of SLUGIFY_MODES) expect(covered).toContain(slugifyMode);
  });
});

describe("toc config: valid blocks, defaults filled (spec 2.14 settings table)", () => {
  for (const testCase of CASES) {
    if (!("toc" in testCase)) continue;
    it(`${testCase.name}: ${JSON.stringify(testCase.toc)}`, async () => {
      const result = await load(testCase.name);
      if (!result.ok) throw new Error(`${testCase.name}: ${JSON.stringify(result.errors)}`);
      expect(result.config.toc).toEqual(testCase.toc);
    });
  }
});

describe("toc config: errors name file, line and key (spec 2.14, 6.6)", () => {
  for (const testCase of CASES) {
    if (!("errors" in testCase)) continue;
    it(`${testCase.name}: ${testCase.errors.map((error) => error.code).join(", ")}`, async () => {
      const result = await load(testCase.name);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.errors).toHaveLength(testCase.errors.length);
      const byKey = (left: { readonly key?: string }, right: { readonly key?: string }) => (left.key ?? "").localeCompare(right.key ?? "");
      const actual = [...result.errors].sort(byKey);
      const expected = [...testCase.errors].sort(byKey);
      expected.forEach((want, index) => {
        const error = actual[index];
        expect(error?.code).toBe(want.code);
        expect(error?.severity).toBe("error");
        expect(error?.file).toBe(FILE);
        expect(error?.key).toBe(want.key);
        if (want.line !== undefined) expect(error?.line).toBe(want.line);
        if (want.prefix === true) expect(error?.message.startsWith(want.message)).toBe(true);
        else expect(error?.message).toBe(want.message);
      });
    });
  }

  it("the message of the unknown mode lists the six modes and names `zola` as the offender", async () => {
    const result = await load("fail-mode-zola");
    if (result.ok) throw new Error("expected errors");
    expect(result.errors[0]?.message).toBe("toc.slugifyMode: expected one of github, azureDevops, bitbucket-cloud, gitea, gitlab, vscode, got 'zola'");
  });
});

describe("toc config: `.vscode/settings.json` is never read (spec 2.14)", () => {
  const VSCODE = JSON.stringify({
    "markdown.extension.toc.levels": "1..6",
    "markdown.extension.toc.slugifyMode": "gitlab",
    "markdown.extension.toc.orderedList": true,
    "markdown.extension.toc.unorderedList.marker": "*",
    "markdown.extension.list.indentationSize": "inherit",
  });
  const PAIRS = ["pairs:", "  - template: a.md", '    include: "*.md"', ""];
  let dir = "";

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "mtl-config-toc-"));
    mkdirSync(join(dir, "plain", ".vscode"), { recursive: true });
    mkdirSync(join(dir, "set", ".vscode"), { recursive: true });
    mkdirSync(join(dir, "broken", ".vscode"), { recursive: true });
    writeFileSync(join(dir, "plain", FILE), PAIRS.join("\n"));
    writeFileSync(join(dir, "plain", ".vscode", "settings.json"), VSCODE);
    writeFileSync(join(dir, "set", FILE), ["toc:", '  levels: "3..3"', ...PAIRS].join("\n"));
    writeFileSync(join(dir, "set", ".vscode", "settings.json"), VSCODE);
    writeFileSync(join(dir, "broken", FILE), PAIRS.join("\n"));
    writeFileSync(join(dir, "broken", ".vscode", "settings.json"), "{ this is not json");
  });

  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  const loadIn = (name: string) => loadConfig({ cwd: join(dir, name), configPath: FILE, home: HOME, boundary: join(dir, name) });

  it("a project with `markdown.extension.toc.*` settings and no `toc:` block gets the defaults", async () => {
    const result = await loadIn("plain");
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    expect(result.config.toc).toEqual(DEFAULTS);
  });

  it("the `toc:` block alone decides: `levels` is 3..3, every other key is a default", async () => {
    const result = await loadIn("set");
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    expect(result.config.toc).toEqual({ ...DEFAULTS, levels: { start: 3, end: 3 } });
  });

  it("an unreadable `.vscode/settings.json` is not even opened: no error", async () => {
    const result = await loadIn("broken");
    expect(result.ok).toBe(true);
  });
});
