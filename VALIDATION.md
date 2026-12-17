# Engine validation (`crabploy deploy --dry-run`)

All templates are run through the real client with `scripts/validate-engine.sh`: required inputs are filled with test
hostnames, optional inputs are left out, secrets are generated, nothing is sent to a server. Latest run: 2026-12-18, Crabploy
`main` at `e06aa91`.

- **805 of 805 pass**: all 804 converted templates and the hand-written `noray-go`.
- Before this run's converter fixes: 767 passed with required inputs only (797 when every optional input was also filled).

Passing a dry run means the file is accepted. It does **not** mean the template works: see DEPLOY-RESULTS.md for what was
really deployed.

**Crabploy ADR 0033 (2026-12-18: `publish`, no env name lists, `build` shorthand):** `noray-go` moved from `ports` to `publish`; the converter writes none of the deprecated keys (`ports`, `env = [...]`, `env_names_from`, `dockerfile`, `build_args`, `server`, `build_where`). Database services of multi-service templates get their values through their own `env` tables, so the rule that they no longer receive the app's `.env` keys changes nothing for them.

## What changed in the converter (2026-12-18)

| Fix | Templates it unblocked |
|---|---|
| An optional variable the template never defines gets an empty default (`${NAME:-}`), so leaving it out of `.env` is fine | about 30, for example appwrite, documenso, mattermost, supabase, vikunja |
| `${jwt:N}` (Dokploy: a random hex string of N bytes) becomes the `hash:2N` generator | bluesky-pds, convertx, inngest |
| A `*_secret` variable that signs a throwaway token only to get a long random string (`${jwt:other_var}`) becomes a random 64-character secret | picsur, vikunja |
| References nested inside a default are resolved (`${A:-x.${B}}`); this also removed stray `}` characters from several templates | ethora-core, loopforge, rocketchat, fluxer, gitea-postgres |
| A route host reached through an alias variable (`host = "${api_url}"`, `api_url = "${api_domain}"`) gets its own hostname input | stack-auth |
| Services behind a compose `profiles:` entry are left out, as `docker compose up` does | nakama, artex, ethora-core, keygen-ce |
| A folder volume given as a variable default (`${DATA:-./metadata}`) or as `name/sub` becomes a named volume | datalens, backrest |
| `${username:N}` is mapped like `${username}` | cakephp |
| A service's compose `user:` is kept (needs Crabploy's `user` key) | 39 templates, for example vikunja |
| A compose `start_period` of a minute or more, or a known slow image, sets `health_timeout` (needs Crabploy's `health_timeout` key) | 67 templates, for example rocketchat |
| Versioned `bitnami/*` images, which Docker Hub no longer serves, become `bitnamilegacy/*`; Bitnami's MongoDB is recognised as a database | rocketchat |

## Still partial or manual after conversion

These templates pass the dry run, but their `REPORT.md` says what was dropped or needs a person. The largest groups
(see COVERAGE.md for counts):

- **Host access by design** (`docker-sock`, `host-path-to-volume`): apps that manage Docker or back up the host, such as
  backrest (mounts `/` read-only to back it up), dockge and other Docker managers. The engine refuses host paths and
  the Docker socket on purpose; the converter replaces host paths with empty named volumes, so these apps start but cannot do
  their main job.
- **Images built from source** (`build`): the image has to be built and pushed first.
- **Signed tokens** (`unsupported-jwt`): supabase's `anon_key` and `service_role_key` are JWTs signed with its secret.
  There is no signing generator yet, so they must be created by hand.
- **Extra capabilities, devices, host networking**: not supported by the engine.
