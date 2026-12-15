import { KitHttpError } from "http-error-kit";
import { BAD_REQUEST } from "http-response-status-code";
import type { IKitTypeBoxTransformerOptions } from "../interfaces";
import { extractTypeBoxIssues, sanitizeTypeBoxIssue } from "../utils";

/**
 * Converts a TypeBox validation error into a `KitHttpError` without throwing.
 * Returns `null` if the value is not a TypeBox validation error.
 *
 * Accepts TypeBox 0.32–0.34 (`@sinclair/typebox`) and 1.x (`typebox`):
 * - `AssertError` / `ParseError` from `Value.Assert` and `Value.Parse` (every issue)
 * - Arrays of issues (e.g. `[...Value.Errors(schema, data)]`)
 * - Iterators from `Value.Errors(schema, data)` or a compiled checker's `.Errors()`
 * - A single issue, or an object with an `errors` array
 *
 * `details.issues` holds only `path`, `message` and `type` for each issue, never the
 * rejected value or your schema. Other TypeBox errors (schema or compiler problems) are
 * not validation failures: they return `null`.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitTypeBoxTransformerOptions} [options] Optional message and status.
 * @returns {KitHttpError | null} The transformed `KitHttpError`, or `null`.
 *
 * @example
 * ```typescript
 * import { fromTypeBoxError } from "@wthek/typebox-transformer";
 * import { Value } from "@sinclair/typebox/value";
 *
 * const kitError = fromTypeBoxError([...Value.Errors(UserSchema, data)]);
 * if (kitError) throw kitError;
 * ```
 */
export function fromTypeBoxError(
  error: unknown,
  options?: IKitTypeBoxTransformerOptions,
): KitHttpError | null {
  const issues = extractTypeBoxIssues(error);
  if (!issues) return null;

  const { message = "TypeBox Validation Failed", statusCode = BAD_REQUEST } =
    options ?? {};
  return new KitHttpError(statusCode, message, {
    issues: issues.map(sanitizeTypeBoxIssue),
  });
}
