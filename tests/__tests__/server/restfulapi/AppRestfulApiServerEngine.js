import {
  once,
} from 'node:events'

import express from 'express'

import Env from '@openreachtech/renchan-env'

import AppRestfulApiServerEngine from '../../../../server/restfulapi/AppRestfulApiServerEngine.js'

import AppRestfulApiShare from '../../../../server/restfulapi/contexts/AppRestfulApiShare.js'

import AppRestfulApiCorsExpressMiddleware from '../../../../server/middleware/AppRestfulApiCorsExpressMiddleware.js'

import MockExpressRequest from '../../../mocks/MockExpressRequest.js'
import MockExpressResponse from '../../../mocks/MockExpressResponse.js'

const {
  EnvironmentFacade,
} = Env

describe('AppRestfulApiServerEngine', () => {
  describe('.get:ExpressMiddleware', () => {
    describe('when called as is', () => {
      test('should be the CORS middleware', () => {
        const expected = [
          AppRestfulApiCorsExpressMiddleware,
        ]

        const received = AppRestfulApiServerEngine.ExpressMiddleware

        expect(received)
          .toStrictEqual(expected)
      })
    })
  })
})

describe('AppRestfulApiServerEngine', () => {
  describe('#collectMiddleware()', () => {
    describe('to mount the middleware', () => {
      test('should be five middleware', () => {
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
        })

        const expected = [
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
          expect.any(Function),
        ]

        const received = engine.collectMiddleware()

        expect(received)
          .toEqual(expected)
      })
    })
  })
})

describe('AppRestfulApiServerEngine', () => {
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: 'https://alpha.example,https://beta.example',
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: 'https://alpha.example',
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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

describe('AppRestfulApiServerEngine', () => {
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: null,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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

describe('AppRestfulApiServerEngine', () => {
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
        const engine = new AppRestfulApiServerEngine({
          config: AppRestfulApiServerEngine.config,
          share: AppRestfulApiShare.create({
            env: new EnvironmentFacade({
              environmentHash: {
                CORS_RESTFUL_API_ORIGINS: input.originsString,
              },
            })
              .generateFacade(),
          }),
          errorResponseHash: {},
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
