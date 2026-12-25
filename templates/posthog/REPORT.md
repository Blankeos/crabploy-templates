# posthog

Status: **ok**

- [note] `proxy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of CLICKHOUSE_API_PASSWORD is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of CLICKHOUSE_APP_PASSWORD is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of OBJECT_STORAGE_SECRET_ACCESS_KEY is generated per deploy instead (password:28)
- [note] `init-assets` inferred-depends-on: no depends_on in the source; db, redis7 added so the database starts first
- [note] `zookeeper` inferred-depends-on: no depends_on in the source; db, redis7 added so the database starts first
- [note] `kafka` inferred-depends-on: no depends_on in the source; db, redis7 added so the database starts first
- [note] `objectstorage` inferred-depends-on: no depends_on in the source; db, redis7, clickhouse added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
