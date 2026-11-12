/**
 * Heading inline text for the TOC (spec 2.14 "TOC entry text and slugs", ADR 0017): the RAW
 * CONTENT of a heading line, a scanner for the CommonMark subset the spec lists (markdown-it,
 * `commonmark` preset, no plugins, no link reference definitions), and the three texts built
 * from its tokens: the ENTRY TEXT, the PLAIN TEXT (slug input of `github` and `gitlab`) and the
 * token content concatenation of the `vscode` slug mode.
 *
 * No runtime dependency (ADR 0017 Notes, confirmed by phase T3): the scanner is a port of the
 * markdown-it rules it needs (escape, backticks, emphasis with balance_pairs, link, image,
 * autolink, html_inline, entity), read character by character. Pure functions, no I/O.
 *
 * Known simplifications (headings are one line, so line-ending branches are absent): the text of
 * an autolink is the address as written (markdown-it also percent-decodes it); named entities
 * other than the five of the spec stay literal (KNOWN GAP of the spec).
 */
import { trimBlankEnd } from "../tags/visitors/list.js";

/** One inline token, in source order. */
export type InlineToken =
  | { readonly kind: "text"; readonly content: string }
  | { readonly kind: "code"; readonly markup: string; readonly content: string }
  | { readonly kind: "em-open" | "em-close" | "strong-open" | "strong-close"; readonly markup: string }
  | { readonly kind: "link-open" | "link-close" }
  /** `content` is the alt text as written (the image label). */
  | { readonly kind: "image"; readonly content: string }
  /** `content` is the tag as written. */
  | { readonly kind: "html"; readonly content: string };

/** Working token: delimiter characters start as `text` and may become emphasis markup. */
interface Tok {
  kind: InlineToken["kind"];
  content: string;
  markup: string;
}

interface Delimiter {
  readonly marker: string;
  length: number;
  readonly token: number;
  end: number;
  open: boolean;
  close: boolean;
}

const isBlank = (char: string | undefined): boolean => char === " " || char === "\t";

/**
 * RAW CONTENT of an ATX heading line (spec 2.14 terms): the leading `#` run and the spaces and
 * tabs after it removed, trailing spaces and tabs removed, then ONE closing sequence removed
 * (spaces or tabs, one or more `#`, up to the end): `## Foo ##` gives `Foo`, `## C#` stays `C#`.
 */
export function headingContent(line: string): string {
  let start = 0;
  while (line.charAt(start) === "#") start += 1;
  while (isBlank(line.charAt(start))) start += 1;
  const text = trimBlankEnd(line.slice(start));
  let end = text.length;
  while (end > 0 && text.charAt(end - 1) === "#") end -= 1;
  if (end === text.length || end === 0 || !isBlank(text.charAt(end - 1))) return text;
  return trimBlankEnd(text.slice(0, end));
}

/** markdown-it `isMdAsciiPunct`, also the escapable set of a backslash. */
function isAsciiPunct(char: string | undefined): boolean {
  if (char === undefined || char.length !== 1) return false;
  const code = char.charCodeAt(0);
  return (code >= 0x21 && code <= 0x2f) || (code >= 0x3a && code <= 0x40) || (code >= 0x5b && code <= 0x60) || (code >= 0x7b && code <= 0x7e);
}

const UNICODE_PUNCT = /^[\p{P}\p{S}]$/u;

/** markdown-it `isWhiteSpace` (code point). */
function isWhiteSpace(code: number): boolean {
  if (code >= 0x2000 && code <= 0x200a) return true;
  return (code >= 0x09 && code <= 0x0d) || code === 0x20 || code === 0xa0 || code === 0x1680 || code === 0x202f || code === 0x205f || code === 0x3000;
}

/** ASCII or Unicode punctuation (CommonMark 0.31: Unicode categories P and S). */
function isPunct(code: number): boolean {
  const char = String.fromCodePoint(code);
  return isAsciiPunct(char) || UNICODE_PUNCT.test(char);
}

const isAsciiLetter = (char: string | undefined): boolean => char !== undefined && ((char >= "a" && char <= "z") || (char >= "A" && char <= "Z"));
const isAsciiDigit = (char: string | undefined): boolean => char !== undefined && char >= "0" && char <= "9";
const isHexDigit = (char: string | undefined): boolean => isAsciiDigit(char) || (char !== undefined && ((char >= "a" && char <= "f") || (char >= "A" && char <= "F")));
const isAsciiAlnum = (char: string | undefined): boolean => isAsciiLetter(char) || isAsciiDigit(char);
/** JavaScript `\s` for one UTF-16 unit (the class of markdown-it HTML_TAG_RE). */
const isRegexSpace = (char: string | undefined): boolean => char !== undefined && char.trim() === "" && char !== "";

/** Code point before `index` (0x20 at the start), as markdown-it `scanDelims`. */
function codePointBefore(src: string, index: number): number {
  if (index <= 0) return 0x20;
  const low = src.charCodeAt(index - 1);
  if (low >= 0xdc00 && low <= 0xdfff && index >= 2) {
    const high = src.charCodeAt(index - 2);
    if (high >= 0xd800 && high <= 0xdbff) return src.codePointAt(index - 2) ?? low;
  }
  return low;
}

/** markdown-it `scanDelims`: run length and the flanking flags of the run at `start`. */
function scanDelims(src: string, start: number, max: number): { length: number; open: boolean; close: boolean } {
  const marker = src.charAt(start);
  let pos = start;
  while (pos < max && src.charAt(pos) === marker) pos += 1;
  const last = codePointBefore(src, start);
  const next = pos < max ? (src.codePointAt(pos) ?? 0x20) : 0x20;
  const lastPunct = isPunct(last);
  const nextPunct = isPunct(next);
  const lastWhite = isWhiteSpace(last);
  const nextWhite = isWhiteSpace(next);
  const left = !nextWhite && (!nextPunct || lastWhite || lastPunct);
  const right = !lastWhite && (!lastPunct || nextWhite || nextPunct);
  if (marker === "*") return { length: pos - start, open: left, close: right };
  return { length: pos - start, open: left && (!right || lastPunct), close: right && (!left || nextPunct) };
}

/** Length of the code span at `pos` (a backtick run closed by a run of the same length), or 0. */
function codeSpanAt(src: string, pos: number, max: number): { run: number; end: number } {
  let run = 0;
  while (pos + run < max && src.charAt(pos + run) === "`") run += 1;
  let at = pos + run;
  while (at < max) {
    if (src.charAt(at) !== "`") {
      at += 1;
      continue;
    }
    let close = 0;
    while (at + close < max && src.charAt(at + close) === "`") close += 1;
    if (close === run) return { run, end: at + close };
    at += close;
  }
  return { run, end: -1 };
}

/** markdown-it backticks content: one leading and one trailing space removed when both exist. */
function codeContent(raw: string): string {
  return raw.length >= 3 && raw.startsWith(" ") && raw.endsWith(" ") ? raw.slice(1, -1) : raw;
}

/** markdown-it AUTOLINK_RE: a scheme of 2 to 32 characters, `:`, no `<`, `>`, space or control. */
function isUriAutolink(address: string): boolean {
  const colon = address.indexOf(":");
  if (colon < 2 || colon > 32 || !isAsciiLetter(address.charAt(0))) return false;
  for (const char of address.slice(1, colon)) if (!isAsciiAlnum(char) && !"+.-".includes(char)) return false;
  for (const char of address.slice(colon + 1)) if (char === "<" || char === ">" || char.charCodeAt(0) <= 0x20) return false;
  return true;
}

const EMAIL = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/** markdown-it `validateLink`: `javascript:`, `vbscript:`, `file:` and non-image `data:` are refused. */
function validLink(url: string): boolean {
  const text = url.trim().toLowerCase();
  if (text.startsWith("javascript:") || text.startsWith("vbscript:") || text.startsWith("file:")) return false;
  if (!text.startsWith("data:")) return true;
  return ["data:image/gif;", "data:image/png;", "data:image/jpeg;", "data:image/webp;"].some((prefix) => text.startsWith(prefix));
}

/** The autolink at `pos` (`<scheme:...>` or `<email>`): its address and end, or null. */
function autolinkAt(src: string, pos: number, max: number): { address: string; end: number } | null {
  let at = pos + 1;
  while (at < max && src.charAt(at) !== ">") {
    if (src.charAt(at) === "<") return null;
    at += 1;
  }
  if (at >= max) return null;
  const address = src.slice(pos + 1, at);
  if (isUriAutolink(address)) return validLink(address) ? { address, end: at + 1 } : null;
  return EMAIL.test(address) ? { address, end: at + 1 } : null;
}

/** End (exclusive) of the first `needle` at or after `from` that ends before `max`, or -1. */
function endOf(src: string, needle: string, from: number, max: number): number {
  const at = src.indexOf(needle, from);
  return at < 0 || at + needle.length > max ? -1 : at + needle.length;
}

/** End of an open tag's attribute value at `pos`, or -1 (markdown-it HTML_TAG_RE `attr_value`). */
function attributeValueEnd(src: string, pos: number, max: number): number {
  const quote = src.charAt(pos);
  if (quote === '"' || quote === "'") return endOf(src, quote, pos + 1, max);
  let at = pos;
  while (at < max) {
    const char = src.charAt(at);
    if (char.charCodeAt(0) <= 0x20 || "\"'=<>`".includes(char)) break;
    at += 1;
  }
  return at > pos ? at : -1;
}

/** End of an open tag at `pos` (`<` then a letter), or -1. */
function openTagEnd(src: string, pos: number, max: number): number {
  let at = pos + 2;
  while (at < max && (isAsciiAlnum(src.charAt(at)) || src.charAt(at) === "-")) at += 1;
  for (;;) {
    let next = at;
    while (next < max && isRegexSpace(src.charAt(next))) next += 1;
    const first = src.charAt(next);
    if (next === at || next >= max || !(isAsciiLetter(first) || first === "_" || first === ":")) break;
    next += 1;
    while (next < max && (isAsciiAlnum(src.charAt(next)) || ":._-".includes(src.charAt(next)))) next += 1;
    let value = next;
    while (value < max && isRegexSpace(src.charAt(value))) value += 1;
    if (src.charAt(value) === "=") {
      value += 1;
      while (value < max && isRegexSpace(src.charAt(value))) value += 1;
      const end = attributeValueEnd(src, value, max);
      if (end < 0) return -1;
      next = end;
    }
    at = next;
  }
  while (at < max && isRegexSpace(src.charAt(at))) at += 1;
  if (src.charAt(at) === "/") at += 1;
  return at < max && src.charAt(at) === ">" ? at + 1 : -1;
}

/**
 * End of the inline HTML at `pos` (markdown-it `html_inline`, CommonMark 0.31: open tag, closing
 * tag, comment, processing instruction, declaration, CDATA), or -1.
 */
function htmlEnd(src: string, pos: number, max: number): number {
  const second = src.charAt(pos + 1);
  if (isAsciiLetter(second)) return openTagEnd(src, pos, max);
  if (second === "/") {
    let at = pos + 2;
    if (!isAsciiLetter(src.charAt(at))) return -1;
    while (at < max && (isAsciiAlnum(src.charAt(at)) || src.charAt(at) === "-")) at += 1;
    while (at < max && isRegexSpace(src.charAt(at))) at += 1;
    return at < max && src.charAt(at) === ">" ? at + 1 : -1;
  }
  if (second === "?") return endOf(src, "?>", pos + 2, max);
  if (second !== "!") return -1;
  if (src.startsWith("<!--", pos)) {
    if (src.startsWith("<!-->", pos)) return pos + 5 <= max ? pos + 5 : -1;
    if (src.startsWith("<!--->", pos)) return pos + 6 <= max ? pos + 6 : -1;
    return endOf(src, "-->", pos + 4, max);
  }
  if (src.startsWith("<![CDATA[", pos)) return endOf(src, "]]>", pos + 9, max);
  return isAsciiLetter(src.charAt(pos + 2)) ? endOf(src, ">", pos + 3, max) : -1;
}

const NAMED_ENTITIES: ReadonlyMap<string, string> = new Map([
  ["amp", "&"],
  ["lt", "<"],
  ["gt", ">"],
  ["quot", '"'],
  ["apos", "'"],
]);

/** markdown-it `isValidEntityCode`. */
function validEntityCode(code: number): boolean {
  if (code >= 0xd800 && code <= 0xdfff) return false;
  if (code >= 0xfdd0 && code <= 0xfdef) return false;
  if ((code & 0xffff) === 0xffff || (code & 0xffff) === 0xfffe) return false;
  if (code <= 0x08 || code === 0x0b || (code >= 0x0e && code <= 0x1f) || (code >= 0x7f && code <= 0x9f)) return false;
  return code <= 0x10ffff;
}

/** A decoded entity at `pos` (numeric, or one of the five named ones) and its end, or null. */
function entityAt(src: string, pos: number): { text: string; end: number } | null {
  let at = pos + 1;
  if (src.charAt(at) === "#") {
    at += 1;
    const hex = src.charAt(at) === "x" || src.charAt(at) === "X";
    if (hex) at += 1;
    const start = at;
    const test = hex ? isHexDigit : isAsciiDigit;
    while (test(src.charAt(at)) && at - start < (hex ? 6 : 7)) at += 1;
    if (at === start || src.charAt(at) !== ";") return null;
    const code = Number.parseInt(src.slice(start, at), hex ? 16 : 10);
    return { text: String.fromCodePoint(validEntityCode(code) ? code : 0xfffd), end: at + 1 };
  }
  if (!isAsciiLetter(src.charAt(at))) return null;
  const start = at;
  while (isAsciiAlnum(src.charAt(at)) && at - start < 32) at += 1;
  if (src.charAt(at) !== ";") return null;
  const text = NAMED_ENTITIES.get(src.slice(start, at));
  return text === undefined ? null : { text, end: at + 1 };
}

/** Inline link destination end (markdown-it `parseLinkDestination`), or -1 when none. */
function destinationEnd(src: string, pos: number, max: number): { end: number; url: string } | null {
  if (src.charAt(pos) === "<") {
    let at = pos + 1;
    while (at < max) {
      const char = src.charAt(at);
      if (char === "<") return null;
      if (char === ">") return { end: at + 1, url: src.slice(pos + 1, at) };
      at += char === "\\" && at + 1 < max ? 2 : 1;
    }
    return null;
  }
  let at = pos;
  let level = 0;
  while (at < max) {
    const char = src.charAt(at);
    const code = char.charCodeAt(0);
    if (code === 0x20 || code < 0x20 || code === 0x7f) break;
    if (char === "\\" && at + 1 < max) {
      if (src.charAt(at + 1) === " ") break;
      at += 2;
      continue;
    }
    if (char === "(") {
      level += 1;
      if (level > 32) return null;
    }
    if (char === ")") {
      if (level === 0) break;
      level -= 1;
    }
    at += 1;
  }
  if (at === pos || level !== 0) return null;
  return { end: at, url: src.slice(pos, at) };
}

/** Link title end (markdown-it `parseLinkTitle`), or -1. */
function titleEnd(src: string, pos: number, max: number): number {
  const open = src.charAt(pos);
  if (open !== '"' && open !== "'" && open !== "(") return -1;
  const close = open === "(" ? ")" : open;
  let at = pos + 1;
  while (at < max) {
    const char = src.charAt(at);
    if (char === close) return at + 1;
    if (char === "(" && close === ")") return -1;
    if (char === "\\" && at + 1 < max) at += 1;
    at += 1;
  }
  return -1;
}

const skipBlanks = (src: string, pos: number, max: number): number => {
  let at = pos;
  while (at < max && isBlank(src.charAt(at))) at += 1;
  return at;
};

/** markdown-it `skipToken` for the label scan: the end of the token at `pos` (at least pos + 1). */
function skipToken(src: string, pos: number, max: number): number {
  const char = src.charAt(pos);
  if (char === "\\") return pos + 1 < max ? pos + 2 : pos + 1;
  if (char === "`") {
    const span = codeSpanAt(src, pos, max);
    return span.end < 0 ? pos + span.run : span.end;
  }
  if (char === "[") return linkAt(src, pos, max, true)?.end ?? pos + 1;
  if (char === "!" && src.charAt(pos + 1) === "[") return linkAt(src, pos + 1, max, false)?.end ?? pos + 1;
  if (char === "<") {
    const auto = autolinkAt(src, pos, max);
    if (auto !== null) return auto.end;
    const html = htmlEnd(src, pos, max);
    return html < 0 ? pos + 1 : html;
  }
  if (char === "&") return entityAt(src, pos)?.end ?? pos + 1;
  return pos + 1;
}

/**
 * markdown-it `parseLinkLabel`: the index of the `]` that closes the `[` at `pos`, or -1. A
 * nested link refuses the label when `disableNested` (links), not for images.
 */
function labelEnd(src: string, pos: number, max: number, disableNested: boolean): number {
  let level = 1;
  let at = pos + 1;
  while (at < max) {
    const char = src.charAt(at);
    if (char === "]") {
      level -= 1;
      if (level === 0) return at;
    }
    const before = at;
    at = skipToken(src, at, max);
    if (char === "[") {
      if (before === at - 1) level += 1;
      else if (disableNested) return -1;
    }
  }
  return -1;
}

/** An inline link (or the bracket part of an image) at the `[` of `pos`: label range and end. */
function linkAt(src: string, pos: number, max: number, disableNested: boolean): { labelStart: number; labelEnd: number; end: number } | null {
  const close = labelEnd(src, pos, max, disableNested);
  if (close < 0 || src.charAt(close + 1) !== "(") return null;
  let at = skipBlanks(src, close + 2, max);
  if (at >= max) return null;
  const destination = destinationEnd(src, at, max);
  if (destination !== null && validLink(destination.url)) {
    at = destination.end;
    const start = at;
    at = skipBlanks(src, at, max);
    const title = titleEnd(src, at, max);
    if (at < max && start !== at && title >= 0) at = skipBlanks(src, title, max);
  }
  if (at >= max || src.charAt(at) !== ")") return null;
  return { labelStart: pos + 1, labelEnd: close, end: at + 1 };
}

/** markdown-it `balance_pairs` (processDelimiters) over one nesting level. */
function balancePairs(delimiters: Delimiter[]): void {
  const openersBottom = new Map<string, number[]>();
  let headerIdx = 0;
  let lastTokenIdx = -2;
  const jumps: number[] = [];
  for (let closerIdx = 0; closerIdx < delimiters.length; closerIdx += 1) {
    const closer = delimiters[closerIdx];
    if (closer === undefined) continue;
    jumps.push(0);
    if (delimiters[headerIdx]?.marker !== closer.marker || lastTokenIdx !== closer.token - 1) headerIdx = closerIdx;
    lastTokenIdx = closer.token;
    if (!closer.close) continue;
    const bottoms = openersBottom.get(closer.marker) ?? [-1, -1, -1, -1, -1, -1];
    openersBottom.set(closer.marker, bottoms);
    const minOpenerIdx = bottoms[(closer.open ? 3 : 0) + (closer.length % 3)] ?? -1;
    let openerIdx = headerIdx - (jumps[headerIdx] ?? 0) - 1;
    let newMinOpenerIdx = openerIdx;
    for (; openerIdx > minOpenerIdx; openerIdx -= (jumps[openerIdx] ?? 0) + 1) {
      const opener = delimiters[openerIdx];
      if (opener === undefined || opener.marker !== closer.marker) continue;
      if (opener.open && opener.end < 0) {
        const oddMatch = (opener.close || closer.open) && (opener.length + closer.length) % 3 === 0 && (opener.length % 3 !== 0 || closer.length % 3 !== 0);
        if (!oddMatch) {
          const previous = delimiters[openerIdx - 1];
          const lastJump = openerIdx > 0 && previous !== undefined && !previous.open ? (jumps[openerIdx - 1] ?? 0) + 1 : 0;
          jumps[closerIdx] = closerIdx - openerIdx + lastJump;
          jumps[openerIdx] = lastJump;
          closer.open = false;
          opener.end = closerIdx;
          opener.close = false;
          newMinOpenerIdx = -1;
          lastTokenIdx = -2;
          break;
        }
      }
    }
    if (newMinOpenerIdx !== -1) bottoms[(closer.open ? 3 : 0) + (closer.length % 3)] = newMinOpenerIdx;
  }
}

/** markdown-it emphasis `postProcess`: matched delimiters become em or strong markup. */
function applyEmphasis(tokens: Tok[], delimiters: readonly Delimiter[]): void {
  for (let index = delimiters.length - 1; index >= 0; index -= 1) {
    const start = delimiters[index];
    if (start === undefined || start.end === -1) continue;
    const end = delimiters[start.end];
    const before = delimiters[index - 1];
    const after = delimiters[start.end + 1];
    if (end === undefined) continue;
    const strong = before !== undefined && after !== undefined && before.end === start.end + 1 && before.marker === start.marker && before.token === start.token - 1 && after.token === end.token + 1;
    const opener = tokens[start.token];
    const closer = tokens[end.token];
    if (opener === undefined || closer === undefined) continue;
    const markup = strong ? start.marker + start.marker : start.marker;
    opener.kind = strong ? "strong-open" : "em-open";
    closer.kind = strong ? "strong-close" : "em-close";
    opener.markup = markup;
    closer.markup = markup;
    opener.content = "";
    closer.content = "";
    if (strong) {
      const outerOpen = tokens[before.token];
      const outerClose = tokens[after.token];
      if (outerOpen !== undefined) outerOpen.content = "";
      if (outerClose !== undefined) outerClose.content = "";
      index -= 1;
    }
  }
}

/** Tokens of `src` from `pos` to `max` (one nesting level; a link label recurses). */
function tokenize(src: string, start: number, max: number): Tok[] {
  const tokens: Tok[] = [];
  const delimiters: Delimiter[] = [];
  let pending = "";
  const push = (kind: Tok["kind"], content = "", markup = ""): void => {
    if (pending !== "") tokens.push({ kind: "text", content: pending, markup: "" });
    pending = "";
    tokens.push({ kind, content, markup });
  };
  let pos = start;
  while (pos < max) {
    const char = src.charAt(pos);
    if (char === "\\" && pos + 1 < max) {
      // markdown-it 13+: a `text_special` token, joined into text (the escape set applies).
      const next = String.fromCodePoint(src.codePointAt(pos + 1) ?? 0);
      push("text", isAsciiPunct(next) ? next : `\\${next}`);
      pos += 1 + next.length;
      continue;
    }
    if (char === "`") {
      const span = codeSpanAt(src, pos, max);
      if (span.end < 0) {
        pending += src.slice(pos, pos + span.run);
        pos += span.run;
      } else {
        const marker = src.slice(pos, pos + span.run);
        push("code", codeContent(src.slice(pos + span.run, span.end - span.run)), marker);
        pos = span.end;
      }
      continue;
    }
    if (char === "*" || char === "_") {
      const scanned = scanDelims(src, pos, max);
      for (let index = 0; index < scanned.length; index += 1) {
        push("text", char);
        delimiters.push({ marker: char, length: scanned.length, token: tokens.length - 1, end: -1, open: scanned.open, close: scanned.close });
      }
      pos += scanned.length;
      continue;
    }
    if (char === "[") {
      const link = linkAt(src, pos, max, true);
      if (link !== null) {
        push("link-open");
        tokens.push(...tokenize(src, link.labelStart, link.labelEnd));
        tokens.push({ kind: "link-close", content: "", markup: "" });
        pos = link.end;
        continue;
      }
    }
    if (char === "!" && src.charAt(pos + 1) === "[") {
      const image = linkAt(src, pos + 1, max, false);
      if (image !== null) {
        push("image", src.slice(image.labelStart, image.labelEnd));
        pos = image.end;
        continue;
      }
    }
    if (char === "<") {
      const auto = autolinkAt(src, pos, max);
      if (auto !== null) {
        push("link-open");
        push("text", auto.address);
        push("link-close");
        pos = auto.end;
        continue;
      }
      const html = htmlEnd(src, pos, max);
      if (html >= 0) {
        push("html", src.slice(pos, html));
        pos = html;
        continue;
      }
    }
    if (char === "&") {
      const entity = entityAt(src, pos);
      if (entity !== null && entity.end <= max) {
        push("text", entity.text);
        pos = entity.end;
        continue;
      }
    }
    pending += char;
    pos += 1;
  }
  if (pending !== "") tokens.push({ kind: "text", content: pending, markup: "" });
  balancePairs(delimiters);
  applyEmphasis(tokens, delimiters);
  return tokens;
}

/** The inline tokens of a heading's raw content (spec 2.14 rules 1 to 9), empty texts dropped. */
export function scanInline(raw: string): InlineToken[] {
  return tokenize(raw, 0, raw.length).flatMap((token): InlineToken[] => {
    switch (token.kind) {
      case "text":
        return token.content === "" ? [] : [{ kind: "text", content: token.content }];
      case "code":
        return [{ kind: "code", markup: token.markup, content: token.content }];
      case "em-open":
      case "em-close":
      case "strong-open":
      case "strong-close":
        return [{ kind: token.kind, markup: token.markup }];
      case "link-open":
      case "link-close":
        return [{ kind: token.kind }];
      case "image":
      case "html":
        return [{ kind: token.kind, content: token.content }];
    }
  });
}

/** Characters a TEXT token escapes with a backslash in the entry text. */
const ESCAPED = new Set(["&", "*", "<", ">", "[", "\\", "]", "_", "`"]);

/**
 * ENTRY TEXT (spec 2.14): TEXT with `& * < > [ \ ] _` and the backtick escaped, code spans with
 * their backtick runs, emphasis markup as written, links reduced to their text, images and
 * inline HTML dropped.
 */
export function entryText(tokens: readonly InlineToken[]): string {
  return tokens
    .map((token) => {
      switch (token.kind) {
        case "text":
          return [...token.content].map((char) => (ESCAPED.has(char) ? `\\${char}` : char)).join("");
        case "code":
          return `${token.markup}${token.content}${token.markup}`;
        case "em-open":
        case "em-close":
        case "strong-open":
        case "strong-close":
          return token.markup;
        default:
          return "";
      }
    })
    .join("");
}

/** PLAIN TEXT (spec 2.14, slug input of `github` and `gitlab`): text and code span content only. */
export function plainText(tokens: readonly InlineToken[]): string {
  return tokens.map((token) => (token.kind === "text" || token.kind === "code" ? token.content : "")).join("");
}

/** The `.content` of every token (the `vscode` slug input): plain text plus image alt and HTML. */
export function contentText(tokens: readonly InlineToken[]): string {
  return tokens.map((token) => ("content" in token ? token.content : "")).join("");
}
