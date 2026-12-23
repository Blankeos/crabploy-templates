# librechat

Status: **ok**

- [note] `librechat` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of CREDS_KEY is generated per deploy instead (hash:64)
- [note] fixed-secret: the fixed value of CREDS_IV is generated per deploy instead (hash:32)
- [note] `meilisearch` inferred-depends-on: no depends_on in the source; mongodb, vectordb added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
