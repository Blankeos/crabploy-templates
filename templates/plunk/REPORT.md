# plunk

Status: **partial**

- [partial] `plunk` host-path-to-volume: host path /etc/dokploy/traefik/dynamic/acme.json is replaced by the named volume etc-dokploy-traefik-dynamic-acme-json; Crabploy does not mount host paths, so the data starts empty
- [note] own-credential: AWS_SES_SECRET_ACCESS_KEY is a credential for an outside service; it is an optional input instead of the sample value
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: SES_CONFIGURATION_SET_NO_TRACKING
- [note] `minio` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
