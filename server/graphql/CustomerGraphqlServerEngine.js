import express from 'express'

import {
  graphqlUploadExpressWithResolvingContentType,
} from '@openreachtech/renchan'

import {
  rootPath,
} from '../../app/globals/_.js'

import AUTH_CONSTANT_HASH from '../../app/constants/authConstants.js'

import BaseAppGraphqlServerEngine from './BaseAppGraphqlServerEngine.js'

import CustomerCorsExpressMiddleware from '../middleware/CustomerCorsExpressMiddleware.js'
import BodyParserRefusalExpressMiddleware from '../middleware/BodyParserRefusalExpressMiddleware.js'

import CustomerGraphqlShare from './contexts/CustomerGraphqlShare.js'
import CustomerGraphqlContext from './contexts/CustomerGraphqlContext.js'

const {
  REFRESH_TOKEN_COOKIE,
} = AUTH_CONSTANT_HASH

/**
 * Renchan server engine for customer.
 */
export default class CustomerGraphqlServerEngine extends BaseAppGraphqlServerEngine {
  /** @override */
  static get config () {
    return {
      graphqlEndpoint: '/graphql-customer',
      refreshTokenCookie: this.buildRefreshTokenCookieConfig(),
      staticPath: rootPath.to('public/'),
      schemaPath: rootPath.to('server/graphql/schemas/customer.graphql'),
      actualResolversPath: rootPath.to('server/graphql/resolvers/customer/actual/'),
      stubResolversPath: rootPath.to('server/graphql/resolvers/customer/stub/'),
      postWorkersPath: null,

      /*
       * NOTE: Uncomment the following line to enable Redis PubSub
       *   When disabled, LocalPubSub is used.
       */
      redisOptions: null,
      // redisOptions: {
      //   host: 'localhost',
      //   port: 6379,
      // },

      maxDocumentDepth: 10,
    }
  }

  /**
   * Build the refresh-token cookie config for this audience.
   *
   * @returns {import('./contexts/tools/RefreshTokenExpressCookieClerk.js').RefreshTokenCookieConfig} - Cookie config.
   */
  static buildRefreshTokenCookieConfig () {
    return {
      ...this.refreshTokenCookieConfig,
      name: REFRESH_TOKEN_COOKIE.CUSTOMER.NAME,
    }
  }

  /**
   * get: Express middleware classes the engine composes, in mounting order.
   *
   * @returns {Array<ExpressType.MiddlewareFamilyMemberCtor>} - Middleware classes.
   */
  static get ExpressMiddleware () {
    return [
      CustomerCorsExpressMiddleware,
    ]
  }

  /** @override */
  collectMiddleware () {
    const composedExpressMiddleware = this.composeExpressMiddleware()

    return [
      ...composedExpressMiddleware,

      express.json({
        limit: '10mb',
      }),

      express.static(
        this.config.staticPath
      ),

      graphqlUploadExpressWithResolvingContentType({
        maxFileSize: 10000000, // 10 MB
        maxFiles: 10,
      }),

      express.urlencoded({
        extended: true,
        verify: (req, res, body) => {
          // eslint-disable-next-line no-param-reassign
          req['rawBody'] = body.toString()
        },
      }),

      BodyParserRefusalExpressMiddleware.create({
        engine: this,
      })
        .composeMiddleware(),
    ]
  }

  /** @override */
  get schemasToSkipFiltering () {
    return [
      'healthCheck',
    ]
  }

  /** @override */
  generateFilterHandler () {
    return async ({
      variables,
      context,
      information,
      parent,
    }) => {
      const schema = information.fieldName

      const canResolve = context.canResolve({
        schema,
      })

      if (canResolve) {
        return
      }

      if (!context.hasAuthenticated()) {
        throw this.errorHash.Unauthenticated.create()
      }

      if (!context.hasAuthorized()) {
        throw this.errorHash.Unauthorized.create()
      }

      if (!context.hasSchemaPermission({
        schema,
      })) {
        throw this.errorHash.DeniedSchemaPermission.create({
          value: {
            schema,
          },
        })
      }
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
      generateSchemaPermissionHash: async ({
        expressRequest,
        userEntity,
        engine,
      }) =>
        /**
         * @type {Record<string, boolean> | null} - Schema permission hash. (null means that all schemas have permission)
         * @example
         * ```js
         * return {
         *   customer: true,
         *   statistics: false,
         *   ...
         * }
         * ```
         */ (
          null
        ),
    }
  }

  /** @override */
  static get Share () {
    return CustomerGraphqlShare
  }

  /** @override */
  static get Context () {
    return CustomerGraphqlContext
  }

  /** @override */
  async collectScalars () {
    return []
  }
}
