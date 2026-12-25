# wg-easy

Status: **manual**

- [manual] `wg-easy` unsupported-cap_add: extra capabilities is not supported
- [manual] `wg-easy` unsupported-sysctls: sysctls is not supported
- [partial] `wg-easy` host-path-to-volume: host path /lib/modules is replaced by the named volume lib-modules; Crabploy does not mount host paths, so the data starts empty
- [note] `wg-easy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
