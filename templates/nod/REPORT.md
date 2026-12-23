# nod

Status: **manual**

- [manual] `nod` env_file: env_file ${NOD_ENV_FILE:-.env} is not provided by the template
- [note] `nod` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `nod` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `runtime` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `browser` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `workspace` unsupported-network_mode: custom network_mode is not supported
- [manual] `workspace-network` unsupported-cap_add: extra capabilities is not supported
- [note] `workspace-network` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `runtime` inferred-depends-on: no depends_on in the source; postgres added so the database starts first
- [note] `browser` inferred-depends-on: no depends_on in the source; postgres added so the database starts first
- [note] `workspace-network` inferred-depends-on: no depends_on in the source; postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
