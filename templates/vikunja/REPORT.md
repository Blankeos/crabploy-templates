# vikunja

Status: **partial**

- [note] jwt-as-secret: variable jwt_secret signs a token only to use it as a secret; a random 64-character secret is generated instead
- [note] `vikunja` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: VIKUNJA_PUBLIC_PORT

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
