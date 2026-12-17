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

## Re-run after the engine fixes (2026-12-17)

Same method, after these changes: `${VAR}` expanded inside shipped files for the names a template declares, empty-string arguments
allowed, long service names shortened, `${VAR-default}` and nested defaults, variables expanded in volume strings, routes in the
one-service form, and a service with several routes carries the port of its first route (its health check uses it).

| Template | Before | Now | Notes |
|---|---|---|---|
| ghost | app unhealthy | 301 | app + MySQL |
| umami | exits, cannot reach database | 200 | app + Postgres |
| wordpress | 502 throughout | 302 | app + database |
| ntfy | `${DOMAIN}` literal in `server.yml` | 200 | shipped file expansion |
| heimdall | container disappeared | 200 | |
| rybbit | not attempted (needs routes) | 200 | app + Postgres + ClickHouse + Redis. The request goes to `/` on the host (the client service); the `/api` route was not requested separately |
| bookstack | new | 302 | app + MariaDB |
| metabase | new | 200 | |
| nocodb | new | 200 | |
| uptime-kuma | new | 302 | |
| wikijs | new | 200 | app + Postgres |
| vikunja | new | not deployed | `crabploy.toml` uses `VIKUNJA_PUBLIC_PORT` and `jwt_secret`, which `vars.toml` does not declare (converter gap) |

**Totals.** 39 templates have been deployed or attempted for real; 36 passed. The three that did not: audiobookshelf (image pull
failed, registry problem, not re-run), minio (needs two public hostnames, harness limit, not re-run) and vikunja (undeclared variables).

**About ghost, umami, wordpress and heimdall.** They pass now, but the earlier failures were not reproduced, so the cause was not
isolated. The converter had added inferred database dependencies in the meantime, which is the most likely fix. A start-up race
between an app and its database could still appear on a slower machine: the engine's readiness check is the TCP or HTTP health of the
dependency and nothing more.

**Disk.** One run hit "no space left on device" on a nearly full disk; the affected template (uptime-kuma) was re-run and passed.

## Re-run with the latest engine (2026-12-18)

Same method, with Crabploy `main` at `e06aa91` (after the config cleanup, server envs, Google sign-in, the routing fixes and
this round's `user` and `health_timeout` keys). The smoke test now fills every required input, not only `DOMAIN` (minio's
console needs its own hostname), and uses hostnames under `example.com` (directus rejects an admin email ending in `.test`).
Every template that had passed before was run again to catch regressions, plus the earlier failures and some templates the
converter fixes changed. Linux containers on an Apple-silicon Mac (arm64).

**41 of 42 passed.**

| Template | Result | Notes |
|---|---|---|
| vikunja | 200 (failed before) | needed the compose `user: "0:0"` to write its files volume: the converter now keeps `user`, the engine got the `user` key; its JWT secret is now generated |
| minio | 200 (not run before) | two hostnames, both filled in |
| audiobookshelf | 200 (failed before) | the earlier image pull error did not come back |
| rocketchat | 200 (new) | `bitnami/mongodb:5.0` is no longer published (now `bitnamilegacy/mongodb:5.0`); MongoDB recognised as a database; Rocket.Chat takes over a minute on first start, so `health_timeout = 300` |
| picsur | 200 (new) | its `jwt_secret` is generated now |
| directus | 302 | failed once with a `.test` admin email; passes with a real top-level domain |
| adminer, dashy, excalidraw, filebrowser, freshrss, glance, nginx, plausible, changedetection, grafana, homepage, it-tools, linkding, mealie, memos, n8n, pocketbase (404, no root page), vaultwarden, gotify, jellyfin, kavita, navidrome, searxng, trilium, ghost, umami, wordpress, ntfy, heimdall, bookstack, metabase, nocodb, uptime-kuma, wikijs, rybbit | pass | no regressions |
| documenso | failed | the app exits with "OpenSSL not found" on this arm64 machine; this looks like the arm64 build of the `documenso/documenso:v1.12.10` image. Not tested on amd64 |

**Totals over all runs.** 42 templates deployed or attempted for real; 41 passed on their latest run (documenso is the one
failure). Everything else (about 760) has not been deployed.

## Hand-written templates (not part of the 804)

Templates written by hand for Crabploy rather than converted from Dokploy. Same real binaries (`crabployd` and `crabploy`, built from the Crabploy `main` that has `ports`, ADR 0027) in Linux containers sharing the Docker host's socket and network, a throwaway server (`crabployd init --no-tls`, logged in with its bootstrap key), then `crabploy env init`, `crabploy deploy`, checks on the published ports, `crabploy destroy`. Not run on a real server, with real players, or from a published image.

| Template | Result | What was checked |
|---|---|---|
| noray-go | passed | `crabploy deploy --dry-run` passes. Real deploy: healthy on the TCP check, `crabploy status` lists `ports 8890, 8809/udp, 49152-49351/udp`. TCP 8890 answered `register-host` with `set-oid` and `set-pid`; the UDP registrar on 8809 answered `OK` to that private id; the first and last UDP port of the relay range were bound, the next one was not. Setting `RELAY_PORTS=50000-50049` in `.env` and redeploying published and configured the smaller range (`NORAY_UDP_RELAY_PORTS=50000-50049`). `crabploy destroy` removed the container and TCP 8890, UDP 8809 and the relay ports stopped answering. |

The image was not pulled from `ghcr.io/blankeos/noray-go`: it is not published (no workflow and no release in the noray-go repository). The test deployed an image built from the noray-go repository and pushed to a local registry, with only the `image` line of the template changed to that name. That is the step the template README tells users to do.

## Not attempted

Everything else (about 760 templates), including GPU or privileged apps and apps that need external services.
