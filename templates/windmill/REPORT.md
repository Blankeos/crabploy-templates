# windmill

Status: **manual**

- [note] `windmill-worker` resources: resource limits dropped
- [manual] `windmill-worker` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `windmill-worker-native` resources: resource limits dropped
- [note] `windmill-caddy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `windmill-lsp` inferred-depends-on: no depends_on in the source; windmill-postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
