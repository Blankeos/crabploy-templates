# crabploy-templates

Dokploy templates, converted into native [Crabploy](https://github.com/Blankeos/crabploy) templates.

> **Status.** All 804 upstream Dokploy templates are converted, and there is one template written by hand (`noray-go`, a game
> relay: see [templates/noray-go](templates/noray-go)). Of the 804 converted, the Crabploy engine's dry run accepts all 804
> ([VALIDATION.md](VALIDATION.md)). **41 of 42 attempted were deployed for real and answered HTTP**; the rest have not been
> deployed ([DEPLOY-RESULTS.md](DEPLOY-RESULTS.md)). What the engine still needs is in [ENGINE-NOTES.md](ENGINE-NOTES.md).

## Use a template

With the Crabploy CLI (install it and run `crabploy login <server>` first, see the Crabploy docs):

```sh
crabploy template use directus --set DOMAIN=cms.example.com
cd directus && crabploy deploy
```

No clone: it downloads that one folder, checks each file, and writes `.env` with your inputs and freshly generated
secrets. Use `--set DOMAIN=auto` for a generated address; any other domain needs a DNS record pointing at the server.

```sh
crabploy template ls postgres     # search
crabploy template info directus   # status, inputs, files
```

**Status:** `deployed` was deployed for real and answered; `validated` passes the dry run only; `review` has something for
you to decide, written in its `REPORT.md`.

## What is here

| Path | What |
|---|---|
| `src/translate.ts` | Pure converter: Dokploy `docker-compose.yml` + `template.toml` -> template files and warnings. No I/O, no network, deterministic. |
| `src/validate.ts` | Offline validator for the draft format. Checks structure, references and files without a server. |
| `src/secrets.ts` | Stand-in for first-deploy secret generation (`gen-env`). |
| `src/index.ts` | Builds the index the CLI and the docs gallery read. CI publishes it to the [`index`](https://github.com/Blankeos/crabploy-templates/tree/index) branch on every push to `main`. |
| `src/cli.ts` | `convert`, `validate`, `gen-env`, `index`. |
| `templates/` | All 804 converted upstream templates, one folder each, plus the hand-written ones (a `handWritten` flag in `meta.json`). Today: `noray-go`. The converter never touches a folder it did not create. |
| `scripts/validate-engine.sh` | Runs the real client's `deploy --dry-run` on every template. |
| `UPSTREAM` | The upstream commit the templates were converted from. |
| `VALIDATION.md` | Engine dry-run results, with the reason for each failure. |
| `DEPLOY-RESULTS.md` | What was deployed for real, how, and what failed. |
| `ENGINE-NOTES.md` | What the engine still needs, found while converting and deploying. |
| `GAPS.md` | What the engine and the `crabploy.toml` spec still need. **Start here.** |
| `COVERAGE.md` | Result of converting every template in the local Dokploy mirror. |

## A converted template

```
templates/<id>/
  crabploy.toml    services, routes, env (values may reference ${VAR})
  vars.toml        [inputs] the deploy needs (DOMAIN, ...) and [generate] secrets (password:32, base64:64, ...)
  files/           config files the compose file mounted (only when the template has any)
  meta.json        name, description, tags, links, source
  REPORT.md        status, and every workaround or thing that needs a human
```

Every deploy gets its own secrets: `crabploy env init` creates each `[generate]` value once and keeps it
(`password:N`, `base64:N`, `base64url:N`, `hash:N`, `uuid`, and `jwt:SECRET:{payload}` for a token signed
with another generated secret). Sample passwords and keys from the source templates become generated
values, and keys for outside services (an OpenAI or Stripe key, SMTP) become optional inputs.
`validate` fails if a fixed secret value would ship.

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

## How to convert, validate and deploy

```sh
bun install
git clone --depth 1 https://github.com/Dokploy/templates /path/to/fresh/empty/dir/templates   # a fresh empty directory
bun run src/cli.ts convert /path/to/fresh/empty/dir/templates/blueprints templates --coverage COVERAGE.md
bun test
bun run src/cli.ts validate templates                                  # offline structure check
scripts/validate-engine.sh templates /path/to/crabploy VALIDATION.tsv   # the real client's dry run
```

To add or fix one template, change the converter (`src/translate.ts`) and add a test in `test/`; do not edit generated
files by hand, as the next conversion overwrites them. Deploying is done with the smoke test from the Crabploy repo
(see [DEPLOY-RESULTS.md](DEPLOY-RESULTS.md)). A template is only called working after a deploy that answered requests;
conversion and a dry run are never enough.

## Keeping templates current

`UPSTREAM` records the Dokploy commit the templates were converted from. To update, re-run the converter on a fresh clone of
`Dokploy/templates` (see above), review new warning codes and any template that moves out of `ok`, and update `UPSTREAM`.

CI runs the tests and the offline validator, then publishes the index. Planned: a weekly workflow that converts again and opens
a pull request, and the engine dry run in CI. A template gets a `tested` badge only through a recorded deploy (see DEPLOY-RESULTS.md), never from conversion
alone.

## Limits

- The converter is deterministic and does not guess: anything it cannot express is reported as `partial`
  or `manual` in `REPORT.md` and in COVERAGE.md.
- Logos are not copied; `meta.json` records the upstream path.
- Dokploy helpers `${jwt:...}` have no generator (9 templates are flagged `manual`).

Licenses: MIT for this repo; converted templates derive from Dokploy templates (MIT). See [NOTICE](NOTICE).
