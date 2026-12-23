# autobase

Status: **manual**

- [manual] `autobase-console` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] `autobase-console` host-path-to-volume: host path /tmp/ansible is replaced by the named volume tmp-ansible; Crabploy does not mount host paths, so the data starts empty
- [note] `autobase-console` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
