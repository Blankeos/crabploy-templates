# leaka

Status: **ok**

- [note] `worker` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)
- [note] `demo-app` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
