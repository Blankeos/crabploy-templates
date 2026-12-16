# Gaps between Dokploy templates and `crabploy.toml`

Written for the engine work in the Crabploy repo. Counts come from converting all 387 templates in the
local Dokploy mirror (385 converted, 2 failed to parse; see [COVERAGE.md](COVERAGE.md)).

## In one screen

The milestone-1 `crabploy.toml` describes **one image behind one domain**. Dokploy templates describe
**small multi-service apps** (an app plus its database, cache and workers). Of the 385 converted:

- 191 have more than one service, 169 use `depends_on`, 167 contain a database or cache.
- 352 use volumes, 136 ship config files, 92 override `command` or `entrypoint`.
- 18 route by path or to several ports.

So the format needs a multi-service form. The converter already emits a **draft** of it (below) so the
engine can see what is being asked for. Nothing here is decided; it is a proposal to react to.

## Draft format emitted by the converter

```toml
name = "directus"                      # app name, unique per server

[services.database]
image = "postgis/postgis:13-master"
kind  = "database"                     # never routed publicly; protected by default (ADR 0006)
port  = 5432
health = "tcp"
volumes = ["directus_database:/var/lib/postgresql/data"]
[services.database.env]
POSTGRES_PASSWORD = "${DATABASE_PASSWORD}"

[services.directus]
image = "directus/directus:11.12.0"
depends_on = ["database", "cache"]
domain = "${DOMAIN}"                   # one public host + port, or `routes` for several
port   = 8055
health = "tcp"                         # or an HTTP path such as "/up"
[services.directus.env]
DB_HOST = "database"                   # service names resolve on the app's own network
```

Plus `vars.toml` (what the deploy needs: `[inputs]` and `[generate]` secrets), `files/` (config files
shipped with the app) and `meta.json`. A single-service app is the same form with one table; the
current top-level shorthand (`name`, `image`, `domain`, `port`) can stay as sugar for it.

## What the engine must support

| # | Gap | Why (templates affected) | Proposal |
|---|---|---|---|
| G1 | Multi-service apps | 191 | `[services.<name>]` tables; the one-image form stays as shorthand |
| G2 | Per-app network with service-name DNS | 191 | One Docker network per app, service names as aliases. Env values like `DB_HOST = "database"` then work unchanged (the Haloy conversion had to rename service hostnames) |
| G3 | Named volumes | 352 | Namespaced per app (`<app>_<volume>`); removed only by `destroy`, never by a redeploy |
| G4 | Config files shipped with the app | 136 | `./files/...` volume sources are uploaded with the deploy and bind-mounted read-only or read-write |
| G5 | Deploy-time interpolation | all | `${VAR}`, `${VAR:-default}` in strings, and `$${X}` as the escape for a literal `${X}` (compose rules). This also answers ADR 0011 choice 2: the env names can come from the `${...}` references in the file |
| G6 | `vars.toml` inputs and generators | all | `[inputs]` (e.g. `DOMAIN`) and `[generate]` (`password:N`, `base64:N`, `hash:N`, `uuid`) so a first deploy can produce a `.env`; `gen-env` in this repo is a stand-in |
| G7 | `tcp` health mode | 333 services have no known HTTP path | `health = "tcp"` (port accepts connections). The milestone-1 default of `/up` would fail most third-party images |
| G8 | Several routes per service, path routing | 18 | `routes = [{host, path, port}]`. Haloy needed a generated nginx gateway for this; our proxy can do it natively (ADR 0012) |
| G9 | More than one public hostname | 23 | Each extra hostname becomes its own required input (`BACKEND_DOMAIN`, ...) |
| G10 | `command` and `entrypoint` as argv | 92 | Passed to the container as given; no image rebuild |
| G11 | `depends_on` ordering | 169 | Start in dependency order, wait for each to be healthy before the next |
| G12 | Stateful services do not blue-green | 167 | A database cannot run two copies on one volume. `kind = "database"` services are created once and left alone on redeploy (or restarted in place), not swapped. Needs a decision |

## Features with no support yet (reported by the converter)

| Code | Templates | Level | Note |
|---|---|---|---|
| `host-path` | 45 | partial | Absolute host paths. Policy needed: allow, restrict or refuse |
| `docker-sock` | 25 | partial | Mounts the Docker socket, which gives the container control of the server. Policy needed |
| `unset-vars` | 30 | partial | Variables the template never defines; they become optional inputs |
| `host-ports` | 9 | partial | Published host ports (non-HTTP protocols). The proxy only does HTTP(S) |
| `unsupported-jwt` | 9 | manual | Dokploy's `jwt` helper has no generator here yet |
| `unsupported-cap_add` | 9 | manual | Extra Linux capabilities |
| `unsupported-devices` | 5 | manual | Device passthrough |
| `build` | 5 | manual | `build:` services need an image built and pushed first |
| `unsupported-network_mode` | 2 | manual | Host networking |
| `unsupported-sysctls` | 2 | manual | |
| `route-conflict` | 2 | partial | The source routes two services to the same host and path; the first wins |
| `ulimits`, `resources` | 9, 12 | note | Dropped |

## Source and tooling findings

- Two templates do not parse as strict TOML: `signoz` (a backslash escape in an embedded config file) and
  `valkey` (a redefined table). Dokploy's own parser evidently accepts them. They need a small upstream fix
  or a tolerant parser.
- The local mirror `Blankeos/dokploy-templates` is a stale fork (last commit 2026-03-05, 387 templates).
  Upstream `Dokploy/templates` has about 804 blueprint folders now. Bulk conversion must read upstream.
- Dokploy's templates are MIT licensed (upstream `LICENSE`), not Apache-2.0 as `haloy-templates/README.md`
  currently says.
- Converted templates carry **no deployment evidence**. Each `REPORT.md` says so. A "tested" badge should
  only be given after a real deploy and request, as `haloy-templates` does.
