# Engine validation (`crabploy deploy --dry-run`)

All 804 converted templates were run through the real client with `scripts/validate-engine.sh` (inputs are filled with test hostnames, secrets are generated, nothing is sent to a server). Latest run: 2026-12-17, after the engine fixes listed in DEPLOY-RESULTS.md.

- **796 pass**: the engine accepts the file and the environment (747 before the engine fixes).
- **8 fail**, listed below with the reason.

The hand-written `noray-go` template also passes (797 of 805 templates in all).

Passing a dry run means the file is accepted. It does **not** mean the template works: see DEPLOY-RESULTS.md for what was really deployed.

## A volume source that is a host path (3)

The engine refuses host paths as volume sources on purpose (it would give an app access to the server's files): `backrest`, `datalens`, `nakama`.

## Variables used but not declared in `vars.toml` (3)

The converter did not declare every variable the file uses, so the file needs values nobody is asked for: `ethora-core` (`ROOT_DOMAIN`), `loopforge` (`COMPOSE_PROJECT_NAME`), `rocketchat` (`ROCKETCHAT_HOST`). The same gap affects `vikunja` (`VIKUNJA_PUBLIC_PORT`, `jwt_secret`), which failed its real deploy for that reason. Converter fix.

## A shell form the engine does not support (1)

`cakephp`: `${username:8}` (substring) in a database URL.

## Two routes on the same host and path (1)

`stack-auth`: the source template routes two services to the same host and path. The converter should drop one or pick a path.
