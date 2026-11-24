/**
 * Usage: tsx scripts/renumber-codes.ts [--check]
 *
 * Renames every old rule code (`MTL` + 3 digits) to the new `MTL-CTTRR` shape (plan
 * content-tags-refactor, assumptions 3 to 7 and 14) in the text files and in the file and
 * directory names of the working tree. The table below is the single source of truth
 * (tests/helpers/code-mapping.ts re-exports it). Old codes are written here as digits only, so
 * this file holds no old-format code.
 *
 * - The mapping is checked as a bijection first; the run stops when it is not one.
 * - Text is renamed in two passes through placeholders, so no code is renamed twice.
 * - Only `.ts .json .md .yml .yaml .txt .jsonc .g4` files and `.gitattributes` are read and written; symbolic links are
 *   skipped, nothing is deleted, nothing outside the repository is touched, no network, no exec.
 * - A second run changes nothing. An old-format code that is not in the table is reported and
 *   left for a manual fix.
 * - `--check` writes nothing and exits 1 when any old-format code is left.
 */
import { existsSync, lstatSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

/** Category letters in category sort order (assumption 5). */
export const CATEGORY_ORDER = "SEPTNFBIHC";

/** Old first digit to category letter (assumption 4). Content (7) is mapped by hand below. */
const LETTER_OF_DIGIT: Readonly<Record<string, string>> = { "0": "S", "1": "N", "2": "P", "3": "F", "4": "B", "5": "T", "6": "H", "8": "I", "9": "E" };

/** Content renumbering, assumption 7 (old digits to new code). */
const CONTENT: Readonly<Record<string, string>> = {
  "701": "MTL-C0001",
  "704": "MTL-C0002",
  "705": "MTL-C0003",
  "702": "MTL-C0201",
  "703": "MTL-C0301",
};

/** The digits of every code that exists before the renumber (rules and the spec 4.3 run codes). */
const OLD_DIGITS: readonly string[] = [
  ...["001", "002", "003", "004", "010", "011", "012", "013", "014", "015", "016", "017", "018", "019", "020", "021", "022", "023", "024", "025", "030", "031"],
  ...["101", "102", "201", "202", "301", "302", "303", "304", "305", "306", "307", "308", "309"],
  ...["401", "402", "403", "404", "405", "406", "407"],
  ...["501", "502", "503", "504", "505", "506", "507", "508", "509", "510", "511", "512", "513", "514", "515", "516", "517"],
  ...["601", "603", "604", "605", "606", "607", "608", "609", "610", "611", "612", "613", "614", "615", "616", "617", "618", "619"],
  ...["620", "621", "622", "623", "624", "630", "631", "632", "633", "634", "635", "636", "637"],
  ...["701", "702", "703", "704", "705", "801", "802", "803", "804", "805"],
  ...["901", "902", "903", "904", "905", "906", "907", "908", "909", "910", "911", "912", "913", "914", "920", "921", "922", "923"],
];

/** The old code of 3 digits, built at run time. */
export const oldCode = (digits: string): string => `MTL${digits}`;

/** Every code that exists before the renumber. */
export const OLD_CODES: readonly string[] = OLD_DIGITS.map(oldCode);

function newCodeOf(digits: string): string {
  const content = CONTENT[digits];
  if (content !== undefined) return content;
  return `MTL-${LETTER_OF_DIGIT[digits.charAt(0)] ?? "?"}0${digits.charAt(1)}0${digits.charAt(2)}`;
}

/** The complete old to new table: one entry per existing code. */
export const CODE_MAPPING: Readonly<Record<string, string>> = Object.fromEntries(OLD_DIGITS.map((digits) => [oldCode(digits), newCodeOf(digits)]));

/**
 * Retired codes: no rule, no 4.3 row, cited only in the spec and ADR prose. Renamed in the same
 * pass so the prose keeps naming the reserved slot (old heading-level-missing, spec 4.2).
 */
export const RETIRED_MAPPING: Readonly<Record<string, string>> = { [oldCode("602")]: "MTL-H0002" };

const NEW_FORMAT = /^MTL-[SEPTNFBIHC]\d{4}$/;

/** Why the table is not a bijection onto well-formed new codes; empty when it is one. */
export function mappingProblems(): string[] {
  const problems: string[] = [];
  const olds = Object.keys(CODE_MAPPING);
  const news = Object.values(CODE_MAPPING);
  if (new Set(OLD_DIGITS).size !== OLD_DIGITS.length) problems.push("duplicate old code");
  if (olds.length !== OLD_DIGITS.length) problems.push("table size differs from the old code list");
  const seen = new Map<string, string>();
  for (const [old, code] of Object.entries(CODE_MAPPING)) {
    if (!NEW_FORMAT.test(code)) problems.push(`${old} -> ${code}: not MTL-CTTRR`);
    const other = seen.get(code);
    if (other !== undefined) problems.push(`${old} and ${other} both map to ${code}`);
    seen.set(code, old);
  }
  if (new Set(news).size !== olds.length) problems.push("the table is not one-to-one");
  for (const [old, code] of Object.entries(RETIRED_MAPPING)) {
    if (old in CODE_MAPPING) problems.push(`${old}: retired and live`);
    if (!NEW_FORMAT.test(code)) problems.push(`${old} -> ${code}: not MTL-CTTRR`);
    if (seen.has(code)) problems.push(`retired ${old} and ${seen.get(code) ?? ""} both map to ${code}`);
  }
  return problems;
}

/**
 * An old-format code: `MTL` (any case: directives match codes case-insensitively) + exactly 3
 * digits, not inside a longer word or number.
 */
const OLD_PATTERN = /(?<![A-Za-z0-9_])[Mm][Tt][Ll](\d{3})(?!\d)/g;

/** The new code written in the case of the old prefix: `mtl202` gives `mtl-p0002`. */
function inCaseOf(prefix: string, code: string): string {
  if (prefix === "MTL") return code;
  const lower = prefix === prefix.toLowerCase();
  return `${prefix}-${lower ? code.slice(4).toLowerCase() : code.slice(4)}`;
}
/** Pass-1 marker `@@RENUMBER<index>:<prefix>@@`; a text that already holds it is refused. */
const PLACEHOLDER = "@@RENUMBER";
const PLACEHOLDER_PATTERN = /@@RENUMBER(\d+):([A-Za-z]{3})@@/g;
const RENAMES: Readonly<Record<string, string>> = { ...CODE_MAPPING, ...RETIRED_MAPPING };
const NEW_LIST = Object.values(RENAMES);
const INDEX_OF_OLD = new Map(Object.keys(RENAMES).map((old, index) => [old, index]));

/** `text` with every mapped old code renamed, through placeholders (two passes). */
export function renameText(text: string): string {
  if (text.includes(PLACEHOLDER)) throw new Error("text already holds the renumber placeholder");
  const marked = text.replace(OLD_PATTERN, (match: string) => {
    const index = INDEX_OF_OLD.get(match.toUpperCase());
    return index === undefined ? match : `${PLACEHOLDER}${index}:${match.slice(0, 3)}@@`;
  });
  return marked.replace(PLACEHOLDER_PATTERN, (_match: string, index: string, prefix: string) => inCaseOf(prefix, NEW_LIST[Number(index)] ?? ""));
}

/** A bare new code used as an object key (`{ MTL-S0001: 1 }`), outside comment lines. */
const BARE_KEY = /(^[ \t]*|[{,][ \t]*)(MTL-[SEPTNFBIHC]\d{4})(?=[ \t]*:)/g;

/**
 * TypeScript only: an old code was a valid bare object key, the new one has a dash, so quote
 * it. Comment lines (starting with `//` or `*`) are left alone.
 */
export function quoteKeys(text: string): string {
  return text
    .split("\n")
    .map((line) => {
      const start = line.trimStart();
      if (start.startsWith("//") || start.startsWith("*") || start.startsWith("/*")) return line;
      return line.replace(BARE_KEY, (_match: string, before: string, code: string) => `${before}"${code}"`);
    })
    .join("\n");
}

/** Every old-format code left in `text`, with its line. */
function oldCodesIn(text: string): { code: string; line: number }[] {
  const found: { code: string; line: number }[] = [];
  text.split("\n").forEach((line, index) => {
    for (const match of line.matchAll(OLD_PATTERN)) found.push({ code: match[0], line: index + 1 });
  });
  return found;
}

const TEXT_EXTENSIONS = new Set([".ts", ".json", ".md", ".yml", ".yaml", ".txt", ".jsonc", ".g4"]);
/** Extensionless text files read too (`.gitattributes` names code-named fixture folders). */
const TEXT_NAMES = new Set([".gitattributes"]);
/** Directories never walked (relative, posix). */
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "coverage", "tmp", "src/generated", ".cortexkit"]);
/** Files kept as written: release history and the plan that records the mapping. */
const SKIP_FILES = new Set(["CHANGELOG.md", "scripts/renumber-codes.ts"]);
const isSkippedFile = (path: string): boolean => SKIP_FILES.has(path) || (!path.includes("/") && path.startsWith("PLAN_"));

interface Report {
  changedFiles: string[];
  renamed: string[];
  left: string[];
}

/** Walk `dir` (absolute, inside `root`), children before the entry itself is renamed. */
function walk(root: string, dir: string, write: boolean, report: Report): void {
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const path = relative(root, full).split(sep).join("/");
    const stat = lstatSync(full);
    if (stat.isSymbolicLink()) continue;
    if (stat.isDirectory()) {
      if (SKIP_DIRS.has(path)) continue;
      walk(root, full, write, report);
    } else if (stat.isFile() && (TEXT_EXTENSIONS.has(extname(name)) || TEXT_NAMES.has(name)) && !isSkippedFile(path)) {
      const text = readFileSync(full, "utf8");
      const renamed = extname(name) === ".ts" ? quoteKeys(renameText(text)) : renameText(text);
      if (renamed !== text) {
        report.changedFiles.push(path);
        if (write) writeFileSync(full, renamed);
      }
      for (const left of oldCodesIn(write ? renamed : text)) {
        if (INDEX_OF_OLD.has(left.code.toUpperCase())) continue;
        report.left.push(`${path}:${left.line}: ${left.code}`);
      }
    } else {
      continue;
    }
    const newName = renameText(name);
    if (newName === name) {
      for (const left of oldCodesIn(name)) report.left.push(`${path}: name ${left.code}`);
      continue;
    }
    const target = join(dir, newName);
    if (!resolve(target).startsWith(resolve(root) + sep)) throw new Error(`${newName}: outside the repository`);
    if (existsSync(target)) throw new Error(`${path} -> ${newName}: target exists`);
    report.renamed.push(`${path} -> ${newName}`);
    if (write) renameSync(full, target);
  }
}

function main(argv: readonly string[]): number {
  const check = argv.includes("--check");
  const problems = mappingProblems();
  if (problems.length > 0) {
    for (const problem of problems) process.stderr.write(`renumber-codes: ${problem}\n`);
    return 1;
  }
  const retired = Object.keys(RETIRED_MAPPING).length;
  process.stdout.write(`renumber-codes: bijection ok, ${OLD_CODES.length} old codes -> ${new Set(Object.values(CODE_MAPPING)).size} new codes (+${retired} retired)\n`);
  const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const report: Report = { changedFiles: [], renamed: [], left: [] };
  walk(root, root, !check, report);
  const verb = check ? "would change" : "changed";
  process.stdout.write(`renumber-codes: ${verb} ${report.changedFiles.length} files, ${check ? "would rename" : "renamed"} ${report.renamed.length} paths\n`);
  for (const line of report.left) process.stdout.write(`renumber-codes: old code left ${line}\n`);
  if (check) return report.changedFiles.length + report.renamed.length + report.left.length > 0 ? 1 : 0;
  return 0;
}

const invoked = process.argv[1];
if (invoked !== undefined && resolve(invoked) === fileURLToPath(import.meta.url)) process.exit(main(process.argv.slice(2)));
