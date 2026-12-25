# openanalytics

Status: **ok**

- [note] `clickhouse` ulimits: ulimits dropped
- [note] `edge` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `keygen` inferred-depends-on: no depends_on in the source; postgres, clickhouse, valkey-queue, valkey-realtime added so the database starts first
- [note] `geoip` inferred-depends-on: no depends_on in the source; postgres, clickhouse, valkey-queue, valkey-realtime added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
