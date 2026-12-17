# What the engine needs (found while converting and deploying)

Written for the Crabploy engine work. Each item says how it was found. The engine was not changed from this repo.

**Status (2026-12-17).** Fixed in the engine and converter: 1 (routes, also in the one-service form), 2 (shipped files expand the
variables a template declares in `vars.toml`; other `${...}` stay as written; `$${` is a literal `${`), 3 (empty-string arguments),
4 (long names are shortened with a stable hash), 6 (`${VAR-default}` and nested defaults; substrings such as `${v:8}` are still
refused). Item 5 could not be reproduced: umami and ghost pass now (see DEPLOY-RESULTS.md); no new readiness option was added.
Item 7 is unchanged. Also fixed: variables in volume strings are expanded before they are read, and a service with routes carries
its first route's port (its health check uses it).

1. **`routes` (several hosts or paths per service) is not supported, and not accepted in the one-service shorthand.**
   37 of the 804 templates need it (GAPS.md, G8 and G9). Dry-run error: ``service X: `routes` (several hosts or paths per service) is not supported yet``.
2. **Shipped files are not interpolated.** A template file such as `server.yml` containing `${DOMAIN}` is placed in the container
   verbatim. ntfy fails because of it (`base-url: https://${DOMAIN}`). Dokploy substitutes template variables inside mounted files; the
   engine needs the same for shipped text files (with `$$` as an escape), or the converter has no way to express it.
3. **Empty-string arguments are rejected.** `command = ["redis-server", "--save", "", "--appendonly", "no"]` is valid Compose and common
   for Redis; the engine rejects any empty string in `command` or `entrypoint` (9 templates). An empty `entrypoint` list (reset to the image
   default) is dropped by the converter and is not the problem.
4. **App-name length.** The engine builds `<app>-<service>` and limits it to 40 characters. Four templates whose app and service names are
   long fail (`chirpstack`, `cybedefend`, `next-image-transformation`, `owncloud-infinite-scale`). The limit applies to the combined name,
   which is not obvious from the file.
5. **Dependency readiness.** umami and ghost fail with "can't reach database" although the database is a dependency whose TCP health passes.
   Not diagnosed; worth a test that starts a Postgres and an app that connects at once and checks what the app sees. Candidate causes:
   a database that accepts TCP connections before it is ready for queries, or an app started before the database address resolves.
   The engine could also offer a `wait_for` readiness check (for example a command inside the database container).
6. **`${VAR:-default}` and `${VAR-default}` in values.** The converter resolves most of them, but nested or odd forms
   (`${VITE_OAUTH_AUDIENCE-${IDP_JWT_AUDIENCE:-x}}`, `${GID-1000}`) reach the engine and fail variable-name validation. Supporting
   the shell default forms in the engine's interpolation would remove the need for converter workarounds.
7. **Privileged and host-level settings.** Mounting the Docker socket is dropped by the converter (93 templates are marked `manual`, many for
   this reason). If Crabploy ever wants to support such apps, it needs an explicit, opt-in, per-app permission.
