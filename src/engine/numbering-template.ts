/**
 * Template numbers (spec 2.15 "Numbering template numbers", `MDTLE-H204`): the numbers written in
 * the template headings are checked by the SAME walker as a target (`numbering.ts`), so the
 * target check and the template check cannot drift. Pure function, no I/O.
 */
import type { NumberingConfig } from "../tags/ast.js";
import { headingPresence, type Section } from "./model.js";
import { walkNumbering, type NumberedHeading, type NumberingFinding } from "./numbering.js";

/**
 * The findings of the template headings `sections` (the body headings in template order,
 * outside fences) for the effective numbering line `config`, in template line order, one per
 * heading, `heading` being the template heading text without its recognized tags. A
 * `[presence:template-only]` heading is skipped with its descendants (they never appear in a
 * valid target); a `[numbering:skip]` heading (change C17) is skipped the same way and, unlike a
 * pattern heading, is NO gap, also when it carries a pattern; a heading with a `[pattern:"..."]`
 * tag, valid or not, is skipped with its
 * descendants and is an UNKNOWN GAP for its next sibling (`gap`: no sequence check, the
 * expected number that depends on it is left out). Headings of level below `config.from` start
 * a new scope as in a target. Optional and conditional headings take part like required ones.
 * `MDTLE-H204` is never suppressible and printed once per template, so the caller owns the message
 * (`Heading '{text}': template number: {detail}`, `numberingDetail`) and the column.
 */
export function walkTemplateNumbering(sections: readonly Section[], config: NumberingConfig): NumberingFinding[] {
  const headings: NumberedHeading[] = [];
  let skipLevel = Number.POSITIVE_INFINITY;
  for (const section of sections) {
    if (section.level > skipLevel) continue;
    skipLevel = Number.POSITIVE_INFINITY;
    if (headingPresence(section) === "template-only") {
      skipLevel = section.level;
      continue;
    }
    // `[numbering:skip]` (spec 2.15, change C17): skipped with its descendants, no slot, and no gap
    // even on a pattern heading (the textual test needs no match).
    if (section.tags.some((tag) => tag.kind === "numbering-skip")) {
      skipLevel = section.level;
      continue;
    }
    const pattern = section.tags.some((tag) => tag.kind === "pattern");
    if (pattern) skipLevel = section.level;
    headings.push({ line: section.line, level: section.level, text: section.text, gap: pattern });
  }
  return walkNumbering(headings, config);
}
