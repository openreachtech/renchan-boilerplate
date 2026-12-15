import {
  STATUS_CODES,
} from 'node:http'

import {
  BaseExpressMiddleware,
} from '@openreachtech/renchan'

/**
 * Express error middleware that answers a body parser's refusal with its status and a fixed body.
 *
 * Express's own handler logs the parser's message, which quotes the body, so this answers first and logs nothing.
 *
 * @extends {BaseExpressMiddleware<import('../graphql/BaseAppGraphqlServerEngine.js').default | import('../restfulapi/AppRestfulApiServerEngine.js').default>}
 */
export default class BodyParserRefusalExpressMiddleware extends BaseExpressMiddleware {
  /** @override */
  composeMiddleware () {
    return (error, request, response, next) => {
      if (!this.isBodyParserRefusal({
        error,
      })) {
        next(error)

        return
      }

      response
        .status(error.status)
        .json(
          this.buildRefusalBody({
            statusCode: error.status,
          })
        )
    }
  }

  /**
   * Check whether an error is a body parser's refusal of the request.
   *
   * @param {{
   *   error: *
   * }} params - Parameters.
   * @returns {boolean} - true: a body parser refused the request.
   */
  isBodyParserRefusal ({
    error,
  }) {
    if (!Number.isInteger(error?.status)) {
      return false
    }

    if (error.status < 400 || error.status >= 500) {
      return false
    }

    return typeof error.type === 'string'
      || error.expose === true
  }

  /**
   * Build the body of the answer to a refusal.
   *
   * @param {{
   *   statusCode: number
   * }} params - Parameters.
   * @returns {{
   *   message: string
   * }} - Body that names the status alone.
   */
  buildRefusalBody ({
    statusCode,
  }) {
    return {
      message: STATUS_CODES[statusCode],
    }
  }
}
