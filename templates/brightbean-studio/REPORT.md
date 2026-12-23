# brightbean-studio

Status: **manual**

- [manual] `migrate` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [manual] `app` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `app` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `worker` build: service uses `build:`; the image must be built from source and pushed to a registry first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
