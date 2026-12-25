# tolgee

Status: **partial**

- [partial] `app` bind-mount-missing: bind mount ./config.yaml points at a file that template.toml does not provide; dropped
- [note] `app` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of TOLGEE_AUTHENTICATION_INITIAL_PASSWORD is generated per deploy instead (password:32)
- [note] own-credential: TOLGEE_MACHINE_TRANSLATION_GOOGLE_API_KEY is a credential for an outside service; it is an optional input instead of the sample value
- [note] own-credential: TOLGEE_SMTP_PASSWORD is a credential for an outside service; it is an optional input instead of the sample value
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: TOLGEE_HOST

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
