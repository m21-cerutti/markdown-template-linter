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
    const shuffled = ["MDTLE-C001", "MDTLE-H204", "MDTLE-I001", "MDTLE-B101", "MDTLE-T001", "MDTLE-N001", "MDTLE-F001", "MDTLE-P001", "MDTLE-E001", "MDTLE-S001"];
    expect(sortedCodes(shuffled.map((code) => diagnostic(code, 1)))).toEqual(["MDTLE-S001", "MDTLE-E001", "MDTLE-P001", "MDTLE-T001", "MDTLE-N001", "MDTLE-F001", "MDTLE-B101", "MDTLE-I001", "MDTLE-H204", "MDTLE-C001"]);
  });

  it("sorts by number inside one category", () => {
    expect(sortedCodes([diagnostic("MDTLE-H204", 1), diagnostic("MDTLE-H103", 1), diagnostic("MDTLE-H300", 1)])).toEqual(["MDTLE-H103", "MDTLE-H204", "MDTLE-H300"]);
  });

  it("keeps the line before the code", () => {
    expect(sortedCodes([diagnostic("MDTLE-C001", 1), diagnostic("MDTLE-S001", 2)])).toEqual(["MDTLE-C001", "MDTLE-S001"]);
  });
});
