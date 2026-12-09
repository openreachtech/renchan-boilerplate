import BaseAppGraphqlContext from './BaseAppGraphqlContext.js'

/**
 * Customer GraphQL context.
 *
 * @extends {BaseAppGraphqlContext}
 */
export default class CustomerGraphqlContext extends BaseAppGraphqlContext {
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
   *   const accessTokenEntity = await CustomerAccessToken.findOne({
   *     where: {
   *       accessToken,
   *       expiredAt: {
   *         [Op.gt]: requestedAt,
   *       },
   *     },
   *     include: [
   *       Customer,
   *     ],
   *   })
   *
   *   return accessTokenEntity
   *     ?.Customer
   *     ?? null
   * }
   * ```
   */
  static async findUser ({
    expressRequest,
    accessToken,
    requestedAt,
  }) {
    // TODO: Must fulfill this method.
    return super.findUser({
      expressRequest,
      accessToken,
      requestedAt,
    })
  }

  /**
   * get: Customer entity.
   * Note: This is an alias of #userEntity
   *
   * @returns {renchan.UserEntity | null} - Customer entity.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const customerEntity = context.customer
   * }
   * ```
   */
  get customer () {
    return this.userEntity
  }

  /**
   * get: Customer id.
   *
   * @returns {number | null} - Customer id.
   * @example
   * ```js
   * async resolve ({ variables, context }) {
   *   const id = context.customerId
   * }
   * ```
   */
  get customerId () {
    return this.userId
  }
}
