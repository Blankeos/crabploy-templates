# usesend

Status: **ok**

- [note] `usesend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of MINIO_ROOT_PASSWORD is generated per deploy instead (password:32)
- [note] own-credential: AWS_SECRET_KEY is a credential for an outside service; it is an optional input instead of the sample value
- [note] own-credential: GITHUB_SECRET is a credential for an outside service; it is an optional input instead of the sample value
- [note] `usesend-storage-prod` inferred-depends-on: no depends_on in the source; usesend-db-prod, usesend-redis-prod added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
