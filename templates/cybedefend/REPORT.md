# cybedefend

Status: **manual**

- [manual] `postgres` unsupported-cap_add: extra capabilities is not supported
- [manual] `init-secrets` unsupported-cap_add: extra capabilities is not supported
- [manual] `storage` unsupported-cap_add: extra capabilities is not supported
- [note] `permify` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `global-management` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `security-scanning` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `analysis-reporting` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `file-management` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `external-integrations` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `policy-management` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `policy-management-worker` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [partial] unset-vars: 20 variables have no value in template.toml and become optional inputs: EMAIL_HOST, EMAIL_PORT, EMAIL_SECURE, EMAIL_USER, EMAIL_PASSWORD, EMAIL_FROM, GITHUB_APP_ID, GITHUB_PRIVATE_KEY, ...
- [note] `files` inferred-depends-on: no depends_on in the source; mcp-redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
