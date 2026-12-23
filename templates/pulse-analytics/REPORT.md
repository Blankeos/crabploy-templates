# pulse-analytics

Status: **ok**

- [note] `clickhouse` ulimits: ulimits dropped
- [note] `clickhouse` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first
- [note] `pulse-runner` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first
- [note] `pulse-runner-picture` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
