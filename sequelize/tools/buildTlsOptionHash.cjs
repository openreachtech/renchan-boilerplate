'use strict'

/**
 * Build the dialect options that turn on TLS, when `DATABASE_TLS` asks for it.
 *
 * @param {{
 *   env: {
 *     DATABASE_TLS?: string | null
 *     DATABASE_TLS_CA?: string | null
 *   }
 * }} params - Parameters.
 * @returns {{
 *   dialectOptions?: {
 *     ssl: {
 *       rejectUnauthorized: boolean
 *       ca?: string
 *     }
 *   }
 * }} - Options to spread into an entry of `config.cjs`.
 */
function buildTlsOptionHash ({
  env,
}) {
  if (env.DATABASE_TLS !== 'true') {
    return {}
  }

  if (!env.DATABASE_TLS_CA) {
    return {
      dialectOptions: {
        ssl: {
          rejectUnauthorized: true,
        },
      },
    }
  }

  return {
    dialectOptions: {
      ssl: {
        rejectUnauthorized: true,
        ca: env.DATABASE_TLS_CA,
      },
    },
  }
}

module.exports = buildTlsOptionHash
