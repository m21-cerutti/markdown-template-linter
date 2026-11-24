/**
 * Runner: template errors are ordered by template line, then by code in the category order
 * S, E, P, T, N, F, B, I, H, C (plan content-tags-refactor, assumption 5; spec 8.4 item 4),
 * not by the raw code string (which would give B, C, E, F, H, I, N, P, S, T).
 */
import { describe, expect, it } from "vitest";
import type { Diagnostic, DocumentModel } from "../../../src/engine/model.js";
import { withoutText, type LoadedTemplate } from "../../../src/runner/template.js";

function diagnostic(code: string, line: number): Diagnostic {
  return { code: code as Diagnostic["code"], severity: "error", message: code, position: { line, column: 1 } };
}

function sortedCodes(errors: readonly Diagnostic[]): string[] {
  const loaded: LoadedTemplate = { status: "ok", model: {} as DocumentModel, warnings: [], errors: [...errors], text: "a\nb\n" };
  const lint = withoutText(loaded);
  return lint.status === "ok" ? lint.errors.map((error) => error.code) : [];
}

describe("template error order", () => {
  it("sorts same-line codes in category order S, E, P, T, N, F, B, I, H, C", () => {
    const shuffled = ["MTL-C0001", "MTL-H0204", "MTL-I0001", "MTL-B0101", "MTL-T0001", "MTL-N0001", "MTL-F0001", "MTL-P0001", "MTL-E0001", "MTL-S0001"];
    expect(sortedCodes(shuffled.map((code) => diagnostic(code, 1)))).toEqual(["MTL-S0001", "MTL-E0001", "MTL-P0001", "MTL-T0001", "MTL-N0001", "MTL-F0001", "MTL-B0101", "MTL-I0001", "MTL-H0204", "MTL-C0001"]);
  });

  it("sorts by number inside one category", () => {
    expect(sortedCodes([diagnostic("MTL-H0204", 1), diagnostic("MTL-H0103", 1), diagnostic("MTL-H0300", 1)])).toEqual(["MTL-H0103", "MTL-H0204", "MTL-H0300"]);
  });

  it("keeps the line before the code", () => {
    expect(sortedCodes([diagnostic("MTL-C0001", 1), diagnostic("MTL-S0001", 2)])).toEqual(["MTL-C0001", "MTL-S0001"]);
  });
});
