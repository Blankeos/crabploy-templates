# minepanel

Status: **manual**

- [manual] `backend` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `backend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
