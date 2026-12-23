# evolutioncrm

Status: **partial**

- [note] `evo-processor` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `evo-crm-frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: REDIS_PASSWORD
- [note] `evo-bot-runtime` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first
- [note] `evo-crm-frontend` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
