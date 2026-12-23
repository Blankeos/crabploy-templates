# mixpost

Status: **ok**

- [note] `mixpost` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `mysql` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] fixed-secret: the fixed value of APP_KEY is generated per deploy instead (base64:32)
- [note] `mysql` inferred-depends-on: no depends_on in the source; redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
