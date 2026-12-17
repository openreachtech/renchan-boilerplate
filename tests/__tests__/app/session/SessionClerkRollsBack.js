import {
  Sequelize,
} from 'sequelize'

import BaseAppRenchanModel from '../../../../sequelize/baseModel/BaseAppRenchanModel.js'
import SessionClerk from '../../../../app/session/SessionClerk.js'

class AccessToken extends BaseAppRenchanModel {
  /** @override */
  static createAttributes (DataTypes) {
    return {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sessionKey: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      accessToken: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    }
  }

  /**
   * Build an unsaved access token row of the session.
   *
   * @param {{
   *   userId: number
   *   sessionKey: string
   *   generatedAt: Date
   * }} params
   * @returns {AccessToken} - Unsaved row.
   */
  static buildWithGeneratedAttributes ({
    userId,
    sessionKey,
    generatedAt,
  }) {
    return this.build({
      userId,
      sessionKey,
      accessToken: `access-token-of-${sessionKey}-at-${generatedAt.getTime()}`,
    })
  }
}

class RefreshToken extends BaseAppRenchanModel {
  /** @override */
  static createAttributes (DataTypes) {
    return {
      userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sessionKey: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      tokenHash: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
      },
      usedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      revokedAt: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    }
  }

  /**
   * Digest a refresh token.
   *
   * @param {{
   *   token: string
   * }} params
   * @returns {string} - Digest.
   */
  static hashToken ({
    token,
  }) {
    return `digest:${token}`
  }

  /**
   * Build an unsaved refresh token row of the session.
   *
   * @param {{
   *   userId: number
   *   sessionKey: string
   *   refreshToken: string
   * }} params
   * @returns {RefreshToken} - Unsaved row.
   */
  static buildWithGeneratedAttributes ({
    userId,
    sessionKey,
    refreshToken,
  }) {
    return this.build({
      userId,
      sessionKey,
      tokenHash: this.hashToken({
        token: refreshToken,
      }),
    })
  }

  /**
   * Extract the owner of this refresh token.
   *
   * @returns {number} - User ID.
   */
  extractUserId () {
    return this.userId
  }
}

/**
 * Open an in-memory database holding one live session and another session's access token.
 *
 * @param {{
 *   sessionKey: string
 * }} params
 * @returns {Promise<{
 *   sequelizeClient: Sequelize
 *   liveRow: RefreshToken
 * }>} - Database client and the live refresh token row.
 */
async function setUpDatabase ({
  sessionKey,
}) {
  const sequelizeClient = new Sequelize({
    dialect: 'sqlite',
    storage: ':memory:',
    logging: false,
  })

  AccessToken.initWithSequelizeClient(sequelizeClient)
  RefreshToken.initWithSequelizeClient(sequelizeClient)

  await sequelizeClient.sync()

  const liveRow = await RefreshToken.create({
    userId: 101,
    sessionKey,
    tokenHash: `digest:presented-of-${sessionKey}`,
  })

  await RefreshToken.create({
    userId: 102,
    sessionKey: 'another-session-key',
    tokenHash: 'digest:taken-token',
  })

  await AccessToken.bulkCreate([
    {
      userId: 101,
      sessionKey,
      accessToken: `previous-access-token-of-${sessionKey}`,
    },
    {
      userId: 102,
      sessionKey: 'another-session-key',
      accessToken: 'access-token-of-another-session-key',
    },
  ])

  return {
    sequelizeClient,
    liveRow,
  }
}

/**
 * Read every row of both token tables.
 *
 * @returns {Promise<{
 *   accessTokenRows: Array<Record<string, *>>
 *   refreshTokenRows: Array<Record<string, *>>
 * }>} - Rows ordered by id.
 */
async function readTokenTables () {
  const [
    accessTokenRows,
    refreshTokenRows,
  ] = await Promise.all([
    AccessToken.findAll({
      order: [['id', 'ASC']],
      raw: true,
    }),
    RefreshToken.findAll({
      order: [['id', 'ASC']],
      raw: true,
    }),
  ])

  return {
    accessTokenRows,
    refreshTokenRows,
  }
}

describe('SessionClerk', () => {
  describe('#rotateSession()', () => {
    describe('should leave both token tables as they were when saving the next refresh token fails', () => {
      const cases = [
        {
          input: {
            sessionKey: 'session-key-71',
            now: new Date('2026-12-17T01:00:00.000Z'),
          },
        },
        {
          input: {
            sessionKey: 'session-key-72',
            now: new Date('2026-12-17T02:00:00.000Z'),
          },
        },
      ]

      test.each(cases)('sessionKey: $input.sessionKey', async ({ input }) => {
        const {
          sequelizeClient,
          liveRow,
        } = await setUpDatabase(input)

        const tablesBefore = await readTokenTables()

        const sessionClerk = SessionClerk.create({
          AccessTokenModel: AccessToken,
          RefreshTokenModel: RefreshToken,
          credentialGenerator: {
            generateToken: () => 'taken-token',
          },
        })

        const result = await sessionClerk.rotateSession({
          refreshTokenEntity: liveRow,
          now: input.now,
        })

        const tablesAfter = await readTokenTables()

        await sequelizeClient.close()

        expect(result.hasError())
          .toBe(true)
        expect(result.hasRotationConflict())
          .toBe(false)
        expect(result.error)
          .toHaveProperty('name', 'SequelizeUniqueConstraintError')
        expect(tablesAfter)
          .toEqual(tablesBefore)
      })
    })
  })
})
