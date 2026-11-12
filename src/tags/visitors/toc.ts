/**
 * Family `toc` (spec 2.14, ADR 0017): `[toc]`, `[toc:from:N]`, `[toc:depth:N]`. Rule bodyTocTag.
 * The grammar predicate of tocLevel refuses a level that is not one digit from 1 to 6.
 */
import type { BodyTocTagContext } from "../../generated/MdTemplateParser.js";
import { FamilyVisitor, type BodyTagData } from "./base.js";

export class TocVisitor extends FamilyVisitor<BodyTagData> {
  override visitBodyTocTag = (ctx: BodyTocTagContext): BodyTagData => {
    const level = ctx.tocLevel();
    if (level === null) return { kind: "toc", form: "bare" };
    return { kind: "toc", form: ctx.FROM() !== null ? "from" : "depth", level: Number.parseInt(level.NUMBER().getText(), 10) };
  };
}
