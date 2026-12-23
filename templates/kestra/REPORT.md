# kestra

Status: **manual**

- [manual] `kestra` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] `kestra` host-path-to-volume: host path /tmp/kestra-wd is replaced by the named volume tmp-kestra-wd; Crabploy does not mount host paths, so the data starts empty
- [note] `kestra` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
