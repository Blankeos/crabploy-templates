# Deployment results

What was deployed for real, and what happened. Everything not listed here has **not** been deployed.

**Method.** `crates/crabployd/tests/templates_smoke.rs` in the Crabploy repo runs the real `crabployd` and `crabploy`
binaries in a Linux container that shares the Docker host's socket and network (`scripts/test-in-linux.sh`). Per template:
`crabploy env init` (inputs filled with a test hostname, secrets generated), `crabploy deploy`, then up to three minutes of
HTTP requests through the Crabploy proxy with the template's test hostname in the `Host` header. A template **passes** when the
deploy succeeds and the proxy returns a status below 500. Then the app is destroyed with its volumes. Plain HTTP only: no TLS, no
real DNS, no real server.

```sh
CRABPLOY_TEMPLATES_HOST=$PWD/templates CRABPLOY_TEST_TEMPLATES=adminer,nginx \
  scripts/test-in-linux.sh -p crabployd --test templates_smoke -- --nocapture   # run from the Crabploy repo
```

A pass shows the deploy engine can start the template and that the app answers. It does not show the app is configured
correctly beyond that (no logins, no data checks). Templates were converted by the converter in this repo; a few were
re-run after converter fixes, and the results below are from the latest conversion of each.

## Passed: 25 of 32 attempted

| Template | Shape | HTTP status |
|---|---|---|
| adminer | one container | 200 |
| nginx | static site, volumes | 200 |
| directus | app + Postgres + Redis, generated secrets | 302 |
| plausible | app + Postgres + ClickHouse, shipped config files | 302 |
| dashy | one container | 200 |
| excalidraw | one container | 200 |
| filebrowser | one container, volumes | 200 |
| freshrss | one container | 302 |
| glance | one container | 200 |
| grafana | one container, volumes | 302 |
| homepage | one container | 200 |
| it-tools | one container | 200 |
| memos | one container, volumes | 200 |
| pocketbase | one container, volumes | 404 (the app is up; its root path has no page) |
| linkding | one container, generated secrets | 302 |
| mealie | one container, volumes | 200 |
| n8n | one container, volumes | 200 |
| vaultwarden | one container, `DOMAIN` as a full URL | 200 |
| changedetection | one container | 200 |
| gotify | one container | 200 |
| jellyfin | one container, volumes | 302 |
| kavita | one container, volumes | 200 |
| navidrome | one container, volumes | 302 |
| searxng | 2 services | 200 |
| trilium | one container | 200 |

## Did not pass: 7

| Template | What happened | Likely cause |
|---|---|---|
| ghost | app unhealthy: first run could not resolve the `db` host (the app started before the database); after the converter added a dependency on the database it still did not become healthy | start order and database readiness; not fully diagnosed |
| umami | app exits: `Can't reach database server at db`, also with `depends_on` and a passing TCP health check on the database | database readiness or networking between services; not diagnosed (see ENGINE-NOTES.md) |
| wordpress | deploys, the proxy returns 502 for the whole wait | the app is not serving on its port; not diagnosed. The source command (a Dokploy proxy hack) was dropped by the converter |
| ntfy | exits: `base-url ... parse "https://${DOMAIN}"` | shipped files are not interpolated by the engine, so `${DOMAIN}` stays literal in `server.yml` (ENGINE-NOTES.md) |
| heimdall | "the container disappeared while starting" | not diagnosed |
| audiobookshelf | image pull failed: layer digest not found | registry or image problem, not Crabploy |
| minio | not deployed: needs two public hostnames and the smoke test supplies only `DOMAIN` | test harness limit, not a template result |

## Not attempted

Everything else (about 770 templates), including all with `routes` (rybbit and others), ClickHouse-heavy stacks beyond plausible,
GPU or privileged apps, and apps that need external services.
