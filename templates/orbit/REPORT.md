# orbit

Status: **ok**

- [note] `bucket` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `orbit` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `storage` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
