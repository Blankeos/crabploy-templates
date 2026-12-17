# pre0.22.5-supabase

Status: **manual**

- [note] `studio` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `kong` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `storage` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `imgproxy` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `vector` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `vector` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `imgproxy` inferred-depends-on: no depends_on in the source; db added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
