import {
  once,
} from 'node:events'

import express from 'express'

import graphqlUploadExpress from 'graphql-upload/graphqlUploadExpress.mjs'

import Env from '@openreachtech/renchan-env'

import {
  BaseExpressMiddleware,
} from '@openreachtech/renchan'

import BodyParserRefusalExpressMiddleware from '../../../../server/middleware/BodyParserRefusalExpressMiddleware.js'

import CustomerGraphqlServerEngine from '../../../../server/graphql/CustomerGraphqlServerEngine.js'
import CustomerGraphqlShare from '../../../../server/graphql/contexts/CustomerGraphqlShare.js'

import MockExpressRequest from '../../../mocks/MockExpressRequest.js'
import MockExpressResponse from '../../../mocks/MockExpressResponse.js'

const {
  EnvironmentFacade,
} = Env

describe('BodyParserRefusalExpressMiddleware', () => {
  describe('inheritance', () => {
    test('should be correct class', () => {
      const received = BodyParserRefusalExpressMiddleware.prototype

      expect(received)
        .toBeInstanceOf(BaseExpressMiddleware)
    })
  })
})

describe('BodyParserRefusalExpressMiddleware', () => {
  describe('#composeMiddleware()', () => {
    describe('should answer a refusal with its status and a fixed body', () => {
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
            body: '{"pw": "beta-0002", "padding": "beta-padding-0002"}',
          },
          expected: {
            status: 413,
            body: '{"message":"Payload Too Large"}',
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            express.json({
              limit: '40b',
            }),
            middleware.composeMiddleware()
          )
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

    describe('should answer with none of the request body', () => {
      const cases = [
        {
          input: {
            body: '{"pw": alpha-0001}',
          },
          expected: 'alpha-0001',
        },
        {
          input: {
            body: '{"pw": "beta-0002", "padding": "beta-padding-0002"}',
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            express.json({
              limit: '40b',
            }),
            middleware.composeMiddleware()
          )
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

    describe('should log nothing of a refusal', () => {
      const cases = [
        {
          input: {
            body: '{"pw": alpha-0001}',
          },
        },
        {
          input: {
            body: '{"pw": "beta-0002", "padding": "beta-padding-0002"}',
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const errorSpy = jest.spyOn(console, 'error')
        const logSpy = jest.spyOn(console, 'log')

        const app = express()
          .use(
            express.json({
              limit: '40b',
            }),
            middleware.composeMiddleware()
          )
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

    describe('should pass any other error on to the next handler', () => {
      const cases = [
        {
          input: {
            error: new Error('alpha-failure'),
            next: () => {},
          },
        },
        {
          input: {
            error: {
              message: 'beta-failure',
              status: 500,
              type: 'beta.failure',
            },
            next: () => {},
          },
        },
      ]

      test.each(cases)('error: $input.error.message', ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })
        const mockRequest = MockExpressRequest.create({
          method: 'POST',
          origin: 'https://alpha.example',
        })
        const mockResponse = MockExpressResponse.create()

        const nextSpy = jest.spyOn(input, 'next')

        const handler = middleware.composeMiddleware()

        handler(input.error, mockRequest, mockResponse, input.next)

        expect(nextSpy)
          .toHaveBeenCalledWith(input.error)
      })
    })

    describe('should answer a compressed body that does not inflate with 400 and a fixed body', () => {
      const cases = [
        {
          input: {
            encoding: 'gzip',
            body: 'alpha-secret-0003 is not gzip',
          },
          expected: '{"message":"Bad Request"}',
        },
        {
          input: {
            encoding: 'deflate',
            body: 'beta-secret-0004 is not deflate',
          },
          expected: '{"message":"Bad Request"}',
        },
      ]

      test.each(cases)('encoding: $input.encoding', async ({ input, expected }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            express.json(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Encoding': input.encoding,
          },
          body: input.body,
        })
        const received = await response.text()

        server.close()

        expect(response)
          .toHaveProperty('status', 400)
        expect(received)
          .toBe(expected)
      })
    })

    describe('should answer a compressed body that does not inflate with none of what was sent', () => {
      const cases = [
        {
          input: {
            encoding: 'gzip',
            body: 'alpha-secret-0003 is not gzip',
          },
          expected: 'alpha-secret-0003',
        },
        {
          input: {
            encoding: 'deflate',
            body: 'beta-secret-0004 is not deflate',
          },
          expected: 'beta-secret-0004',
        },
      ]

      test.each(cases)('encoding: $input.encoding', async ({ input, expected }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            express.json(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Encoding': input.encoding,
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

    describe('should log nothing of a compressed body that does not inflate', () => {
      const cases = [
        {
          input: {
            encoding: 'gzip',
            body: 'alpha-secret-0003 is not gzip',
          },
        },
        {
          input: {
            encoding: 'deflate',
            body: 'beta-secret-0004 is not deflate',
          },
        },
      ]

      test.each(cases)('encoding: $input.encoding', async ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const errorSpy = jest.spyOn(console, 'error')
        const logSpy = jest.spyOn(console, 'log')

        const app = express()
          .use(
            express.json(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Encoding': input.encoding,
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

    describe('should answer a multipart map the upload parser refuses with 400 and a fixed body', () => {
      const cases = [
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"gamma-secret-0005": "variables.file"}',
          },
          expected: '{"message":"Bad Request"}',
        },
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"delta-secret-0006": [1]}',
          },
          expected: '{"message":"Bad Request"}',
        },
      ]

      test.each(cases)('map: $input.map', async ({ input, expected }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            graphqlUploadExpress(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const body = new FormData()

        body.append('operations', input.operations)
        body.append('map', input.map)

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          body,
        })
        const received = await response.text()

        server.close()

        expect(response)
          .toHaveProperty('status', 400)
        expect(received)
          .toBe(expected)
      })
    })

    describe('should answer a multipart map the upload parser refuses with none of what was sent', () => {
      const cases = [
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"gamma-secret-0005": "variables.file"}',
          },
          expected: 'gamma-secret-0005',
        },
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"delta-secret-0006": [1]}',
          },
          expected: 'delta-secret-0006',
        },
      ]

      test.each(cases)('map: $input.map', async ({ input, expected }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const app = express()
          .use(
            graphqlUploadExpress(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const body = new FormData()

        body.append('operations', input.operations)
        body.append('map', input.map)

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          body,
        })
        const received = await response.text()

        server.close()

        expect(received)
          .not
          .toContain(expected)
      })
    })

    describe('should log nothing of a multipart map the upload parser refuses', () => {
      const cases = [
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"gamma-secret-0005": "variables.file"}',
          },
        },
        {
          input: {
            operations: '{"query": "{ healthCheck }", "variables": {}}',
            map: '{"delta-secret-0006": [1]}',
          },
        },
      ]

      test.each(cases)('map: $input.map', async ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const errorSpy = jest.spyOn(console, 'error')
        const logSpy = jest.spyOn(console, 'log')

        const app = express()
          .use(
            graphqlUploadExpress(),
            middleware.composeMiddleware()
          )
        const server = app.listen(0, '127.0.0.1')

        await once(server, 'listening')

        const {
          port,
        } = /** @type {import('node:net').AddressInfo} */ (server.address())

        const body = new FormData()

        body.append('operations', input.operations)
        body.append('map', input.map)

        const response = await fetch(`http://127.0.0.1:${port}/`, {
          method: 'POST',
          body,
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

describe('BodyParserRefusalExpressMiddleware', () => {
  describe('#isBodyParserRefusal()', () => {
    describe('should be truthy for an error a body parser raises', () => {
      const cases = [
        {
          input: {
            error: {
              message: 'alpha-refusal',
              status: 400,
              type: 'entity.parse.failed',
            },
          },
        },
        {
          input: {
            error: {
              message: 'beta-refusal',
              status: 413,
              type: 'entity.too.large',
            },
          },
        },
        {
          input: {
            error: {
              message: 'gamma-refusal',
              status: 415,
              type: 'charset.unsupported',
            },
          },
        },
      ]

      test.each(cases)('error: $input.error.message', ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const received = middleware.isBodyParserRefusal(input)

        expect(received)
          .toBeTruthy()
      })
    })

    describe('should be falsy for any other error', () => {
      const cases = [
        {
          input: {
            error: new Error('alpha-failure'),
          },
        },
        {
          input: {
            error: {
              message: 'beta-failure',
              status: 400,
            },
          },
        },
        {
          input: {
            error: {
              message: 'gamma-failure',
              status: 500,
              type: 'gamma.failure',
            },
          },
        },
        {
          input: {
            error: {
              message: 'delta-failure',
              status: '400',
              type: 'entity.parse.failed',
            },
          },
        },
        {
          input: {
            error: null,
          },
        },
      ]

      test.each(cases)('error: $input.error', ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const received = middleware.isBodyParserRefusal(input)

        expect(received)
          .toBeFalsy()
      })
    })

    describe('should be truthy for a client error exposed by a parser that sets no type', () => {
      const cases = [
        {
          input: {
            error: {
              message: 'alpha-refusal',
              status: 400,
              expose: true,
              code: 'Z_DATA_ERROR',
            },
          },
        },
        {
          input: {
            error: {
              message: 'beta-refusal',
              status: 413,
              expose: true,
            },
          },
        },
      ]

      test.each(cases)('error: $input.error.message', ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const received = middleware.isBodyParserRefusal(input)

        expect(received)
          .toBeTruthy()
      })
    })

    describe('should be falsy for an exposed error that is no client error, or a client error left unexposed', () => {
      const cases = [
        {
          input: {
            error: {
              message: 'alpha-failure',
              status: 400,
              expose: false,
            },
          },
        },
        {
          input: {
            error: {
              message: 'beta-failure',
              status: 503,
              expose: true,
            },
          },
        },
        {
          input: {
            error: {
              message: 'gamma-failure',
              status: 302,
              expose: true,
            },
          },
        },
      ]

      test.each(cases)('error: $input.error.message', ({ input }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const received = middleware.isBodyParserRefusal(input)

        expect(received)
          .toBeFalsy()
      })
    })
  })
})

describe('BodyParserRefusalExpressMiddleware', () => {
  describe('#buildRefusalBody()', () => {
    describe('should name the status alone', () => {
      const cases = [
        {
          input: {
            statusCode: 400,
          },
          expected: {
            message: 'Bad Request',
          },
        },
        {
          input: {
            statusCode: 413,
          },
          expected: {
            message: 'Payload Too Large',
          },
        },
        {
          input: {
            statusCode: 415,
          },
          expected: {
            message: 'Unsupported Media Type',
          },
        },
      ]

      test.each(cases)('statusCode: $input.statusCode', ({ input, expected }) => {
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
        const middleware = BodyParserRefusalExpressMiddleware.create({
          engine,
        })

        const received = middleware.buildRefusalBody(input)

        expect(received)
          .toStrictEqual(expected)
      })
    })
  })
})
