/**
 * One validation issue as sent to the client in `details.issues`.
 *
 * Only these fields are kept. TypeBox's `value` (the rejected data), `schema` (your
 * schema, with its patterns), `params`, `schemaPath` and nested `errors` are dropped.
 *
 * @example
 * ```typescript
 * const issue: IKitTypeBoxIssue = {
 *   path: "/password",
 *   message: "must match pattern \"^(?=.*\\d).{8,}$\"",
 *   type: "pattern",
 * };
 * ```
 */
export interface IKitTypeBoxIssue {
  /** JSON Pointer to the failing value, such as `"/users/0/email"`; `""` for the root. */
  path: string;
  /** TypeBox's message. */
  message: string;
  /**
   * What failed: the numeric `ValueErrorType` on TypeBox 0.32–0.34, the JSON Schema
   * keyword (`"pattern"`, `"required"`) on TypeBox 1.x.
   */
  type: number | string;
}
