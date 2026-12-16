# crabploy-templates

Dokploy templates, converted into native [Crabploy](https://github.com/Blankeos/crabploy) templates.

> **Status: conversion only.** Nothing here has been deployed. The target format is a *draft* that the
> Crabploy engine does not read yet (see [GAPS.md](GAPS.md)). There is no `crabploy validate` command
> yet either, so this repo ships a stand-in validator.

## What is here

| Path | What |
|---|---|
| `src/translate.ts` | Pure converter: Dokploy `docker-compose.yml` + `template.toml` -> template files and warnings. No I/O, no network, deterministic. |
| `src/validate.ts` | Offline validator for the draft format. Checks structure, references and files without a server. |
| `src/secrets.ts` | Stand-in for first-deploy secret generation (`gen-env`). |
| `src/cli.ts` | `convert`, `validate`, `gen-env`. |
| `templates/` | Five converted examples (below). |
| `GAPS.md` | What the engine and the `crabploy.toml` spec still need. **Start here.** |
| `COVERAGE.md` | Result of converting every template in the local Dokploy mirror. |

## A converted template

```
templates/<id>/
  crabploy.toml    services, routes, env (values may reference ${VAR})
  vars.toml        [inputs] the deploy needs (DOMAIN, ...) and [generate] secrets (password:32, base64:64, ...)
  files/           config files the compose file mounted (only when the template has any)
  meta.json        name, description, links, source
  REPORT.md        status, and every workaround or thing that needs a human
```

## Try it

Requires [bun](https://bun.sh). Clone the Dokploy templates into a **fresh empty directory** and point the
converter at its `blueprints` folder:

```sh
bun install
git clone --depth 1 https://github.com/Dokploy/templates /tmp/dokploy-templates

bun run src/cli.ts convert /tmp/dokploy-templates/blueprints out --only adminer,directus
bun run src/cli.ts validate out
bun run src/cli.ts gen-env out/directus --domain cms.example.com > out/directus/.env
bun test
```

## The five examples

| Template | Shape | Result |
|---|---|---|
| `adminer` | one container, one domain | converts, validates |
| `directus` | app + Postgres + Redis, generated secrets, `depends_on` | converts, validates |
| `nginx` | static site, named volumes for config and content | converts, validates |
| `plausible` | app + Postgres + ClickHouse, shipped config files, shell `command`, `env_file` | converts, validates (drops ClickHouse `ulimits`, noted) |
| `rybbit` | 4 services, path routing (`/api`), shipped ClickHouse config | converts, validates |

All five convert with status `ok` and pass the validator. **That is not the same as working**: none has
been deployed, and `REPORT.md` for each says so. Notes such as `health-unknown` mean the image gives no
HTTP health path, so the draft uses a TCP check.

## Bulk conversion plan

1. **Source.** Use upstream `Dokploy/templates` (about 804 blueprint folders at the time of writing), pinned by
   commit hash and recorded in a generated `UPSTREAM` file. The `Blankeos/dokploy-templates` fork is stale
   (387 templates, March 2026).
2. **Convert.** `bun run src/cli.ts convert <blueprints> templates --coverage COVERAGE.md`. On the local mirror this
   gives 294 `ok`, 69 `partial`, 22 `manual`, and 2 sources that do not parse (see COVERAGE.md); all 385 that
   convert pass the validator.
3. **Review the diff.** New warning codes or fewer `ok` templates need a look, as in `haloy-templates`.
4. **Validate.** Today: `bun run src/cli.ts validate templates`. When the engine ships a validation command
   (for example `crabploy validate <dir>`), run that too and keep the two in agreement. The validator here is
   the executable form of the draft schema, so it should be replaced by, or tested against, the real one.
5. **Earn badges only by deploying.** A template is `tested` only after it has been deployed on a real server,
   is healthy, and answers requests, with the notes recording what was checked. Never claim it from
   conversion alone.
6. **Automate.** A scheduled workflow re-runs the conversion and opens a PR with the diff, once this lives in
   its own GitHub repo (not created yet).

## Limits

- The converter is deterministic and does not guess: anything it cannot express is reported as `partial`
  or `manual` in `REPORT.md` and in COVERAGE.md.
- Logos are not copied; `meta.json` records the upstream path.
- Dokploy helpers `${jwt:...}` have no generator (9 templates are flagged `manual`).

Licenses: MIT for this repo; converted templates derive from Dokploy templates (MIT). See [NOTICE](NOTICE).
