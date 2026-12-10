/**
 * Category `content` (docs/spec.md 4.3, codes MDTLE-C000-MDTLE-C999): section body
 * rules (spec 2.6, 4.1 step 6). All codes of the category are ported.
 *
 * Order: one section after the other, the five
 * codes inside a section. Each rule tags its findings with the template
 * section index (`reportSection`) and the pipeline stable-sorts the `content`
 * step by it. The finding anchors on the target heading of the checked
 * section (spec 4.4 DIR5).
 */
import { defineRule, reportSection, type AnyRule, type TargetContext } from "../engine/rule.js";
import { matchHeadings, matchLabel, sectionIndexAt, type Diagnostic, type DocumentModel, type Section } from "../engine/model.js";
import type { BoundBlockKind, CommentTag } from "../tags/ast.js";
import { classifyLine, isBlankLine, type LineKind } from "../tags/line-kind.js";

/** A checked template section, its target match and the message label. */
interface CheckedSection {
  readonly section: Section;
  readonly index: number;
  readonly found: Section;
  readonly label: string;
}

/**
 * The template sections a content rule checks (spec 2.6): every checked
 * template heading with a positional match, the sibling its position took
 * (2.10 "Positional match"), for every presence mode (ADR 0012);
 * for a pattern heading, the sibling its pattern matched
 * (2.10 MATCH), and for a repeat heading each instance (one `matchHeadings`
 * entry per instance, anchored on it). A sibling taken as a mismatch (MDTLE-H006)
 * is no match and is never read. Skipped otherwise: a missing heading is reported once
 * by the heading rules, not here; a template-only heading is not a position.
 * The label is `matchLabel` (`src/engine/model.ts`).
 */
function checkedSections(context: TargetContext): CheckedSection[] {
  return matchHeadings(context.template, context.target).flatMap((item) => {
    const { section, index, match } = item;
    if (!item.checked || match === null) return [];
    return [{ section, index, found: match, label: matchLabel(item, match) }];
  });
}

/** Blank test of the whitespace set (not `String.trim`, see src/tags/line-kind.ts). */
const isBlank = isBlankLine;

/** The one line classifier of the table and list rules; the parser binds a tag comment with the same one. */
export { classifyLine, type LineKind };

/** True when the template section carries the tag `[content:<check>]`. */
function hasContentTag(section: Section, check: "non-empty"): boolean {
  return section.tags.some((tag) => tag.kind === "content" && tag.check === check);
}

/**
 * Value of the FIRST `[content:<bound>-lines:N]` tag of the template section
 * (the leftmost one wins; tags are in source order), or
 * null. A malformed N is not a tag: the parser reports it as MDTLE-S102 only.
 */
function lineBound(section: Section, bound: "min" | "max"): number | null {
  for (const tag of section.tags) {
    if (tag.kind === "content-lines" && tag.bound === bound) return tag.value;
  }
  return null;
}

/** Lines of `body` that are not blank. */
function nonBlankLineCount(body: string): number {
  return body.split("\n").filter((line) => !isBlank(line)).length;
}

const contentNonEmpty = defineRule({
  code: "MDTLE-C001",
  name: "content-non-empty",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] =>
    checkedSections(context).flatMap(({ section, index, found, label }) => {
      if (!hasContentTag(section, "non-empty")) return [];
      if (!isBlank(found.body)) return [];
      return [reportSection(contentNonEmpty, `${label}: [content:non-empty] section body is empty`, index, found.line)];
    }),
});

/**
 * Line kinds of the body of target section `found`, one per body line. Fenced lines (the whole
 * fence, markers included, as the lexer found it) are `fence`: a tag never scans a fence.
 * The body starts on the line after the heading.
 */
function sectionLineKinds(target: DocumentModel, found: Section): LineKind[] {
  const fenced = new Set<number>();
  for (const block of target.document.body) {
    if (block.kind !== "fence") continue;
    for (let line = block.line; line <= block.endLine; line += 1) fenced.add(line);
  }
  return found.body.split("\n").map((text, offset) => classifyLine(text, fenced.has(found.line + 1 + offset)));
}

/** A well-formed next-block tag comment of the template and the template section it sits in. */
interface AttachedTag {
  readonly entry: CommentTag;
  /** Index in `template.sections`; -1 before the first heading. */
  readonly sectionIndex: number;
}

function attachedTags(template: DocumentModel): AttachedTag[] {
  return template.document.commentTags.map((entry) => ({ entry, sectionIndex: sectionIndexAt(template, entry.tag.position.line) }));
}

const BLOCK_NAME: Record<BoundBlockKind, string> = { table: "a table", list: "a list", fence: "a fenced code block", paragraph: "a paragraph" };

/** `Section '...'` of the first checked entry of the tag's section, else `Template line N`. */
function tagLabel(context: TargetContext, item: AttachedTag): { readonly label: string; readonly anchor: number | null } {
  const first = checkedSections(context).find((checked) => checked.index === item.sectionIndex);
  return { label: first?.label ?? `Template line ${item.entry.tag.position.line}`, anchor: first?.found.line ?? null };
}

const contentDanglingTag = defineRule({
  code: "MDTLE-C101",
  name: "content-dangling-tag",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] =>
    attachedTags(context.template).flatMap((item) => {
      const { tag, binding } = item.entry;
      if (binding.state !== "dangling") return [];
      const { label, anchor } = tagLabel(context, item);
      const next = binding.before === "heading" ? "a heading follows" : "the file ends";
      return [reportSection(contentDanglingTag, `${label}: [content:${tag.check}] tag comment on line ${tag.position.line} has no block after it (${next})`, Math.max(item.sectionIndex, 0), anchor)];
    }),
});

const contentWrongBlock = defineRule({
  code: "MDTLE-C102",
  name: "content-wrong-block",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] =>
    attachedTags(context.template).flatMap((item) => {
      const { tag, binding } = item.entry;
      if (binding.state !== "bound" || binding.block.kind === tag.check) return [];
      const { label, anchor } = tagLabel(context, item);
      return [reportSection(contentWrongBlock, `${label}: [content:${tag.check}] tag comment on line ${tag.position.line} is followed by ${BLOCK_NAME[binding.block.kind]}, not ${BLOCK_NAME[tag.check]}`, Math.max(item.sectionIndex, 0), anchor)];
    }),
});

/**
 * Sections whose next-block tag comment of kind `check` is ACTIVE: bound to a block of its own
 * kind (a dangling or wrong-kind tag is reported by MDTLE-C101 or MDTLE-C102 and checks nothing).
 * The target check is the matched target section, outside fences (not the bound template
 * block: a list item with a continuation line is one list however far its run extends).
 */
function missingBlock(context: TargetContext, check: "table" | "list", kind: LineKind): CheckedSection[] {
  const active = new Set(attachedTags(context.template).flatMap(({ entry, sectionIndex }) => (entry.tag.check === check && entry.binding.state === "bound" && entry.binding.block.kind === check ? [sectionIndex] : [])));
  return checkedSections(context).filter(({ index, found }) => active.has(index) && !sectionLineKinds(context.target, found).includes(kind));
}

const contentTable = defineRule({
  code: "MDTLE-C201",
  name: "content-table",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] => missingBlock(context, "table", "table-row").map(({ index, found, label }) => reportSection(contentTable, `${label}: [content:table] no markdown table row found`, index, found.line)),
});

const contentList = defineRule({
  code: "MDTLE-C301",
  name: "content-list",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] => missingBlock(context, "list", "list-item").map(({ index, found, label }) => reportSection(contentList, `${label}: [content:list] no markdown list item found`, index, found.line)),
});

const contentMinLines = defineRule({
  code: "MDTLE-C002",
  name: "content-min-lines",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] =>
    checkedSections(context).flatMap(({ section, index, found, label }) => {
      const minimum = lineBound(section, "min");
      if (minimum === null) return [];
      const count = nonBlankLineCount(found.body);
      if (count >= minimum) return [];
      return [reportSection(contentMinLines, `${label}: [content:min-lines:${minimum}] only ${count} non-blank line(s)`, index, found.line)];
    }),
});

const contentMaxLines = defineRule({
  code: "MDTLE-C003",
  name: "content-max-lines",
  severity: "error",
  category: "content",
  phase: "target",
  step: "content",
  check: (context: TargetContext): Diagnostic[] =>
    checkedSections(context).flatMap(({ section, index, found, label }) => {
      const maximum = lineBound(section, "max");
      if (maximum === null) return [];
      const count = nonBlankLineCount(found.body);
      if (count <= maximum) return [];
      return [reportSection(contentMaxLines, `${label}: [content:max-lines:${maximum}] ${count} non-blank line(s)`, index, found.line)];
    }),
});

export const rules: readonly AnyRule[] = [
  contentNonEmpty,
  contentDanglingTag,
  contentWrongBlock,
  contentTable,
  contentList,
  contentMinLines,
  contentMaxLines,
  // new:rule inserts above this line
];
