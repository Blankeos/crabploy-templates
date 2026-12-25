# firecrawl

Status: **manual**

- [note] `nuq-postgres` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `firecrawl` ulimits: ulimits dropped
- [manual] unsupported-configs: top-level compose configs are not supported
- [note] `nuq-postgres` inferred-depends-on: no depends_on in the source; firecrawl-db, firecrawl-db-seed, redis, rabbitmq added so the database starts first
- [note] `playwright-service` inferred-depends-on: no depends_on in the source; firecrawl-db, firecrawl-db-seed, redis, rabbitmq added so the database starts first
- [note] `swagger-ui` inferred-depends-on: no depends_on in the source; firecrawl-db, firecrawl-db-seed, redis, rabbitmq added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
