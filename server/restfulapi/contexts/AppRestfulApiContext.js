import {
  BaseRestfulApiContext,
} from '@openreachtech/renchan'

/**
 * App RESTful API context.
 *
 * @extends {BaseRestfulApiContext}
 */
export default class AppRestfulApiContext extends BaseRestfulApiContext {
  /**
   * Find user.
   *
   * @param {{
   *   expressRequest: ExpressType.Request
   *   accessToken: string | null
   *   requestedAt: Date
   * }} params
   * @returns {Promise<renchan.UserEntity | null>} - User entity.
   * @example
   * ```js
   * import {
   *   Op,
   * } from 'sequelize'
   *
   * static async findUser ({ expressRequest, accessToken, requestedAt }) {
   *   if (!accessToken) {
   *     return null
   *   }
   *
   *   const accessTokenEntity = await ProviderAccessToken.findOne({
   *     where: {
   *       accessToken,
   *       expiredAt: {
   *         [Op.gt]: requestedAt,
   *       },
   *     },
   *     include: [
   *       Provider,
   *     ],
   *   })
   *
   *   return accessTokenEntity
   *     ?.Provider
   *     ?? null
   * }
   * ```
   */
  static async findUser ({
    expressRequest,
    accessToken,
  }) {
    // TODO: Must fulfill this method.
    return super.findUser({
      expressRequest,
      accessToken,
    })
  }

  /**
   * get: Provider entity.
   * Note: This is an alias of #userEntity
   *
   * @returns {renchan.UserEntity | null} - Provider entity.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const providerEntity = context.provider
   * }
   * ```
   */
  get provider () {
    return this.userEntity
  }

  /**
   * get: Provider id.
   *
   * @returns {number | null} - Provider id.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const id = context.providerId
   * }
   * ```
   */
  get providerId () {
    return this.userId
  }
}
