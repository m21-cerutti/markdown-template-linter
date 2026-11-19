/**
 * List-item and inline-link reader (spec 2.13, ADR 0017): the list blocks of a
 * parsed document body, their items, nesting and one inline link per item.
 *
 * FENCE and HEADING lines come from the stage-1 body blocks (src/tags/parser.ts);
 * every other body line is re-lexed in lexer mode LIST_LINE and parsed with
 * listLineEntry (grammar/MdTemplateParser.g4), read by ListLineVisitor and
 * readItemContent (src/tags/visitors/list.ts). This file only applies the block
 * and nesting rules of spec 2.13. It reports nothing and never throws: an item
 * that is not exactly one `[text](#anchor)` link is a NOT-LINK item, and a line
 * on which the reader grammar reports a syntax error is read fail closed
 * (`unreadable`, `raw` from the line text). Text inspected here, never by regex:
 * indentation characters (columns), the marker character and the ordinal digits,
 * and the line text of an unreadable item.
 */
import { MdTemplateLexer } from "../generated/MdTemplateLexer.js";
import type { BodyBlock, ListBlock, ListItem, NotLinkReason } from "./ast.js";
import { createRecognizers } from "./listeners.js";
import { ListLineVisitor, readItemContent, trimBlankEnd, type ItemContent, type ListLineData } from "./visitors/list.js";

const lineParts = new ListLineVisitor();

type LineClass = ListLineData | { readonly kind: "fence" | "heading" };

interface ClassifiedLine {
  readonly line: number;
  readonly data: LineClass;
  /** The line text as written, for an item line read with a syntax error. */
  readonly source: string;
  /** True when the reader grammar reported a syntax error on this line (fail closed). */
  readonly unreadable: boolean;
}

/**
 * `raw` of an item line taken from its text, not from a recovered tree: after the
 * indentation and the marker (both as the grammar read them), the run of spaces
 * and tabs, trailing spaces and tabs removed.
 */
function rawOfLine(source: string, data: Extract<ListLineData, { kind: "item" }>): string {
  let start = data.indent.length + data.marker.length;
  while (source.charAt(start) === " " || source.charAt(start) === "\t") start += 1;
  return trimBlankEnd(source.slice(start));
}

/** Columns of an indentation: a space is one, a tab advances to the next multiple of four. */
function columns(indent: string): number {
  let width = 0;
  for (const char of indent) width = char === "\t" ? width + 4 - (width % 4) : width + 1;
  return width;
}

/** Spec 2.13 "Line classes" for every body line, in line order. */
function classify(body: readonly BodyBlock[]): ClassifiedLine[] {
  const lexed: { readonly line: number; readonly raw: string }[] = [];
  const order: (ClassifiedLine | number)[] = [];
  for (const block of body) {
    if (block.kind === "fence") {
      for (let line = block.line; line <= block.endLine; line += 1) {
        order.push({ line, data: { kind: "fence" }, source: "", unreadable: false });
      }
    } else if (block.kind === "heading") {
      order.push({ line: block.line, data: { kind: "heading" }, source: "", unreadable: false });
    } else {
      order.push(lexed.length);
      lexed.push({ line: block.line, raw: block.raw });
    }
  }
  const source = lexed.map((entry) => `${entry.raw}\n`).join("");
  // listLineEntry accepts every token sequence of the LIST_* modes, so the log stays
  // empty. Should the grammar ever fail, the lines are parsed again one by one (a
  // recovered tree may shift lines) and each failed line is read fail closed, never
  // from its recovered tree: an item becomes NOT-LINK `unreadable`, any other line TEXT.
  const batch = parseLines(source);
  const results =
    batch.failed && lexed.length > 0
      ? lexed.map((entry) => {
          const one = parseLines(`${entry.raw}\n`);
          return { data: one.lines[0] ?? null, failed: one.failed };
        })
      : lexed.map((_entry, index) => ({ data: batch.lines[index] ?? null, failed: false }));
  return order.map((entry) => {
    if (typeof entry !== "number") return entry;
    const result = results[entry];
    const data = result?.data ?? null;
    const unreadable = result === undefined || result.failed || data === null;
    return {
      line: lexed[entry]?.line ?? 0,
      data: data === null || (unreadable && data.kind !== "item") ? { kind: "text" } : data,
      source: lexed[entry]?.raw ?? "",
      unreadable,
    };
  });
}

/** Line data of `source` parsed from mode LIST_LINE, and whether any syntax event occurred. */
function parseLines(source: string): { lines: (ListLineData | null)[]; failed: boolean } {
  if (source === "") return { lines: [], failed: false };
  const { parser, log } = createRecognizers(source, MdTemplateLexer.LIST_LINE, false, (line, column) => ({
    line,
    column: column + 1,
  }));
  const lines = parser
    .listLineEntry()
    .listLine()
    .map((ctx) => lineParts.visit(ctx));
  return { lines, failed: !log.isEmpty };
}

class BlockBuilder {
  private readonly items: ListItem[] = [];
  /** Open items, indentation strictly increasing from the bottom. */
  private readonly stack: { readonly indent: number; readonly index: number }[] = [];
  private endLine: number;

  constructor(private readonly startLine: number) {
    this.endLine = startLine;
  }

  /**
   * True when the item would be top-level (no open item is less indented) and its
   * marker kind differs from the first item of the block (spec 2.13 "List blocks").
   */
  splitsBefore(data: Extract<ListLineData, { kind: "item" }>): boolean {
    const first = this.items[0];
    if (first === undefined || first.marker === markerOf(data)) return false;
    return (this.stack[0]?.indent ?? 0) >= columns(data.indent);
  }

  /** Add an ITEM line (spec 2.13 "Nesting"). */
  add(line: number, data: Extract<ListLineData, { kind: "item" }>, from: ClassifiedLine): void {
    const indent = columns(data.indent);
    while ((this.stack.at(-1)?.indent ?? -1) > indent) this.stack.pop();
    if (this.stack.at(-1)?.indent === indent) this.stack.pop();
    const parent = this.stack.at(-1)?.index ?? null;
    const depth = this.stack.length;
    const index = this.items.length;
    const content: ItemContent = from.unreadable ? { kind: "not-link", reason: "unreadable" } : readItemContent(data.pieces);
    const base = {
      line,
      endLine: line,
      column: data.indent.length + 1,
      marker: markerOf(data),
      // LIST_ORDINAL is one to nine digits and `.` (grammar), so the digits are a safe integer.
      ordinal: data.ordered ? Number(data.marker.slice(0, -1)) : null,
      indent,
      depth,
      parent,
      raw: from.unreadable ? rawOfLine(from.source, data) : data.pieces.map((piece) => piece.text).join(""),
    };
    this.items.push({ ...base, ...content });
    this.stack.push({ indent, index });
    this.endLine = line;
  }

  /** A continuation line: the last item becomes NOT-LINK `multi-line`. */
  continueItem(line: number): void {
    const item = this.items.at(-1);
    if (item === undefined) return;
    const reason: NotLinkReason = "multi-line";
    this.items[this.items.length - 1] = {
      line: item.line,
      endLine: line,
      column: item.column,
      marker: item.marker,
      ordinal: item.ordinal,
      indent: item.indent,
      depth: item.depth,
      parent: item.parent,
      raw: item.raw,
      kind: "not-link",
      reason,
    };
    this.endLine = line;
  }

  build(): ListBlock {
    return {
      startLine: this.startLine,
      endLine: this.endLine,
      items: [...this.items],
    };
  }
}

function markerOf(data: Extract<ListLineData, { kind: "item" }>): ListItem["marker"] {
  if (data.ordered) return ".";
  if (data.marker === "*") return "*";
  return data.marker === "+" ? "+" : "-";
}

/**
 * The list blocks of a document body, in line order (spec 2.13). `body` is
 * `MarkdownDocument.body` (frontmatter excluded, line ends normalized).
 */
export function readListBlocks(body: readonly BodyBlock[]): ListBlock[] {
  const blocks: ListBlock[] = [];
  let open: BlockBuilder | null = null;
  let pendingBlank = false;
  for (const classified of classify(body)) {
    const { line, data } = classified;
    if (open === null) {
      if (data.kind === "item" && columns(data.indent) <= 3) {
        open = new BlockBuilder(line);
        open.add(line, data, classified);
        pendingBlank = false;
      }
      continue;
    }
    if (data.kind === "item") {
      if (open.splitsBefore(data)) {
        blocks.push(open.build());
        open = new BlockBuilder(line);
      }
      open.add(line, data, classified);
      pendingBlank = false;
    } else if (data.kind === "blank") {
      pendingBlank = true;
    } else if (data.kind === "text" && !pendingBlank) {
      open.continueItem(line);
    } else {
      blocks.push(open.build());
      open = null;
    }
  }
  if (open !== null) blocks.push(open.build());
  return blocks;
}
