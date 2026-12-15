import type {
  IKitTypeBoxIssue,
  ITypeBoxIssue,
  ITypeBoxValueError,
} from "../interfaces";
import { isValueError } from "./typebox-issue-guards.util";

/**
 * Keeps only the fields of a TypeBox issue that are safe to send to a client:
 * `path`, `message` and `type`. The rejected value and the schema are dropped.
 *
 * @param {ITypeBoxValueError | ITypeBoxIssue} issue A TypeBox 0.32–0.34 or 1.x issue.
 * @returns {IKitTypeBoxIssue} The issue to send.
 *
 * @example
 * ```typescript
 * import { sanitizeTypeBoxIssue } from "@wthek/typebox-transformer";
 *
 * [...Value.Errors(schema, data)].map(sanitizeTypeBoxIssue);
 * ```
 */
export function sanitizeTypeBoxIssue(
  issue: ITypeBoxValueError | ITypeBoxIssue,
): IKitTypeBoxIssue {
  return isValueError(issue)
    ? { path: issue.path, message: issue.message, type: issue.type }
    : { path: issue.instancePath, message: issue.message, type: issue.keyword };
}
