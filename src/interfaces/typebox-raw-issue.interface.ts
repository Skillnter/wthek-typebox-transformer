/**
 * A validation issue from TypeBox 0.32–0.34 (`ValueError`), as far as this package reads it.
 *
 * @example
 * ```typescript
 * const issue: ITypeBoxValueError = { type: 54, path: "/name", message: "Expected string" };
 * ```
 */
export interface ITypeBoxValueError {
  /** Numeric `ValueErrorType`. */
  type: number;
  /** JSON Pointer to the failing value. */
  path: string;
  /** TypeBox's message. */
  message: string;
}

/**
 * A validation issue from TypeBox 1.x (the `typebox` package), as far as this package reads it.
 *
 * @example
 * ```typescript
 * const issue: ITypeBoxIssue = { keyword: "type", instancePath: "/name", message: "must be string" };
 * ```
 */
export interface ITypeBoxIssue {
  /** JSON Schema keyword that failed. */
  keyword: string;
  /** JSON Pointer to the failing value. */
  instancePath: string;
  /** TypeBox's message. */
  message: string;
}
