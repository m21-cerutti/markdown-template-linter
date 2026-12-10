/**
 * Usage: tsx scripts/renumber-codes.ts [--check]
 *
 * Renames every old rule code (`MTL` + 3 digits) and every interim code (`MTL-CTTRR`) to the
 * final `MDTLE-CTRR` shape (plan content-tags-refactor, assumptions 3 to 7 and 14; OpenProject
 * 4948) in the text files and in the file and directory names of the working tree. The tables
 * below (old to final, interim to final) are the single source of truth
 * (tests/helpers/code-mapping.ts re-exports them). Old codes are written here as digits only.
 *
 * - The mapping is checked as a bijection first; the run stops when it is not one.
 * - Old codes are renamed in two passes through placeholders, then interim codes; a final code
 *   matches neither pattern, so no code is renamed twice.
 * - Only `src tests scripts templates docs` and the root files README.md, AGENTS.md,
 *   AI_GUIDELINE.md, .gitattributes are walked; only `.ts .json .md .yml .yaml .txt .jsonc .g4`
 *   files and `.gitattributes` are read and written; symbolic links and junctions are skipped,
 *   nothing is deleted, nothing outside the repository is touched, no network, no exec.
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

/** Content renumbering, assumption 7 (old digits to interim code). */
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

/** The interim `MTL-CTTRR` code of old digits (first renumber, ADR 0020). */
function interimOf(digits: string): string {
  const content = CONTENT[digits];
  if (content !== undefined) return content;
  return `MTL-${LETTER_OF_DIGIT[digits.charAt(0)] ?? "?"}0${digits.charAt(1)}0${digits.charAt(2)}`;
}

/**
 * The final `MDTLE-CTRR` code of an interim `MTL-CTTRR` code: drop the leading type digit.
 * The reserved content type C10 (path style) moves to I1; `9999` (top of a spec 4.2 range)
 * gives `999`. Null for any other interim code (a type 1 to 9 has no final slot).
 */
export function finalOfInterim(interim: string): string | null {
  const match = /^MTL-([SEPTNFBIHC])(\d)(\d)(\d\d)$/.exec(interim);
  if (match === null) return null;
  const [, letter = "", lead = "", type = "", rule = ""] = match;
  if (lead === "0") return `MDTLE-${letter}${type}${rule}`;
  if (letter === "C" && lead === "1" && type === "0") return `MDTLE-I1${rule}`;
  if (`${lead}${type}${rule}` === "9999") return `MDTLE-${letter}999`;
  return null;
}

const finalOf = (digits: string): string => finalOfInterim(interimOf(digits)) ?? `?${digits}`;

/** The complete old to final table: one entry per existing code. */
export const CODE_MAPPING: Readonly<Record<string, string>> = Object.fromEntries(OLD_DIGITS.map((digits) => [oldCode(digits), finalOf(digits)]));

/**
 * Retired codes: no rule, no 4.3 row, cited only in the spec and ADR prose. Renamed in the same
 * pass so the prose keeps naming the reserved slot (old heading-level-missing, spec 4.2).
 */
export const RETIRED_MAPPING: Readonly<Record<string, string>> = { [oldCode("602")]: "MDTLE-H002" };

/** Codes added after the first renumber, interim shape only (no old code). */
const ADDED_INTERIM: readonly string[] = ["MTL-S0401", "MTL-S0402", "MTL-C0101", "MTL-C0102"];

/** The interim to final table: every interim code of an old, retired or added code. */
export const INTERIM_MAPPING: Readonly<Record<string, string>> = Object.fromEntries([...OLD_DIGITS.map(interimOf), "MTL-H0002", ...ADDED_INTERIM].map((interim) => [interim, finalOfInterim(interim) ?? `?${interim}`]));

const NEW_FORMAT = /^MDTLE-[SEPTNFBIHC]\d{3}$/;

/** Why the tables are not bijections onto well-formed final codes; empty when they are. */
export function mappingProblems(): string[] {
  const problems: string[] = [];
  const olds = Object.keys(CODE_MAPPING);
  const news = Object.values(CODE_MAPPING);
  if (new Set(OLD_DIGITS).size !== OLD_DIGITS.length) problems.push("duplicate old code");
  if (olds.length !== OLD_DIGITS.length) problems.push("table size differs from the old code list");
  const seen = new Map<string, string>();
  for (const [old, code] of Object.entries(CODE_MAPPING)) {
    if (!NEW_FORMAT.test(code)) problems.push(`${old} -> ${code}: not MDTLE-CTRR`);
    const other = seen.get(code);
    if (other !== undefined) problems.push(`${old} and ${other} both map to ${code}`);
    seen.set(code, old);
  }
  if (new Set(news).size !== olds.length) problems.push("the table is not one-to-one");
  for (const [old, code] of Object.entries(RETIRED_MAPPING)) {
    if (old in CODE_MAPPING) problems.push(`${old}: retired and live`);
    if (!NEW_FORMAT.test(code)) problems.push(`${old} -> ${code}: not MDTLE-CTRR`);
    if (seen.has(code)) problems.push(`retired ${old} and ${seen.get(code) ?? ""} both map to ${code}`);
  }
  const interimSeen = new Map<string, string>();
  for (const [interim, code] of Object.entries(INTERIM_MAPPING)) {
    if (!NEW_FORMAT.test(code)) problems.push(`${interim} -> ${code}: not MDTLE-CTRR`);
    const other = interimSeen.get(code);
    if (other !== undefined) problems.push(`${interim} and ${other} both map to ${code}`);
    interimSeen.set(code, interim);
  }
  const interims = OLD_DIGITS.map(interimOf);
  if (new Set(interims).size !== interims.length) problems.push("two old codes share one interim code");
  OLD_DIGITS.forEach((digits, index) => {
    if (INTERIM_MAPPING[interims[index] ?? ""] !== CODE_MAPPING[oldCode(digits)]) problems.push(`${oldCode(digits)}: old and interim paths disagree`);
  });
  return problems;
}

/**
 * An old-format code: `MTL` (any case: directives match codes case-insensitively) + exactly 3
 * digits, not inside a longer word or number.
 */
const OLD_PATTERN = /(?<![A-Za-z0-9_])[Mm][Tt][Ll](\d{3})(?!\d)/g;

/** The final code written in the case of the old prefix: `mtl202` gives `mdtle-p002`. */
function inCaseOf(prefix: string, code: string): string {
  return prefix === prefix.toLowerCase() && prefix !== prefix.toUpperCase() ? code.toLowerCase() : code;
}

/**
 * An interim-format code: `MTL-` (any case), a letter and exactly 4 digits, not inside a longer
 * word or number. Mapped by INTERIM_MAPPING, else by finalOfInterim (range ends such as
 * `MTL-P9999` and unknown codes in directive tests); left and reported when neither applies.
 */
const INTERIM_PATTERN = /(?<![A-Za-z0-9_])([Mm][Tt][Ll])-([A-Za-z])(\d{4})(?!\d)/g;

const finalOfInterimText = (match: string, prefix: string): string => {
  const upper = match.toUpperCase();
  const code = INTERIM_MAPPING[upper] ?? finalOfInterim(upper);
  return code === null ? match : inCaseOf(prefix, code);
};
/** Pass-1 marker `@@RENUMBER<index>:<prefix>@@`; a text that already holds it is refused. */
const PLACEHOLDER = "@@RENUMBER";
const PLACEHOLDER_PATTERN = /@@RENUMBER(\d+):([A-Za-z]{3})@@/g;
const RENAMES: Readonly<Record<string, string>> = { ...CODE_MAPPING, ...RETIRED_MAPPING };
const NEW_LIST = Object.values(RENAMES);
const INDEX_OF_OLD = new Map(Object.keys(RENAMES).map((old, index) => [old, index]));

/**
 * `text` with every mapped old code renamed, through placeholders (two passes), then every
 * interim code renamed. A final code matches neither pattern, so nothing is renamed twice.
 */
export function renameText(text: string): string {
  if (text.includes(PLACEHOLDER)) throw new Error("text already holds the renumber placeholder");
  const marked = text.replace(OLD_PATTERN, (match: string) => {
    const index = INDEX_OF_OLD.get(match.toUpperCase());
    return index === undefined ? match : `${PLACEHOLDER}${index}:${match.slice(0, 3)}@@`;
  });
  const renamed = marked.replace(PLACEHOLDER_PATTERN, (_match: string, index: string, prefix: string) => inCaseOf(prefix, NEW_LIST[Number(index)] ?? ""));
  return renamed.replace(INTERIM_PATTERN, (match: string, prefix: string) => finalOfInterimText(match, prefix));
}

/** A bare new code used as an object key (`{ MDTLE-S001: 1 }`), outside comment lines. */
const BARE_KEY = /(^[ \t]*|[{,][ \t]*)(MDTLE-[SEPTNFBIHC]\d{3})(?=[ \t]*:)/g;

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
    for (const match of line.matchAll(INTERIM_PATTERN)) found.push({ code: match[0], line: index + 1 });
  });
  return found;
}

const TEXT_EXTENSIONS = new Set([".ts", ".json", ".md", ".yml", ".yaml", ".txt", ".jsonc", ".g4"]);
/** Extensionless text files read too (`.gitattributes` names code-named fixture folders). */
const TEXT_NAMES = new Set([".gitattributes"]);
/** Directories never walked (relative, posix). */
const SKIP_DIRS = new Set([".git", "node_modules", "dist", "coverage", "tmp", "src/generated", ".cortexkit"]);
/** The only top-level directories walked (write allowlist). */
const WALK_DIRS = new Set(["src", "tests", "scripts", "templates", "docs"]);
/** The only root files read and written (write allowlist). */
const ROOT_FILES = new Set(["README.md", "AGENTS.md", "AI_GUIDELINE.md", ".gitattributes"]);
/**
 * Files kept as written: release history, this table, and the format test that feeds old and
 * interim shapes to `codeNumber` on purpose.
 */
const SKIP_FILES = new Set(["CHANGELOG.md", "scripts/renumber-codes.ts", "tests/unit/engine/code-format.test.ts"]);
const isSkippedFile = (path: string): boolean => SKIP_FILES.has(path) || (!path.includes("/") && !ROOT_FILES.has(path));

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
      if (SKIP_DIRS.has(path) || (!path.includes("/") && !WALK_DIRS.has(path))) continue;
      walk(root, full, write, report);
    } else if (stat.isFile() && (TEXT_EXTENSIONS.has(extname(name)) || TEXT_NAMES.has(name)) && !isSkippedFile(path)) {
      const text = readFileSync(full, "utf8");
      const renamed = extname(name) === ".ts" ? quoteKeys(renameText(text)) : renameText(text);
      if (renamed !== text) {
        report.changedFiles.push(path);
        if (write) writeFileSync(full, renamed);
      }
      for (const left of oldCodesIn(write ? renamed : text)) {
        if (!write && renameText(left.code) !== left.code) continue;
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
  process.stdout.write(
    `renumber-codes: bijection ok, ${OLD_CODES.length} old codes -> ${new Set(Object.values(CODE_MAPPING)).size} new codes (+${retired} retired), ${Object.keys(INTERIM_MAPPING).length} interim codes -> ${new Set(Object.values(INTERIM_MAPPING)).size} final codes\n`,
  );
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
