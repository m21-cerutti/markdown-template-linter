/**
 * TOC slugs (spec 2.14 "TOC entry text and slugs"): the six slug modes of the `toc:` setting
 * `slugifyMode` and the duplicate rule (quirk Q-T2). Pure functions; the modes follow
 * `src/util/slugify.ts` of Markdown All in One 3.6.3 (master 066996a), checked against the real
 * function with markdown-it 13.0.2.
 */
import { contentText, plainText, type InlineToken } from "./toc-inline.js";

/** The supported modes (spec 6.3); `zola` is not supported. */
export const SLUGIFY_MODES = ["github", "azureDevops", "bitbucket-cloud", "gitea", "gitlab", "vscode"] as const;

export type SlugifyMode = (typeof SLUGIFY_MODES)[number];

/** Characters the `github` rule keeps: letters, marks, decimal digits, letter numbers, connector punctuation, `-`, space. */
const GITHUB_REMOVED = /[^\p{L}\p{M}\p{Nd}\p{Nl}\p{Pc}\- ]/gu;

/**
 * The punctuation list of the `vscode` mode, copied from `src/util/slugify.ts` of Markdown All in
 * One (repository `yzhang-gh/vscode-markdown`, master 066996a; the file last changed in 895dfe3;
 * no `v3.6.3` git tag exists). It removes `_` and does not remove `"` (`encodeURI` then gives `%22`).
 */
const VSCODE_PUNCTUATION = /[\][!'#$%&()*+,./:;<=>?@\\^_{|}~`。，、；：？！…—·ˉ¨‘’“”々～‖∶＂＇｀｜〃〔〕〈〉《》「」『』．〖〗【】（）［］｛｝]/g;

/** The `github` slug of a plain text: no trimming, no collapsing (`## A & B` gives `a--b`). */
function githubSlug(plain: string): string {
  return plain.replace(GITHUB_REMOVED, "").toLowerCase().replace(/ /g, "-");
}

/**
 * GitLab product suffix of Markdown All in One `slugify.ts` (same source as `VSCODE_PUNCTUATION`),
 * verbatim: global and NOT anchored, so every occurrence anywhere in the lower-cased text goes.
 */
const GITLAB_SUFFIX = /[ \t\r\n\f\v]*\**\((?:core|starter|premium|ultimate)(?:[ \t\r\n\f\v]+only)?\)\**/g;

function gitlabSlug(plain: string): string {
  const text = plain
    .replace(/^[ \t\r\n\f\v]+|[ \t\r\n\f\v]+$/g, "")
    .toLowerCase()
    .replace(GITLAB_SUFFIX, "");
  const slug = text.replace(GITHUB_REMOVED, "").replace(/ /g, "-").replace(/-+/g, "-");
  return /^\d+$/.test(slug) ? `anchor-${slug}` : slug;
}

function giteaSlug(raw: string): string {
  return raw
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .toLowerCase();
}

function vscodeSlug(tokens: readonly InlineToken[]): string {
  const text = contentText(tokens).trim().toLowerCase().replace(/\s+/g, "-").replace(VSCODE_PUNCTUATION, "").replace(/^-+/, "").replace(/-+$/, "");
  return encodeURI(text);
}

function azureDevopsSlug(raw: string): string {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/\p{Zs}/gu, "-");
  if (!/^\d/.test(text)) return encodeURIComponent(text);
  return [...new TextEncoder().encode(text)].map((byte) => `%${byte.toString(16).toUpperCase().padStart(2, "0")}`).join("");
}

/**
 * The BASE slug of one heading (before the duplicate rule). `raw` is its RAW CONTENT and
 * `tokens` the inline tokens of `raw` (`scanInline`).
 */
export function slugify(raw: string, tokens: readonly InlineToken[], mode: SlugifyMode): string {
  switch (mode) {
    case "github":
      return githubSlug(plainText(tokens));
    case "gitlab":
      return gitlabSlug(plainText(tokens));
    case "gitea":
      return giteaSlug(raw);
    case "vscode":
      return vscodeSlug(tokens);
    case "azureDevops":
      return azureDevopsSlug(raw);
    case "bitbucket-cloud":
      return `markdown-header-${githubSlug(plainText(tokens)).replace(/-+/g, "-")}`;
  }
}

/**
 * The duplicate rule (all modes), over the base slugs of every heading of the file in file
 * order: the first occurrence keeps its base slug (count 0), each later one gets `{base}-{n}`.
 * The suffixed slug is NOT registered (quirk Q-T2): `a`, `a`, `a-1` give `a`, `a-1`, `a-1`.
 */
export function uniqueSlugs(bases: readonly string[]): string[] {
  const counts = new Map<string, number>();
  return bases.map((base) => {
    const count = counts.get(base);
    if (count === undefined) {
      counts.set(base, 0);
      return base;
    }
    counts.set(base, count + 1);
    return `${base}-${count + 1}`;
  });
}
