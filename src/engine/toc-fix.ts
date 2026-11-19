/**
 * TOC generator (spec 2.14 "TOC generator (`--fix-toc`)", ADR 0018): the new text of a target
 * whose template has an effective `[toc]`. The rows, the block and the omitted-by-tag lines come
 * from `tocChecks` (the same builder, selection and helper as the check), so the round trip holds
 * by construction. Pure function, no I/O: the runner reads and writes the file.
 *
 * Per TOC: REFUSED (nothing written) with no block, a NOT-LINK item or empty rows; a NO-OP when the
 * formatted rows equal the block lines (compared without line endings, spec 1.1); otherwise the
 * lines `startLine` to `endLine` are replaced by the rows, joined by the first line ending of the
 * file (else LF). The line ending of `endLine` and every other byte stay as read.
 */
import { loadDocument } from "./load.js";
import type { DocumentModel } from "./model.js";
import { tocChecks } from "./toc-check.js";
import type { TocSettings } from "./toc.js";

/** The 1-based line range of one rewritten list, in the written text. */
export interface TocFixRange {
  readonly startLine: number;
  readonly endLine: number;
}

export interface TocFix {
  /** The new text; the input text when nothing changed. */
  readonly text: string;
  /** The rewritten lists in line order; empty when nothing changed. */
  readonly fixed: readonly TocFixRange[];
}

interface PhysicalLine {
  readonly content: string;
  /** `\r\n`, `\r`, `\n`, or empty for a last line without a line ending. */
  readonly ending: string;
}

/** Split into physical lines as spec 1.1 counts them: CRLF, a lone CR and LF end a line. */
function physicalLines(text: string): PhysicalLine[] {
  const lines: PhysicalLine[] = [];
  let start = 0;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char !== "\n" && char !== "\r") continue;
    const ending = char === "\r" && text[index + 1] === "\n" ? "\r\n" : char;
    lines.push({ content: text.slice(start, index), ending });
    index += ending.length - 1;
    start = index + 1;
  }
  if (start < text.length) lines.push({ content: text.slice(start), ending: "" });
  return lines;
}

/** Rewrite the TOC lists of `text` (a target of `template`) per spec 2.14 steps 1 to 5. */
export function fixTocText(template: DocumentModel, text: string, settings: TocSettings): TocFix {
  const loaded = loadDocument(text, { frontmatterOptional: template.frontmatterOptional });
  if (!loaded.ok) return { text, fixed: [] };
  const checks = tocChecks(template, loaded.model, settings);
  const lines = physicalLines(text);
  const eol = lines.find((line) => line.ending !== "")?.ending ?? "\n";
  const edits = checks
    .flatMap(({ block, notLinks, rows }) => (block === null || notLinks.length > 0 || rows.length === 0 ? [] : [{ block, sources: rows.map((row) => row.source) }]))
    .filter(({ block, sources }) => {
      const current = lines.slice(block.startLine - 1, block.endLine).map((line) => line.content);
      return current.length !== sources.length || current.some((content, index) => content !== sources[index]);
    })
    .sort((a, b) => a.block.startLine - b.block.startLine);
  if (edits.length === 0) return { text, fixed: [] };
  const out = [...lines];
  const fixed: TocFixRange[] = [];
  let shift = 0;
  for (const { block, sources } of edits) {
    const last = lines[block.endLine - 1]?.ending ?? "";
    const replacement = sources.map((content, index) => ({ content, ending: index === sources.length - 1 ? last : eol }));
    const startLine = block.startLine + shift;
    out.splice(startLine - 1, block.endLine - block.startLine + 1, ...replacement);
    fixed.push({ startLine, endLine: startLine + sources.length - 1 });
    shift += sources.length - (block.endLine - block.startLine + 1);
  }
  return { text: out.map((line) => line.content + line.ending).join(""), fixed };
}
