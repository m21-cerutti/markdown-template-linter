/**
 * Family `numbering` (spec 2.15, ADR 0018): `[numbering:decimal(:dot|:nodot)(:from:N)]`. Rule
 * fmNumberingTag, frontmatter only. The grammar predicate of numberingLevel refuses a level that
 * is not one digit from 1 to 6. The tag takes effect only on a standalone comment line (the
 * orchestrator decides, src/tags/parser.ts); after a key it stays an inert tag.
 */
import type { FmNumberingTagContext } from "../../generated/MdTemplateParser.js";
import { FamilyVisitor, type FrontmatterTagData } from "./base.js";

/** `from` of a numbering tag without `:from:N` (spec 2.15: the H1 title is not numbered). */
const DEFAULT_FROM = 2;

export class NumberingVisitor extends FamilyVisitor<FrontmatterTagData> {
  override visitFmNumberingTag = (ctx: FmNumberingTagContext): FrontmatterTagData => {
    const level = ctx.numberingLevel();
    return {
      kind: "numbering",
      form: ctx.DOT_WORD() !== null ? "dot" : ctx.NODOT() !== null ? "nodot" : "none",
      from: level === null ? DEFAULT_FROM : Number.parseInt(level.NUMBER().getText(), 10),
    };
  };
}
