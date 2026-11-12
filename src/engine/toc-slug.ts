/**
 * TOC slugs (spec 2.14 "TOC entry text and slugs"): the six slug modes of the `toc:` setting
 * `slugifyMode` and the duplicate rule (quirk Q-T2). Pure functions; the modes follow
 * `src/util/slugify.ts` of Markdown All in One 3.6.3 as traced in the research.
 */
import { contentText, plainText, type InlineToken } from "./toc-inline.js";

/** The supported modes (spec 6.3); `zola` is not supported. */
export const SLUGIFY_MODES = ["github", "azureDevops", "bitbucket-cloud", "gitea", "gitlab", "vscode"] as const;

export type SlugifyMode = (typeof SLUGIFY_MODES)[number];

/** Characters the `github` rule keeps: letters, marks, decimal digits, letter numbers, connector punctuation, `-`, space. */
const GITHUB_REMOVED = /[^\p{L}\p{M}\p{Nd}\p{Nl}\p{Pc}\- ]/gu;

/**
 * The punctuation list of the `vscode` mode, from `src/util/slugify.ts` of Markdown All in One
 * (itself a copy of the slugifier of VS Code's markdown-language-features). KNOWN GAP of the
 * spec: the research did not copy it; this list is the one of that source as recalled by phase
 * T3, to be confirmed by the sandbox review of ADR 0017.
 */
const VSCODE_PUNCTUATION = /[\][!/'"#$%&()*+,./:;<=>?@\\^{|}~`。，、；：？！…—·ˉ¨‘’“”々～‖∶＂＇｀｜〃〔〕〈〉《》「」『』．〖〗【】（）［］｛｝]/g;

/** The `github` slug of a plain text: no trimming, no collapsing (`## A & B` gives `a--b`). */
function githubSlug(plain: string): string {
  return plain.replace(GITHUB_REMOVED, "").toLowerCase().replace(/ /g, "-");
}

/** GitLab product suffix at the end of a lower-cased text (KNOWN GAP: implemented reading of the spec). */
const GITLAB_SUFFIX = / *\((?:core|starter|premium|ultimate)(?: ?only)?\)$/;

function gitlabSlug(plain: string): string {
  const text = plain
    .replace(/^[ \t\n\f\r]+|[ \t\n\f\r]+$/g, "")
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
