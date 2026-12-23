# rakazo

Status: **manual**

- [note] `postgres` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `supervisor` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `worker` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `web` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `secrets` unsupported-cap_add: extra capabilities is not supported
- [partial] unset-vars: 315 variables have no value in template.toml and become optional inputs: REALTIME_DATABASE_URL, DB_POOL_MAX, ENCRYPTION_KEY, ENCRYPTION_MASTER_KEYS, MASTER_KEY_PROVIDER, AWS_KMS_KEY_ARN, AWS_KMS_ACCESS_KEY_ID, AWS_KMS_SECRET_ACCESS_KEY, ...

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
