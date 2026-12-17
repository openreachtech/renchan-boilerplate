import SessionClerk from '../../../../app/session/SessionClerk.js'

/**
 * Build an in-memory refresh-token table whose `update()` honors its `where`.
 *
 * @param {{
 *   rows: Array<Record<string, *>>
 * }} params
 * @returns {*} - Refresh token model double.
 */
function createRefreshTokenModelDouble ({
  rows,
}) {
  return {
    rows,
    hashToken: ({ token }) => `digest:${token}`,
    update: async (values, { where }) => {
      const matchedRows = rows.filter(row => Object.entries(where)
        .every(([key, value]) => row[key] === value)
      )

      matchedRows.forEach(row => {
        rows.splice(rows.indexOf(row), 1, {
          ...row,
          ...values,
        })
      })

      return [matchedRows.length]
    },
    buildWithGeneratedAttributes: ({
      userId,
      sessionKey,
      refreshToken,
    }) => {
      const row = {
        userId,
        sessionKey,
        tokenHash: `digest:${refreshToken}`,
        usedAt: null,
        revokedAt: null,
        extractUserId: () => userId,
        save: async () => {
          rows.push(row)

          return row
        },
      }

      return row
    },
  }
}

/**
 * Build an in-memory access-token table.
 *
 * @param {{
 *   rows: Array<Record<string, *>>
 * }} params
 * @returns {*} - Access token model double.
 */
function createAccessTokenModelDouble ({
  rows,
}) {
  return {
    rows,
    beginTransaction: async transactionCallback => transactionCallback({}),
    destroy: async ({ where }) => {
      const keptRows = rows.filter(row => row.sessionKey !== where.sessionKey)
      const deletedCount = rows.length - keptRows.length

      rows.splice(0, rows.length, ...keptRows)

      return deletedCount
    },
    buildWithGeneratedAttributes: ({
      userId,
      sessionKey,
    }) => {
      const row = {
        userId,
        sessionKey,
        accessToken: `access-token-of-${sessionKey}`,
        save: async () => {
          rows.push(row)

          return row
        },
      }

      return row
    },
  }
}

/**
 * Build a clerk over two in-memory tables holding one live refresh token,
 * an access token it issued before, and an access token of another session.
 *
 * @param {{
 *   sessionKey: string
 * }} params
 * @returns {*} - The clerk, the tables and their seeded rows.
 */
function setUpSession ({
  sessionKey,
}) {
  const liveRow = {
    userId: 101,
    sessionKey,
    tokenHash: `digest:presented-of-${sessionKey}`,
    usedAt: null,
    revokedAt: null,
    extractUserId: () => 101,
  }

  const previousAccessTokenRow = {
    userId: 101,
    sessionKey,
    accessToken: `previous-access-token-of-${sessionKey}`,
  }

  const anotherSessionAccessTokenRow = {
    userId: 101,
    sessionKey: 'another-session-key',
    accessToken: 'access-token-of-another-session-key',
  }

  const refreshTokenRows = [liveRow]
  const accessTokenRows = [
    previousAccessTokenRow,
    anotherSessionAccessTokenRow,
  ]

  const sessionClerk = SessionClerk.create({
    AccessTokenModel: createAccessTokenModelDouble({
      rows: accessTokenRows,
    }),
    RefreshTokenModel: createRefreshTokenModelDouble({
      rows: refreshTokenRows,
    }),
    credentialGenerator: {
      generateToken: () => `next-of-${sessionKey}`,
      generateSessionKey: () => sessionKey,
    },
  })

  return {
    sessionClerk,
    refreshTokenRows,
    accessTokenRows,
    liveRow,
    previousAccessTokenRow,
    anotherSessionAccessTokenRow,
  }
}

describe('SessionClerk', () => {
  describe('#rotateSession()', () => {
    describe('should issue the next pair from a row still live', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-01',
            now: new Date('2026-12-09T01:00:00.000Z'),
          },
          expected: {
            accessTokenRows: [
              {
                sessionKey: 'another-session-key',
                accessToken: 'access-token-of-another-session-key',
              },
              {
                sessionKey: 'session-key-01',
                accessToken: 'access-token-of-session-key-01',
              },
            ],
          },
        },
        {
          input: {
            sessionKey: 'session-key-02',
            now: new Date('2026-12-09T02:00:00.000Z'),
          },
          expected: {
            accessTokenRows: [
              {
                sessionKey: 'another-session-key',
                accessToken: 'access-token-of-another-session-key',
              },
              {
                sessionKey: 'session-key-02',
                accessToken: 'access-token-of-session-key-02',
              },
            ],
          },
        },
      ]

      test.each(cases)('sessionKey: $input.sessionKey', async ({ input, expected }) => {
        const {
          sessionClerk,
          refreshTokenRows,
          accessTokenRows,
          liveRow,
          anotherSessionAccessTokenRow,
        } = setUpSession(input)

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: {
            ...liveRow,
          },
          now: input.now,
        })

        expect(result.hasError())
          .toBe(false)
        expect(refreshTokenRows[0].usedAt)
          .toBe(input.now)
        expect(refreshTokenRows)
          .toHaveLength(2)
        expect(accessTokenRows)
          .toMatchObject(expected.accessTokenRows)
        expect(accessTokenRows[0])
          .toBe(anotherSessionAccessTokenRow)
        expect(accessTokenRows[1])
          .toBe(result.credentialPair.accessTokenEntity)
      })
    })

    describe('should issue no pair when the series was revoked between the read and the rotation', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-11',
            revokedAt: new Date('2026-12-09T01:00:00.000Z'),
            now: new Date('2026-12-09T01:00:01.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-12',
            revokedAt: new Date('2026-12-09T02:00:00.000Z'),
            now: new Date('2026-12-09T02:00:01.000Z'),
          },
        },
      ]

      test.each(cases)('sessionKey: $input.sessionKey', async ({ input }) => {
        const {
          sessionClerk,
          refreshTokenRows,
          accessTokenRows,
          liveRow,
          anotherSessionAccessTokenRow,
        } = setUpSession(input)

        const readEntity = {
          ...liveRow,
        }

        await sessionClerk.revokeSession({
          sessionKey: input.sessionKey,
          now: input.revokedAt,
        })

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: readEntity,
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(true)
        expect(refreshTokenRows[0].usedAt)
          .toBeNull()
        expect(refreshTokenRows)
          .toHaveLength(1)
        expect(accessTokenRows)
          .toStrictEqual([
            anotherSessionAccessTokenRow,
          ])
      })
    })

    describe('should issue no pair when another request spent the row between the read and the rotation', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-21',
            spentAt: new Date('2026-12-09T01:00:00.000Z'),
            now: new Date('2026-12-09T01:00:01.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-22',
            spentAt: new Date('2026-12-09T02:00:00.000Z'),
            now: new Date('2026-12-09T02:00:01.000Z'),
          },
        },
      ]

      test.each(cases)('sessionKey: $input.sessionKey', async ({ input }) => {
        const {
          sessionClerk,
          refreshTokenRows,
          accessTokenRows,
          liveRow,
          previousAccessTokenRow,
          anotherSessionAccessTokenRow,
        } = setUpSession(input)

        const readEntity = {
          ...liveRow,
        }

        liveRow.usedAt = input.spentAt

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: readEntity,
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(true)
        expect(refreshTokenRows[0].usedAt)
          .toBe(input.spentAt)
        expect(refreshTokenRows)
          .toHaveLength(1)
        expect(accessTokenRows)
          .toStrictEqual([
            previousAccessTokenRow,
            anotherSessionAccessTokenRow,
          ])
      })
    })

    describe('should report a database failure as no conflict', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-31',
            message: 'database-failure-01',
            now: new Date('2026-12-09T01:00:00.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-32',
            message: 'database-failure-02',
            now: new Date('2026-12-09T02:00:00.000Z'),
          },
        },
      ]

      test.each(cases)('message: $input.message', async ({ input }) => {
        const {
          sessionClerk,
          refreshTokenRows,
          accessTokenRows,
          liveRow,
          previousAccessTokenRow,
          anotherSessionAccessTokenRow,
        } = setUpSession(input)

        sessionClerk.RefreshTokenModel.update = async () => {
          throw new Error(input.message)
        }

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: {
            ...liveRow,
          },
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(false)
        expect(result.extractErrorMessage())
          .toBe(input.message)
        expect(refreshTokenRows[0].usedAt)
          .toBeNull()
        expect(accessTokenRows)
          .toStrictEqual([
            previousAccessTokenRow,
            anotherSessionAccessTokenRow,
          ])
      })
    })

    describe('should reject the transaction when retiring the access tokens fails, so the spend rolls back', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-51',
            message: 'access-token-destroy-failure-01',
            now: new Date('2026-12-09T01:00:00.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-52',
            message: 'access-token-destroy-failure-02',
            now: new Date('2026-12-09T02:00:00.000Z'),
          },
        },
      ]

      test.each(cases)('message: $input.message', async ({ input }) => {
        const {
          sessionClerk,
          refreshTokenRows,
          accessTokenRows,
          liveRow,
          previousAccessTokenRow,
          anotherSessionAccessTokenRow,
        } = setUpSession(input)

        const transactionOutcomes = []

        sessionClerk.AccessTokenModel.beginTransaction = async transactionCallback => {
          try {
            const value = await transactionCallback({})

            transactionOutcomes.push('commit')

            return value
          } catch (error) {
            transactionOutcomes.push('rollback')

            throw error
          }
        }

        sessionClerk.AccessTokenModel.destroy = async () => {
          throw new Error(input.message)
        }

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: {
            ...liveRow,
          },
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(false)
        expect(result.extractErrorMessage())
          .toBe(input.message)
        expect(transactionOutcomes)
          .toEqual(['rollback'])
        expect(refreshTokenRows)
          .toHaveLength(1)
        expect(accessTokenRows)
          .toStrictEqual([
            previousAccessTokenRow,
            anotherSessionAccessTokenRow,
          ])
      })
    })

    describe('should reject the transaction when saving the next pair fails, so the spend rolls back', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-41',
            message: 'refresh-token-save-failure-01',
            transactionId: 'transaction-41',
            now: new Date('2026-12-09T01:00:00.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-42',
            message: 'refresh-token-save-failure-02',
            transactionId: 'transaction-42',
            now: new Date('2026-12-09T02:00:00.000Z'),
          },
        },
      ]

      test.each(cases)('message: $input.message', async ({ input }) => {
        const {
          sessionClerk,
          liveRow,
        } = setUpSession(input)

        const transactionOutcomes = []
        const transaction = {
          transactionId: input.transactionId,
        }

        const destroySpy = jest.spyOn(sessionClerk.AccessTokenModel, 'destroy')

        sessionClerk.AccessTokenModel.beginTransaction = async transactionCallback => {
          try {
            const value = await transactionCallback(transaction)

            transactionOutcomes.push('commit')

            return value
          } catch (error) {
            transactionOutcomes.push('rollback')

            throw error
          }
        }

        sessionClerk.RefreshTokenModel.buildWithGeneratedAttributes = () => ({
          save: async () => {
            throw new Error(input.message)
          },
        })

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: {
            ...liveRow,
          },
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(false)
        expect(result.extractErrorMessage())
          .toBe(input.message)
        expect(transactionOutcomes)
          .toEqual(['rollback'])
        expect(destroySpy)
          .toHaveBeenCalledWith({
            where: {
              sessionKey: input.sessionKey,
            },
            transaction,
          })
      })
    })

    describe('should reject the transaction when saving the next pair rejects with a value that is not an Error', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-61',
            reason: 'refresh-token-save-rejection-01',
            now: new Date('2026-12-09T01:00:00.000Z'),
          },
          expected: 'refresh-token-save-rejection-01',
        },
        {
          input: {
            sessionKey: 'session-key-62',
            reason: undefined,
            now: new Date('2026-12-09T02:00:00.000Z'),
          },
          expected: 'undefined',
        },
        {
          input: {
            sessionKey: 'session-key-63',
            reason: null,
            now: new Date('2026-12-09T03:00:00.000Z'),
          },
          expected: 'null',
        },
        {
          input: {
            sessionKey: 'session-key-64',
            reason: Object.create(null),
            now: new Date('2026-12-09T04:00:00.000Z'),
          },
          expected: 'Rejected with a value that cannot be converted to a string',
        },
      ]

      test.each(cases)('sessionKey: $input.sessionKey', async ({
        input,
        expected,
      }) => {
        const {
          sessionClerk,
          liveRow,
        } = setUpSession(input)

        const transactionOutcomes = []

        sessionClerk.AccessTokenModel.beginTransaction = async transactionCallback => {
          try {
            const value = await transactionCallback({})

            transactionOutcomes.push('commit')

            return value
          } catch (error) {
            transactionOutcomes.push('rollback')

            throw error
          }
        }

        sessionClerk.RefreshTokenModel.buildWithGeneratedAttributes = () => ({
          save: () => Promise.reject(input.reason),
        })

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: {
            ...liveRow,
          },
          now: input.now,
        })

        expect(result.hasError())
          .toBe(true)
        expect(result.extractErrorMessage())
          .toBe(expected)
        expect(result.error.cause)
          .toBe(input.reason)
        expect(transactionOutcomes)
          .toEqual(['rollback'])
      })
    })
  })
})

describe('SessionClerk', () => {
  describe('.normalizeCaughtValue()', () => {
    describe('should return a caught Error as it is', () => {
      const cases = [
        {
          input: {
            caughtValue: new Error('caught-error-01'),
          },
        },
        {
          input: {
            caughtValue: new TypeError('caught-error-02'),
          },
        },
      ]

      test.each(cases)('caughtValue: $input.caughtValue.message', ({ input }) => {
        const received = SessionClerk.normalizeCaughtValue(input)

        expect(received)
          .toBe(input.caughtValue)
      })
    })

    describe('should wrap a caught value that is not an Error in an Error that keeps it as its cause', () => {
      const cases = [
        {
          input: {
            caughtValue: 'caught-string-01',
          },
          expected: 'caught-string-01',
        },
        {
          input: {
            caughtValue: undefined,
          },
          expected: 'undefined',
        },
        {
          input: {
            caughtValue: null,
          },
          expected: 'null',
        },
        {
          input: {
            caughtValue: Object.create(null),
          },
          expected: 'Rejected with a value that cannot be converted to a string',
        },
      ]

      test.each(cases)('expected: $expected', ({
        input,
        expected,
      }) => {
        const received = SessionClerk.normalizeCaughtValue(input)

        expect(received)
          .toBeInstanceOf(Error)
        expect(received)
          .toHaveProperty('message', expected)
        expect(received.cause)
          .toBe(input.caughtValue)
      })
    })
  })
})
