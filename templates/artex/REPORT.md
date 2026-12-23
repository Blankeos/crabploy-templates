# artex

Status: **manual**

- [note] `artex-worker` profile-service: service artex-worker only runs with the compose profile build-only; left out
- [note] `artex-egress-proxy` profile-service: service artex-egress-proxy only runs with the compose profile build-only; left out
- [note] `artex` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `artex-runner` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `artex-runner` inferred-depends-on: no depends_on in the source; postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
