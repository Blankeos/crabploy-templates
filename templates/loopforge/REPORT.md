# loopforge

Status: **manual**

- [manual] `loopforge` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: APP_NAME

Not deployed: this template has only been converted and validated. It has no deployment evidence.
