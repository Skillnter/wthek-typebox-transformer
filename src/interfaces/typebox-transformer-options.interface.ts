/**
 * Configuration options for `KitTypeBoxTransformer` and `fromTypeBoxError`.
 *
 * @example
 * ```typescript
 * const options: IKitTypeBoxTransformerOptions = {
 *   message: "Invalid payload provided",
 *   statusCode: 422,
 * };
 * ```
 */
export interface IKitTypeBoxTransformerOptions {
  /**
   * Custom error message for the transformed `KitHttpError`.
   *
   * @default "TypeBox Validation Failed"
   */
  message?: string;

  /**
   * Custom HTTP status code to assign to the validation error.
   *
   * @default 400 (BAD_REQUEST)
   */
  statusCode?: number;
}
