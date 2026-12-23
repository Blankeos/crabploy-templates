# langfuse

Status: **ok**

- [note] `minio` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `langfuse-web` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `minio` inferred-depends-on: no depends_on in the source; postgres, clickhouse, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
