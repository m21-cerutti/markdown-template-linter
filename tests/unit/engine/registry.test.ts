/** Rule registry (A9): loads the nine category files and checks the contract. */
import { describe, expect, it } from "vitest";
import { codeNumber, createRegistry, RULE_FILES, rulesOf, RegistryError } from "../../../src/engine/registry.js";
import { CATEGORIES, defineRule, type AnyRule, type Category } from "../../../src/engine/rule.js";

const stub = (code: `MTL-${string}`, category: Category): AnyRule =>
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
      "MTL-S0001",
      "MTL-S0002",
      "MTL-S0003",
      "MTL-S0004",
      "MTL-S0100",
      "MTL-S0101",
      "MTL-S0102",
      "MTL-S0103",
      "MTL-S0104",
      "MTL-S0105",
      "MTL-S0106",
      "MTL-S0107",
      "MTL-S0108",
      "MTL-S0109",
      "MTL-S0200",
      "MTL-S0201",
      "MTL-S0202",
      "MTL-S0203",
      "MTL-S0204",
      "MTL-S0205",
      "MTL-S0300",
      "MTL-S0301",
      "MTL-S0401",
      "MTL-S0402",
    ]);
    expect(registry.byCode.get("MTL-S0102")).toMatchObject({
      name: "malformed-tag",
      category: "syntax",
      severity: "warning",
      phase: "template",
    });
    // The first template-phase ERROR (spec 2.7, phase P7c).
    expect(registry.byCode.get("MTL-S0107")).toMatchObject({
      name: "heading-pattern-duplicate",
      category: "syntax",
      severity: "error",
      phase: "template",
    });
    expect(rulesOf(registry, "parse").map((rule) => rule.code)).toEqual(["MTL-S0001", "MTL-S0002", "MTL-S0003", "MTL-S0004"]);
  });

  it("rejects a duplicate code, a wrong category, an out-of-range or bad code", () => {
    const make = (overrides: Partial<Record<Category, readonly AnyRule[]>>) => () => createRegistry(files(overrides) as Record<Category, readonly AnyRule[]>);
    expect(make({ format: [stub("MTL-F0001", "format"), stub("MTL-F0001", "format")] })).toThrow(/already used/);
    expect(make({ format: [stub("MTL-F0001", "bounds")] })).toThrow(/does not match the file/);
    expect(make({ format: [stub("MTL-B0001", "format")] })).toThrow(/outside the format range/);
    expect(make({ format: [stub("MTL-F30", "format")] })).toThrow(RegistryError);
  });

  it("requires a valid step for field and target rules, none for the others", () => {
    const make = (rule: unknown) => () => createRegistry(files({ format: [rule as AnyRule] }) as Record<Category, readonly AnyRule[]>);
    const base = { code: "MTL-F0001", name: "x", severity: "error", category: "format" } as const;
    const check = () => [];
    expect(make({ ...base, phase: "field", step: "constant", check })).not.toThrow();
    expect(make({ ...base, phase: "field", check })).toThrow(/phase 'field' needs a step/);
    expect(make({ ...base, phase: "field", step: "headings", check })).toThrow(/needs a step/);
    expect(make({ ...base, phase: "target", step: "constant", check })).toThrow(/phase 'target' needs a step/);
    expect(make({ ...base, phase: "template", step: "constant", check })).toThrow(/takes no step/);
  });

  it("parses rule code numbers", () => {
    expect(codeNumber("MTL-S0103")).toBe(103);
    expect(codeNumber("MTL1x3")).toBeNull();
    expect(codeNumber("XYZ013")).toBeNull();
  });
});
