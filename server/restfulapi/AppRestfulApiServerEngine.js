import express from 'express'

import {
  BaseRestfulApiServerEngine,
} from '@openreachtech/renchan'

import rootPath from '../../app/globals/root-path.js'

import AppRestfulApiCorsExpressMiddleware from '../middleware/AppRestfulApiCorsExpressMiddleware.js'
import BodyParserRefusalExpressMiddleware from '../middleware/BodyParserRefusalExpressMiddleware.js'

import AppRestfulApiShare from './contexts/AppRestfulApiShare.js'
import AppRestfulApiContext from './contexts/AppRestfulApiContext.js'

/**
 * App RESTful API server engine.
 */
export default class AppRestfulApiServerEngine extends BaseRestfulApiServerEngine {
  /** @override */
  static get config () {
    return {
      pathPrefix: '/v1', // nul: none
      renderersPath: rootPath.to('server/restfulapi/renderers/v1/'),
      staticPath: rootPath.to('public/'),
    }
  }

  /** @override */
  generateFilterHandler () {
    /**
     * @param {RestfulApiType.RenderInput<*, *>} params - Parameters.
     * @returns {Promise<RestfulApiType.ErrorResponse | null>}
     */
    return async ({
      body,
      query,
      context,
      request,
    }) => {
      if (!context.hasAuthenticated()) {
        return this.errorResponseHash
          .Unauthenticated
          .createAsError()
      }

      if (!context.hasAuthorized()) {
        return this.errorResponseHash
          .Unauthorized
          .createAsError()
      }

      if (!context.hasPathPermission()) {
        return this.errorResponseHash
          .Unauthorized
          .createAsError()
      }

      return null
    }
  }

  /** @override */
  get visaIssuers () {
    return {
      hasAuthenticated: async ({
        expressRequest,
        userEntity,
        engine,
      }) => userEntity !== null,
      hasAuthorized: async ({
        expressRequest,
        userEntity,
        engine,
      }) => true,
      hasPathPermission: async ({
        expressRequest,
        userEntity,
        engine,
      }) => true,
    }
  }

  /** @override */
  static get Share () {
    return AppRestfulApiShare
  }

  /** @override */
  static get Context () {
    return AppRestfulApiContext
  }

  /** @override */
  static get standardErrorEnvelopHash () {
    return {
      Unknown: {
        statusCode: 500,
        errorMessage: 'Unknown error',
      },
      ConcreteMemberNotFound: {
        statusCode: 500,
        errorMessage: 'Unknown error',
      },
      Unauthenticated: {
        statusCode: 401,
        errorMessage: 'Unauthenticated',
      },
      Unauthorized: {
        statusCode: 403,
        errorMessage: 'Unauthorized',
      },
      Database: {
        statusCode: 500,
        errorMessage: 'Database error',
      },
    }
  }

  /**
   * get: Express middleware classes the engine composes, in mounting order.
   *
   * @returns {Array<ExpressType.MiddlewareFamilyMemberCtor>} - Middleware classes.
   */
  static get ExpressMiddleware () {
    return [
      AppRestfulApiCorsExpressMiddleware,
    ]
  }

  /** @override */
  collectMiddleware () {
    /*
     * Keep raw body.
     * for:
     *   express.json()
     *   express.raw()
     *   express.text()
     *   express.urlencoded()
     */
    const keepRawBody = this.defineKeepRawBodyCallback()

    const composedExpressMiddleware = this.composeExpressMiddleware()

    return [
      ...composedExpressMiddleware,

      express.static(
        this.config.staticPath
      ),

      express.json({ // on Content-Type: application/json
        limit: '10mb',
        verify: keepRawBody,
      }),

      express.urlencoded({ // on Content-Type: application/x-www-form-urlencoded
        extended: true,
        verify: keepRawBody,
      }),

      BodyParserRefusalExpressMiddleware.create({
        engine: this,
      })
        .composeMiddleware(),
    ]
  }

  /**
   * Define callback for keeping raw body.
   *
   * @returns {(
   *   req: *,
   *   res: *,
   *   buf: Buffer,
   *   encoding: string
   * ) => void} - Express request handler.
   */
  defineKeepRawBodyCallback () {
    return (request, response, buffer, encoding) => {
      // eslint-disable-next-line no-param-reassign
      request['rawBody'] = buffer.toString()
    }
  }
}
