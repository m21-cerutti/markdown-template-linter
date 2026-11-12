/**
 * List-item and inline-link reader, line level (spec 2.13, ADR 0016). Not a tag
 * family (not in visitors/index.ts), like directive.ts. Two helpers:
 *
 * - ListLineVisitor reads one listLine tree (lexer mode LIST_LINE): the line
 *   class, and for an ITEM its indentation, marker and content pieces.
 * - readItemContent decides LINK or the NOT-LINK reason of one item from its
 *   content pieces (reasons 3 to 11 of spec 2.13; `multi-line`
 *   and `unreadable` are block facts, set by src/tags/list-reader.ts). The
 *   grammar decides what a piece is; this code reads token types, a backtick
 *   run closes on the next run of the same length (an unmatched run is a
 *   literal). Token text is inspected in exactly these places, never by regex:
 *   the first character `#` of a link target (LINK vs `external-target`), the substring `](` of `raw`
 *   (`unsupported-link`, spec reason 10 is stated on `raw`), and trailing
 *   spaces and tabs of the last piece (`raw` trimming).
 */
import { MdTemplateLexer } from "../../generated/MdTemplateLexer.js";
import type { ListLineContext } from "../../generated/MdTemplateParser.js";
import type { NotLinkReason } from "../ast.js";
import { FamilyVisitor } from "./base.js";

/** One lexed piece of an item content: token type and text as written. */
export interface LinkPiece {
  readonly type: number;
  readonly text: string;
}

/** Line class of spec 2.13 (FENCE and HEADING come from the stage-1 blocks). */
export type ListLineData =
  | { readonly kind: "blank" | "break" | "quote" | "comment" | "text" }
  | {
      readonly kind: "item";
      /** Indentation as written (spaces and tabs). */
      readonly indent: string;
      /** Marker as written: `-`, `*`, `+`, or digits and `.`. */
      readonly marker: string;
      readonly ordered: boolean;
      /** Content pieces, trailing spaces and tabs removed. */
      readonly pieces: readonly LinkPiece[];
    };

/** Spaces and tabs removed from the end (spec 2.13 `raw`). Shared with src/tags/list-reader.ts. */
export function trimBlankEnd(text: string): string {
  let end = text.length;
  while (end > 0 && (text.charAt(end - 1) === " " || text.charAt(end - 1) === "\t")) end -= 1;
  return text.slice(0, end);
}

/**
 * Pieces without the trailing spaces and tabs of the line. A token may end with
 * a blank (LINK_TASK): its text is trimmed and its type kept.
 */
function trimPieces(pieces: readonly LinkPiece[]): LinkPiece[] {
  const kept = [...pieces];
  for (let last = kept.at(-1); last !== undefined; last = kept.at(-1)) {
    const text = trimBlankEnd(last.text);
    if (text === last.text) break;
    if (text === "") kept.pop();
    else {
      kept[kept.length - 1] = { type: last.type, text };
      break;
    }
  }
  return kept;
}

export class ListLineVisitor extends FamilyVisitor<ListLineData> {
  override visitListLine = (ctx: ListLineContext): ListLineData => {
    if (ctx.LIST_BLANK() !== null) return { kind: "blank" };
    if (ctx.LIST_BREAK() !== null) return { kind: "break" };
    if (ctx.LIST_QUOTE() !== null) return { kind: "quote" };
    if (ctx.LIST_COMMENT() !== null) return { kind: "comment" };
    const item = ctx.listItemLine();
    if (item === null) return { kind: "text" };
    const marker = item.listMarker();
    const pieces: LinkPiece[] = item.linkPiece().map((piece) => ({ type: piece.start?.type ?? 0, text: piece.getText() }));
    if (item.LINK_TASK_LAST() !== null) {
      // `[x]` at the line end: the token holds the line feed.
      pieces.push({
        type: MdTemplateLexer.LINK_TASK,
        text: trimBlankEnd(lineBody(item.LINK_TASK_LAST()?.getText() ?? "")),
      });
    }
    return {
      kind: "item",
      indent: item.LIST_INDENT()?.getText() ?? "",
      marker: marker.getText(),
      ordered: marker.LIST_ORDINAL() !== null,
      pieces: trimPieces(pieces),
    };
  };
}

/** Text of a token without its final line feed. */
function lineBody(text: string): string {
  return text.endsWith("\n") ? text.slice(0, -1) : text;
}

/** LINK or NOT-LINK data of one item content (no location; added by the reader). */
export type ItemContent = { readonly kind: "link"; readonly text: string; readonly anchor: string } | { readonly kind: "not-link"; readonly reason: NotLinkReason };

/** A plain link `[linkText](target)` found at a piece index. */
interface PlainLink {
  /** Index after the closing `)`. */
  readonly end: number;
  readonly text: string;
  readonly target: string;
}

/**
 * Pieces a link target may hold besides balanced parentheses (plainLink): no space,
 * tab, angle bracket or backslash.
 */
const TARGET_PIECES: ReadonlySet<number> = new Set([MdTemplateLexer.LINK_TEXT, MdTemplateLexer.LINK_BANG, MdTemplateLexer.LINK_TICKS, MdTemplateLexer.LINK_IMAGE, MdTemplateLexer.LINK_LBRACK, MdTemplateLexer.LINK_RBRACK]);

/** Pieces a link text may not hold outside escapes and code spans (`[`, `]`, a lone `\`). */
const NOT_TEXT_PIECES: ReadonlySet<number> = new Set([MdTemplateLexer.LINK_LBRACK, MdTemplateLexer.LINK_TASK, MdTemplateLexer.LINK_IMAGE, MdTemplateLexer.LINK_BACKSLASH]);

/** Pieces after `<a` that make an HTML anchor (spec 2.13 reason 4): a blank or `>`. */
const AFTER_HTML_A: ReadonlySet<number> = new Set([MdTemplateLexer.LINK_WS, MdTemplateLexer.LINK_GT]);

/** Pieces that start with `[`. */
const OPEN_BRACKET_PIECES: ReadonlySet<number> = new Set([MdTemplateLexer.LINK_LBRACK, MdTemplateLexer.LINK_TASK]);

class ContentScan {
  /** Index of the closing backtick run of the code span opened at an index. */
  private readonly codeClose = new Map<number, number>();
  /** True for the pieces of escapes and code spans (the scan skips them). */
  private readonly opaque: boolean[];

  constructor(private readonly pieces: readonly LinkPiece[]) {
    this.opaque = pieces.map(() => false);
    let index = 0;
    while (index < pieces.length) {
      const piece = pieces[index];
      if (piece === undefined) break;
      if (piece.type === MdTemplateLexer.LINK_ESCAPE) {
        this.opaque[index] = true;
      } else if (piece.type === MdTemplateLexer.LINK_TICKS) {
        const close = this.findTicks(index);
        if (close >= 0) {
          this.codeClose.set(index, close);
          for (let inner = index; inner <= close; inner += 1) this.opaque[inner] = true;
          index = close;
        }
      }
      index += 1;
    }
  }

  /** Next backtick run of the same length after `open`, or -1 (an unmatched run is a literal). */
  private findTicks(open: number): number {
    const length = this.pieces[open]?.text.length ?? 0;
    for (let index = open + 1; index < this.pieces.length; index += 1) {
      const piece = this.pieces[index];
      if (piece?.type === MdTemplateLexer.LINK_TICKS && piece.text.length === length) return index;
    }
    return -1;
  }

  /** Piece type at `index` outside escapes and code spans, else -1. */
  private plainType(index: number): number {
    return this.opaque[index] === true ? -1 : (this.pieces[index]?.type ?? -1);
  }

  private text(from: number, to: number): string {
    return this.pieces
      .slice(from, to)
      .map((piece) => piece.text)
      .join("");
  }

  /** True when a piece of `type` occurs outside escapes and code spans. */
  has(type: number): boolean {
    return this.pieces.some((_piece, index) => this.plainType(index) === type);
  }

  /**
   * `<a` followed by a space, a tab or `>`, outside escapes and code spans. The
   * pieces are trimmed, so a blank after `<a` is a piece only when more follows.
   */
  hasHtmlAnchor(): boolean {
    return this.pieces.some((_piece, index) => this.plainType(index) === MdTemplateLexer.LINK_HTML_A && AFTER_HTML_A.has(this.pieces[index + 1]?.type ?? -1));
  }

  /** Count of `]` directly followed by a piece of `next` (outside escapes and code spans). */
  closeFollowedBy(next: ReadonlySet<number>): number {
    let count = 0;
    for (let index = 0; index + 1 < this.pieces.length; index += 1) {
      if (this.plainType(index) === MdTemplateLexer.LINK_RBRACK && next.has(this.plainType(index + 1))) {
        count += 1;
      }
    }
    return count;
  }

  /** The plain link that starts at `start`, or null. */
  plainLink(start: number): PlainLink | null {
    if (this.plainType(start) !== MdTemplateLexer.LINK_LBRACK) return null;
    let index = start + 1;
    for (;;) {
      const piece = this.pieces[index];
      if (piece === undefined) return null;
      const close = this.codeClose.get(index);
      if (close !== undefined) index = close + 1;
      else if (this.opaque[index] === true) index += 1;
      else if (piece.type === MdTemplateLexer.LINK_RBRACK) break;
      else if (NOT_TEXT_PIECES.has(piece.type)) return null;
      else index += 1;
    }
    const textEnd = index;
    if (this.pieces[index + 1]?.type !== MdTemplateLexer.LINK_LPAREN) return null;
    const targetStart = index + 2;
    // The target ends at the first `)` that closes no `(` of the target (balanced
    // parentheses, CommonMark); an unclosed `(` or any other piece makes no plain link.
    let end = targetStart;
    let open = 0;
    for (;;) {
      const type = this.pieces[end]?.type ?? -1;
      if (type === MdTemplateLexer.LINK_RPAREN) {
        if (open === 0) break;
        open -= 1;
      } else if (type === MdTemplateLexer.LINK_LPAREN) open += 1;
      else if (!TARGET_PIECES.has(type)) return null;
      end += 1;
    }
    if (end === targetStart) return null;
    return {
      end: end + 1,
      text: this.text(start + 1, textEnd),
      target: this.text(targetStart, end),
    };
  }

  /** True when a plain link with other text before or after it occurs. */
  hasSurroundedLink(): boolean {
    for (let start = 0; start < this.pieces.length; start += 1) {
      const link = this.plainLink(start);
      if (link !== null && (start > 0 || link.end < this.pieces.length)) return true;
    }
    return false;
  }

  get raw(): string {
    return this.text(0, this.pieces.length);
  }
}

/**
 * LINK when the content is exactly `[text](#anchor)`, else the first NOT-LINK
 * reason of spec 2.13 (reasons 2 to 10). Never throws.
 */
export function readItemContent(pieces: readonly LinkPiece[]): ItemContent {
  const scan = new ContentScan(pieces);
  const whole = scan.plainLink(0);
  const exact = whole !== null && whole.end === pieces.length ? whole : null;
  // `(#)` is a LINK with an empty anchor (the extension writes it for an empty slug).
  if (exact !== null && exact.target.startsWith("#")) {
    return { kind: "link", text: exact.text, anchor: exact.target.slice(1) };
  }
  const reason = ((): NotLinkReason => {
    if (pieces[0]?.type === MdTemplateLexer.LINK_TASK) return "task-box";
    if (scan.hasHtmlAnchor()) return "html-anchor";
    if (scan.has(MdTemplateLexer.LINK_IMAGE)) return "image";
    if (scan.closeFollowedBy(OPEN_BRACKET_PIECES) > 0) return "reference-link";
    if (scan.closeFollowedBy(new Set([MdTemplateLexer.LINK_LPAREN])) >= 2) return "multiple-links";
    if (exact !== null && !exact.target.startsWith("#")) return "external-target";
    if (scan.hasSurroundedLink()) return "surrounding-text";
    if (scan.raw.includes("](")) return "unsupported-link";
    return "no-link";
  })();
  return { kind: "not-link", reason };
}
