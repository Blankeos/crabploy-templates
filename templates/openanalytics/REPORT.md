# openanalytics

Status: **ok**

- [note] `clickhouse` ulimits: ulimits dropped
- [note] `edge` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `keygen` inferred-depends-on: no depends_on in the source; postgres, clickhouse, valkey-queue, valkey-realtime added so the database starts first
- [note] `geoip` inferred-depends-on: no depends_on in the source; postgres, clickhouse, valkey-queue, valkey-realtime added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
