# ethora-core

Status: **manual**

- [note] `verify` profile-service: service verify only runs with the compose profile verify; left out
- [manual] `config` env_file: env_file [object Object] is not provided by the template
- [note] `centrifugo` ulimits: ulimits dropped
- [note] `xmpp` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `xmpp` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `api` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of SECRET_FOR_FILES_ENCRYPTION is generated per deploy instead (password:97)
- [note] fixed-secret: the fixed value of SECRET_FOR_DB_ENCRYPTION is generated per deploy instead (password:97)
- [note] `config` inferred-depends-on: no depends_on in the source; mongo, mongo-init, redis added so the database starts first
- [note] `minio` inferred-depends-on: no depends_on in the source; mongo, mongo-init, mysql, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
