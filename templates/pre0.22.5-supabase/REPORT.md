# pre0.22.5-supabase

Status: **manual**

- [note] `studio` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `kong` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `storage` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `imgproxy` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [manual] `vector` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `vector` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] fixed-secret: the fixed value of AUTH_JWT_SECRET is generated per deploy instead (password:60)
- [note] fixed-secret: the fixed value of DB_ENC_KEY is generated per deploy instead (password:16)
- [note] fixed-secret: the fixed value of SECRET_KEY_BASE is generated per deploy instead (base64:48)
- [note] fixed-secret: the fixed value of VAULT_ENC_KEY is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of ANON_JWT is generated per deploy instead (jwt:AUTH_JWT_SECRET:{"role":"anon","iss":"supabase-demo"})
- [note] fixed-secret: the fixed value of SERVICE_ROLE_JWT is generated per deploy instead (jwt:AUTH_JWT_SECRET:{"role":"service_role","iss":"supabase-demo"})
- [note] `imgproxy` inferred-depends-on: no depends_on in the source; db added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
