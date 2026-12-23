# harbor

Status: **manual**

- [manual] `harbor-init` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [manual] `harbor-init` unsupported-cap_add: extra capabilities is not supported
- [manual] `core` unsupported-cap_add: extra capabilities is not supported
- [note] `core` empty-command: an empty command (reset to the image default) is dropped
- [manual] `postgresql` unsupported-cap_add: extra capabilities is not supported
- [note] `postgresql` empty-command: an empty command (reset to the image default) is dropped
- [note] `postgresql` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `redis` unsupported-cap_add: extra capabilities is not supported
- [note] `redis` empty-command: an empty command (reset to the image default) is dropped
- [manual] `registry` unsupported-cap_add: extra capabilities is not supported
- [note] `registry` empty-command: an empty command (reset to the image default) is dropped
- [manual] `registryctl` unsupported-cap_add: extra capabilities is not supported
- [note] `registryctl` empty-command: an empty command (reset to the image default) is dropped
- [manual] `jobservice` unsupported-cap_add: extra capabilities is not supported
- [note] `jobservice` empty-command: an empty command (reset to the image default) is dropped
- [manual] `portal` unsupported-cap_add: extra capabilities is not supported
- [note] `portal` empty-command: an empty command (reset to the image default) is dropped
- [manual] `proxy` unsupported-cap_add: extra capabilities is not supported
- [note] `proxy` empty-command: an empty command (reset to the image default) is dropped
- [note] `proxy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `trivy-adapter` unsupported-cap_add: extra capabilities is not supported
- [note] `trivy-adapter` empty-command: an empty command (reset to the image default) is dropped
- [manual] `exporter` unsupported-cap_add: extra capabilities is not supported
- [note] `exporter` empty-command: an empty command (reset to the image default) is dropped

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
