# maintenant

Status: **manual**

- [note] `maintenant` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `maintenant-app` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] `maintenant-app` host-path-to-volume: host path /proc is replaced by the named volume proc; Crabploy does not mount host paths, so the data starts empty
- [partial] `maintenant-app` host-path-to-volume: host path /etc/os-release is replaced by the named volume etc-os-release; Crabploy does not mount host paths, so the data starts empty

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
