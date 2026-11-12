/**
 * Shared helpers of the TOC engine tests (docs/spec.md 2.14): the headings of a document text,
 * the tags of one template heading, the spec default settings written out as a literal (so a
 * test does not read `TOC_DEFAULTS` to learn the expected values), and the texts of a heading
 * raw content (entry text, slug). The expected values live in the tests, never here.
 */
import { buildTocRows, formatToc, tocHeadings, type TocHeading, type TocRange, type TocSettings } from "../../src/engine/toc.js";
import { entryText, scanInline, type InlineToken } from "../../src/engine/toc-inline.js";
import { slugify, type SlugifyMode } from "../../src/engine/toc-slug.js";
import type { BodyHeading, BodyTag } from "../../src/tags/ast.js";
import { parseDocument } from "../../src/tags/parser.js";

/** The settings with no `toc:` block, as the spec table of "TOC settings" gives them. */
export const SPEC_DEFAULTS: TocSettings = {
  levels: { start: 2, end: 4 },
  slugifyMode: "github",
  marker: "-",
  indentSize: 2,
  orderedList: false,
};

/** The document text of `lines` (LF). */
export const text = (...lines: string[]): string => lines.join("\n");

/** Every heading of a document text, as the builder reads them (spec 2.14 builder steps 1 and 2). */
export const headingsOf = (source: string, mode: SlugifyMode = "github"): TocHeading[] => tocHeadings(parseDocument(source).body, mode);

/** The peeled tags of the first heading of `line` (a template heading line). */
export function tagsOf(line: string): readonly BodyTag[] {
  const heading = parseDocument(line).body.find((block): block is BodyHeading => block.kind === "heading");
  if (heading === undefined) throw new Error(`no heading in ${line}`);
  return heading.tags;
}

/** The ENTRY TEXT of a heading raw content. */
export const entryOf = (raw: string): string => entryText(scanInline(raw));

/** The slug of a heading raw content in `mode` (before the duplicate rule). */
export const slugOf = (raw: string, mode: SlugifyMode): string => slugify(raw, scanInline(raw), mode);

/** Tokens in a compact readable form; adjacent text tokens are merged (the scanner may split text). */
export function compact(tokens: readonly InlineToken[]): string[] {
  const out: string[] = [];
  for (const token of tokens) {
    const last = out.at(-1);
    switch (token.kind) {
      case "text":
        if (last?.startsWith("T:") === true) out[out.length - 1] = `${last}${token.content}`;
        else out.push(`T:${token.content}`);
        break;
      case "code":
        out.push(`code${token.markup.length}:${token.content}`);
        break;
      case "em-open":
      case "em-close":
      case "strong-open":
      case "strong-close":
        out.push(`${token.kind}:${token.markup}`);
        break;
      case "link-open":
      case "link-close":
        out.push(token.kind);
        break;
      case "image":
      case "html":
        out.push(`${token.kind}:${token.content}`);
        break;
    }
  }
  return out;
}

/** The rows of a document text: headings, range, settings (defaults of the spec when omitted). */
export function rowsOf(source: string, settings: TocSettings = SPEC_DEFAULTS, range: TocRange = settings.levels) {
  return buildTocRows(headingsOf(source, settings.slugifyMode), range, settings);
}

/** The formatted TOC text of a document text. */
export const tocOf = (source: string, settings: TocSettings = SPEC_DEFAULTS, range: TocRange = settings.levels, eol = "\n"): string => formatToc(rowsOf(source, settings, range), eol);
