# mcsmanager

Status: **manual**

- [partial] `web` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `web` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] `daemon` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [manual] `daemon` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
