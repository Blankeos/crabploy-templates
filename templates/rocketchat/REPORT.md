# rocketchat

Status: **partial**

- [note] `rocketchat` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `mongodb` bitnami-legacy: docker.io/bitnami/mongodb:5.0 is no longer published; docker.io/bitnamilegacy/mongodb:5.0 is used (Bitnami's legacy repository, no further updates)
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: DEPLOY_PLATFORM, REG_TOKEN

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
