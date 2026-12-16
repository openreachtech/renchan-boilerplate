# renchan-boilerplate

A running skeleton for a [renchan](https://github.com/openreachtech/renchan) application — two GraphQL endpoints, a RESTful API endpoint, and Sequelize, already wired together.

## Table of contents

- [Concept](#concept)
- [Installation](#installation)
- [Usage](#usage)
- [API](#api)
- [How the session tokens work](#how-the-session-tokens-work)
- [Contribution](#contribution)
- [License](#license)
- [Developer](#developer)
- [Copyright](#copyright)

## Concept

renchan is an Express-based framework that builds GraphQL and RESTful API endpoints from template classes. This repository is the starting point for an application built on it.

It is not an empty directory. Clone it, install, and three servers already listen, each answering a `healthCheck` query; Sequelize already activates against SQLite; and the classes that hold a session's access and refresh tokens are already written. What is left is the application's own schema, resolvers and models.

## Installation

Requires Node.js LTS (the version the CI builds against).

A boilerplate is cloned, not installed as a package.

```sh
git clone https://github.com/openreachtech/renchan-boilerplate.git <your-project>
cd <your-project>
npm install
npm run db:refresh
npm run dev
```

`package.json` ships `name`, `version` and `description` as `TODO` placeholders — fill them in first.

The project is an ES module (`"type": "module"`); write imports with ESM `import` syntax.

## Usage

### The three servers

`server/index.js` starts all three, each on its own port.

| server | port | endpoint | engine |
| :-- | :-- | :-- | :-- |
| GraphQL for customers | 3900 | `/graphql-customer` | `CustomerGraphqlServerEngine` |
| GraphQL for admins | 5800 | `/graphql-admin` | `AdminGraphqlServerEngine` |
| RESTful API | 8001 | `/v1` | `AppRestfulApiServerEngine` |

Every one of them binds to `127.0.0.1` alone. They are meant to sit behind a reverse proxy, so no other network interface accepts a connection.

Each GraphQL endpoint answers a health check out of the box.

```sh
curl -X POST http://127.0.0.1:3900/graphql-customer \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ healthCheck }"}'
```

In production the servers run under PM2, whose configuration is `pm2.config.cjs`.

### Commands

| command | what it does |
| :-- | :-- |
| `npm run dev` | run `server/` with `NODE_ENV=development`, restarting on changes (`node --watch`) |
| `npm test` | rebuild the database, seed it, and run Jest (`test.sh`) |
| `npm run test:live` | run Jest against the `live` environment, leaving the database alone (`test-live.sh`) |
| `npm run lint` | ESLint over the repository (alias: `npm run l`) |
| `npm run db:setup` | run the migrations |
| `npm run db:seed:dev-master` | seed `sequelize/seeders/dev-master/` |
| `npm run db:seed:dev` | seed `sequelize/seeders/development/` |
| `npm run db:teardown` | drop the `development` database: delete the SQLite files under `sequelize/storage/`, or drop the database for a server dialect (alias: `npm run db:drop`) |
| `npm run db:refresh` | teardown, migrate, then both seed sets (alias: `npm run r`) |

`npm test` takes the same arguments as Jest, plus `--empty` to run only against the master seeds and `--seeded` to run against the development seeds as well.

```sh
npm test tests/__tests__/server/graphql/
npm test -- --empty
```

`sequelize/seeders/master-000001/` holds the seeds meant for a real deployment, and each later release adds the next `master-` directory in six digits. No script points at them. They are seeded deliberately, by hand.

### Where the application code goes

```
├── app/                    # code every server shares
│   ├── constants/          # constants, re-exported to ESM
│   ├── globals/            # env facade, root path, CJS require
│   └── session/            # access and refresh tokens
├── constants/              # constants, written as CJS
├── public/                 # static files the servers serve
├── sequelize/
│   ├── baseModel/          # BaseAppRenchanModel, which every model extends
│   ├── config.cjs          # connection settings, per NODE_ENV
│   ├── migrations/         # write the migrations here
│   ├── models/             # write the models here
│   └── seeders/            # master-000001, dev-master, development
├── server/
│   ├── graphql/
│   │   ├── contexts/       # context and share, per audience
│   │   ├── resolvers/      # write the resolvers here
│   │   ├── schemas/        # write the GraphQL schemas here
│   │   └── *ServerEngine.js
│   ├── restfulapi/
│   │   ├── renderers/      # write the renderers here
│   │   └── AppRestfulApiServerEngine.js
│   └── index.js            # the three servers and their ports
├── tests/                  # Jest tests
└── types/                  # ambient type declarations
    └── models/             # write the model types here, one file per model
```

Three places are marked in the code as waiting for the application.

| what | where |
| :-- | :-- |
| how the signed-in user is found | `CustomerGraphqlContext.findUser()`, `AdminGraphqlContext.findUser()`, `AppRestfulApiContext.findUser()` |
| which schema fields a user may reach | `#get:visaIssuers` of each engine |
| the package's own identity | `name`, `version`, `description` of `package.json` |

### Resolvers, actual and stub

Each GraphQL engine declares two resolver directories, and a schema field is served by its actual resolver where one exists, by the stub otherwise.

```
server/graphql/resolvers/customer/
├── actual/          # the real implementation
│   ├── queries/
│   └── mutations/
└── stub/            # answers until the actual one is written
    ├── queries/
    └── mutations/
```

A stub lets the frontend develop against a field before its query is implemented. Note that the authentication filter is built from the actual resolvers alone, so a field served by a stub is reached without it.

### Environment variables

Variables are read through `@openreachtech/renchan-env`, which loads the dotenv file named after `NODE_ENV` from the repository root, so `NODE_ENV=development` reads `.env.development`. Under `NODE_ENV=production` it reads `.env`, and the server stops at start when that file is missing, so a production host keeps an `.env` file even when the process environment holds every variable. A variable in the process environment wins over the same key in the file.

| variable | what it decides | default |
| :-- | :-- | :-- |
| `AUTH_REFRESH_TOKEN_TTL_DAYS` | how long the refresh-token cookie lives, in days | 14 |
| `AUTH_COOKIE_SECURE` | whether that cookie carries `Secure`; only the exact string `false` turns it off | on |
| `CORS_CUSTOMER_ORIGINS`, `CORS_ADMIN_ORIGINS`, `CORS_RESTFUL_API_ORIGINS` | the origins a browser may call each engine from, comma-separated and matched exactly, so `*` matches nothing | none; `.env.development` allows `http://localhost:3000` |
| `DATABASE_NAME`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `DATABASE_DIALECT`, `DATABASE_HOST`, `DATABASE_PORT` | the production connection in `sequelize/config.cjs` | — |
| `DATABASE_TLS` | whether the `staging` and `production` connections use TLS; only the exact string `true` turns it on | off |
| `DATABASE_TLS_CA` | the PEM of the certificate authority that TLS trusts in place of the system store | the system store |

### Database

`sequelize/config.cjs` carries one entry per `NODE_ENV`: `development` on SQLite in `sequelize/storage/`, `live` on MariaDB, and `staging` and `production` built from the variables above.

With `DATABASE_TLS=true`, `staging` and `production` connect over TLS and refuse a server whose certificate does not verify. Set `DATABASE_TLS_CA` when the database presents a certificate from a private authority. Every entry keeps `logging` off, because Sequelize would otherwise print each statement with its bound values.

Development runs on a file, which is why `npm run db:refresh` can throw the database away and rebuild it in one step.

`npm run db:teardown` reads the dialect the `development` entry names (`scripts/db-teardown.cjs`). `sqlite` deletes the files. A server dialect (`mariadb`, `mysql`, `postgres`, `mssql`) connects with the entry minus its `database` and runs `DROP DATABASE IF EXISTS` through Sequelize, so it needs only the driver that dialect already uses.

Every model in `sequelize/models/` extends `BaseAppRenchanModel` from `sequelize/baseModel/`, the one place to add behavior all models share. It stays outside `sequelize/models/` because the loader initializes every model it finds there.

## API

Class members are written with the following notation.

| notation | members |
| :-- | :-- |
| `#instanceProperty` | instance property |
| `#instanceMethod()` | instance method |
| `#get:instanceGetter` | instance getter |
| `#set:instanceSetter` | instance setter |
| `.staticProperty` | static property |
| `.staticMethod()` | static method |
| `.get:staticGetter` | static getter |
| `.set:staticSetter` | static setter |

### `SessionClerk`

The single window onto a session's data — every read and write across the tables a session is made of. Callers depend on this class and never touch the tables themselves.

| member | description |
| :-- | :-- |
| `.create()` | Build a clerk over the access-token and refresh-token models it is given |
| `#saveSession()` | Start a session, and return its first token pair |
| `#findRefreshToken()` | Find the row a presented refresh token belongs to |
| `#rotateSession()` | Spend the presented refresh token, retire the access tokens of the session and issue the next pair in the same series |
| `#revokeSession()` | Revoke a whole series, and report how much it removed |

The models are injected rather than imported, so both audiences share one implementation.

```js
const sessionClerk = SessionClerk.create({
  AccessTokenModel,
  RefreshTokenModel,
})

const savingResult = await sessionClerk.saveSession({
  userId,
  now: new Date(),
})

if (savingResult.hasError()) {
  // the transaction was rolled back
}

const credentialPair = savingResult.credentialPair
```

No write throws at its caller. Each opens its own transaction and reports the outcome as a result object — `#hasError()` on failure, the payload on success — so a throw inside rolls the transaction back and arrives as `#error`. Naming the error is left to the resolver.

A rotation whose row another request spent or revoked after it was read reports `#hasRotationConflict()` as well, so a resolver can answer that lost race apart from a database failure.

`sequelize/models/` ships empty, so the two models are the application's own.

## How the session tokens work

A session is a pair of tokens, minted from `crypto.randomBytes()` rather than from `Math.random()` — the latter is a deterministic sequence, so observing enough tokens narrows down the ones that come next.

The two halves are stored differently. A refresh token is stored as a SHA-256 digest, because it is the long-lived half and a leaked dump would otherwise be a set of working sessions; the lookup hashes what arrives and matches on that. An access token is stored as it is, since it expires in minutes and hashing it would cost a digest on every single request.

The refresh token reaches the browser as an `HttpOnly` cookie, and each audience holds its own under its own name — `customer_refresh_token` and `admin_refresh_token` — scoped to that audience's endpoint path, so a customer's cookie is never even sent to the admin endpoint. The cookie names no domain, on purpose: naming one widens the cookie to every subdomain, and one XSS on any of them would reach it.

The cookie's configuration lives in `BaseAppGraphqlServerEngine`, and the cookie itself is written through `RefreshTokenExpressCookieClerk` — a resolver that manages a session builds one from its context, and every other resolver never touches the cookie.

## Contribution

Bug reports, feature requests, and code contributions are welcome.

Feel free to contact us through GitHub Issues.

```sh
git clone https://github.com/openreachtech/renchan-boilerplate.git
cd renchan-boilerplate
npm install
npm run lint
npm test
```

## License

This project is released under the Apache License 2.0.

For more details, please see [in the LICENSE file](./LICENSE).

## Developer

[Open Reach Tech Inc.](https://openreach.tech)

## Copyright

© 2026 Open Reach Tech Inc.
