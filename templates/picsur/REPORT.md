# picsur

Status: **ok**

- [note] jwt-as-secret: variable jwt_secret signs a token only to use it as a secret; a random 64-character secret is generated instead
- [note] `picsur` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `picsur` inferred-depends-on: no depends_on in the source; picsur_postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
