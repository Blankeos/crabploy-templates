# n8n-runner-postgres-ollama

Status: **partial**

- [note] `n8n` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: N8N_USER_MANAGEMENT_JWT_SECRET
- [note] `ollama` inferred-depends-on: no depends_on in the source; redis, postgres added so the database starts first
- [note] `init-ollama` inferred-depends-on: no depends_on in the source; redis, postgres added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
