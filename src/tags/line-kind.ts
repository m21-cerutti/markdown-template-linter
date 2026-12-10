/**
 * The ONE line classifier of the next-block content tags (docs/spec.md 2.6): table row, list item, fence,
 * blank or text. Both sides use it: `bindNext` (src/tags/parser.ts) for the block a tag comment binds to
 * in a template, and the rules `MDTLE-C201` / `MDTLE-C301` (src/rules/content.ts, re-exported there) for
 * the lines of a target section. So `<!-- [content:list] -->` before `1) Step one.` binds as a list and
 * the target check accepts the same lines.
 *
 * It lives in src/tags, not src/rules: the parser imports it and src/tags must not import src/rules
 * (layering, and src/rules imports src/tags). It has no import, so it creates no cycle. The whitespace
 * set is defined here and re-exported by src/engine/values.ts.
 */

/**
 * The whitespace characters of the value predicates and the line classifier, as the inside of a regex
 * character class: U+0009-000D, U+001C-0020, U+0085, U+00A0, U+1680, U+2000-200A, U+2028, U+2029,
 * U+202F, U+205F and U+3000. Not `String.trim`: ECMAScript trims U+FEFF and keeps U+001C-001F and
 * U+0085, this set does the opposite. Single source of the whitespace set.
 */
export const SPACE_SET = "\\t-\\r\\x1c-\\x20\\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
const SPACE_SET_ONE = new RegExp(`^[${SPACE_SET}]$`, "u");
const SPACE_SET_EDGES = new RegExp(`^[${SPACE_SET}]+|[${SPACE_SET}]+$`, "gu");

/** True when the code point is in the whitespace set above. */
export function isUnicodeSpace(codePoint: number): boolean {
  return SPACE_SET_ONE.test(String.fromCodePoint(codePoint));
}

/** `text` without leading and trailing whitespace of the set above. */
export function stripUnicodeSpace(text: string): string {
  return text.replace(SPACE_SET_EDGES, "");
}

/** True when every code point of `text` is whitespace of the set (an empty text is blank). */
export function isBlankLine(text: string): boolean {
  for (const char of text) {
    if (!isUnicodeSpace(char.codePointAt(0) ?? 0)) return false;
  }
  return true;
}

/**
 * Table row, `^\s*\|.*\|\s*$` on one line: after trimming, at least two
 * characters, the first and the last a pipe. A lone `|` is not a row.
 */
export function isTableRow(line: string): boolean {
  const trimmed = stripUnicodeSpace(line);
  return trimmed.length >= 2 && trimmed.startsWith("|") && trimmed.endsWith("|");
}

/**
 * List item, `^\s*(?:[-*+]\s+|\d+[.)]\s+)` anchored at the start of one line:
 * `\s` is `isUnicodeSpace`, `\d` any decimal digit (category Nd).
 * A marker alone at the end of the line is not an item: whitespace must follow.
 */
export function isListItem(line: string): boolean {
  const chars = [...line];
  const isSpaceAt = (index: number): boolean => index < chars.length && isUnicodeSpace(chars[index]?.codePointAt(0) ?? 0);
  let index = 0;
  while (isSpaceAt(index)) index += 1;
  const first = chars[index] ?? "";
  if (first === "-" || first === "*" || first === "+") return isSpaceAt(index + 1);
  const digitsFrom = index;
  while (index < chars.length && /^\p{Nd}$/u.test(chars[index] ?? "")) index += 1;
  if (index === digitsFrom) return false;
  const marker = chars[index];
  return (marker === "." || marker === ")") && isSpaceAt(index + 1);
}

/** Kind of one body line for the next-block rules. */
export type LineKind = "table-row" | "list-item" | "fence" | "blank" | "text";

/** Classify one line; a line inside a fence (marker lines included) is `fence`, whatever it looks like. */
export function classifyLine(line: string, inFence: boolean): LineKind {
  if (inFence) return "fence";
  if (isBlankLine(line)) return "blank";
  if (isTableRow(line)) return "table-row";
  if (isListItem(line)) return "list-item";
  return "text";
}
