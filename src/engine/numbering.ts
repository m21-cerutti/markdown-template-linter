/**
 * Heading numbering engine (spec 2.15, ADR 0019): the PREFIX parser, the WALKER and the shared
 * finding detail. One reader of a number and one walker serve the six target findings
 * (`MDTLE-H108` to `MDTLE-H203`, the rules of phase N4), the template check (`MDTLE-H204`, see
 * `numbering-template.ts`) and the `compare-numbering` option of `MDTLE-H103` (spec 2.11). Pure
 * functions over `{line, level, text}` headings, no I/O, no regex: a prefix is read by a plain
 * character scanner (the rule "no tag regex outside the grammar" is about tags, spec 2.15).
 *
 * Use: `walkNumbering(sections, template.numbering)` on the target sections (the headings of
 * the file of 2.15: ATX, outside fences, in file order); each finding carries its cause, the
 * line and the pieces of its message; `numberingDetail(finding, tag)` is the text after
 * `'{text}': `, shared by the target message and the `MDTLE-H204` message.
 */
import type { NumberingConfig } from "../tags/ast.js";

/** The prefix of a stored heading text (spec 2.15 "Numbering prefix parser"). */
export type NumberPrefix =
  /** NONE: the text is empty or its first character is not an ASCII digit. */
  | { readonly kind: "missing" }
  /** BAD: a digit first, and the first word is not a number with bare text after it. `prefix` is the word. */
  | { readonly kind: "malformed"; readonly prefix: string }
  /** OK: `parts` as digit strings, `dot` for a final dot, `number` the word as written, `rest` the bare text. */
  | { readonly kind: "ok"; readonly parts: readonly string[]; readonly dot: boolean; readonly number: string; readonly rest: string };

const isDigit = (char: string | undefined): boolean => char !== undefined && char >= "0" && char <= "9";

const isBlank = (char: string | undefined): boolean => char === " " || char === "\t";

/**
 * `part ("." part)* "."?` with `part = [1-9][0-9]*` (spec 2.15 step 3), or null. With `zero`
 * (the numbering line says `start:0`, change C17) `part = 0 | [1-9][0-9]*`: a lone `0` is a part,
 * `00` and `01` still never.
 */
function readNumber(word: string, zero: boolean): { readonly parts: string[]; readonly dot: boolean } | null {
  const parts: string[] = [];
  let index = 0;
  for (;;) {
    const start = index;
    if (!isDigit(word[index])) return null;
    if (word[index] === "0") {
      if (!zero) return null;
      index++;
    } else {
      while (isDigit(word[index])) index++;
    }
    parts.push(word.slice(start, index));
    if (index === word.length) return { parts, dot: false };
    if (word[index] !== ".") return null;
    index++;
    if (index === word.length) return { parts, dot: true };
  }
}

/**
 * The prefix of the stored text `text` (spec 2.15 "Numbering prefix parser", steps 1 to 4): the
 * word up to the first space or tab must be a number AND at least one character must follow the
 * blanks after it. `1. Setup`, `1.2 Setup` and `10 Setup` are OK; `Setup` and `(1) Setup` are
 * missing; `1)Setup`, `01. Setup`, `3D models` and a lone `1.` are malformed.
 * `zero` is true when the effective numbering line says `start:0` (change C17): `0. Intro` and
 * `1.0 Intro` are then OK, otherwise malformed.
 */
export function parseNumberPrefix(text: string, zero = false): NumberPrefix {
  if (!isDigit(text[0])) return { kind: "missing" };
  let end = 0;
  while (end < text.length && !isBlank(text[end])) end++;
  const word = text.slice(0, end);
  let next = end;
  while (isBlank(text[next])) next++;
  const number = readNumber(word, zero);
  if (number === null || next >= text.length) return { kind: "malformed", prefix: word };
  return { kind: "ok", parts: number.parts, dot: number.dot, number: word, rest: text.slice(next) };
}

/**
 * The text without its decimal number prefix (spec 2.11 `compare-numbering`): the bare text when
 * the prefix is OK, else the whole text (missing and malformed prefixes are part of the name).
 * `zero` as in `parseNumberPrefix`: the effective numbering line says `start:0`.
 */
export function stripNumberPrefix(text: string, zero = false): string {
  const prefix = parseNumberPrefix(text, zero);
  return prefix.kind === "ok" ? prefix.rest : text;
}

/** A heading as the walker reads it: a `Section` of the model fits. `gap` marks a template pattern heading (spec 2.15 "Numbering template numbers"). */
export interface NumberedHeading {
  readonly line: number;
  readonly level: number;
  /** Stored text (spec 2.6): recognized tags peeled, no leading or trailing blanks. */
  readonly text: string;
  /** Template walk only: an UNKNOWN GAP among the siblings, never numbered itself, never a finding. */
  readonly gap?: boolean;
  /**
   * Target walk only (change C17): a heading covered by `[numbering:skip]` (the rule layer marks the
   * match and every heading inside its target section). It is not walked: no finding, no slot,
   * not a parent, no restart of a scope, whatever its level.
   */
  readonly skip?: boolean;
}

/** The six causes of spec 2.15, in the order of the check. */
export type NumberingCause = "missing" | "malformed" | "depth" | "parent" | "sequence" | "form";

interface FindingBase {
  readonly line: number;
  /** Stored text of the heading, as written (the `heading` member of a diagnostic, spec 8.1). */
  readonly heading: string;
}

/**
 * ONE finding of a numbered heading (spec 2.15 "Numbering check and findings"). `found` is the
 * number as written (`{number}`: the word of the prefix, without its final dot except for `form`;
 * `{prefix}`, the whole word, for `malformed`); `expected`,
 * `parent` and `prev` are CANONICAL numbers (final dot only under `:dot`).
 */
export type NumberingFinding =
  /** `MDTLE-H108`. `expected` is absent when it depends on an unknown template gap; `hint` is the fixed sentence of the non-ASCII and markup shapes (change C17). */
  | (FindingBase & { readonly cause: "missing"; readonly expected?: string; readonly hint?: string })
  /** `MDTLE-H109`. `hint` is the fixed sentence of the parenthesis and zero shapes (change C17). */
  | (FindingBase & { readonly cause: "malformed"; readonly found: string; readonly hint?: string })
  /** `MDTLE-H200`: `parts` parts written, `depth` expected. */
  | (FindingBase & { readonly cause: "depth"; readonly found: string; readonly parts: number; readonly depth: number })
  /** `MDTLE-H201`: `parent` is the reference number of the parent, `parentText` its stored text. */
  | (FindingBase & { readonly cause: "parent"; readonly found: string; readonly parent: string; readonly parentText: string })
  /** `MDTLE-H202`: `prev` is absent for the first sibling. */
  | (FindingBase & { readonly cause: "sequence"; readonly found: string; readonly expected: string; readonly prev?: string })
  /** `MDTLE-H203`: `form` is the form the tag requires. */
  | (FindingBase & { readonly cause: "form"; readonly found: string; readonly form: "dot" | "nodot" });

/** The number with its parts joined by `.` and a final `.` under `:dot` (spec 2.15 "CANONICAL form"). */
const canonical = (parts: readonly string[], config: NumberingConfig): string => `${parts.join(".")}${config.form === "dot" ? "." : ""}`;

/**
 * `{number}` of the depth, parent and sequence findings: the word as written WITHOUT its final dot
 * (worked examples 2 and 5 print `number '3'` for `3. Usage`); the form finding keeps the word as
 * written (`number '1.2.' has a final dot`).
 */
const shown = (prefix: Extract<NumberPrefix, { kind: "ok" }>): string => (prefix.dot ? prefix.number.slice(0, -1) : prefix.number);

/** The fixed hint sentences of spec 2.15 "Numbering messages and hints" (change C17), normative. */
const HINT_PARENTHESIS = "use a dot, not a parenthesis, after the number";
const HINT_ZERO = "a number part 0 needs :start:0 in the numbering tag";
const HINT_NON_ASCII = "write the number with ASCII digits 0-9";
const HINT_MARKUP = "write the number first, before any inline markup";

/** `W` starts with an ASCII digit and the first character after its run of ASCII digits and dots is `)`. */
function parenthesisAfterNumber(word: string): boolean {
  if (!isDigit(word[0])) return false;
  let index = 0;
  while (isDigit(word[index]) || word[index] === ".") index++;
  return word[index] === ")";
}

/** One or more of `*`, `_`, `` ` ``, `~` and then an ASCII digit. */
function digitAfterMarkup(text: string): boolean {
  let index = 0;
  while (index < text.length && "*_`~".includes(text[index] ?? "")) index++;
  return index > 0 && isDigit(text[index]);
}

/**
 * The hint of a stored text `text` with the prefix `prefix` (spec 2.15 "Numbering messages and
 * hints"): decided from the text before the cause, at most one, only for the causes missing
 * (non-ASCII digit, inline markup) and malformed (parenthesis, zero part without `start:0`).
 */
function hintOf(text: string, prefix: NumberPrefix, zero: boolean): string | undefined {
  if (prefix.kind === "malformed") {
    if (parenthesisAfterNumber(prefix.prefix)) return HINT_PARENTHESIS;
    if (zero) return undefined;
    const wide = parseNumberPrefix(text, true);
    return wide.kind === "ok" && wide.parts.includes("0") ? HINT_ZERO : undefined;
  }
  if (prefix.kind === "missing") {
    if (/^\p{Nd}/u.test(text)) return HINT_NON_ASCII;
    if (digitAfterMarkup(text)) return HINT_MARKUP;
  }
  return undefined;
}

/** `digits + 1` for a decimal digit string; the empty string (no sibling yet) gives `1`. */
function increment(digits: string): string {
  const out = [...digits];
  let index = out.length - 1;
  while (index >= 0 && out[index] === "9") out[index--] = "0";
  if (index < 0) return `1${out.join("")}`;
  out[index] = String(Number(out[index]) + 1);
  return out.join("");
}

/** A numbered ancestor: its level, stored text, reference number and the last part of its latest child. */
interface Frame {
  readonly level: number;
  readonly text: string;
  /** Reference number; null below an unknown template gap. */
  readonly ref: readonly string[] | null;
  /** Last part of the latest child: `""` none yet, null unknown (a template gap). */
  last: string | null;
}

/**
 * The walker (spec 2.15 "Numbering check and findings"): for each heading of level `from` or
 * deeper the stack of numbered ancestors gives the parent and the depth (nesting), the FIRST
 * cause in the order missing, malformed, depth, parent, sequence, form is reported (the form
 * only with `:dot` or `:nodot`), and the walk RESYNCS on the written last part (the expected
 * one for missing, malformed and depth). A heading below `from` empties the stack and restarts
 * the numbering. The findings come in heading order. Suppression is not known here: every
 * finding is returned and the reference moves regardless (spec 2.15 and 4.4).
 *
 * `config.start` (change C17): the first sibling of every run is expected to carry it, and the
 * part `0` is read only with `start:0`. A `skip` heading is jumped over (see `NumberedHeading`).
 *
 * Template gaps (`gap`): the parent's last part becomes unknown, so the next sibling is not
 * checked for sequence and an expected number that depends on the gap is left out.
 */
export function walkNumbering(headings: readonly NumberedHeading[], config: NumberingConfig): NumberingFinding[] {
  const root: Frame = { level: 0, text: "", ref: [], last: "" };
  const stack: Frame[] = [];
  const findings: NumberingFinding[] = [];
  const zero = config.start === 0;
  for (const heading of headings) {
    if (heading.skip === true) continue;
    if (heading.level < config.from) {
      stack.length = 0;
      root.last = "";
      continue;
    }
    while ((stack.at(-1)?.level ?? 0) >= heading.level) stack.pop();
    const parent = stack.at(-1) ?? root;
    if (heading.gap === true) {
      parent.last = null;
      continue;
    }
    const depth = stack.length + 1;
    // "None yet" (the empty string) is START; a last part of 0 under `start:0` is a different state.
    const nextLast = parent.last === null ? null : parent.last === "" ? String(config.start) : increment(parent.last);
    const expected = nextLast !== null && parent.ref !== null ? canonical([...parent.ref, nextLast], config) : undefined;
    const base = { line: heading.line, heading: heading.text };
    const prefix = parseNumberPrefix(heading.text, zero);
    let last = nextLast;
    let finding: NumberingFinding | undefined;
    const hint = hintOf(heading.text, prefix, zero);
    const withHint = hint === undefined ? {} : { hint };
    if (prefix.kind === "missing") {
      finding = { ...base, cause: "missing", expected, ...withHint };
    } else if (prefix.kind === "malformed") {
      finding = { ...base, cause: "malformed", found: prefix.prefix, ...withHint };
    } else if (prefix.parts.length !== depth) {
      finding = { ...base, cause: "depth", found: shown(prefix), parts: prefix.parts.length, depth };
    } else {
      last = prefix.parts[depth - 1] ?? "";
      const chain = prefix.parts.slice(0, -1);
      if (parent.ref !== null && chain.join(".") !== parent.ref.join(".")) {
        finding = { ...base, cause: "parent", found: shown(prefix), parent: canonical(parent.ref, config), parentText: parent.text };
      } else if (expected !== undefined && last !== nextLast) {
        const prev = parent.last === "" || parent.ref === null ? undefined : canonical([...parent.ref, parent.last ?? ""], config);
        finding = { ...base, cause: "sequence", found: shown(prefix), expected, prev };
      } else if (config.form === "dot" && !prefix.dot) {
        finding = { ...base, cause: "form", found: prefix.number, form: "dot" };
      } else if (config.form === "nodot" && prefix.dot) {
        finding = { ...base, cause: "form", found: prefix.number, form: "nodot" };
      }
    }
    if (finding !== undefined) findings.push(finding);
    parent.last = last;
    stack.push({ level: heading.level, text: heading.text, ref: parent.ref !== null && last !== null ? [...parent.ref, last] : null, last: "" });
  }
  return findings;
}

/**
 * The numbering tag as the messages print it, rebuilt from the configuration:
 * `[numbering:decimal]`, `[numbering:decimal:dot:from:3:start:0]`. The canonical form of spec 2.15
 * (change C17): lower case, the defaults `from` 2 and `start` 1 are left out (a tag written with
 * `:from:2:start:1` prints as `[numbering:decimal]`), the other parts come in the order form,
 * `from`, `start`. The written text of the tag is not stored.
 */
export function numberingTagText(config: NumberingConfig): string {
  const form = config.form === "none" ? "" : `:${config.form}`;
  const from = config.from === 2 ? "" : `:from:${config.from}`;
  const start = config.start === 1 ? "" : `:start:${config.start}`;
  return `[numbering:decimal${form}${from}${start}]`;
}

/** `; hint: {text}` appended to the detail of a finding that has a hint (spec 2.15 "Numbering messages and hints"). */
const hinted = (hint: string | undefined): string => (hint === undefined ? "" : `; hint: ${hint}`);

/**
 * The DETAIL of a finding (spec 2.15 findings table): the message after `'{text}': `, shared by
 * `MDTLE-H108` to `MDTLE-H203` and by `MDTLE-H204` (`Heading '{text}': template number: {detail}`). `tag` is
 * the numbering tag as written in the template (`numberingTagText` when only the configuration
 * is known).
 */
export function numberingDetail(finding: NumberingFinding, tag: string): string {
  switch (finding.cause) {
    case "missing":
      return `${finding.expected === undefined ? "no number" : `no number (expected '${finding.expected}')`}${hinted(finding.hint)}`;
    case "malformed":
      return `'${finding.found}' is not a valid number for ${tag}${hinted(finding.hint)}`;
    case "depth":
      return `number '${finding.found}' has ${finding.parts} part(s), expected ${finding.depth}`;
    case "parent":
      return `number '${finding.found}' does not extend the number '${finding.parent}' of its parent '${finding.parentText}'`;
    case "sequence":
      return finding.prev === undefined ? `number '${finding.found}' is the first of its siblings, expected '${finding.expected}'` : `number '${finding.found}' follows '${finding.prev}', expected '${finding.expected}'`;
    case "form":
      return finding.form === "dot" ? `number '${finding.found}' lacks the final dot required by ${tag}` : `number '${finding.found}' has a final dot, forbidden by ${tag}`;
  }
}
