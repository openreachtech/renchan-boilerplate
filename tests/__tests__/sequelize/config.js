import config from '../../../sequelize/config.cjs'

describe('sequelize config', () => {
  describe('default export', () => {
    describe('should turn off the SQL log of every entry', () => {
      const cases = [
        {
          input: {
            entry: 'development',
          },
        },
        {
          input: {
            entry: 'live',
          },
        },
        {
          input: {
            entry: 'staging',
          },
        },
        {
          input: {
            entry: 'production',
          },
        },
      ]

      test.each(cases)('entry: $input.entry', ({ input }) => {
        expect(config)
          .toHaveProperty([input.entry, 'logging'], false)
      })
    })

    describe('should leave TLS out of a server entry where the environment asks for none', () => {
      const cases = [
        {
          input: {
            entry: 'staging',
            environmentHash: {
              NODE_ENV: 'development',
            },
          },
        },
        {
          input: {
            entry: 'production',
            environmentHash: {
              NODE_ENV: 'development',
            },
          },
        },
      ]

      test.each(cases)('entry: $input.entry', async ({ input }) => {
        jest.replaceProperty(process, 'env', {
          ...input.environmentHash,
        })
        jest.resetModules()

        const {
          default: isolatedConfig,
        } = await import('../../../sequelize/config.cjs')

        expect(isolatedConfig)
          .not
          .toHaveProperty([input.entry, 'dialectOptions'])
      })
    })
  })
})
