# aptabase

Status: **ok**

- [note] `aptabase_events_db` ulimits: ulimits dropped
- [note] `aptabase` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)
- [note] `aptabase` inferred-depends-on: no depends_on in the source; aptabase_db, aptabase_events_db added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
