# nebulynk

Status: **manual**

- [manual] `frontend` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `garage` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `livekit` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `backend` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [manual] `transcription-worker` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `transcription-worker` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] unsupported-configs: top-level compose configs are not supported

Not deployed: this template has only been converted and validated. It has no deployment evidence.
