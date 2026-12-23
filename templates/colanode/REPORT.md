# colanode

Status: **ok**

- [note] `server` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:22)
- [note] fixed-secret: the fixed value of MINIO_ROOT_PASSWORD is generated per deploy instead (password:19)
- [note] own-credential: SMTP_PASSWORD is a credential for an outside service; it is an optional input instead of the sample value
- [note] `minio` inferred-depends-on: no depends_on in the source; postgres, valkey added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
