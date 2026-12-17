# Engine validation (`crabploy deploy --dry-run`)

All 804 converted templates were run through the real client with `scripts/validate-engine.sh` (inputs are filled with test hostnames, secrets are generated, nothing is sent to a server).

- **747 pass**: the engine accepts the file and the environment.
- **57 fail**: listed below with the reason. These are engine limits or source quirks, not necessarily converter bugs.

Passing a dry run means the file is accepted. It does **not** mean the template works: see DEPLOY-RESULTS.md for what was really deployed.

## several hosts or paths per service (`routes`) is not supported by the engine yet (37)

`appwrite`, `authentik`, `autobase`, `capso`, `chroma`, `convex`, `emqx`, `engram`, `ethora-core`, `flarepanel`, `freeframe`, `gel`, `grovs`, `ipfs`, `languagetool`, `livekit`, `logto`, `minio`, `netbird`, `nolvi`, `openanalytics`, `openpanel`, `peppermint`, `plunk`, `pocketrun`, `powersync`, `rabbitmq`, `reactive-resume`, `reef-dev-cluster`, `rustfs`, `rybbit`, `silo`, `sim`, `soketi`, `stack-auth`, `xsshunter`, `zabbix-mcp-server`

## the engine rejects an empty-string argument or an empty list in `command`/`entrypoint` (9)

`cryptgeon`, `fluxer`, `foliowiki`, `montara-pass`, `oneuptime`, `orca-server`, `pulse-analytics`, `puppetflow`, `puppetflow-postgres`

## a volume source the engine does not accept (4)

`backrest`, `datalens`, `nakama`, `twenty`

## `<app>-<service>` is longer than the 40-character app-name limit (4)

`chirpstack`, `cybedefend`, `next-image-transformation`, `owncloud-infinite-scale`

## other: service cakephp: env DATABASE_URL: invalid variable name "username:8" in "mysql://${username:8}:${DA (1)

`cakephp`

## other: env GID: invalid variable name "GID-1000" in "${GID-1000}" (1)

`crowdsec`

## other: service nginx: env VITE_OAUTH_AUDIENCE: invalid variable name "VITE_OAUTH_AUDIENCE-${IDP_JWT_AUDIENC (1)

`semantius`
