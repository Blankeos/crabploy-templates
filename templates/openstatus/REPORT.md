# openstatus

Status: **manual**

- [note] `libsql` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `db-migrate` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] own-credential: UPSTASH_REDIS_REST_TOKEN is a credential for an outside service; it is an optional input instead of the sample value

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
