# orca-server

Status: **manual**

- [manual] `orca-server` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `orca-server` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `orca-server` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
