/**
 * TOC check data (spec 2.14 "TOC check and findings", steps 1 to 4, ADR 0018): for each effective
 * TOC heading D and each match M, the ROWS the builder expects (`src/engine/toc.ts`, the only
 * place that computes a slug or an entry text), the list block selected after M, its NOT-LINK
 * items, and the PAIRING of the entries (LINK items) with the rows, then the FINDINGS built from
 * them (`tocFindings`, `MDTLE-H300` and up). The rules (`src/rules/heading.ts`) only rank and format
 * what this module returns, so they never re-derive a row, a block, a pair or a finding. Pure
 * functions, no I/O.
 *
 * The list reader runs lazily: only for a target whose template has an effective `[toc]`
 * (spec 2.13 "Cost"). The rows and the pairing never depend on the disable directives of the
 * target (spec 4.1 step 8): the directives filter the output only.
 */
import type { LinkItem, ListBlock, NotLinkItem } from "../tags/ast.js";
import { readListBlocks } from "../tags/list-reader.js";
import { matchHeadings, matchLabel, type DocumentModel, type HeadingMatch, type RuleCode, type Section } from "./model.js";
import type { TargetContext } from "./rule.js";
import { buildTocRows, tocHeadings, tocRange, type TocRow, type TocSettings } from "./toc.js";
import { reprValue } from "./values.js";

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
  /** The NOT-LINK items of the block, in line order (`MDTLE-H301`; they take no part in the pairing). */
  readonly notLinks: readonly NotLinkItem[];
  /**
   * The paired entries in line order: for one anchor the j-th entry pairs with the j-th row of
   * that slug (so `a`, `a-1`, `a-1` pair with the rows of quirk Q-T2).
   */
  readonly pairs: readonly TocPair[];
  /** The rows without a paired entry, in row order (`MDTLE-H302`). */
  readonly unlisted: readonly TocRow[];
  /** The entries whose anchor no row has, in line order (`MDTLE-H303`); they pair with nothing. */
  readonly dead: readonly LinkItem[];
  /** The entries past the last row of their anchor, in line order, with that last row (`MDTLE-H307`). */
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

/**
 * One TOC finding before it becomes a diagnostic (spec 2.14 "TOC check and findings"): its code,
 * the message (with the `Heading: ` prefix), the target anchor line (DIR5) and the `heading`
 * member (spec 8.1: the stored text of M, for every TOC code).
 */
export interface TocFinding {
  readonly code: RuleCode;
  readonly message: string;
  readonly line: number;
  readonly heading: string;
}

/** A TOC finding of `check`, `text` the message after `{label}: [toc] `. */
const tocFinding = (code: RuleCode, check: TocCheck, text: string, line: number): TocFinding => ({
  code,
  message: `Heading: ${matchLabel(check.heading, check.match)}: [toc] ${text}`,
  line,
  heading: check.match.text,
});

/**
 * The passes that run once a list block is selected (spec 2.14 step 5): each reads the paired
 * result of `tocChecks` (`pairs`, `unlisted`, `dead`, `repeated`, `notLinks`) and returns its
 * findings. The later TOC codes add their pass here; the driver sorts the findings.
 */
const TOC_PASSES: readonly ((check: TocCheck) => TocFinding[])[] = [
  // MDTLE-H301: every NOT-LINK item, on its first line (the reason is not in the message).
  (check) => check.notLinks.map((item) => tocFinding("MDTLE-H301", check, "list item is not a link to a heading", item.line)),
  // MDTLE-H302: the rows without a paired entry, one finding per TOC, on the line of M.
  (check) => (check.unlisted.length === 0 ? [] : [tocFinding("MDTLE-H302", check, `${check.unlisted.length} heading(s) not listed: ${reprValue(check.unlisted.map((row) => row.heading.raw))}`, check.match.line)]),
  // MDTLE-H303: every dead entry (an anchor no row has), on its first line.
  (check) => check.dead.map((entry) => tocFinding("MDTLE-H303", check, `entry '${entry.text}' links to '#${entry.anchor}', no listed heading has this anchor`, entry.line)),
  // MDTLE-H304: every paired entry whose text is not the row text (string equality), on its first line.
  (check) => check.pairs.filter(({ entry, row }) => entry.text !== row.text).map(({ entry, row }) => tocFinding("MDTLE-H304", check, `entry '${entry.text}' differs from heading '${row.heading.raw}'`, entry.line)),
  // MDTLE-H305: the paired entries in line order whose row index drops from one to the next; one finding
  // per TOC for the first such pair (the later entry), `{count}` the number of such pairs.
  (check) => {
    const indices = check.pairs.map(({ row }) => check.rows.indexOf(row));
    const drops = check.pairs.flatMap((pair, at) => ((indices[at] ?? 0) < (indices[at - 1] ?? -1) ? [at] : []));
    const first = drops[0];
    const later = first === undefined ? undefined : check.pairs[first];
    const earlier = first === undefined ? undefined : check.pairs[first - 1];
    if (later === undefined || earlier === undefined) return [];
    return [tocFinding("MDTLE-H305", check, `entry '${later.entry.text}' is not in document order after '${earlier.entry.text}', ${drops.length} pair(s)`, later.entry.line)];
  },
  // MDTLE-H306: every paired entry whose reader depth is not the expected depth of its row (never a heading level).
  (check) => check.pairs.filter(({ entry, row }) => entry.depth !== row.depth).map(({ entry, row }) => tocFinding("MDTLE-H306", check, `entry '${entry.text}' is nested at depth ${entry.depth}, heading is at depth ${row.depth}`, entry.line)),
  // MDTLE-H307: every entry past the last row of its anchor, on its first line; `{heading}` the heading of that last row.
  (check) => check.repeated.map(({ entry, row }) => tocFinding("MDTLE-H307", check, `heading '${row.heading.raw}' is listed twice`, entry.line)),
];

/**
 * The findings of one TOC, ordered by anchor line, then by code (the findings anchored on M come
 * first, spec 2.14 "Emission order"). No block: `MDTLE-H300` when there is something to list, and
 * the TOC stops there (step 2); otherwise the passes of `TOC_PASSES`.
 */
function tocFindingsOf(check: TocCheck): TocFinding[] {
  if (check.block === null) return check.rows.length === 0 ? [] : [tocFinding("MDTLE-H300", check, "no table of contents entries found", check.match.line)];
  return TOC_PASSES.flatMap((pass) => pass(check)).sort((a, b) => a.line - b.line || a.code.localeCompare(b.code));
}

/** The findings of every TOC of a target, in emission order (cached: each TOC rule reads the same list). */
const TOC_FINDINGS = new WeakMap<TargetContext, readonly TocFinding[]>();

export function tocFindings(context: TargetContext): readonly TocFinding[] {
  const known = TOC_FINDINGS.get(context);
  if (known !== undefined) return known;
  const found = tocChecks(context.template, context.target, context.env.toc).flatMap(tocFindingsOf);
  TOC_FINDINGS.set(context, found);
  return found;
}
