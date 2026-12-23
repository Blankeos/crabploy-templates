# arche

Status: **manual**

- [partial] `web` host-path-to-volume: host path /opt/arche/kb-content is replaced by the named volume opt-arche-kb-content; Crabploy does not mount host paths, so the data starts empty
- [partial] `web` host-path-to-volume: host path /opt/arche/kb-config is replaced by the named volume opt-arche-kb-config; Crabploy does not mount host paths, so the data starts empty
- [partial] `web` host-path-to-volume: host path /opt/arche/users is replaced by the named volume opt-arche-users; Crabploy does not mount host paths, so the data starts empty
- [note] `web` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `docker-socket-proxy` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `docker-socket-proxy` inferred-depends-on: no depends_on in the source; postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
