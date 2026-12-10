/**
 * Category `heading` (docs/spec.md 4.3, codes MDTLE-H000-MDTLE-H999): heading
 * presence and order. Heading suffix tags are spec 2.6; the evaluation order
 * is spec 4.1 step 5. Every message carries the prefix `Heading: `.
 *
 * Every rule reads the positional run of `matchHeadings` (docs/grammar.md "Match
 * of T", spec 2.10 "Positional match", ADR 0012): the template headings of one level
 * and scope take the siblings of that level and scope in order, at the exact
 * level (change C10). MDTLE-H001 and MDTLE-H004 look at file-scope template
 * headings only; MDTLE-H003 at the first sibling each checked template-only
 * heading sets aside (both scopes); MDTLE-H005 at checked required pattern
 * headings (spec 2.10, both scopes), which MDTLE-H001 and MDTLE-H100 skip;
 * MDTLE-H006 at the sibling a required placeholder position took as a mismatch;
 * MDTLE-H007 at repeat sets below an explicit `min` (replacing MDTLE-H005 at zero);
 * MDTLE-H008 at repeat sets above an explicit `max`;
 * MDTLE-H009 at repeat sets with a pair out of the order of their order tag;
 * MDTLE-H104 at repeat sets with matching siblings after the end of their run (the tail);
 * MDTLE-H107 at repeat sets with an instance without the key of their `first:` order tag;
 * MDTLE-H100 at checked section-scope template
 * headings only; MDTLE-H101 at the direct children of each checked, matched
 * parent; MDTLE-H102 at the target headings under a
 * `[content:subheadings:disallow]` heading; MDTLE-H105 at the direct children of a
 * `[content:subheadings:no-extra]` heading's match; MDTLE-H106 (the only warning) at the tail
 * headings of each run that no error names; MDTLE-H103 at the later duplicate names of the
 * `[unique-headings-names]` scopes (spec 2.11); MDTLE-H108 to MDTLE-H203 at the headings without a number,
 * with a malformed one, of the wrong depth, parent, sequence or form under a template-wide `[numbering:decimal]` (spec 2.15: the numbering
 * walker of `src/engine/numbering.ts`, one cause per heading); MDTLE-H204 (template phase, template
 * error) at the wrong numbers written in the template headings (`numbering-template.ts`); MDTLE-H300 to MDTLE-H307 at the list of each effective
 * `[toc]` heading (spec 2.14: the findings of `src/engine/toc-check.ts`, ranked below). A repeat heading has one
 * `matchHeadings` entry per instance (spec 2.10 "Repeat rules"), so the
 * section-scope rules run once per instance; the order lists read entry 0.
 */
import { defineRule, report, setAnchorLine, setSequence, type AnyRule, type TargetContext, type TargetRule } from "../engine/rule.js";
import { headingMatches, headingPattern, headingPresence, isRepeatHeading, matchHeadings, textColumn, writtenPattern, type Diagnostic, type DocumentModel, type HeadingMatch, type HeadingRun, type Section } from "../engine/model.js";
import { compareOrderKeys, failingPiece, orderKey, orderTagText, type OrderTag } from "../engine/pattern.js";
import { numberingDetail, numberingTagText, stripNumberPrefix, walkNumbering, type NumberingCause, type NumberingFinding } from "../engine/numbering.js";
import { walkTemplateNumbering } from "../engine/numbering-template.js";
import { tocFindings } from "../engine/toc-check.js";
import { reprValue } from "../engine/values.js";
import type { PatternPiece, SourcePosition } from "../tags/ast.js";

/**
 * Template anchor of a heading finding (MDTLE-H001 to MDTLE-H003, MDTLE-H100 to MDTLE-H102):
 * the line of the template heading it is about (MDTLE-H101: the parent, MDTLE-H102:
 * the tagged heading). The pipeline stable-sorts the `headings` step
 * by it (interleaving in template heading order) and then clears it,
 * so it never reaches a reporter as a location in the target.
 */
const anchor = (section: Section): SourcePosition => ({ line: section.line, column: 1 });

/** `{in}` of spec 4.3: empty in file scope, `Section '{parent}': ` in section scope. */
const scopePrefix = (item: HeadingMatch): string => (item.scope === "section" && item.parentMatch !== null ? `Section '${item.parentMatch.text}': ` : "");

/**
 * `{min}` or `{max}` of spec 4.3: the `N` of the effective explicit bound of a REPEAT HEADING
 * (its first `[repeat-rules:same-level:min:N]` or `[repeat-rules:same-level:max:N]` tag, one
 * kind each, 2.10 "Repeat rules"); null without one, and for a heading that is no repeat
 * heading (invalid pattern MDTLE-S104, repeat tags ignored by MDTLE-S105).
 */
function explicitBound(section: Section, bound: "min" | "max"): number | null {
  if (!isRepeatHeading(section)) return null;
  const tag = section.tags.find((entry) => entry.kind === "repeat" && entry.bound === bound);
  return tag?.kind === "repeat" ? tag.n : null;
}

const explicitMin = (section: Section): number | null => explicitBound(section, "min");

/** `{piece}` of spec 4.3: a placeholder as written, or a literal in single quotes (2.10). */
const pieceText = (piece: PatternPiece): string => (piece.kind === "placeholder" ? piece.raw : piece.kind === "literal" ? `'${piece.text}'` : "");

/**
 * Checked required file-scope template headings without a match. A file-scope heading is
 * unchecked only when its pattern is invalid (MDTLE-S104, docs/grammar.md "Checked"). A pattern heading
 * is never MDTLE-H001: MDTLE-H005 replaces it (spec 2.10 "Presence").
 */
function missingInFile(matches: readonly HeadingMatch[]): HeadingMatch[] {
  return matches.filter((item) => item.scope === "file" && item.checked && item.match === null && headingPresence(item.section) === "required" && headingPattern(item.section) === null);
}

/** `MDTLE-H001` message (spec 4.3): second form when a same-text sibling comes later (2.10 3b). */
function missingMessage(item: HeadingMatch): string {
  const position = item.run?.positions.find((entry) => entry.index === item.index);
  const later = position?.foundLater ?? null;
  const hint = later === null ? "" : ` (found later at line ${later.line}, out of order)`;
  return `Heading: Missing required heading: '${item.section.text}'${hint}`;
}

/**
 * A required file-scope template heading needs the sibling at its position
 * (same level) to have the same text (spec 2.10 step 3b). Text comparison is
 * exact and case sensitive. Tags are already removed from both texts. A
 * missing section-scope heading is not this code. When a sibling with the
 * same text comes later in the run, the message names its line (owner
 * decision 6 of A72l); the finding keeps no anchor.
 */
const headingMissing = defineRule({
  code: "MDTLE-H001",
  name: "heading-missing",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => missingInFile(matchHeadings(context.template, context.target)).map((item) => report(headingMissing, missingMessage(item), anchor(item.section))),
});

/**
 * A checked `template-only` template heading must not appear in its scope
 * (the whole file, or the target section matched by its template parent):
 * every sibling with its text is set aside from the run, and the first of
 * them is an error (spec 2.10 step 1). Absent is the silent, correct outcome
 * (spec 2.6, 4.3). Findings follow the template heading order.
 */
const headingTemplateOnly = defineRule({
  code: "MDTLE-H003",
  name: "heading-template-only",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  // Target anchor (spec 4.4 DIR5): the first sibling the heading sets aside.
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section, setAside } = item;
      if (!item.checked || setAside === null || headingPresence(section) !== "template-only") {
        return [];
      }
      const diagnostic = report(headingTemplateOnly, `Heading: Heading '${section.text}' is marked [presence:template-only] ` + "and must not appear in the linted file", anchor(section));
      return [setAnchorLine(diagnostic, setAside.line)];
    }),
});

/**
 * File-scope template headings found in the target must keep their relative
 * order (spec 2.6, Q05). Every checked file-scope template heading counts,
 * whatever its presence mode. Its target index is its positional match. A heading
 * with no match (missing, template-only) is skipped (presence rules cover
 * it). Within one level the run is ordered by construction, so only an order
 * across levels can fail. The indices must be
 * non-decreasing, else one finding lists the file-scope template texts and
 * the target texts up to the deepest level of that list (at least 2).
 * It has no template anchor: it comes after the presence findings.
 */
const headingOrder = defineRule({
  code: "MDTLE-H004",
  name: "heading-order",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => {
    const targets = context.target.sections;
    // A heading with an invalid pattern (MDTLE-S104) is not checked and not listed (spec 2.6). A
    // repeat heading is listed once: its first instance is its match (spec 2.10).
    const fileScope = matchHeadings(context.template, context.target).filter((item) => item.scope === "file" && item.checked && item.instance === 0);
    const indices = fileScope.flatMap((item) => (item.match === null ? [] : [targets.indexOf(item.match)]));
    if (indices.slice(1).every((index, before) => (indices[before] ?? 0) <= index)) return [];
    const deepest = Math.max(2, ...fileScope.map((item) => item.section.level));
    const templateOrder = reprValue(fileScope.map((item) => item.section.text));
    const targetOrder = reprValue(targets.filter((section) => section.level <= deepest).map((section) => section.text));
    return [report(headingOrder, `Heading: Heading order mismatch: template order ${templateOrder} vs target order ${targetOrder}`)];
  },
});

/**
 * A checked, required PATTERN HEADING T (spec 2.10 "Presence", steps 3b, 3c, 3d3) whose
 * position took nothing: a literal pattern (no placeholder) whose next sibling differs or
 * is absent, or a placeholder pattern with no sibling left (a placeholder position with a
 * sibling left that does not match is MDTLE-H006); for a repeat heading, zero instances when
 * step 3d1 took no mismatch. Both scopes; `{in}` is
 * `Section '{parent}': ` in section scope, `{parent}` the target parent match. No anchor
 * (spec 4.4 DIR5), even in section scope, so only `disable-file MDTLE-H005` silences it. The
 * heading member is T's label (the pipeline names it from the template line).
 */
const headingPatternMissing = defineRule({
  code: "MDTLE-H005",
  name: "heading-pattern-missing",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section, match } = item;
      const pieces = headingPattern(section);
      if (!item.checked || match !== null || pieces === null) return [];
      if (headingPresence(section) !== "required") return [];
      // An explicit `min` decides alone, also at zero instances: MDTLE-H007 replaces MDTLE-H005 (2.10).
      if (explicitMin(section) !== null) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const placeholder = pieces.some((piece) => piece.kind === "placeholder");
      if (placeholder && (position?.next ?? null) !== null) return [];
      return [report(headingPatternMissing, `Heading: ${scopePrefix(item)}missing required heading matching ` + `[pattern:"${writtenPattern(section)}"] (H${section.level})`, anchor(section))];
    }),
});

/**
 * A checked, required PLACEHOLDER position (spec 2.10 steps 3c and 3d1) whose next sibling
 * does not match its pattern took that sibling as a MISMATCH: one finding on it, `{piece}` the
 * FAILING PIECE (2.10), `{in}` as MDTLE-H005. Only when a sibling was left (with none, MDTLE-H005
 * speaks). The mismatch is not a match (no content, sub-heading or section-scope check, not
 * in the order lists, never also MDTLE-H102). Anchor (spec 4.4 DIR5): the mismatched sibling's
 * line; the `heading` member is its text (spec 8.1).
 */
const headingPatternMismatch = defineRule({
  code: "MDTLE-H006",
  name: "heading-pattern-mismatch",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section, mismatch } = item;
      const pieces = headingPattern(section);
      // One position per scope: its entry 0 carries the mismatch (instances share it).
      if (!item.checked || item.instance !== 0 || mismatch === null || pieces === null) return [];
      const piece = failingPiece(pieces, mismatch.text);
      if (piece === null) return [];
      const diagnostic = report(headingPatternMismatch, `Heading: ${scopePrefix(item)}heading '${mismatch.text}' does not match ` + `[pattern:"${writtenPattern(section)}"] at ${pieceText(piece)}`, anchor(section));
      return [setAnchorLine({ ...diagnostic, heading: mismatch.text }, mismatch.line)];
    }),
});

/**
 * A checked REPEAT HEADING with an explicit `min` (spec 2.10 step 3d3, "Repeat rules"
 * "Defaults" and "Bounds"): fewer instances `n` than the `N` of its effective (first) `min`
 * tag, also at `n` 0, is one finding per repeat set (one per scope: per parent match or
 * instance in section scope). The default minimum (1 when required, 0 otherwise) is the
 * presence rule (MDTLE-H005), never this code. Anchor (spec 4.4 DIR5): the first instance; none
 * at zero instances (the pipeline then sorts it by template line, entries in parent order).
 * `{in}` as MDTLE-H005; the `heading` member is T's label (the pipeline names it, spec 8.1).
 */
const headingRepeatMin = defineRule({
  code: "MDTLE-H007",
  name: "heading-repeat-min",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section } = item;
      const min = explicitMin(section);
      // One repeat set per scope: its entry 0 (the instances share the position).
      if (!item.checked || item.instance !== 0 || min === null) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const instances = position?.instances ?? [];
      if (instances.length >= min) return [];
      const diagnostic = report(headingRepeatMin, `Heading: ${scopePrefix(item)}${instances.length} heading(s) match ` + `[pattern:"${writtenPattern(section)}"], minimum is ${min}`, anchor(section));
      const first = instances[0];
      return [first === undefined ? diagnostic : setAnchorLine(diagnostic, first.line)];
    }),
});

/**
 * A checked REPEAT HEADING with an explicit `max` (spec 2.10 step 3d3, "Repeat rules"
 * "Bounds"): more instances `n` than the `N` of its effective (first) `max` tag is one finding
 * per repeat set (one per scope: per parent match or instance in section scope). The bound
 * never stops the run: every matching sibling is an instance. There is no default maximum. A
 * `min` tag plays no part (MDTLE-H007). Anchor (spec 4.4 DIR5): the instance number `max + 1`.
 * `{in}` as MDTLE-H005; the `heading` member is T's label (the pipeline names it, spec 8.1).
 */
const headingRepeatMax = defineRule({
  code: "MDTLE-H008",
  name: "heading-repeat-max",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section } = item;
      const max = explicitBound(section, "max");
      // One repeat set per scope: its entry 0 (the instances share the position).
      if (!item.checked || item.instance !== 0 || max === null) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const instances = position?.instances ?? [];
      const over = instances[max];
      if (over === undefined) return [];
      const diagnostic = report(headingRepeatMax, `Heading: ${scopePrefix(item)}${instances.length} heading(s) match ` + `[pattern:"${writtenPattern(section)}"], maximum is ${max}`, anchor(section));
      return [setAnchorLine(diagnostic, over.line)];
    }),
});

/**
 * The effective (first, spec 2.10 "First tag of a kind") `[order:...]` tag of a REPEAT HEADING;
 * null without one and for a heading that is no repeat heading (no or invalid pattern, no
 * repeat tag, template-only: `MDTLE-S105`, `MDTLE-S104` or `MDTLE-S300` speak instead).
 */
function effectiveOrder(section: Section): OrderTag | null {
  if (!isRepeatHeading(section)) return null;
  const tag = section.tags.find((entry) => entry.kind === "order");
  return tag?.kind === "order" ? tag : null;
}

/**
 * A checked REPEAT HEADING with an effective order tag (spec 2.10 step 3d4, "Order"): the
 * adjacent pairs of its repeat set are the consecutive instances, in file order, among those
 * with an ORDER KEY (an instance without key, `first:` forms only, takes no part; MDTLE-H107
 * reports it). With `ascending` a pair is out of order when the later key is lower, with
 * `descending` when it is higher; equal keys pass. ONE finding per repeat set (one per scope:
 * per parent match or instance in section scope) with at least one pair out of order. Anchor
 * (spec 4.4 DIR5): the later instance of the FIRST pair out of order; `{text}` its text, `{prev}`
 * the earlier instance's text, `{count}` the pairs out of order, `{tag}` the order tag in its
 * canonical lowercase form, `{in}` as MDTLE-H005; the `heading` member is `{text}` (spec 8.1).
 */
const headingPatternOrder = defineRule({
  code: "MDTLE-H009",
  name: "heading-pattern-order",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section } = item;
      const order = effectiveOrder(section);
      // One repeat set per scope: its entry 0 (the instances share the position).
      if (!item.checked || item.instance !== 0 || order === null) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const keyed = (position?.instances ?? []).flatMap((instance) => {
        const key = orderKey(order.by, instance.text);
        return key === null ? [] : [{ instance, key }];
      });
      const sign = order.direction === "ascending" ? -1 : 1;
      const outOfOrder = keyed.slice(1).flatMap((later, at) => {
        const earlier = keyed[at];
        if (earlier === undefined) return [];
        const result = compareOrderKeys(order.by, later.key, earlier.key);
        return Math.sign(result) === sign ? [{ earlier: earlier.instance, later: later.instance }] : [];
      });
      const first = outOfOrder[0];
      if (first === undefined) return [];
      const diagnostic = report(
        headingPatternOrder,
        `Heading: ${scopePrefix(item)}heading '${first.later.text}' is not in ${order.direction} ` + `order after '${first.earlier.text}', ${outOfOrder.length} pair(s) out of order ` + orderTagText(order),
        anchor(section),
      );
      return [setAnchorLine({ ...diagnostic, heading: first.later.text }, first.later.line)];
    }),
});

/**
 * A checked REPEAT HEADING whose effective order tag is a `first:` form (spec 2.10 step 3d4,
 * "Order", A72m): ONE finding per repeat set (one per scope: per parent match or instance in
 * section scope), at any `n` of 1 or more, with at least one instance without ORDER KEY. The
 * whole-text forms give every instance a key, so never this code. Anchor (spec 4.4 DIR5): the
 * first instance without key; `{count}` the number of such instances, `{pylist}` their texts in
 * file order, `{kind}` the keyword of the form, `{placeholder}` the literal `{number}`, `{date}`
 * or `{semver}`, `{tag}` the order tag in its canonical lowercase form, `{in}` as MDTLE-H005; the
 * `heading` member is the anchor's text (spec 8.1).
 */
const headingOrderKeyMissing = defineRule({
  code: "MDTLE-H107",
  name: "heading-order-key-missing",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section } = item;
      const order = effectiveOrder(section);
      // One repeat set per scope: its entry 0 (the instances share the position).
      if (!item.checked || item.instance !== 0 || order === null) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const keyless = (position?.instances ?? []).filter((instance) => orderKey(order.by, instance.text) === null);
      const first = keyless[0];
      if (first === undefined) return [];
      const kind = order.by.slice("first-".length);
      const diagnostic = report(
        headingOrderKeyMissing,
        `Heading: ${scopePrefix(item)}${keyless.length} heading(s) have no ${kind} to order by ` + `${orderTagText(order)}, use a [pattern:...] with {${kind}}: ` + reprValue(keyless.map((instance) => instance.text)),
        anchor(section),
      );
      return [setAnchorLine({ ...diagnostic, heading: first.text }, first.line)];
    }),
});

/**
 * A checked REPEAT HEADING with tail siblings (spec 2.10 step 4, "Repeat rules", owner decision
 * 3 of A72k): the siblings after the end of the run whose text matches its pattern and that no
 * earlier repeat heading of the sequence lists (`repeatMisses` of its position) are ONE finding
 * per repeat set (one per scope: per parent match or instance in section scope). Anchor (spec
 * 4.4 DIR5): the first listed heading; `{count}` and `{pylist}` the listed headings in file
 * order, `{in}` as MDTLE-H005; the `heading` member is the anchor's text (spec 8.1).
 */
const headingRepeatMiss = defineRule({
  code: "MDTLE-H104",
  name: "heading-repeat-miss",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section } = item;
      // One repeat set per scope: its entry 0 (the instances share the position).
      if (!item.checked || item.instance !== 0) return [];
      const position = item.run?.positions.find((entry) => entry.index === item.index);
      const misses = position?.repeatMisses ?? [];
      const first = misses[0];
      if (first === undefined) return [];
      const diagnostic = report(
        headingRepeatMiss,
        `Heading: ${scopePrefix(item)}${misses.length} heading(s) match ` + `[pattern:"${writtenPattern(section)}"] after the end of its run ` + `[repeat-rules:same-level]: ${reprValue(misses.map((heading) => heading.text))}`,
        anchor(section),
      );
      return [setAnchorLine({ ...diagnostic, heading: first.text }, first.line)];
    }),
});

/**
 * A checked section-scope template heading (spec 2.6: H3 to H6 with a
 * template parent that is checked, matched and not template-only) needs a
 * positional match in the run inside the target section of its parent's
 * match: required, the sibling at its position with the same text (spec 2.10
 * step 3b). Optional and conditional headings may be absent; a template-only
 * one is MDTLE-H003. An unchecked heading (missing or optional parent) is never
 * reported, so one cause gives one finding (the parent's MDTLE-H001 or MDTLE-H100).
 */
const headingMissingInSection = defineRule({
  code: "MDTLE-H100",
  name: "heading-missing-in-section",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  // Target anchor (spec 4.4 DIR5): the line of the target parent heading (the parent's match).
  check: (context): Diagnostic[] =>
    matchHeadings(context.template, context.target).flatMap((item) => {
      const { section, match, parentMatch } = item;
      if (item.scope !== "section" || !item.checked || match !== null || parentMatch === null) {
        return [];
      }
      // A pattern heading is MDTLE-H005, never MDTLE-H100 (spec 2.10 "Presence").
      if (headingPresence(section) !== "required" || headingPattern(section) !== null) return [];
      const message = `Heading: Section '${parentMatch.text}': ` + `missing required heading '${section.text}' (H${section.level})`;
      const diagnostic = report(headingMissingInSection, message, anchor(section));
      return [setAnchorLine(diagnostic, parentMatch.line)];
    }),
});

/**
 * The direct children of each checked, matched, not template-only template
 * heading P (the section-scope template headings whose template parent is P)
 * keep their relative order inside the target section of P's match (spec 2.6).
 * Every checked child counts, whatever its presence mode; a child without match is
 * skipped (presence covers it). One finding per P at most: it lists the
 * children's texts and the texts of the target headings inside P's match up
 * to the deepest child level. File scope order stays MDTLE-H004.
 */
const headingOrderInSection = defineRule({
  code: "MDTLE-H101",
  name: "heading-order-in-section",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  // Target anchor (spec 4.4 DIR5): the line of the target parent heading (P's match).
  check: (context): Diagnostic[] => {
    const targets = context.target.sections;
    const matches = matchHeadings(context.template, context.target);
    // A child with an invalid pattern (MDTLE-S104) is not checked and not listed (spec 2.6). The
    // children of each match or instance of P, each once: a repeat child by its first instance.
    // Indexed once by (template parent, parent match), in `matches` order.
    const childrenOf = new Map<number, Map<Section, HeadingMatch[]>>();
    for (const item of matches) {
      const parentIndex = item.section.parent;
      if (item.scope !== "section" || !item.checked || item.instance !== 0 || parentIndex === null || item.parentMatch === null) continue;
      let byMatch = childrenOf.get(parentIndex);
      if (byMatch === undefined) {
        byMatch = new Map();
        childrenOf.set(parentIndex, byMatch);
      }
      const list = byMatch.get(item.parentMatch);
      if (list === undefined) byMatch.set(item.parentMatch, [item]);
      else list.push(item);
    }
    const positionOf = new Map<Section, number>();
    targets.forEach((heading, index) => {
      if (!positionOf.has(heading)) positionOf.set(heading, index);
    });
    return matches.flatMap((parent) => {
      const { section, match } = parent;
      if (!parent.checked || match === null || headingPresence(section) === "template-only") {
        return [];
      }
      const children = childrenOf.get(parent.index)?.get(match) ?? [];
      const indices = children.flatMap((item) => (item.match === null ? [] : [positionOf.get(item.match) ?? -1]));
      if (indices.slice(1).every((index, before) => (indices[before] ?? 0) <= index)) return [];
      const deepest = Math.max(...children.map((item) => item.section.level));
      const templateOrder = reprValue(children.map((item) => item.section.text));
      const targetOrder = reprValue(targets.filter((heading) => heading.line > match.line && heading.line <= match.endLine && heading.level <= deepest).map((heading) => heading.text));
      const diagnostic = report(headingOrderInSection, `Heading: Section '${match.text}': heading order mismatch: ` + `template order ${templateOrder} vs target order ${targetOrder}`, anchor(section));
      // Spec 8.1: `heading` is the target parent text (the pipeline keeps it).
      return [setAnchorLine({ ...diagnostic, heading: match.text }, match.line)];
    });
  },
});

/** True when the template heading carries `[content:subheadings:disallow]` (spec 2.6). */
const disallowsSubheadings = (section: Section): boolean => section.tags.some((tag) => tag.kind === "content" && tag.check === "subheadings-disallow");

/** True when template heading `index` is a descendant of template heading `root`. */
function inSubtree(sections: readonly Section[], index: number, root: number): boolean {
  let parent = sections[index]?.parent ?? null;
  while (parent !== null) {
    if (parent === root) return true;
    parent = sections[parent]?.parent ?? null;
  }
  return false;
}

/** True when target heading `heading` lies inside the target section of `section` (spec 2.6). */
const inside = (heading: Section, section: Section): boolean => heading.line > section.line && heading.line <= section.endLine;

/** A checked template heading that is not `[presence:template-only]` (spec 2.6 "Effective"). */
const usable = (item: HeadingMatch): boolean => item.checked && headingPresence(item.section) !== "template-only";

/**
 * One MDTLE-H102 or MDTLE-H105 finding: the reported target heading, the tagged heading D and its
 * match M.
 */
interface Unlisted {
  readonly heading: Section;
  readonly tag: Section;
  readonly match: Section;
}

/**
 * The MDTLE-H102 findings of a target (spec 2.6), before suppression and sorting: shared with
 * MDTLE-H105, which never reports a heading MDTLE-H102 reports (one heading, one finding).
 */
function unlistedHeadings(template: DocumentModel, target: DocumentModel): Unlisted[] {
  const templates = template.sections;
  const targets = target.sections;
  const matches = matchHeadings(template, target);
  // A sibling taken as a mismatch (MDTLE-H006) is never listed and never MDTLE-H102 (spec 2.10
  // "Interplay"); it still counts as unlisted for the topmost rule.
  const mismatches = new Set(matches.flatMap((item) => (item.mismatch === null ? [] : [item.mismatch])));
  /** Unlisted target heading -> innermost effective D (and its match M). */
  const unlisted = new Map<Section, { readonly tag: Section; readonly match: Section }>();
  for (const tagged of matches) {
    const match = tagged.match;
    if (!usable(tagged) || match === null || !disallowsSubheadings(tagged.section)) continue;
    const listing = matches.filter((item) => usable(item) && inSubtree(templates, item.index, tagged.index));
    for (const heading of targets) {
      if (!inside(heading, match)) continue;
      const listed =
        !mismatches.has(heading) && listing.some((item) => item.section.level === heading.level && headingMatches(item.section, heading.text) && (item.scope === "file" || (item.parentMatch !== null && inside(heading, item.parentMatch))));
      const known = unlisted.get(heading);
      if (!listed && (known === undefined || known.match.line < match.line)) {
        unlisted.set(heading, { tag: tagged.section, match });
      }
    }
  }
  const templateOnly = new Set(matches.flatMap((item) => (item.checked && item.setAside !== null ? [item.setAside] : [])));
  const hasUnlistedAncestor = (heading: Section): boolean => {
    let parent = heading.parent;
    while (parent !== null) {
      const ancestor = targets[parent];
      if (ancestor === undefined) return false;
      if (unlisted.has(ancestor)) return true;
      parent = ancestor.parent;
    }
    return false;
  };
  return targets.flatMap((heading) => {
    const owner = unlisted.get(heading);
    if (owner === undefined || templateOnly.has(heading) || mismatches.has(heading) || hasUnlistedAncestor(heading)) {
      return [];
    }
    return [{ heading, ...owner }];
  });
}

/**
 * `[content:subheadings:disallow]` on a checked, matched, not template-only
 * template heading D forbids, in the whole target section of D's match M,
 * every target heading the template does not list (spec 2.6). Listed: some
 * checked, not template-only template heading of D's subtree has its level,
 * its text (for a pattern heading, a text its pattern matches, spec 2.6
 * "Listed") and has it in scope; duplicates are listed.
 * Only the topmost unlisted heading of a subtree is reported, once, under the
 * innermost D for which it is unlisted. Listing reads levels and texts, not
 * positions. The first sibling a checked template-only heading sets aside is
 * MDTLE-H003's: never reported here, still unlisted for the topmost rule.
 */
const headingUnlisted = defineRule({
  code: "MDTLE-H102",
  name: "heading-unlisted",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  // Target anchor (spec 4.4 DIR5): the line of the unlisted target heading.
  check: (context): Diagnostic[] => {
    const found = unlistedHeadings(context.template, context.target);
    // Spec 4.3: sorted by the tagged template heading, then by target line (stable).
    found.sort((a, b) => a.tag.line - b.tag.line);
    return found.map(({ heading, tag, match }) => {
      const diagnostic = report(headingUnlisted, `Heading: Section '${match.text}': heading '${heading.text}' at level H${heading.level} ` + "is not in the template [content:subheadings:disallow]", anchor(tag));
      // Spec 8.1: `heading` is the unlisted target heading text (the pipeline keeps it).
      return setAnchorLine({ ...diagnostic, heading: heading.text }, heading.line);
    });
  },
});

/** True when the template heading carries `[content:subheadings:no-extra]` (spec 2.6). */
const forbidsExtraSubheadings = (section: Section): boolean => section.tags.some((tag) => tag.kind === "content" && tag.check === "subheadings-no-extra");

/** The distinct runs of a target (spec 2.10 "Positional match"), in first-seen order. */
const runsOf = (matches: readonly HeadingMatch[]): HeadingRun[] => [...new Set(matches.flatMap((item) => (item.run === null ? [] : [item.run])))];

/**
 * The MDTLE-H105 findings of a target (spec 2.6 "Second sub-heading tag"), before suppression and
 * sorting: shared with MDTLE-H106, which never lists a heading MDTLE-H105 reports (one heading, one
 * finding).
 */
function undeclaredHeadings(template: DocumentModel, target: DocumentModel): Unlisted[] {
  const targets = target.sections;
  const matches = matchHeadings(template, target);
  const runs = runsOf(matches);
  const positions = runs.flatMap((run) => run.positions);
  // One heading, one finding: MDTLE-H003 (and every set-aside sibling), MDTLE-H102, MDTLE-H104.
  const named = new Set<Section>([...runs.flatMap((run) => run.setAside), ...positions.flatMap((position) => position.repeatMisses), ...unlistedHeadings(template, target).map((item) => item.heading)]);
  const reported = new Set<Section>();
  const found: Unlisted[] = [];
  for (const tagged of matches) {
    const match = tagged.match;
    if (!usable(tagged) || match === null || !forbidsExtraSubheadings(tagged.section)) continue;
    // Declared: taken by a position of D's template children, as a match or a mismatch.
    const declared = new Set(positions.flatMap((position) => (template.sections[position.index]?.parent === tagged.index ? [...position.instances, ...(position.mismatch === null ? [] : [position.mismatch])] : [])));
    for (const heading of targets) {
      const direct = heading.parent !== null && targets[heading.parent] === match;
      if (!direct || declared.has(heading) || named.has(heading) || reported.has(heading)) {
        continue;
      }
      reported.add(heading);
      found.push({ heading, tag: tagged.section, match });
    }
  }
  return found;
}

/**
 * `[content:subheadings:no-extra]` on a checked, matched, not template-only template heading D
 * (each instance of a repeat heading, spec 2.6 "Second sub-heading tag", A72k): every DIRECT
 * target child X of D's match M (target parent M, any level) must be DECLARED, taken by a
 * position of D's template children (template parent D), as a match or a mismatch (MDTLE-H006).
 * Each undeclared X is one finding, in file order, except a heading that gets MDTLE-H003, MDTLE-H102
 * or MDTLE-H104 (one heading, one finding). A set-aside sibling (2.10 step 1) is never reported
 * here: the first is MDTLE-H003's, a second is subject only to MDTLE-H102 (2.10 "Interplay"). A deeper
 * heading is never reported by D. Two tagged headings sharing one X: the first in template
 * order owns it.
 */
const headingSubheadingsOnlyDeclared = defineRule({
  code: "MDTLE-H105",
  name: "heading-subheadings-only-declared",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  // Target anchor (spec 4.4 DIR5): the line of the undeclared direct child.
  check: (context): Diagnostic[] => {
    const found = undeclaredHeadings(context.template, context.target);
    // Spec 4.3: sorted by the tagged template heading, then by target line (stable).
    found.sort((a, b) => a.tag.line - b.tag.line);
    return found.map(({ heading, tag, match }) => {
      const diagnostic = report(headingSubheadingsOnlyDeclared, `Heading: Section '${match.text}': heading '${heading.text}' at level H${heading.level} ` + "is not declared at this position [content:subheadings:no-extra]", anchor(tag));
      // Spec 8.1: `heading` is the undeclared target heading text (the pipeline keeps it).
      return setAnchorLine({ ...diagnostic, heading: heading.text }, heading.line);
    });
  },
});

/**
 * True for a REQUIRED exact-text template heading with empty text: the one MDTLE-H001 or MDTLE-H100
 * already reports. An optional, conditional or pattern heading is never one.
 */
const isReportedEmpty = (section: Section | undefined): boolean => section !== undefined && headingPresence(section) === "required" && headingPattern(section) === null && section.text === "";

/**
 * The tail of each run (docs/grammar.md "Extra", spec 2.10 step 4, owner decision 4 of A72l): the extra
 * headings that no error names are ONE warning per run (one sequence in one scope: once per
 * level in file scope, once per level and per parent match or instance in section scope), in
 * file order. Left out, decided before suppression (4.1 step 8): the tail siblings MDTLE-H104 lists
 * (`repeatMisses`), MDTLE-H105 reports or MDTLE-H102 reports, every heading inside a stray block whose
 * topmost unlisted heading gets MDTLE-H102, and a heading an overlapping run of the same level sets
 * aside (MDTLE-H003) or takes (a match or a mismatch). A level and scope without position has no
 * run and no tail: its headings are free detail. A run whose template headings are all
 * REQUIRED exact-text headings with empty text (the template-body `# [unique-headings-names]`
 * line, which MDTLE-H001 already reports) gives no MDTLE-H106; an optional, conditional or pattern
 * heading keeps its MDTLE-H106. Sorted by the
 * template line of the LAST position of the sequence (4.3), then by target line. Anchor (spec 4.4
 * DIR5): the first listed heading; `{in}` as MDTLE-H005, `{n}` the level of the run; the `heading`
 * member is the anchor's text (spec 8.1).
 */
const headingExtra = defineRule({
  code: "MDTLE-H106",
  name: "heading-extra",
  severity: "warning",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => {
    const runs = runsOf(matchHeadings(context.template, context.target));
    const targets = context.target.sections;
    const unlisted = new Set(unlistedHeadings(context.template, context.target).map((item) => item.heading));
    const positions = runs.flatMap((run) => run.positions);
    // One heading, one finding: the errors MDTLE-H102, MDTLE-H104 and MDTLE-H105 replace the warning. Runs of
    // one level can overlap (a file-scope run and a section-scope run, or two section scopes):
    // a heading another run sets aside (MDTLE-H003) or takes (a match, or a mismatch, MDTLE-H006) is no
    // extra there either.
    const named = new Set<Section>([
      ...unlisted,
      ...positions.flatMap((position) => position.repeatMisses),
      ...undeclaredHeadings(context.template, context.target).map((item) => item.heading),
      ...runs.flatMap((run) => run.setAside),
      ...positions.flatMap((position) => [...position.instances, ...(position.mismatch === null ? [] : [position.mismatch])]),
    ]);
    // Inside a stray block: some target ancestor of the heading gets MDTLE-H102.
    const inStrayBlock = (heading: Section): boolean => {
      let parent = heading.parent;
      while (parent !== null) {
        const ancestor = targets[parent];
        if (ancestor === undefined) return false;
        if (unlisted.has(ancestor)) return true;
        parent = ancestor.parent;
      }
      return false;
    };
    const found = runs.flatMap((run) => {
      const allEmpty = run.positions.every((position) => isReportedEmpty(context.template.sections[position.index]));
      if (allEmpty) return [];
      const lastIndex = run.positions.at(-1)?.index;
      const last = lastIndex === undefined ? undefined : context.template.sections[lastIndex];
      const extras = run.tail.filter((heading) => !named.has(heading) && !inStrayBlock(heading));
      const first = extras[0];
      return last === undefined || first === undefined ? [] : [{ run, last, extras, first }];
    });
    found.sort((a, b) => a.last.line - b.last.line || a.first.line - b.first.line);
    return found.map(({ run, last, extras, first }) => {
      const scope = run.scope === "section" && run.parentMatch !== null ? `Section '${run.parentMatch.text}': ` : "";
      const diagnostic = report(headingExtra, `Heading: ${scope}${extras.length} extra heading(s) at level H${run.level} after the ` + `template headings: ${reprValue(extras.map((heading) => heading.text))}`, anchor(last));
      return setAnchorLine({ ...diagnostic, heading: first.text }, first.line);
    });
  },
});

/** FOLDING of spec 2.11: `toLowerCase()` of the whole text, then code-unit equality. */
const fold = (text: string): string => text.toLowerCase();

/** One scope of spec 2.11: its target headings in file order and the option of the tag that owns it. */
interface UniqueNameScope {
  readonly headings: readonly Section[];
  /** `compare-numbering` of the FIRST `[unique-headings-names]` tag of the scope (spec 2.11). */
  readonly compareNumbering: boolean;
}

/**
 * The scopes of spec 2.11: the whole file under the template-wide switch, and the REGION of each
 * match or instance M of an effective tagged heading (checked, matched, not template-only, as
 * `[content:subheadings:disallow]`): M and every target heading inside its target section.
 */
function uniqueNameScopes(template: DocumentModel, target: DocumentModel): UniqueNameScope[] {
  const targets = target.sections;
  const regions = matchHeadings(template, target).flatMap((item): UniqueNameScope[] => {
    const match = item.match;
    const tag = item.section.tags.find((entry) => entry.kind === "unique-names");
    if (!usable(item) || match === null || tag?.kind !== "unique-names") return [];
    return [{ headings: targets.filter((heading) => heading === match || inside(heading, match)), compareNumbering: tag.compareNumbering }];
  });
  return template.uniqueHeadingNames ? [{ headings: targets, compareNumbering: template.uniqueHeadingNamesCompareNumbering }, ...regions] : regions;
}

/**
 * `[unique-headings-names]` (spec 2.11, ADR 0013): in each scope the first target heading of a
 * folded text passes and every later one is a duplicate. Scopes are nested or disjoint, so a
 * heading gets at most ONE finding; `{line}` is the earliest same-text heading over all the
 * scopes that contain it (the earliest wins). Each scope compares with the key of its OWN tag (the
 * template-wide scope with the first template-wide line, a region with the first
 * `[unique-headings-names]` tag of its heading, spec 2.11 and 2.15 m6): a heading X is reported when
 * some scope that contains X holds an earlier heading with the same key in that scope, and `{line}`
 * is the earliest such heading over all those scopes. Additive: it reads only the target headings
 * and the regions, and no other rule reads it. No template anchor, so the pipeline emits it
 * after every other step 5 finding (registered after MDTLE-H004), in target line order. Anchor
 * (spec 4.4 DIR5): the later heading's line; the `heading` member is its text (spec 8.1).
 * With `compare-numbering` a scope compares the folded text without its decimal number prefix
 * (`stripNumberPrefix`, spec 2.11 and 2.15); the printed text is never stripped.
 */
const headingUniqueNames = defineRule({
  code: "MDTLE-H103",
  name: "heading-unique-names",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => {
    /** Later duplicate -> line of the earliest same-text heading of its scopes. */
    const firstLine = new Map<Section, number>();
    for (const scope of uniqueNameScopes(context.template, context.target)) {
      const seen = new Map<string, Section>();
      for (const heading of scope.headings) {
        // The KEY of the scope's own tag: the text without its number prefix under `compare-numbering`.
        const key = fold(scope.compareNumbering ? stripNumberPrefix(heading.text, context.template.numbering?.start === 0) : heading.text);
        const first = seen.get(key);
        if (first === undefined) {
          seen.set(key, heading);
          continue;
        }
        const known = firstLine.get(heading);
        if (known === undefined || first.line < known) firstLine.set(heading, first.line);
      }
    }
    return context.target.sections.flatMap((heading) => {
      const line = firstLine.get(heading);
      if (line === undefined) return [];
      const diagnostic = report(headingUniqueNames, `Heading: duplicate heading name '${heading.text}' (first at line ${line})`);
      return [setAnchorLine({ ...diagnostic, heading: heading.text }, heading.line)];
    });
  },
});

/**
 * The target headings that `[numbering:skip]` excludes from the numbering walk (spec 2.15 "Numbering
 * skip", change C17): for each effective tagged template heading D (checked, not template-only; as
 * the per-heading `[unique-headings-names]` switch) the match M of D (each instance of a pattern or
 * repeat heading) and every target heading inside the target section of M. A D without match skips
 * nothing; the walker itself matches nothing.
 */
function skippedHeadings(template: DocumentModel, target: DocumentModel): Set<Section> {
  const skipped = new Set<Section>();
  for (const item of matchHeadings(template, target)) {
    const match = item.match;
    if (!usable(item) || match === null || !item.section.tags.some((tag) => tag.kind === "numbering-skip")) continue;
    skipped.add(match);
    for (const heading of target.sections) if (inside(heading, match)) skipped.add(heading);
  }
  return skipped;
}

/**
 * The numbering findings of a target (spec 2.15), in target line order, ONE walk per target (cached:
 * every numbering rule reads the same list, so the resync never depends on which rules are
 * registered). Empty when the template has no `[numbering:decimal]` line.
 */
const NUMBERING_FINDINGS = new WeakMap<TargetContext, readonly NumberingFinding[]>();

function numberingFindings(context: TargetContext): readonly NumberingFinding[] {
  const known = NUMBERING_FINDINGS.get(context);
  if (known !== undefined) return known;
  const config = context.template.numbering;
  const skipped = config === null ? new Set<Section>() : skippedHeadings(context.template, context.target);
  const found =
    config === null
      ? []
      : walkNumbering(
          context.target.sections.map((heading) => ({ line: heading.line, level: heading.level, text: heading.text, skip: skipped.has(heading) })),
          config,
        );
  NUMBERING_FINDINGS.set(context, found);
  return found;
}

/**
 * The diagnostics of `rule` among the numbering findings (the findings of `cause`). The pipeline
 * appends the unanchored findings in registry order, so each one records its rank in the list of
 * ALL the numbering findings (sequence 1 and up) and the `headings` step sorts by it: target line
 * order across the codes, after `MDTLE-H103` (sequence 0) and before the TOC findings, whose ranks
 * start after the last numbering one (spec 2.15 "Emission order"). The `heading` member is the
 * stored text of the heading; the target anchor line (DIR5) is the heading line.
 */
function reportNumbering(rule: TargetRule, cause: NumberingCause, context: TargetContext): Diagnostic[] {
  const config = context.template.numbering;
  if (config === null) return [];
  return numberingFindings(context).flatMap((found, index) => {
    if (found.cause !== cause) return [];
    const diagnostic = { ...report(rule, `Heading: '${found.heading}': ${numberingDetail(found, numberingTagText(config))}`), heading: found.heading };
    return [setSequence(setAnchorLine(diagnostic, found.line), index + 1)];
  });
}

/**
 * A numbered heading (level `from` or deeper, spec 2.15) whose text has no number prefix: error
 * `MDTLE-H108`, anchored on the heading line, `{expected}` the canonical number (left out after an
 * unknown pattern gap in the template walk only). Active only with a `[numbering:decimal]` line.
 */
const headingNumberMissing = defineRule({
  code: "MDTLE-H108",
  name: "heading-number-missing",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberMissing, "missing", context),
});

/**
 * A numbered heading whose first word starts with a digit but is not a number followed by text
 * (`1)Setup`, `1.Setup`, `01. Setup`, `3D models`, a lone `1.`; spec 2.15 prefix parser): error
 * `MDTLE-H109`, anchored on the heading line, `{prefix}` the word.
 */
const headingNumberMalformed = defineRule({
  code: "MDTLE-H109",
  name: "heading-number-malformed",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberMalformed, "malformed", context),
});

/**
 * A numbered heading whose number has not as many parts as its nesting depth (`1.1.1` for an H3
 * under an H2, a plain `3.` for an H3; spec 2.15, the depth counts the numbered ancestors, not
 * the level): error `MDTLE-H200`, anchored on the heading line, `{number}` the word without its final
 * dot.
 */
const headingNumberDepth = defineRule({
  code: "MDTLE-H200",
  name: "heading-number-depth",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberDepth, "depth", context),
});

/**
 * A numbered heading whose number has the right depth but whose leading parts are not the
 * reference number of its parent (`2.1` under `1. Install`; spec 2.15): error `MDTLE-H201`, anchored
 * on the heading line. Only under a numbered parent.
 */
const headingNumberParent = defineRule({
  code: "MDTLE-H201",
  name: "heading-number-parent",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberParent, "parent", context),
});

/**
 * A numbered heading whose last part is not the previous sibling's plus one (1 for the first
 * sibling; spec 2.15): error `MDTLE-H202`, anchored on the heading line. The walk resyncs on the
 * written part, so one deleted section is ONE finding.
 */
const headingNumberSequence = defineRule({
  code: "MDTLE-H202",
  name: "heading-number-sequence",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberSequence, "sequence", context),
});

/**
 * A number whose final dot disagrees with the form the numbering tag asks for (`1.2` under `:dot`,
 * `1.2.` under `:nodot`; spec 2.15): error `MDTLE-H203`, anchored on the heading line, `{number}` the
 * word as written. Only under `:dot` or `:nodot` (the walker never reports a form for a tag
 * without argument), and only when no earlier cause applies: a wrong number AND a wrong form
 * give the number finding alone.
 */
const headingNumberForm = defineRule({
  code: "MDTLE-H203",
  name: "heading-number-form",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportNumbering(headingNumberForm, "form", context),
});

/**
 * The numbers written in the TEMPLATE headings (spec 2.15 "Numbering template numbers"): the same
 * walker as a target, through `walkTemplateNumbering`, so the two checks cannot drift. A TEMPLATE
 * ERROR (2.7) like `MDTLE-S107`: error `MDTLE-H204`, one per template heading at most, at the template line
 * and the column of the first character of the heading text; never suppressible (the template
 * carries no directives, DIR4 and DIR6). Nothing without a `[numbering:decimal]` line.
 */
const headingNumberTemplate = defineRule({
  code: "MDTLE-H204",
  name: "heading-number-template",
  severity: "error",
  category: "heading",
  phase: "template",
  check: (context): Diagnostic[] => {
    const { template } = context;
    const config = template.numbering;
    if (config === null) return [];
    const tag = numberingTagText(config);
    return walkTemplateNumbering(template.sections, config).map((found) => report(headingNumberTemplate, `Heading '${found.heading}': template number: ${numberingDetail(found, tag)}`, { line: found.line, column: textColumn(template, found.line) }));
  },
});

/**
 * The diagnostics of `rule` among the TOC findings. The pipeline appends the unanchored findings
 * in registry order, so each one records its rank in the list of ALL the TOC codes (sequence 1
 * and up, `setSequence`) and the `headings` step sorts by it (spec 2.14 "Emission order").
 * No template anchor: the `heading` member is set here, the target anchor line is kept apart.
 */
function reportToc(rule: TargetRule, context: TargetContext): Diagnostic[] {
  // The TOC ranks follow the numbering ranks (spec 2.15: numbering findings come first).
  const after = numberingFindings(context).length;
  return tocFindings(context).flatMap((found, index) => {
    if (found.code !== rule.code) return [];
    const diagnostic = { ...report(rule, found.message), heading: found.heading };
    return [setSequence(setAnchorLine(diagnostic, found.line), after + index + 1)];
  });
}

/**
 * `[toc]` (spec 2.14) on an effective template heading D: the first list block after the match M
 * and before the next heading of the file must exist when the file has headings to list. Error
 * `MDTLE-H300`, once per TOC, anchored on the line of M. A list only in a fence, before M or after a
 * later heading is no block. The check reads the rows of `src/engine/toc.ts`, never its own.
 */
const tocEmpty = defineRule({
  code: "MDTLE-H300",
  name: "toc-empty",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEmpty, context),
});

/**
 * A NOT-LINK item of the selected block of a TOC (spec 2.13 "Item content": any reason) is not a
 * table of contents entry: error `MDTLE-H301` per item, anchored on its first line; it lists nothing,
 * so the heading it should list is also `MDTLE-H302`.
 */
const tocEntryNotLink = defineRule({
  code: "MDTLE-H301",
  name: "toc-entry-not-link",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryNotLink, context),
});

/**
 * The rows of a TOC without a paired entry (spec 2.14 step 4: entries pair with rows by anchor,
 * then position): one error `MDTLE-H302` per TOC, `{count}` and `{pylist}` the raw contents of the
 * unlisted headings in row order, anchored on the line of M.
 */
const tocHeadingUnlisted = defineRule({
  code: "MDTLE-H302",
  name: "toc-heading-unlisted",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocHeadingUnlisted, context),
});

/**
 * An ENTRY of the selected block whose anchor no row has (spec 2.14 step 4: a dead anchor, also a
 * heading renamed after the list was written, or an anchor of another slug mode): error `MDTLE-H303`
 * per entry, anchored on its first line. `{text}` and `{anchor}` are as written; the entry pairs
 * with nothing, so its heading may also be `MDTLE-H302`.
 */
const tocEntryDead = defineRule({
  code: "MDTLE-H303",
  name: "toc-entry-dead",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryDead, context),
});

/**
 * A paired ENTRY (same anchor, same position among the rows of that slug, spec 2.14 step 4) whose
 * text differs from the entry text of its row (string equality, escapes as written): error
 * `MDTLE-H304` per entry, anchored on its first line. `{heading}` is the raw content of the row heading.
 */
const tocEntryText = defineRule({
  code: "MDTLE-H304",
  name: "toc-entry-text",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryText, context),
});

/**
 * Paired ENTRIES in line order whose row index drops (spec 2.14 step 5, ORDER): one error `MDTLE-H305`
 * per TOC for the first such pair, anchored on the first line of the later entry; `{prev}` is the
 * earlier entry text and `{count}` the number of such pairs.
 */
const tocEntryOrder = defineRule({
  code: "MDTLE-H305",
  name: "toc-entry-order",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryOrder, context),
});

/**
 * A paired ENTRY whose reader `depth` differs from the expected depth of its row (spec 2.14 step 5,
 * DEPTH: the nesting algorithm over the relative levels of the rows, never a heading level): error
 * `MDTLE-H306` per entry, anchored on its first line, `{k}` the entry depth and `{d}` the expected one.
 */
const tocEntryDepth = defineRule({
  code: "MDTLE-H306",
  name: "toc-entry-depth",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryDepth, context),
});

/**
 * An ENTRY past the last row of its anchor (spec 2.14 step 4, REPEAT; the entries `a`, `a-1`, `a-1`
 * of quirk Q-T2 are not repeats): error `MDTLE-H307` per entry, anchored on its first line. `{heading}`
 * is the raw content of the heading of the last row of that anchor.
 */
const tocEntryDuplicate = defineRule({
  code: "MDTLE-H307",
  name: "toc-entry-duplicate",
  severity: "error",
  category: "heading",
  phase: "target",
  step: "headings",
  check: (context): Diagnostic[] => reportToc(tocEntryDuplicate, context),
});

// Registry order is code order: findings on one template line keep it (spec 4.3, stable sort).
// MDTLE-H103 has no template anchor and comes after MDTLE-H004, so it is emitted last in step 5 (2.11);
// the numbering findings (MDTLE-H108 and up, 2.15) follow it, then the TOC findings (MDTLE-H300 and up,
// 2.14), ordered by `setSequence`, not by registry order.
export const rules: readonly AnyRule[] = [
  headingMissing,
  headingTemplateOnly,
  headingOrder,
  headingPatternMissing,
  headingPatternMismatch,
  headingRepeatMin,
  headingRepeatMax,
  headingPatternOrder,
  headingMissingInSection,
  headingOrderInSection,
  headingUnlisted,
  headingRepeatMiss,
  headingSubheadingsOnlyDeclared,
  headingExtra,
  headingOrderKeyMissing,
  headingUniqueNames,
  headingNumberMissing,
  headingNumberMalformed,
  headingNumberDepth,
  headingNumberParent,
  headingNumberSequence,
  headingNumberForm,
  headingNumberTemplate,
  tocEmpty,
  tocEntryNotLink,
  tocHeadingUnlisted,
  tocEntryDead,
  tocEntryText,
  tocEntryOrder,
  tocEntryDepth,
  tocEntryDuplicate,
  // new:rule inserts above this line
];
