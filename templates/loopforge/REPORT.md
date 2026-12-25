# loopforge

Status: **manual**

- [manual] `loopforge` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: APP_NAME, COMPOSE_PROJECT_NAME

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
