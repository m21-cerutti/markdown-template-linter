/** Rule registry (A9): loads the nine category files and checks the contract. */
import { describe, expect, it } from "vitest";
import { codeNumber, createRegistry, RULE_FILES, rulesOf, RegistryError } from "../../../src/engine/registry.js";
import { CATEGORIES, defineRule, type AnyRule, type Category } from "../../../src/engine/rule.js";

const stub = (code: `MDTLE-${string}`, category: Category): AnyRule =>
  defineRule({
    code,
    name: "x",
    severity: "error",
    category,
    phase: "target",
    step: "content",
    check: () => [],
  });

const files = (overrides: Partial<Record<Category, readonly AnyRule[]>>) => ({
  ...Object.fromEntries(CATEGORIES.map((category) => [category, []])),
  ...overrides,
});

describe("rule registry", () => {
  it("loads one rule file per category, nine in total", () => {
    const registry = createRegistry();
    expect([...registry.byCategory.keys()]).toEqual([...CATEGORIES]);
    expect(Object.keys(RULE_FILES).sort()).toEqual([...CATEGORIES].sort());
    expect(registry.byCategory.get("syntax")?.map((rule) => rule.code)).toEqual([
      "MDTLE-S001",
      "MDTLE-S002",
      "MDTLE-S003",
      "MDTLE-S004",
      "MDTLE-S100",
      "MDTLE-S101",
      "MDTLE-S102",
      "MDTLE-S103",
      "MDTLE-S104",
      "MDTLE-S105",
      "MDTLE-S106",
      "MDTLE-S107",
      "MDTLE-S108",
      "MDTLE-S109",
      "MDTLE-S200",
      "MDTLE-S201",
      "MDTLE-S202",
      "MDTLE-S203",
      "MDTLE-S204",
      "MDTLE-S205",
      "MDTLE-S300",
      "MDTLE-S301",
      "MDTLE-S401",
      "MDTLE-S402",
    ]);
    expect(registry.byCode.get("MDTLE-S102")).toMatchObject({
      name: "malformed-tag",
      category: "syntax",
      severity: "warning",
      phase: "template",
    });
    // The first template-phase ERROR (spec 2.7, phase P7c).
    expect(registry.byCode.get("MDTLE-S107")).toMatchObject({
      name: "heading-pattern-duplicate",
      category: "syntax",
      severity: "error",
      phase: "template",
    });
    expect(rulesOf(registry, "parse").map((rule) => rule.code)).toEqual(["MDTLE-S001", "MDTLE-S002", "MDTLE-S003", "MDTLE-S004"]);
  });

  it("rejects a duplicate code, a wrong category, an out-of-range or bad code", () => {
    const make = (overrides: Partial<Record<Category, readonly AnyRule[]>>) => () => createRegistry(files(overrides) as Record<Category, readonly AnyRule[]>);
    expect(make({ format: [stub("MDTLE-F001", "format"), stub("MDTLE-F001", "format")] })).toThrow(/already used/);
    expect(make({ format: [stub("MDTLE-F001", "bounds")] })).toThrow(/does not match the file/);
    expect(make({ format: [stub("MDTLE-B001", "format")] })).toThrow(/outside the format range/);
    expect(make({ format: [stub("MDTLE-F30", "format")] })).toThrow(RegistryError);
  });

  it("requires a valid step for field and target rules, none for the others", () => {
    const make = (rule: unknown) => () => createRegistry(files({ format: [rule as AnyRule] }) as Record<Category, readonly AnyRule[]>);
    const base = { code: "MDTLE-F001", name: "x", severity: "error", category: "format" } as const;
    const check = () => [];
    expect(make({ ...base, phase: "field", step: "constant", check })).not.toThrow();
    expect(make({ ...base, phase: "field", check })).toThrow(/phase 'field' needs a step/);
    expect(make({ ...base, phase: "field", step: "headings", check })).toThrow(/needs a step/);
    expect(make({ ...base, phase: "target", step: "constant", check })).toThrow(/phase 'target' needs a step/);
    expect(make({ ...base, phase: "template", step: "constant", check })).toThrow(/takes no step/);
  });

  it("parses rule code numbers", () => {
    expect(codeNumber("MDTLE-S103")).toBe(103);
    expect(codeNumber("MTL1x3")).toBeNull();
    expect(codeNumber("XYZ013")).toBeNull();
  });
});
