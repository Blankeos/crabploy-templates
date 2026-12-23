# semantius

Status: **manual**

- [note] `idp` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `semantius` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] unsupported-configs: top-level compose configs are not supported
- [note] `nginx` inferred-depends-on: no depends_on in the source; postgres added so the database starts first
- [note] `semantius` inferred-depends-on: no depends_on in the source; postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
