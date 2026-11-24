/**
 * Family `content` (spec 2.6): `[content:non-empty]` (`table` and `list` are comment tags, no longer a heading form),
 * `[content:min-lines:N]`, `[content:max-lines:N]`,
 * `[content:subheadings:disallow]`, `[content:subheadings:no-extra]`. Rule bodyContentTag.
 */
import type { BodyCommentTagContext, BodyContentTagContext } from "../../generated/MdTemplateParser.js";
import type { BodyCommentTag } from "../ast.js";
import { FamilyVisitor, type BodyTagData } from "./base.js";

/** A comment tag without location and region (added by the orchestrator). */
export type CommentTagData = Omit<BodyCommentTag, "position" | "raw" | "region">;

/** Rule bodyCommentTag: `[content:table]` and `[content:list]` of a body comment (next-block tags). */
export class ContentCommentVisitor extends FamilyVisitor<CommentTagData> {
  override visitBodyCommentTag = (ctx: BodyCommentTagContext): CommentTagData => {
    if (ctx.TABLE() !== null) return { kind: "content", check: "table" };
    if (ctx.LIST() !== null) return { kind: "content", check: "list" };
    // Unreachable: the grammar offers these two alternatives only. Never default to a real check.
    throw new Error(`internal: unexpected comment tag ${ctx.getText()}`);
  };
}

export class ContentVisitor extends FamilyVisitor<BodyTagData> {
  override visitBodyContentTag = (ctx: BodyContentTagContext): BodyTagData => {
    const number = ctx.NUMBER();
    if (number !== null) {
      return {
        kind: "content-lines",
        bound: ctx.MIN_LINES() !== null ? "min" : "max",
        value: Number.parseInt(number.getText(), 10),
      };
    }
    if (ctx.NON_EMPTY() !== null) return { kind: "content", check: "non-empty" };
    if (ctx.NO_EXTRA() !== null) return { kind: "content", check: "subheadings-no-extra" };
    if (ctx.SUBHEADINGS() !== null) return { kind: "content", check: "subheadings-disallow" };
    // Unreachable: the grammar offers these five alternatives only. `null` does not fit the visitor's
    // result type, so an unexpected token is an internal error rather than a silent real check.
    throw new Error(`internal: unexpected content tag ${ctx.getText()}`);
  };
}
