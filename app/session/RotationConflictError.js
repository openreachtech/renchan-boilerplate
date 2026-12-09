/**
 * The error a rotation reports when its guarded update spent nothing, because another request
 * spent or revoked the presented row after the caller read it.
 */
export default class RotationConflictError extends Error {
  /**
   * Factory method.
   *
   * @template {X extends typeof RotationConflictError ? X : never} T, X
   * @returns {InstanceType<T>} - Instance of this class.
   * @this {T}
   */
  static create () {
    return /** @type {InstanceType<T>} */ (
      new this('The refresh token was spent or revoked before the rotation')
    )
  }
}
