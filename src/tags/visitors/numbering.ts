/**
 * Family `numbering` (spec 2.15, ADR 0018): `[numbering:decimal(:dot|:nodot)(:from:N)(:start:N)]`.
 * Rule fmNumberingTag, frontmatter only. The grammar predicates refuse a level that is not one
 * digit from 1 to 6 (numberingLevel) and a start that is not 0 to 99 without a leading zero
 * (numberingStart). The tag takes effect only on a standalone comment line (the orchestrator
 * decides, src/tags/parser.ts); after a key it stays an inert tag. Change C17 adds the heading
 * form `[numbering:skip]` (rule bodyNumberingTag, body only).
 */
import type { FmNumberingTagContext } from "../../generated/MdTemplateParser.js";
import { FamilyVisitor, type BodyTagData, type FrontmatterTagData } from "./base.js";

/** `from` of a numbering tag without `:from:N` (spec 2.15: the H1 title is not numbered). */
const DEFAULT_FROM = 2;

/** `start` of a numbering tag without `:start:N` (change C17: every sibling run starts at 1). */
const DEFAULT_START = 1;

export class NumberingVisitor extends FamilyVisitor<FrontmatterTagData> {
  override visitFmNumberingTag = (ctx: FmNumberingTagContext): FrontmatterTagData => {
    const level = ctx.numberingLevel();
    const start = ctx.numberingStart();
    return {
      kind: "numbering",
      form: ctx.DOT_WORD() !== null ? "dot" : ctx.NODOT() !== null ? "nodot" : "none",
      from: level === null ? DEFAULT_FROM : Number.parseInt(level.NUMBER().getText(), 10),
      start: start === null ? DEFAULT_START : Number.parseInt(start.NUMBER().getText(), 10),
    };
  };
}

/** The heading form `[numbering:skip]` (rule bodyNumberingTag; change C17). */
export class NumberingSkipVisitor extends FamilyVisitor<BodyTagData> {
  override visitBodyNumberingTag = (): BodyTagData => ({ kind: "numbering-skip" });
}
