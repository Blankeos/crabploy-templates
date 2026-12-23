# triggerdotdev

Status: **manual**

- [note] `webapp` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `docker-provider` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [manual] `coordinator` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
