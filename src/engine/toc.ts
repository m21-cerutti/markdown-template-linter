/**
 * TOC list builder (spec 2.14 "TOC list builder", ADR 0018): the settings of the `toc:` config
 * block, the effective level range of a TOC heading, the headings of a file with their entry
 * text, slug and omit flag, the ROWS of one TOC and their text. The check (phase T4) and
 * `--fix-toc` (phase T5) read only this module: neither computes a slug or an entry text.
 * Pure functions, no I/O; `.vscode/settings.json` is never read.
 *
 * Use: `tocHeadings(document.body, settings.slugifyMode, omittedByTocTag(matches))` once per file, then for each TOC
 * `buildTocRows(headings, tocRange(D.tags, settings.levels), settings)`; the check pairs entries
 * with rows by `anchor` (spec "Pairing") and compares `text` and `depth`; the generator writes
 * `formatToc(rows, eol)`.
 */
import type { BodyBlock, BodyTag } from "../tags/ast.js";
import { trimBlankEnd } from "../tags/visitors/list.js";
import { entryText, headingContent, scanInline } from "./toc-inline.js";
import { slugify, uniqueSlugs, type SlugifyMode } from "./toc-slug.js";

/** Bullet markers of `toc.marker` (spec 6.3). */
export const TOC_MARKERS = ["-", "*", "+"] as const;

export type TocMarker = (typeof TOC_MARKERS)[number];

/** A level range `start..end` (levels 1 to 6). `start > end` lists nothing. */
export interface TocRange {
  readonly start: number;
  readonly end: number;
}

/** The resolved `toc:` block (spec 2.14 "TOC settings"): every key filled. */
export interface TocSettings {
  readonly levels: TocRange;
  readonly slugifyMode: SlugifyMode;
  readonly marker: TocMarker;
  /** Spaces per nesting level; absent in the config: 2 for a bullet list, 3 for an ordered list. */
  readonly indentSize: number;
  readonly orderedList: boolean;
}

/** The settings with no `toc:` block (spec 6.3). */
export const TOC_DEFAULTS: TocSettings = {
  levels: { start: 2, end: 4 },
  slugifyMode: "github",
  marker: "-",
  indentSize: 2,
  orderedList: false,
};

type TocBoundTag = Extract<BodyTag, { kind: "toc"; form: "from" | "depth" }>;

/** The level arguments of a TOC heading (spec 2.14 "TOC tag forms and placement"). */
export interface TocBounds {
  /** The FIRST `[toc:from:N]` of the heading. */
  readonly from: TocBoundTag | undefined;
  /** The FIRST `[toc:depth:N]` of the heading. */
  readonly depth: TocBoundTag | undefined;
  /** The later of `from` and `depth` when `from` is larger than `depth`: ignored (`MDTLE-S105`). */
  readonly ignored: TocBoundTag | undefined;
}

/** The first `from`, the first `depth` and the one of the pair that is ignored, of a heading's tags (`bare` and `omit` ignored). */
export function tocBounds(tags: readonly BodyTag[]): TocBounds {
  const bound = (form: "from" | "depth") => tags.find((other): other is TocBoundTag => other.kind === "toc" && other.form === form);
  const from = bound("from");
  const depth = bound("depth");
  const ignored = from === undefined || depth === undefined || from.level <= depth.level ? undefined : tags.indexOf(from) > tags.indexOf(depth) ? from : depth;
  return { from, depth, ignored };
}

/**
 * The effective range of a TOC heading: `from` (if written and not ignored) else the start of
 * `levels`, to `depth` (if written and not ignored) else the end of `levels`.
 */
export function tocRange(tags: readonly BodyTag[], levels: TocRange): TocRange {
  const { from, depth, ignored } = tocBounds(tags);
  return {
    start: from !== undefined && from !== ignored ? from.level : levels.start,
    end: depth !== undefined && depth !== ignored ? depth.level : levels.end,
  };
}

/** One heading of the file (spec 2.14 builder steps 1 and 2). */
export interface TocHeading {
  /** 1-based file line. */
  readonly line: number;
  readonly level: number;
  /** RAW CONTENT (the `{heading}` of the messages). */
  readonly raw: string;
  /** ENTRY TEXT. */
  readonly text: string;
  /** Slug after the duplicate rule; may be empty. */
  readonly slug: string;
  /**
   * `<!-- omit in toc -->` or `<!-- omit from toc -->` alone on the line above, or the line is in
   * the omitted-by-tag lines (`[toc:omit]` on the matching template heading).
   */
  readonly omitted: boolean;
}

const OMIT_COMMENTS: ReadonlySet<string> = new Set(["<!-- omit in toc -->", "<!-- omit from toc -->"]);

/**
 * Every heading of a document body (`MarkdownDocument.body`: ATX headings outside fences, no
 * frontmatter) in file order, with its raw content, entry text, slug (every heading takes part
 * in the duplicate map, omitted and unlisted ones too) and omit flag. Exact string comparison,
 * no regex: the omit comment must BE the whole previous line (trailing blanks removed, so it
 * starts at column 0); a blank line between breaks it, and a comment at the end of the heading
 * line omits nothing (spec 2.14 "OMIT", change C15). `omittedByTag` holds the lines of the
 * headings omitted by `[toc:omit]` (`omittedByTocTag`, computed by the caller).
 */
export function tocHeadings(body: readonly BodyBlock[], mode: SlugifyMode, omittedByTag: ReadonlySet<number> = new Set()): TocHeading[] {
  const lines = new Map<number, string>();
  for (const block of body) if (block.kind !== "fence") lines.set(block.line, block.raw);
  const headings = body.flatMap((block) => (block.kind === "heading" ? [block] : []));
  const parsed = headings.map((heading) => {
    const raw = headingContent(heading.raw);
    const tokens = scanInline(raw);
    return { raw, tokens, base: slugify(raw, tokens, mode) };
  });
  const slugs = uniqueSlugs(parsed.map((item) => item.base));
  return headings.map((heading, index) => {
    const item = parsed[index];
    const before = lines.get(heading.line - 1);
    const omitted = omittedByTag.has(heading.line) || (before !== undefined && OMIT_COMMENTS.has(trimBlankEnd(before)));
    return {
      line: heading.line,
      level: heading.level,
      raw: item?.raw ?? "",
      text: item === undefined ? "" : entryText(item.tokens),
      slug: slugs[index] ?? "",
      omitted,
    };
  });
}

/** One expected list line of a TOC (spec 2.14 "ROW"). */
export interface TocRow {
  readonly heading: TocHeading;
  /** Entry text of the heading (compared with the entry text, `MDTLE-H304`). */
  readonly text: string;
  /** Slug of the heading (paired with the entry anchor, as written). */
  readonly anchor: string;
  /** `level - startDepth`, the smallest listed level being `startDepth`. */
  readonly relativeLevel: number;
  /** Expected nesting depth from 0 (the stack of open relative levels, spec "DEPTH", `MDTLE-H306`). */
  readonly depth: number;
  /** `-`, `*`, `+`, or `N.` for an ordered list. */
  readonly marker: string;
  /** Leading spaces of the row. */
  readonly indent: string;
  /** The formatted row, without a line end: `{indent}{marker} [{text}](#{anchor})`. */
  readonly source: string;
}

/**
 * The ROWS of one TOC (spec 2.14 builder steps 3 to 6): the headings whose level is in `range`
 * and that are not omitted (the TOC heading itself included), relative levels from the smallest
 * listed level, the leading rows above relative level 0 dropped (quirk Q-T1), markers and
 * indentation from `settings` (ordered counters per relative level, reset below each row; an
 * ancestor counter of `d` digits adds `d - 1` spaces).
 */
export function buildTocRows(headings: readonly TocHeading[], range: TocRange, settings: TocSettings): TocRow[] {
  const listed = headings.filter((heading) => !heading.omitted && heading.level >= range.start && heading.level <= range.end);
  if (listed.length === 0) return [];
  let smallest = Number.POSITIVE_INFINITY;
  for (const heading of listed) if (heading.level < smallest) smallest = heading.level;
  const startDepth = Math.max(range.start, smallest);
  const unit = " ".repeat(settings.indentSize);
  const order: number[] = Array.from({ length: range.end - startDepth + 1 }, () => 0);
  const rows = listed.map((heading) => {
    const relativeLevel = heading.level - startDepth;
    const counter = (order[relativeLevel] ?? 0) + 1;
    order[relativeLevel] = counter;
    const shift = settings.orderedList ? order.slice(0, relativeLevel).reduce((sum, value) => sum + String(value).length - 1, 0) : 0;
    if (settings.orderedList) order.fill(0, relativeLevel + 1);
    const indent = unit.repeat(relativeLevel) + " ".repeat(shift);
    const marker = settings.orderedList ? `${counter}.` : settings.marker;
    return { heading, relativeLevel, indent, marker };
  });
  // Quirk Q-T1: while the first row is indented (relative level above 0), drop it.
  const first = rows.findIndex((row) => row.relativeLevel === 0);
  const stack: number[] = [];
  return rows.slice(first).map((row) => {
    while ((stack.at(-1) ?? -1) >= row.relativeLevel) stack.pop();
    const depth = stack.length;
    stack.push(row.relativeLevel);
    const { heading } = row;
    return {
      heading,
      text: heading.text,
      anchor: heading.slug,
      relativeLevel: row.relativeLevel,
      depth,
      marker: row.marker,
      indent: row.indent,
      source: `${row.indent}${row.marker} [${heading.text}](#${heading.slug})`,
    };
  });
}

/** The text of a TOC: the rows joined by `eol`, ending with one `eol`; empty when there are no rows. */
export function formatToc(rows: readonly TocRow[], eol = "\n"): string {
  return rows.length === 0 ? "" : `${rows.map((row) => row.source).join(eol)}${eol}`;
}
