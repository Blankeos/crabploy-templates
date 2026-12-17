# picsur

Status: **manual**

- [manual] unsupported-jwt: variable jwt_secret uses the jwt helper, which has no generator yet
- [note] `picsur` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: JWT_SECRET
- [note] `picsur` inferred-depends-on: no depends_on in the source; picsur_postgres added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
