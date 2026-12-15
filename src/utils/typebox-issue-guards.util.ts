import type { ITypeBoxIssue, ITypeBoxValueError } from "../interfaces";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Type guard for a TypeBox 0.32–0.34 `ValueError`.
 *
 * @param {unknown} value The candidate value.
 * @returns {boolean} `true` if it has a numeric `type` and string `path` and `message`.
 */
export function isValueError(value: unknown): value is ITypeBoxValueError {
  return (
    isRecord(value) &&
    typeof value.type === "number" &&
    typeof value.path === "string" &&
    typeof value.message === "string"
  );
}

/**
 * Type guard for a TypeBox 1.x validation issue.
 *
 * @param {unknown} value The candidate value.
 * @returns {boolean} `true` if it has string `keyword`, `instancePath` and `message`.
 */
export function isTypeBoxIssue(value: unknown): value is ITypeBoxIssue {
  return (
    isRecord(value) &&
    typeof value.keyword === "string" &&
    typeof value.instancePath === "string" &&
    typeof value.message === "string"
  );
}

/**
 * Whether a value is a validation issue from either TypeBox major.
 *
 * @param {unknown} value The candidate value.
 * @returns {boolean} `true` for a TypeBox 0.32–0.34 or 1.x issue.
 */
export function isAnyTypeBoxIssue(
  value: unknown,
): value is ITypeBoxValueError | ITypeBoxIssue {
  return isValueError(value) || isTypeBoxIssue(value);
}
