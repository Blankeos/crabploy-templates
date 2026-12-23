# supabase

Status: **ok**

- [note] `api-gw` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `api-gw` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `rest` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `storage` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `imgproxy` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `functions` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `studio` inferred-depends-on: no depends_on in the source; db added so the database starts first
- [note] `imgproxy` inferred-depends-on: no depends_on in the source; db added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
