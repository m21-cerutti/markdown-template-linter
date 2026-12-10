/**
 * Shared helpers of the numbering engine tests (docs/spec.md 2.15, ADR 0019): the headings of a
 * loaded document, the walker over them, the template walker over a loaded template, and the
 * three configurations written out as literals (so a test never reads a default from `src/`).
 * The expected values live in the tests, never here.
 */
import { loadDocument } from "../../src/engine/load.js";
import type { DocumentModel } from "../../src/engine/model.js";
import { numberingDetail, numberingTagText, walkNumbering, type NumberedHeading, type NumberingFinding } from "../../src/engine/numbering.js";
import { walkTemplateNumbering } from "../../src/engine/numbering-template.js";
import type { NumberingConfig } from "../../src/tags/ast.js";

/** The document text of `rows` (LF). */
export const lines = (...rows: string[]): string => rows.join("\n");

/** A target with a frontmatter block of 3 lines and a blank line: `body[0]` is file line 5, as in the spec worked examples. */
export const doc = (...body: string[]): string => lines("---", "title: x", "---", "", ...body);

/** A template with the numbering tag `tag` on frontmatter line 2: `body[0]` is file line 6, as in the spec worked examples. */
export const template = (tag: string, ...body: string[]): string => lines("---", `# ${tag}`, 'title: "string"', "---", "", ...body);

export const config = (form: NumberingConfig["form"], from: number, start = 1): NumberingConfig => ({ style: "decimal", form, from, start });

/** `[numbering:decimal]`, `:dot`, `:nodot` at the default `from` (2). */
export const DEFAULT = config("none", 2);
export const DOT = config("dot", 2);
export const NODOT = config("nodot", 2);

/** The 1-based line of the `nth` row of `source` that equals `row`. */
export function lineOf(source: string, row: string, nth = 1): number {
  const found = source
    .split("\n")
    .map((value, index) => [value, index + 1] as const)
    .filter(([value]) => value === row);
  const line = found[nth - 1]?.[1];
  if (line === undefined) throw new Error(`row ${nth} of ${JSON.stringify(row)} not in the source`);
  return line;
}

/** Loads a document, a target without frontmatter included. */
export function load(source: string): DocumentModel {
  const loaded = loadDocument(source, { frontmatterOptional: true });
  if (!loaded.ok) throw new Error(`load failed: ${loaded.failure.reason}`);
  return loaded.model;
}

/** The headings of the file as the walker reads them (ATX, outside fences, stored text). */
export const headingsOf = (source: string): NumberedHeading[] => load(source).sections.map(({ line, level, text }) => ({ line, level, text }));

/** The findings of the target walk over `source`. */
export const walk = (source: string, settings: NumberingConfig = DEFAULT): NumberingFinding[] => walkNumbering(headingsOf(source), settings);

/** `'{text}': {detail}`, the message of a target finding after its prefix (spec 2.15 findings table). */
export const targetMessage = (finding: NumberingFinding, settings: NumberingConfig): string => `'${finding.heading}': ${numberingDetail(finding, numberingTagText(settings))}`;

/** The effective numbering configuration of a loaded template, and the findings of its template walk (MDTLE-H204). */
export function templateWalk(source: string): { readonly model: DocumentModel; readonly settings: NumberingConfig; readonly findings: NumberingFinding[] } {
  const model = load(source);
  if (model.numbering === null) throw new Error("the template has no numbering switch");
  return { model, settings: model.numbering, findings: walkTemplateNumbering(model.sections, model.numbering) };
}
