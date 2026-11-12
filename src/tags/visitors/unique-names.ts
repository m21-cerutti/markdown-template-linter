/**
 * Family `unique-headings-names` (spec 2.11): `[unique-headings-names]`, with the one optional
 * argument `compare-numbering` (change C16). Rules fmUniqueNamesTag and bodyUniqueNamesTag; one
 * visitor per region, as for `presence`. In the frontmatter the tag takes effect only on a
 * standalone comment line (the orchestrator decides, src/tags/parser.ts); after a key it stays an
 * inert tag.
 */
import type { BodyUniqueNamesTagContext, FmUniqueNamesTagContext } from "../../generated/MdTemplateParser.js";
import { FamilyVisitor, type BodyTagData, type FrontmatterTagData } from "./base.js";

export class FrontmatterUniqueNamesVisitor extends FamilyVisitor<FrontmatterTagData> {
  override visitFmUniqueNamesTag = (ctx: FmUniqueNamesTagContext): FrontmatterTagData => ({ kind: "unique-names", compareNumbering: ctx.COMPARE_NUMBERING() !== null });
}

export class BodyUniqueNamesVisitor extends FamilyVisitor<BodyTagData> {
  override visitBodyUniqueNamesTag = (ctx: BodyUniqueNamesTagContext): BodyTagData => ({ kind: "unique-names", compareNumbering: ctx.COMPARE_NUMBERING() !== null });
}
