# supabase

Status: **manual**

- [manual] unsupported-jwt: variable anon_key uses the jwt helper to sign a token, which has no generator yet
- [manual] unsupported-jwt: variable service_role_key uses the jwt helper to sign a token, which has no generator yet
- [note] `api-gw` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `api-gw` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `rest` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `storage` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `imgproxy` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `functions` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: anon_key, service_role_key
- [note] `studio` inferred-depends-on: no depends_on in the source; db added so the database starts first
- [note] `imgproxy` inferred-depends-on: no depends_on in the source; db added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
