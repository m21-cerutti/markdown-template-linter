/**
 * TOC slugs (docs/spec.md 2.14 "TOC entry text and slugs", "Slug rule, for the duplicates";
 * facts of tmp/research_maio-toc.md section 3). One table per slug mode, raw heading content
 * to slug; then the duplicate map (quirk Q-T2). Expected values are derived from the spec and
 * the research, not from the code.
 */
import { describe, expect, it } from "vitest";
import { SLUGIFY_MODES, uniqueSlugs, type SlugifyMode } from "../../src/engine/toc-slug.js";
import { headingsOf, slugOf, text } from "../helpers/toc.js";

type Table = readonly (readonly [raw: string, slug: string])[];

const LONG = "Use `foo_bar` and *em* [link](http://x) ![img](a.png) <b>bold</b>";

/** `github` (default): plain text, keep letters, marks, digits, `_`, `-`, space; lower-case; space to `-`. */
const GITHUB: Table = [
  ["Hello World", "hello-world"],
  ["A & B", "a--b"],
  ["Use `foo_bar`", "use-foo_bar"],
  ["🚀 Launch", "-launch"],
  ["🚀", ""],
  ["1. Scope", "1-scope"],
  ["C#", "c"],
  ["C++", "c"],
  ["Q&A", "qa"],
  ["Foo_bar", "foo_bar"],
  ["snake_case_word", "snake_case_word"],
  ["UPPER Case", "upper-case"],
  ["Hello, World!", "hello-world"],
  ["What's new?", "whats-new"],
  ["a/b", "ab"],
  ["a.b.c", "abc"],
  ["100%", "100"],
  ["50-50", "50-50"],
  ["- item", "--item"],
  ["a  b", "a--b"],
  ["Step 2: Go", "step-2-go"],
  ["(parens)", "parens"],
  ["Café Müller", "café-müller"],
  ["Cafe\u0301", "cafe\u0301"],
  ["日本語 title", "日本語-title"],
  ["Привет мир", "привет-мир"],
  ["你好，世界", "你好世界"],
  ["Ⅷ Chapter", "ⅷ-chapter"],
  ["x² y", "x-y"],
  ["½ cup", "-cup"],
  ["a\tb", "ab"],
  ["a\u00a0b", "ab"],
  ["*em* and **strong**", "em-and-strong"],
  ["[text](http://x)", "text"],
  ["[a *b* c](u)", "a-b-c"],
  ["![img](a.png) X", "-x"],
  ["A ![img](a.png) B", "a--b"],
  ["Foo <!-- c --> bar", "foo--bar"],
  ["<b>bold</b>", "bold"],
  ["Use \\* star", "use--star"],
  ["&amp; ok", "-ok"],
  ["~~strike~~", "strike"],
  [":smile: hi", "smile-hi"],
  [LONG, "use-foo_bar-and-em-link--bold"],
];

/** `gitlab`: plain text, trim, lower-case, product suffix dropped, github removal, `-` runs collapsed, digits only to `anchor-N`. */
const GITLAB: Table = [
  ["Hello World", "hello-world"],
  ["A & B", "a-b"],
  ["Use `foo_bar`", "use-foo_bar"],
  ["🚀 Launch", "-launch"],
  ["1. Scope", "1-scope"],
  ["C#", "c"],
  ["Foo_bar", "foo_bar"],
  ["A -- B", "a-b"],
  ["a  b", "a-b"],
  ["  Hello  ", "hello"],
  ["*em* text", "em-text"],
  ["Café Müller", "café-müller"],
  ["2024", "anchor-2024"],
  ["007", "anchor-007"],
  ["123 456", "123-456"],
  // KNOWN GAP of the spec (the exact suffix pattern): optional spaces, the word, optional `only`, at the end.
  ["Pricing (Premium)", "pricing"],
  ["Pricing (Core)", "pricing"],
  ["Pricing (Starter)", "pricing"],
  ["Pricing (Ultimate)", "pricing"],
  ["Pricing (Premium only)", "pricing"],
  ["(core) things", "core-things"],
];

/** `gitea`: raw text (no inline reading), edge runs of non letter/number removed, inner runs to `-`, lower-case. */
const GITEA: Table = [
  ["Hello World", "hello-world"],
  ["A & B", "a-b"],
  ["Use `foo_bar` and *em*", "use-foo-bar-and-em"],
  ["🚀 Launch", "launch"],
  ["🚀", ""],
  ["1. Scope", "1-scope"],
  ["C#", "c"],
  ["Foo_bar", "foo-bar"],
  ["--a--", "a"],
  ["a  b", "a-b"],
  ["Hello, World!", "hello-world"],
  ["Café Müller", "café-müller"],
  ["日本語 title", "日本語-title"],
  ["[link](http://x)", "link-http-x"],
];

/** `vscode`: concatenated token content (image alt and inline HTML as written kept), trim, lower, whitespace runs to `-`, punctuation removed, edge `-` stripped, `encodeURI`. */
const VSCODE: Table = [
  ["Hello World", "hello-world"],
  ["A & B", "a--b"],
  ["C#", "c"],
  ["1. Scope", "1-scope"],
  ["Foo_bar", "foo_bar"],
  ["Use `foo_bar`", "use-foo_bar"],
  ["🚀 Launch", "%F0%9F%9A%80-launch"],
  ["Café Müller", "caf%C3%A9-m%C3%BCller"],
  ["(x)", "x"],
  ["!hello!", "hello"],
  ["- a -", "a"],
  ["Hello, World!", "hello-world"],
  ["a  b", "a-b"],
  ["![alt text](a.png) Z", "alt-text-z"],
  ["`a_b` c", "a_b-c"],
  // The punctuation list is the extension's (spec KNOWN GAP): the tag characters `<`, `>`, `/` are in it.
  ["a <b>x</b>", "a-bxb"],
];

/** `azureDevops`: raw text, trim, lower-case, each `\p{Zs}` to `-`, digit start: every byte `%XX`, else `encodeURIComponent`. */
const AZURE_DEVOPS: Table = [
  ["Hello World", "hello-world"],
  ["A & B", "a-%26-b"],
  ["C#", "c%23"],
  ["1. Scope", "%31%2E%2D%73%63%6F%70%65"],
  ["2fa", "%32%66%61"],
  ["Foo_bar", "foo_bar"],
  ["Use `foo_bar`", "use-%60foo_bar%60"],
  ["🚀 Launch", "%F0%9F%9A%80-launch"],
  ["Café", "caf%C3%A9"],
  ["a.b", "a.b"],
  ["(x) y", "(x)-y"],
  ["a\u00a0b", "a-b"],
  ["  Trim Me  ", "trim-me"],
];

/** `bitbucket-cloud`: `markdown-header-` plus the `github` slug with each run of `-` collapsed. */
const BITBUCKET: Table = [
  ["Hello World", "markdown-header-hello-world"],
  ["A & B", "markdown-header-a-b"],
  ["🚀 Launch", "markdown-header--launch"],
  ["🚀", "markdown-header-"],
  ["1. Scope", "markdown-header-1-scope"],
  ["C#", "markdown-header-c"],
  ["Foo_bar", "markdown-header-foo_bar"],
  ["a---b", "markdown-header-a-b"],
  [LONG, "markdown-header-use-foo_bar-and-em-link-bold"],
];

const TABLES: Record<SlugifyMode, Table> = {
  github: GITHUB,
  gitlab: GITLAB,
  gitea: GITEA,
  vscode: VSCODE,
  azureDevops: AZURE_DEVOPS,
  "bitbucket-cloud": BITBUCKET,
};

describe("slug modes (spec 2.14)", () => {
  it("lists exactly the six modes of the spec, `github` first", () => {
    expect([...SLUGIFY_MODES].sort()).toEqual(["azureDevops", "bitbucket-cloud", "gitea", "github", "gitlab", "vscode"]);
    expect(SLUGIFY_MODES[0]).toBe("github");
  });

  for (const mode of SLUGIFY_MODES) {
    describe(`mode ${mode}`, () => {
      for (const [raw, slug] of TABLES[mode]) {
        it(`${JSON.stringify(raw)} gives ${JSON.stringify(slug)}`, () => {
          expect(slugOf(raw, mode)).toBe(slug);
        });
      }
    });
  }
});

describe("duplicate slugs: uniqueSlugs (spec 2.14 slug rule, quirk Q-T2)", () => {
  const CASES: readonly (readonly [name: string, bases: string[], slugs: string[]])[] = [
    ["no duplicate", ["a", "b", "c"], ["a", "b", "c"]],
    ["three equal", ["a", "a", "a"], ["a", "a-1", "a-2"]],
    ["four equal", ["a", "a", "a", "a"], ["a", "a-1", "a-2", "a-3"]],
    ["Q-T2: the suffixed slug is not registered", ["a", "a", "a-1"], ["a", "a-1", "a-1"]],
    ["a base that equals an earlier suffixed slug", ["a-1", "a", "a"], ["a-1", "a", "a-1"]],
    ["interleaved", ["a", "b", "a", "b", "a"], ["a", "b", "a-1", "b-1", "a-2"]],
    ["empty bases", ["", "", ""], ["", "-1", "-2"]],
    ["empty list", [], []],
  ];
  for (const [name, bases, slugs] of CASES) {
    it(name, () => {
      expect(uniqueSlugs(bases)).toEqual(slugs);
    });
  }

  it("does not change its input", () => {
    const bases = ["a", "a"];
    uniqueSlugs(bases);
    expect(bases).toEqual(["a", "a"]);
  });
});

describe("duplicate slugs through the headings of a file (spec 2.14 worked example 2)", () => {
  const slugsOf = (source: string, mode: SlugifyMode = "github") => headingsOf(source, mode).map((heading) => heading.slug);

  it("## A, ## A, ## A-1 give a, a-1, a-1", () => {
    expect(slugsOf(text("## A", "## A", "## A-1"))).toEqual(["a", "a-1", "a-1"]);
  });

  it("the case of the text does not matter, the slug does", () => {
    expect(slugsOf(text("## A", "## a"))).toEqual(["a", "a-1"]);
  });

  it("every heading takes part: headings of any level and the omitted ones count", () => {
    const source = text("# A", "<!-- omit in toc -->", "## A", "### A", "###### A");
    expect(slugsOf(source)).toEqual(["a", "a-1", "a-2", "a-3"]);
  });

  it("an omit comment at the end of the line stays in the raw content: base slug `foo-`, its own entry", () => {
    // KNOWN GAP of the spec: implemented reading, the comment is not removed before slugging.
    expect(slugsOf(text("## Foo <!-- omit in toc -->", "## Foo", "## Foo"))).toEqual(["foo-", "foo", "foo-1"]);
  });

  it("headings in a fence do not take part", () => {
    expect(slugsOf(text("## A", "```", "## A", "```", "## A"))).toEqual(["a", "a-1"]);
  });

  it("empty slugs are suffixed too", () => {
    expect(slugsOf(text("## 🚀", "## 🚀"))).toEqual(["", "-1"]);
  });

  it("the rule is the same in every mode", () => {
    expect(slugsOf(text("## A", "## A", "## A-1"), "bitbucket-cloud")).toEqual(["markdown-header-a", "markdown-header-a-1", "markdown-header-a-1"]);
    expect(slugsOf(text("## A", "## A", "## A-1"), "gitea")).toEqual(["a", "a-1", "a-1"]);
    expect(slugsOf(text("## A", "## A"), "azureDevops")).toEqual(["a", "a-1"]);
    expect(slugsOf(text("## A", "## A"), "vscode")).toEqual(["a", "a-1"]);
    expect(slugsOf(text("## A", "## A"), "gitlab")).toEqual(["a", "a-1"]);
  });
});
