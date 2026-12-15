import type { IKitTypeBoxTransformerOptions } from "../interfaces";
import { fromTypeBoxError } from "./from-typebox-error.lib";

/**
 * Transforms a TypeBox validation error into a `KitHttpError` (status `400` by default)
 * and throws it. Any other value, including TypeBox errors that are not validation
 * failures, is thrown unchanged.
 *
 * @param {unknown} error The error to check and transform.
 * @param {IKitTypeBoxTransformerOptions} [options] Optional message and status.
 * @throws {KitHttpError} If the error is a TypeBox validation error.
 * @throws {unknown} Otherwise, the original value.
 *
 * @example
 * ```typescript
 * import { KitTypeBoxTransformer } from "@wthek/typebox-transformer";
 * import { Value } from "@sinclair/typebox/value";
 *
 * try {
 *   Value.Assert(UserSchema, data);
 * } catch (err) {
 *   KitTypeBoxTransformer(err, { statusCode: 422 });
 * }
 * ```
 */
export function KitTypeBoxTransformer(
  error: unknown,
  options?: IKitTypeBoxTransformerOptions,
): never {
  const kitError = fromTypeBoxError(error, options);
  if (kitError) throw kitError;
  throw error;
}
