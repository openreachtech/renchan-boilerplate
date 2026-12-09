import BaseAppGraphqlContext from './BaseAppGraphqlContext.js'

/**
 * Admin GraphQL context.
 *
 * The refresh token is separated from the customer's under its own cookie name and its own path,
 * so the browser never even sends the customer's cookie here.
 *
 * @extends {BaseAppGraphqlContext}
 */
export default class AdminGraphqlContext extends BaseAppGraphqlContext {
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
   *   const accessTokenEntity = await AdminAccessToken.findOne({
   *     where: {
   *       accessToken,
   *       expiredAt: {
   *         [Op.gt]: requestedAt,
   *       },
   *     },
   *     include: [
   *       Admin,
   *     ],
   *   })
   *
   *   return accessTokenEntity
   *     ?.Admin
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
   * get: Admin entity.
   * Note: This is an alias of #userEntity
   *
   * @returns {renchan.UserEntity | null} - Admin entity.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const adminEntity = context.admin
   * }
   * ```
   */
  get admin () {
    return this.userEntity
  }

  /**
   * get: Admin id.
   *
   * @returns {number | null} - Admin id.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const id = context.adminId
   * }
   * ```
   */
  get adminId () {
    return this.userId
  }
}
