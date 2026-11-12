/**
 * TOC check data (spec 2.14 "TOC check and findings", steps 1 to 4, ADR 0017): for each effective
 * TOC heading D and each match M, the ROWS the builder expects (`src/engine/toc.ts`, the only
 * place that computes a slug or an entry text), the list block selected after M, its NOT-LINK
 * items, and the PAIRING of the entries (LINK items) with the rows. The findings (`src/rules/
 * heading.ts`, `MTL630` and up) only format what this module returns, so the rules never
 * re-derive a row, a block or a pair. Pure functions, no I/O.
 *
 * The list reader runs lazily: only for a target whose template has an effective `[toc]`
 * (spec 2.13 "Cost"). The rows and the pairing never depend on the disable directives of the
 * target (spec 4.1 step 8): the directives filter the output only.
 */
import type { LinkItem, ListBlock, NotLinkItem } from "../tags/ast.js";
import { readListBlocks } from "../tags/list-reader.js";
import { matchHeadings, type DocumentModel, type HeadingMatch, type Section } from "./model.js";
import { buildTocRows, tocHeadings, tocRange, type TocRow, type TocSettings } from "./toc.js";

/** An entry (a LINK item of the block) and the row it is paired with. */
export interface TocPair {
  readonly entry: LinkItem;
  readonly row: TocRow;
}

/** One TOC of one match: what steps 1 to 4 of the check give (spec 2.14). */
export interface TocCheck {
  /** The template heading D and the entry of it that took `match` (a repeat heading: one per instance). */
  readonly heading: HeadingMatch;
  /** M: the target heading D matched. */
  readonly match: Section;
  /** E: the expected rows, in row order (empty when nothing is listed). */
  readonly rows: readonly TocRow[];
  /** The first list block that starts after M and before the next heading of the file; null when none. */
  readonly block: ListBlock | null;
  /** The NOT-LINK items of the block, in line order (`MTL631`; they take no part in the pairing). */
  readonly notLinks: readonly NotLinkItem[];
  /**
   * The paired entries in line order: for one anchor the j-th entry pairs with the j-th row of
   * that slug (so `a`, `a-1`, `a-1` pair with the rows of quirk Q-T2).
   */
  readonly pairs: readonly TocPair[];
  /** The rows without a paired entry, in row order (`MTL632`). */
  readonly unlisted: readonly TocRow[];
  /** The entries whose anchor no row has, in line order (`MTL633`); they pair with nothing. */
  readonly dead: readonly LinkItem[];
  /** The entries past the last row of their anchor, in line order, with that last row (`MTL637`). */
  readonly repeated: readonly TocPair[];
}

/**
 * True when the heading is a TOC heading: it carries `[toc]`, `[toc:from:N]` or `[toc:depth:N]`
 * (the later copies of a form are inert; `[toc:omit]` alone does not make a TOC heading, 2.14).
 */
const hasToc = (section: Section): boolean => section.tags.some((tag) => tag.kind === "toc" && tag.form !== "omit");

/**
 * The OMITTED-BY-TAG LINES (spec 2.14 builder input, change C15): the lines of the target
 * headings matched by a template heading that carries `[toc:omit]`, every instance of a repeat or
 * pattern run included. A template heading with no match adds nothing. The one helper the TOC
 * check and `--fix-toc` both give to `tocHeadings`, so they agree by construction.
 *
 * No `checked` test is needed: `matchHeadings` gives `match` only to a checked heading (an
 * unchecked one has no run, so no position and no match), hence an unchecked `[toc:omit]`
 * heading adds nothing (spec 2.14).
 */
export function omittedByTocTag(matches: readonly HeadingMatch[]): ReadonlySet<number> {
  const omits = (section: Section): boolean => section.tags.some((tag) => tag.kind === "toc" && tag.form === "omit");
  return new Set(matches.flatMap((item) => (item.match !== null && omits(item.section) ? [item.match.line] : [])));
}

/** Spec 2.14 step 4: group the entries by anchor and the rows by slug, pair by position. */
function pairEntries(rows: readonly TocRow[], entries: readonly LinkItem[]): Pick<TocCheck, "pairs" | "unlisted" | "dead" | "repeated"> {
  const groups = new Map<string, TocRow[]>();
  for (const row of rows) groups.set(row.anchor, [...(groups.get(row.anchor) ?? []), row]);
  const taken = new Map<string, number>();
  const pairs: TocPair[] = [];
  const dead: LinkItem[] = [];
  const repeated: TocPair[] = [];
  for (const entry of entries) {
    const group = groups.get(entry.anchor);
    if (group === undefined) {
      dead.push(entry);
      continue;
    }
    const at = taken.get(entry.anchor) ?? 0;
    taken.set(entry.anchor, at + 1);
    const row = group[at];
    const last = group.at(-1);
    if (row !== undefined) pairs.push({ entry, row });
    else if (last !== undefined) repeated.push({ entry, row: last });
  }
  const paired = new Set(pairs.map((pair) => pair.row));
  return { pairs, unlisted: rows.filter((row) => !paired.has(row)), dead, repeated };
}

/**
 * The TOC checks of a target, by the template line of D, then instance order (spec 2.14
 * "Emission order"). A TOC heading is effective when D is checked and has a match M and is not
 * `[presence:template-only]` (a template-only heading has no match). `[]` for a template without one,
 * and the list reader is not called then.
 */
export function tocChecks(template: DocumentModel, target: DocumentModel, settings: TocSettings): TocCheck[] {
  const matches = matchHeadings(template, target);
  const tagged = matches.flatMap((item) => (item.checked && item.match !== null && hasToc(item.section) ? [{ item, match: item.match }] : []));
  if (tagged.length === 0) return [];
  const { body } = target.document;
  const headings = tocHeadings(body, settings.slugifyMode, omittedByTocTag(matches));
  const blocks = readListBlocks(body);
  return tagged.map(({ item, match }) => {
    const rows = buildTocRows(headings, tocRange(item.section.tags, settings.levels), settings);
    const next = headings.find((heading) => heading.line > match.line);
    const block = blocks.find((candidate) => candidate.startLine > match.line && (next === undefined || candidate.startLine < next.line)) ?? null;
    const items = block?.items ?? [];
    const notLinks = items.flatMap((entry) => (entry.kind === "not-link" ? [entry] : []));
    const entries = items.flatMap((entry) => (entry.kind === "link" ? [entry] : []));
    return { heading: item, match, rows, block, notLinks, ...pairEntries(rows, entries) };
  });
}
