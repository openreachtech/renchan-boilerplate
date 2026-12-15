import Env from '@openreachtech/renchan-env'

import buildTlsOptionHash from '../../../../sequelize/tools/buildTlsOptionHash.cjs'

const {
  EnvironmentFacade,
} = Env

describe('buildTlsOptionHash', () => {
  describe('default export', () => {
    describe('should turn on TLS that verifies the server where DATABASE_TLS is true', () => {
      const cases = [
        {
          input: {
            environmentHash: {
              DATABASE_TLS: 'true',
            },
          },
          expected: {
            dialectOptions: {
              ssl: {
                rejectUnauthorized: true,
              },
            },
          },
        },
        {
          input: {
            environmentHash: {
              DATABASE_TLS: 'true',
              DATABASE_TLS_CA: 'alpha-pem',
            },
          },
          expected: {
            dialectOptions: {
              ssl: {
                rejectUnauthorized: true,
                ca: 'alpha-pem',
              },
            },
          },
        },
      ]

      test.each(cases)('environmentHash: $input.environmentHash', ({ input, expected }) => {
        const env = new EnvironmentFacade(input)
          .generateFacade()

        const received = buildTlsOptionHash({
          env,
        })

        expect(received)
          .toStrictEqual(expected)
      })
    })

    describe('should leave TLS out where DATABASE_TLS is anything but true', () => {
      const cases = [
        {
          input: {
            environmentHash: {},
          },
        },
        {
          input: {
            environmentHash: {
              DATABASE_TLS: 'false',
              DATABASE_TLS_CA: 'beta-pem',
            },
          },
        },
        {
          input: {
            environmentHash: {
              DATABASE_TLS: 'yes',
            },
          },
        },
        {
          input: {
            environmentHash: {
              DATABASE_TLS: 'TRUE',
            },
          },
        },
      ]

      test.each(cases)('environmentHash: $input.environmentHash', ({ input }) => {
        const env = new EnvironmentFacade(input)
          .generateFacade()

        const received = buildTlsOptionHash({
          env,
        })

        expect(received)
          .toStrictEqual({})
      })
    })
  })
})
