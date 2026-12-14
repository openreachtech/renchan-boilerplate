import {
  once,
} from 'node:events'

import express from 'express'

import {
  buildSchema,
  parse,
  validate,
} from 'graphql'

import Env from '@openreachtech/renchan-env'

import {
  rootPath,
} from '../../../../app/globals/_.js'

import CustomerGraphqlServerEngine from '../../../../server/graphql/CustomerGraphqlServerEngine.js'

import BaseAppGraphqlServerEngine from '../../../../server/graphql/BaseAppGraphqlServerEngine.js'

import CustomerGraphqlContext from '../../../../server/graphql/contexts/CustomerGraphqlContext.js'
import CustomerGraphqlShare from '../../../../server/graphql/contexts/CustomerGraphqlShare.js'

import CustomerCorsExpressMiddleware from '../../../../server/middleware/CustomerCorsExpressMiddleware.js'

import MockExpressRequest from '../../../mocks/MockExpressRequest.js'
import MockExpressResponse from '../../../mocks/MockExpressResponse.js'

const {
  EnvironmentFacade,
} = Env

describe('CustomerGraphqlServerEngine', () => {
  describe('super class', () => {
    test('to be instance of base class', () => {
      const actual = CustomerGraphqlServerEngine.prototype

      expect(actual)
        .toBeInstanceOf(BaseAppGraphqlServerEngine)
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('.get:config', () => {
    test('to be fixed value', () => {
      const expected = {
        graphqlEndpoint: '/graphql-customer',
        refreshTokenCookie: {
          lifetimeDays: 14,
          secure: true,
          sameSite: 'lax',
          httpOnly: true,
          name: 'customer_refresh_token',
        },
        staticPath: rootPath.to('public/'),
        schemaPath: rootPath.to('server/graphql/schemas/customer.graphql'),
        actualResolversPath: rootPath.to('server/graphql/resolvers/customer/actual/'),
        stubResolversPath: rootPath.to('server/graphql/resolvers/customer/stub/'),
        postWorkersPath: null,
        redisOptions: null,
        maxDocumentDepth: 10,
      }

      const actual = CustomerGraphqlServerEngine.config

      expect(actual)
        .toStrictEqual(expected)
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('.buildRefreshTokenCookieConfig()', () => {
    describe('to combine the shared config with the audience cookie name', () => {
      test('should be the customer cookie config', () => {
        const expected = {
          lifetimeDays: 14,
          secure: true,
          sameSite: 'lax',
          httpOnly: true,
          name: 'customer_refresh_token',
        }

        const actual = CustomerGraphqlServerEngine.buildRefreshTokenCookieConfig()

        expect(actual)
          .toEqual(expected)
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#generateFilterHandler()', () => {
    describe('to be instance of Function', () => {
      test('with no parameter', async () => {
        const engine = await CustomerGraphqlServerEngine.createAsync()

        const actual = engine.generateFilterHandler()

        expect(actual)
          .toBeInstanceOf(Function)
      })
    })

    describe('to call members of context via generated function', () => {
      const expressRequestMock = /** @type {*} */ ({})
      const requestParamsMock = /** @type {*} */ ({})
      const engineMock = /** @type {*} */ ({})
      const visaMock = /** @type {*} */ ({})

      const cases = [
        {
          params: {
            context: CustomerGraphqlContext.create({
              expressRequest: expressRequestMock,
              requestParams: requestParamsMock,
              engine: engineMock,
              userEntity: {
                id: 10001,
              },
              visa: visaMock,
            }),
            information: {
              fieldName: 'alphaSchema',
            },
          },
          expected: {
            schema: 'alphaSchema',
          },
        },
        {
          params: {
            context: CustomerGraphqlContext.create({
              expressRequest: expressRequestMock,
              requestParams: requestParamsMock,
              engine: engineMock,
              userEntity: {
                id: 10002,
              },
              visa: visaMock,
            }),
            information: {
              fieldName: 'betaSchema',
            },
          },
          expected: {
            schema: 'betaSchema',
          },
        },
      ]

      describe('context.canResolve() returns true', () => {
        test.each(cases)('fieldName: $params.information.fieldName', async ({ params, expected }) => {
          const engine = await CustomerGraphqlServerEngine.createAsync()

          const canResolveSpy = jest.spyOn(params.context, 'canResolve')
            .mockReturnValueOnce(true)
          const hasAuthenticatedSpy = jest.spyOn(params.context, 'hasAuthenticated')

          const handler = engine.generateFilterHandler()

          const args = {
            variables: {},
            context: params.context,
            information: params.information,
            parent: {},
          }

          await handler(args)

          expect(canResolveSpy)
            .toHaveBeenCalledWith(expected)
          expect(hasAuthenticatedSpy)
            .not
            .toHaveBeenCalled()
        })
      })

      describe('context.hasAuthenticated() returns false', () => {
        test.each(cases)('fieldName: $params.information.fieldName', async ({ params, expected }) => {
          const engine = await CustomerGraphqlServerEngine.createAsync()

          const canResolveSpy = jest.spyOn(params.context, 'canResolve')
            .mockReturnValueOnce(false)
          const hasAuthenticatedSpy = jest.spyOn(params.context, 'hasAuthenticated')
            .mockReturnValueOnce(false)
          const hasAuthorizedSpy = jest.spyOn(params.context, 'hasAuthorized')

          const handler = engine.generateFilterHandler()

          const args = {
            variables: {},
            context: params.context,
            information: params.information,
            parent: {},
          }

          await expect(handler(args))
            .rejects
            .toThrow('102.X000.001')

          expect(canResolveSpy)
            .toHaveBeenCalledWith(expected)
          expect(hasAuthenticatedSpy)
            .toHaveBeenCalledWith()
          expect(hasAuthorizedSpy)
            .not
            .toHaveBeenCalled()
        })
      })

      describe('context.hasAuthorized() returns false', () => {
        test.each(cases)('fieldName: $params.information.fieldName', async ({ params, expected }) => {
          const engine = await CustomerGraphqlServerEngine.createAsync()

          const canResolveSpy = jest.spyOn(params.context, 'canResolve')
            .mockReturnValueOnce(false)
          const hasAuthenticatedSpy = jest.spyOn(params.context, 'hasAuthenticated')
            .mockReturnValueOnce(true)
          const hasAuthorizedSpy = jest.spyOn(params.context, 'hasAuthorized')
            .mockReturnValueOnce(false)
          const hasSchemaPermissionSpy = jest.spyOn(params.context, 'hasSchemaPermission')

          const handler = engine.generateFilterHandler()

          const args = {
            variables: {},
            context: params.context,
            information: params.information,
            parent: {},
          }

          await expect(handler(args))
            .rejects
            .toThrow('102.X000.002')

          expect(canResolveSpy)
            .toHaveBeenCalledWith(expected)
          expect(hasAuthenticatedSpy)
            .toHaveBeenCalledWith()
          expect(hasAuthorizedSpy)
            .toHaveBeenCalledWith()
          expect(hasSchemaPermissionSpy)
            .not
            .toHaveBeenCalled()
        })

        describe('context.hasSchemaPermission() returns false', () => {
          test.each(cases)('fieldName: $params.information.fieldName', async ({ params, expected }) => {
            const engine = await CustomerGraphqlServerEngine.createAsync()

            const canResolveSpy = jest.spyOn(params.context, 'canResolve')
              .mockReturnValueOnce(false)
            const hasAuthenticatedSpy = jest.spyOn(params.context, 'hasAuthenticated')
              .mockReturnValueOnce(true)
            const hasAuthorizedSpy = jest.spyOn(params.context, 'hasAuthorized')
              .mockReturnValueOnce(true)
            const hasSchemaPermissionSpy = jest.spyOn(params.context, 'hasSchemaPermission')
              .mockReturnValueOnce(false)

            const handler = engine.generateFilterHandler()

            const args = {
              variables: {},
              context: params.context,
              information: params.information,
              parent: {},
            }
            const hasSchemaPermissionArgsExpected = {
              schema: expected.schema,
            }

            await expect(handler(args))
              .rejects
              .toThrow(/^102.X000.003 \{"schema":".+"\}/u)

            expect(canResolveSpy)
              .toHaveBeenCalledWith(expected)
            expect(hasAuthenticatedSpy)
              .toHaveBeenCalledWith()
            expect(hasAuthorizedSpy)
              .toHaveBeenCalledWith()
            expect(hasSchemaPermissionSpy)
              .toHaveBeenCalledWith(hasSchemaPermissionArgsExpected)
          })
        })
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('.get:ExpressMiddleware', () => {
    describe('when called as is', () => {
      test('should be the CORS middleware', () => {
        const expected = [
          CustomerCorsExpressMiddleware,
        ]

        const received = CustomerGraphqlServerEngine.ExpressMiddleware

        expect(received)
          .toStrictEqual(expected)
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#collectMiddleware()', () => {
    describe('to mount the upload middleware', () => {
      test('should be six middleware', () => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const expected = [
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
        ]

        const actual = engine.collectMiddleware()

        expect(actual)
          .toEqual(expected)
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#collectMiddleware()', () => {
    describe('to allow an origin the share declares', () => {
      const cases = [
        {
          input: {
            origin: 'https://alpha.example',
          },
        },
        {
          input: {
            origin: 'https://beta.example',
          },
        },
      ]

      test.each(cases)('origin: $input.origin', ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: 'https://alpha.example,https://beta.example',
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const [corsMiddleware] = engine.collectMiddleware()
        const mockRequest = MockExpressRequest.create({
          method: 'GET',
          origin: input.origin,
        })
        const mockResponse = MockExpressResponse.create()

        corsMiddleware(mockRequest, mockResponse, () => {})

        expect(mockResponse.getHeader('Access-Control-Allow-Origin'))
          .toBe(input.origin)
      })
    })

    describe('to refuse an origin the share does not declare', () => {
      const cases = [
        {
          input: {
            origin: 'https://gamma.example',
          },
        },
        {
          input: {
            origin: 'http://localhost:3000',
          },
        },
      ]

      test.each(cases)('origin: $input.origin', ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: 'https://alpha.example',
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const [corsMiddleware] = engine.collectMiddleware()
        const mockRequest = MockExpressRequest.create({
          method: 'GET',
          origin: input.origin,
        })
        const mockResponse = MockExpressResponse.create()

        corsMiddleware(mockRequest, mockResponse, () => {})

        expect(mockResponse.getHeader('Access-Control-Allow-Origin'))
          .toBeUndefined()
        expect(mockResponse.getHeader('Vary'))
          .toBe('Origin')
      })
    })

    describe('to refuse every origin when the share declares none', () => {
      const cases = [
        {
          input: {
            origin: 'https://alpha.example',
          },
        },
        {
          input: {
            origin: 'http://localhost:3000',
          },
        },
      ]

      test.each(cases)('origin: $input.origin', ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const [corsMiddleware] = engine.collectMiddleware()
        const mockRequest = MockExpressRequest.create({
          method: 'GET',
          origin: input.origin,
        })
        const mockResponse = MockExpressResponse.create()

        corsMiddleware(mockRequest, mockResponse, () => {})

        expect(mockResponse.getHeader('Access-Control-Allow-Origin'))
          .toBeUndefined()
        expect(mockResponse.getHeader('Vary'))
          .toBe('Origin')
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#collectMiddleware()', () => {
    describe('to answer an unreadable body with its status and a fixed body', () => {
      const cases = [
        {
          input: {
            body: '{"pw": alpha-0001}',
          },
          expected: {
            status: 400,
            body: '{"message":"Bad Request"}',
          },
        },
        {
          input: {
            body: '{"pw": "beta-0002"',
          },
          expected: {
            status: 400,
            body: '{"message":"Bad Request"}',
          },
        },
      ]

      test.each(cases)('body: $input.body', async ({ input, expected }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const app = express()
          .use(...engine.collectMiddleware())
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: input.body,
        })
        const received = await response.text()

        server.close()

        expect(response)
          .toHaveProperty('status', expected.status)
        expect(received)
          .toBe(expected.body)
      })
    })

    describe('to answer an unreadable body with none of it', () => {
      const cases = [
        {
          input: {
            body: '{"pw": alpha-0001}',
          },
          expected: 'alpha-0001',
        },
        {
          input: {
            body: '{"pw": "beta-0002"',
          },
          expected: 'beta-0002',
        },
      ]

      test.each(cases)('body: $input.body', async ({ input, expected }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const app = express()
          .use(...engine.collectMiddleware())
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: input.body,
        })
        const received = await response.text()

        server.close()

        expect(received)
          .not
          .toContain(expected)
      })
    })

    describe('to log nothing of an unreadable body', () => {
      const cases = [
        {
          input: {
            body: '{"pw": alpha-0001}',
          },
        },
        {
          input: {
            body: '{"pw": "beta-0002"',
          },
        },
      ]

      test.each(cases)('body: $input.body', async ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const errorSpy = jest.spyOn(console, 'error')
        const logSpy = jest.spyOn(console, 'log')

        const app = express()
          .use(...engine.collectMiddleware())
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: input.body,
        })

        await response.text()

        server.close()

        expect(errorSpy)
          .not
          .toHaveBeenCalled()
        expect(logSpy)
          .not
          .toHaveBeenCalled()
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#composeExpressMiddleware()', () => {
    describe('should compose the middleware of .get:ExpressMiddleware', () => {
      const cases = [
        {
          input: {
            originsString: 'https://alpha.example',
          },
        },
        {
          input: {
            originsString: null,
          },
        },
      ]

      test.each(cases)('originsString: $input.originsString', ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_CUSTOMER_ORIGINS: input.originsString,
              },
            })
              .generateFacade(),
          }),
          errorHash: {},
        })

        const received = engine.composeExpressMiddleware()

        expect(received)
          .toEqual([
            expect.any(Function),
          ])
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#collectRequestValidators()', () => {
    describe('to refuse a document the endpoint caps on production', () => {
      const cases = [
        {
          input: {
            document: '{ a01 { a02 { a03 { a04 { a05 { a06 { a07 { a08 { a09 { a10 { a11 } } } } } } } } } } }',
          },
          expected: '103.X000.003 {"depth":11,"maxDocumentDepth":10}',
        },
        {
          input: {
            document: '{ __type(name: "Query") { name } }',
          },
          expected: '103.X000.002 {"fieldName":"__type"}',
        },
      ]

      test.each(cases)('document: $input.document', async ({ input, expected }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                NODE_ENV: 'production',
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: CustomerGraphqlServerEngine.buildErrorHash(),
        })

        const [
          documentTooDeepValidator,
          introspectionAccessedValidator,
        ] = await engine.collectRequestValidators()

        const errors = validate(
          buildSchema('type Query { healthCheck: String }'),
          parse(input.document),
          [
            documentTooDeepValidator.defineValidationRule(),
            introspectionAccessedValidator.defineValidationRule(),
          ]
        )

        expect.each(errors)
          .toHaveProperty.each([
            [
              'message',
              expected,
            ],
          ])
      })
    })

    describe('to accept a document at the cap on production', () => {
      const cases = [
        {
          input: {
            document: '{ a01 { a02 { a03 { a04 { a05 { a06 { a07 { a08 { a09 { a10 } } } } } } } } } }',
          },
        },
        {
          input: {
            document: '{ healthCheck }',
          },
        },
      ]

      test.each(cases)('document: $input.document', async ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                NODE_ENV: 'production',
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: CustomerGraphqlServerEngine.buildErrorHash(),
        })

        const [
          documentTooDeepValidator,
          introspectionAccessedValidator,
        ] = await engine.collectRequestValidators()

        const errors = validate(
          buildSchema('type Query { healthCheck: String }'),
          parse(input.document),
          [
            documentTooDeepValidator.defineValidationRule(),
            introspectionAccessedValidator.defineValidationRule(),
          ]
        )

        expect(errors)
          .toStrictEqual([])
      })
    })

    describe('to collect no validator off production', () => {
      const cases = [
        {
          input: {
            NODE_ENV: 'development',
          },
        },
        {
          input: {
            NODE_ENV: 'staging',
          },
        },
      ]

      test.each(cases)('NODE_ENV: $input.NODE_ENV', async ({ input }) => {
        const engine = new CustomerGraphqlServerEngine({
          config: CustomerGraphqlServerEngine.config,
          share: CustomerGraphqlShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                NODE_ENV: input.NODE_ENV,
                CORS_CUSTOMER_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorHash: CustomerGraphqlServerEngine.buildErrorHash(),
        })

        const received = await engine.collectRequestValidators()

        expect(received)
          .toStrictEqual([])
      })
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('.get:Share', () => {
    test('to be bridge class', () => {
      const actual = CustomerGraphqlServerEngine.Share

      expect(actual)
        .toBe(CustomerGraphqlShare) // same reference
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('.get:Context', () => {
    test('to be bridge class', () => {
      const actual = CustomerGraphqlServerEngine.Context

      expect(actual)
        .toBe(CustomerGraphqlContext) // same reference
    })
  })
})

describe('CustomerGraphqlServerEngine', () => {
  describe('#collectScalars()', () => {
    test('to be fixed value', async () => {
      const engine = await CustomerGraphqlServerEngine.createAsync()

      const expected = []

      const actual = await engine.collectScalars()

      expect(actual)
        .toEqual(expected)
    })
  })
})
