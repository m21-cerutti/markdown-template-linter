/**
 * Old-to-new rule code mapping (plan content-tags-refactor, assumptions 3, 4, 5, 7): the single
 * table lives in scripts/renumber-codes.ts; this helper re-exports it for the tests.
 */
export { CATEGORY_ORDER, CODE_MAPPING, INTERIM_MAPPING, OLD_CODES, RETIRED_MAPPING, oldCode, mappingProblems } from "../../scripts/renumber-codes.js";
