# airbyte

Status: **manual**

- [note] `db` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `temporal` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `k3s` unsupported-privileged: privileged mode is not supported
- [note] `k3s` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `docker-dns` unsupported-network_mode: custom network_mode is not supported
- [note] `docker-dns` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `bootloader` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [manual] `server` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [note] `server` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `server` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `manifest-server` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [manual] `workload-api-server` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [note] `workload-api-server` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `worker` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [note] `worker` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `cron` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [note] `cron` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `workload-launcher` env_file: env_file ../files/config/airbyte.env is not provided by the template
- [note] `workload-launcher` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] fixed-secret: the fixed value of AIRBYTE_DUMMY_SECRET is generated per deploy instead (password:32)

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
