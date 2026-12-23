# peerdb

Status: **partial**

- [note] `temporal-admin-tools` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `temporal-ui` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] `peerdb-ui` route-conflict: ${DOMAIN}/ is already routed to service temporal-ui in the source template; this service's route was dropped
- [partial] `minio` route-conflict: ${DOMAIN}/ is already routed to service temporal-ui in the source template; this service's route was dropped
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: TEMPORAL_CLIENT_CERT, TEMPORAL_CLIENT_KEY
- [note] `minio` inferred-depends-on: no depends_on in the source; catalog added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
