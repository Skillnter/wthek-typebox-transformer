import type { ITypeBoxIssue, ITypeBoxValueError } from "../interfaces";
import { isAnyTypeBoxIssue, isValueError } from "./typebox-issue-guards.util";

type TRawIssue = ITypeBoxValueError | ITypeBoxIssue;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Returns the items if every one is a TypeBox issue (and there is at least one).
 *
 * @param {unknown[]} items Candidate issues.
 * @returns {TRawIssue[] | null} The issues, or `null`.
 */
function issuesIn(items: unknown[]): TRawIssue[] | null {
  return items.length > 0 && items.every(isAnyTypeBoxIssue)
    ? (items as TRawIssue[])
    : null;
}

/**
 * TypeBox 0.32–0.34 `AssertError` (thrown by `Value.Assert` and `Value.Parse`):
 * `.error` is the first issue and `.Errors()` yields every issue. Returns all of them.
 *
 * @param {Record<string, unknown>} error The candidate error.
 * @returns {TRawIssue[] | null} Every issue, or `null` if not an `AssertError`.
 */
function fromAssertError(error: Record<string, unknown>): TRawIssue[] | null {
  if (!isValueError(error.error)) return null;
  if (typeof error.Errors === "function") {
    const all = issuesIn(
      Array.from((error.Errors as () => Iterable<unknown>).call(error)),
    );
    if (all) return all;
  }
  return [error.error];
}

/**
 * TypeBox 1.x `AssertError` and `ParseError`: `.cause` is `{ source, errors, value }`.
 *
 * @param {Record<string, unknown>} error The candidate error.
 * @returns {TRawIssue[] | null} Every issue, or `null` if not a TypeBox 1.x error.
 */
function fromCause(error: Record<string, unknown>): TRawIssue[] | null {
  const { cause } = error;
  if (
    isRecord(cause) &&
    typeof cause.source === "string" &&
    Array.isArray(cause.errors)
  ) {
    return issuesIn(cause.errors);
  }
  return null;
}

/**
 * An object with an `errors` array, or an iterable of issues (`Value.Errors()`).
 *
 * @param {Record<string, unknown>} error The candidate value.
 * @returns {TRawIssue[] | null} The issues, or `null`.
 */
function fromCollection(error: Record<string, unknown>): TRawIssue[] | null {
  if (Array.isArray(error.errors)) return issuesIn(error.errors);
  const iterator = (error as { [Symbol.iterator]?: unknown })[Symbol.iterator];
  if (typeof iterator === "function") {
    return issuesIn(Array.from(error as unknown as Iterable<unknown>));
  }
  return null;
}

/**
 * Extracts the validation issues from any TypeBox error representation:
 * - TypeBox 0.32–0.34 `AssertError` (`Value.Assert`, `Value.Parse`): every issue
 * - TypeBox 1.x `AssertError` / `ParseError`: every issue
 * - Arrays of issues (`[...Value.Errors(schema, data)]`, either major)
 * - Iterators of issues (`Value.Errors(schema, data)`, `TypeCompiler` `.Errors()`)
 * - A single issue, or an object with an `errors` array
 *
 * Other TypeBox errors (schema or compiler problems) are not validation failures:
 * this returns `null` for them.
 *
 * @param {unknown} error The value to inspect.
 * @returns {TRawIssue[] | null} The issues, or `null` if not a TypeBox validation error.
 */
export function extractTypeBoxIssues(error: unknown): TRawIssue[] | null {
  if (Array.isArray(error)) return issuesIn(error);
  if (isAnyTypeBoxIssue(error)) return [error];
  if (!isRecord(error)) return null;
  return fromAssertError(error) ?? fromCause(error) ?? fromCollection(error);
}
