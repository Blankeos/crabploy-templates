# falco

Status: **manual**

- [manual] `falco` unsupported-cap_add: extra capabilities is not supported
- [manual] `falco` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] `falco` host-path-to-volume: host path /proc is replaced by the named volume proc; Crabploy does not mount host paths, so the data starts empty
- [partial] `falco` host-path-to-volume: host path /etc is replaced by the named volume etc; Crabploy does not mount host paths, so the data starts empty
- [partial] `falco` host-path-to-volume: host path /sys/kernel/tracing is replaced by the named volume sys-kernel-tracing; Crabploy does not mount host paths, so the data starts empty
- [note] `falco-ui` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `falco-redis` healthcheck: command-style healthcheck dropped; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
