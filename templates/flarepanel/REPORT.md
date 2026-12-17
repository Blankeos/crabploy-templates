# flarepanel

Status: **ok**

- [note] `clickhouse` ulimits: ulimits dropped
- [note] `redpanda` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `dashboard` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `redpanda` inferred-depends-on: no depends_on in the source; redis, clickhouse added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
