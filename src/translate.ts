// Dokploy template (docker-compose.yml + template.toml) -> native Crabploy template.
//
// Pure and deterministic: no I/O, no network, no LLM calls.
//
// The overall shape (translate(input) -> files + warnings, the warning levels, the domain/port
// handling and the shlex helper) is adapted from the author's own MIT-licensed
// haloy-templates converter. See NOTICE.
import { parse as parseYaml } from "yaml";
import { parse as parseToml, stringify as toToml } from "smol-toml";
import { refs, splitColon, strings } from "./refs";
import { replaceFixedSecrets } from "./fixed-secrets";

export type Level = "note" | "partial" | "manual";
export interface Warning {
  level: Level;
  service?: string;
  code: string;
  message: string;
}
export interface Result {
  id: string;
  status: "ok" | "partial" | "manual";
  warnings: Warning[];
  /** Relative path -> file contents. */
  files: Record<string, string>;
  services: string[];
}
export interface Input {
  id: string;
  compose: string;
  templateToml?: string;
  /** Optional upstream metadata entry (from Dokploy's meta.json) for this template. */
  meta?: Record<string, unknown>;
}

export const DB_IMAGES = new Set([
  "postgres", "postgis", "pgvector", "mysql", "mariadb", "mongo", "mongodb", "redis", "valkey",
  "clickhouse-server", "clickhouse", "timescaledb", "elasticsearch", "opensearch",
  "memcached", "cassandra", "couchdb", "influxdb", "rabbitmq", "nats", "keydb",
]);
const IMAGE_PORTS: Record<string, number> = {
  postgres: 5432, postgis: 5432, pgvector: 5432, timescaledb: 5432, mysql: 3306, mariadb: 3306,
  mongo: 27017, mongodb: 27017, redis: 6379, valkey: 6379, keydb: 6379, "clickhouse-server": 8123,
  clickhouse: 8123, elasticsearch: 9200, opensearch: 9200, memcached: 11211,
  rabbitmq: 5672, nats: 4222, couchdb: 5984, influxdb: 8086, cassandra: 9042,
};
/** Images whose "/" is not a 2xx, so a generic HTTP check on "/" would fail. */
const HEALTH_PATH: Record<string, string> = { rustfs: "/health", minio: "/minio/health/live" };

/** POSIX word splitting, the way Compose parses a string `command:` / `entrypoint:` (no shell involved). */
export function shlex(input: string): string[] {
  const out: string[] = [];
  let cur = "";
  let has = false;
  let i = 0;
  while (i < input.length) {
    const c = input[i];
    if (/\s/.test(c)) { if (has) { out.push(cur); cur = ""; has = false; } i++; continue; }
    has = true;
    if (c === "'") {
      const j = input.indexOf("'", i + 1);
      const end = j < 0 ? input.length : j;
      cur += input.slice(i + 1, end);
      i = end + 1;
    } else if (c === '"') {
      i++;
      while (i < input.length && input[i] !== '"') {
        if (input[i] === "\\" && /["\\$`\n]/.test(input[i + 1] ?? "")) { if (input[i + 1] !== "\n") cur += input[i + 1]; i += 2; }
        else cur += input[i++];
      }
      i++;
    } else if (c === "\\") {
      if (input[i + 1] !== "\n") cur += input[i + 1] ?? "";
      i += 2;
    } else { cur += c; i++; }
  }
  if (has) out.push(cur);
  return out;
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const upper = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]+/g, "_").replace(/^(\d)/, "T_$1");
/** Images that need longer than a minute to answer on their first start (migrations), in seconds. */
const SLOW_START: Record<string, number> = { "rocket.chat": 240 };

/** Seconds in a compose duration such as "90s", "2m" or "1m30s"; 0 when absent or unreadable. */
export function durationSecs(v: unknown): number {
  if (v == null) return 0;
  let total = 0;
  for (const m of String(v).matchAll(/(\d+(?:\.\d+)?)(ms|us|ns|h|m|s)/g)) {
    const n = Number(m[1]);
    total += m[2] === "h" ? n * 3600 : m[2] === "m" ? n * 60 : m[2] === "s" ? n : 0;
  }
  return Math.round(total);
}

const imageBase = (image: string) => image.split("/").pop()!.split(":")[0].split("@")[0];

const HELPER_NAME = /^(password|base64|hash|uuid|jwt|randomPort)(?::[^}]*)?$/;
const HELPER_FULL = /^\$\{(password|base64|hash|uuid|jwt|randomPort)(?::[^}]*)?\}$/;

/** Escape marker for compose `$$` while we rewrite `${...}` references. */
const ESC = "\u0000";

export function translate(input: Input): Result {
  const { id } = input;
  const warnings: Warning[] = [];
  const warn = (level: Level, code: string, message: string, service?: string) =>
    warnings.push({ level, code, message, service });
  const files: Record<string, string> = {};
  const compose: any = parseYaml(input.compose, { merge: true }) ?? {};
  const tpl: any = input.templateToml ? parseToml(input.templateToml) : {};
  const cfg = tpl.config ?? {};

  // ---- template variables -> deploy-time inputs and generators -------------------------------
  const generate: Record<string, string> = {}; // ENV_NAME -> "password:32"
  const inputs: Record<string, { description: string; required: boolean }> = {};
  inputs.DOMAIN = { description: "Public hostname the app is served on (DNS must point at the server)", required: true };
  const secretVars = new Map<string, string>(); // template var name -> ENV_NAME
  const plain: Record<string, string> = {};
  const rawVars: Record<string, string> = {};
  for (const [k, v] of Object.entries<any>(tpl.variables ?? {})) rawVars[k] = String(v);

  // Each template variable defined as `${domain}` is its own public hostname (Dokploy generates a
  // distinct domain per variable). The primary one is DOMAIN; the others become their own inputs.
  const domainVars = new Map<string, string>();
  {
    const names = Object.keys(rawVars).filter((k) => rawVars[k].trim() === "${domain}");
    const primary = names.includes("main_domain") ? "main_domain" : names[0];
    // A `${domain}` variable that no route uses as its host (for example an allowed-origins setting)
    // is not a separate public hostname: it follows the primary one.
    const hostRefs = new Set<string>();
    for (const d of cfg.domains ?? []) for (const m of String(d.host ?? "").matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g)) hostRefs.add(m[1]);
    // follow aliases: a route host `${api_url}` with `api_url = "${api_domain}"` uses `api_domain`
    for (let changed = true; changed; ) {
      changed = false;
      for (const r of [...hostRefs]) {
        const m = /^\$\{([A-Za-z_][A-Za-z0-9_]*)\}$/.exec((rawVars[r] ?? "").trim());
        if (m && !hostRefs.has(m[1])) { hostRefs.add(m[1]); changed = true; }
      }
    }
    for (const k of names) {
      const input = k === primary || !hostRefs.has(k) ? "DOMAIN" : upper(k);
      domainVars.set(k, input);
      if (input !== "DOMAIN") {
        inputs[input] = { description: `Public hostname for ${k} (DNS must point at the server)`, required: true };
      }
    }
  }

  for (const [k, s] of Object.entries(rawVars)) {
    if (!HELPER_FULL.test(s)) continue;
    const spec = s.slice(2, -1);
    if (spec === "randomPort") { plain[k] = "8080"; warn("note", "random-port", `variable ${k} (randomPort) is replaced by a fixed port 8080; Crabploy does not publish host ports`); continue; }
    const jwtLen = jwtBytes(spec);
    if (spec.startsWith("jwt") && jwtLen == null && /secret/i.test(k) && spec.split(":").length === 2) {
      // `jwt_secret = "${jwt:other_var}"` signs a throwaway token only to get a long random string; the app
      // reads it as a secret, so a random secret is the faithful equivalent.
      warn("note", "jwt-as-secret", `variable ${k} signs a token only to use it as a secret; a random 64-character secret is generated instead`);
      secretVars.set(k, upper(k));
      generate[upper(k)] = "password:64";
      continue;
    }
    const signed = spec.split(":");
    if (signed[0] === "jwt" && signed.length === 3 && signed[1] in rawVars && signed[2] in rawVars) {
      // `${jwt:secret_var:payload_var}`: a token signed with another generated secret, made once at
      // install time by `crabploy env init` (generator `jwt:SECRET:{payload}`)
      const text = rawVars[signed[2]].replace(/"(exp|iat)"\s*:\s*\$\{[^}]*\}\s*,?/g, "").replace(/,\s*}/, "}");
      let claims: Record<string, unknown> | null = null;
      try { claims = JSON.parse(text); } catch { claims = null; }
      if (claims && typeof claims === "object") {
        delete claims.exp;
        delete claims.iat;
        secretVars.set(k, upper(k));
        generate[upper(k)] = `jwt:${upper(signed[1])}:${JSON.stringify(claims)}`;
        continue;
      }
    }
    if (spec.startsWith("jwt") && jwtLen == null) { warn("manual", "unsupported-jwt", `variable ${k} uses the jwt helper to sign a token, which has no generator yet`); continue; }
    secretVars.set(k, upper(k));
    generate[upper(k)] = jwtLen != null ? `hash:${jwtLen * 2}` : spec;
  }

  const inlineKey = (name: string) => upper("INLINE_" + name.replace(/[^a-z0-9]+/gi, "_"));
  /** Map a Dokploy `${...}` expression to a Crabploy deploy-time variable. */
  const subTpl = (s: string, depth = 0): string =>
    s.replace(/\$\{([^}]+)\}/g, (m, name: string) => {
      if (name === "domain") return "${DOMAIN}";
      if (domainVars.has(name)) return "${" + domainVars.get(name) + "}";
      if (name === "email") return "admin@${DOMAIN}";
      // `${username}` and `${username:N}` are a generated user name in Dokploy; a fixed one is enough here
      if (name === "username" || /^username:\d+$/.test(name)) return "admin";
      if (secretVars.has(name)) return "${" + secretVars.get(name) + "}";
      if (name in plain) return plain[name];
      if (name in rawVars && depth < 5 && !HELPER_FULL.test(rawVars[name])) return subTpl(rawVars[name], depth + 1);
      if (HELPER_NAME.test(name)) {
        const inlineJwt = jwtBytes(name);
        if (name.startsWith("jwt") && inlineJwt == null) { warn("manual", "unsupported-jwt", `inline ${name} signs a token, which has no generator yet`); return m; }
        if (inlineJwt != null) { const key = inlineKey(name); generate[key] ??= `hash:${inlineJwt * 2}`; return "${" + key + "}"; }
        if (name === "randomPort") return "8080";
        const key = inlineKey(name);
        generate[key] ??= name;
        return "${" + key + "}";
      }
      return m;
    });
  for (const [k, v] of Object.entries(rawVars)) {
    if (!secretVars.has(k) && !(k in plain) && !HELPER_FULL.test(v)) plain[k] = subTpl(v);
  }
  const knownInputs = new Set(Object.keys(inputs));

  // template.toml [config.env] is written by Dokploy to a `.env` file next to the compose file.
  const tplEnv: Record<string, string> = {};
  if (Array.isArray(cfg.env)) {
    for (const e of cfg.env) {
      const i = String(e).indexOf("=");
      if (i > 0) tplEnv[String(e).slice(0, i)] = subTpl(String(e).slice(i + 1));
    }
  } else {
    for (const [k, v] of Object.entries(cfg.env ?? {})) tplEnv[k] = subTpl(String(v));
  }

  /** Resolve compose `${VAR}` against template env; deploy-time variables stay as `${VAR}`. */
  const unresolved = new Set<string>();
  const resolve = (s: string, depth = 0): string => {
    const guarded = s.replace(/\$\$/g, ESC);
    /** One `${NAME[op arg]}` or `$NAME` reference, after its name has been read. */
    const one = (m: string, name: string, op: string | undefined, arg: string | undefined): string => {
      // a template env named DOMAIN (for example `https://${main_domain}`) is the app's own setting,
      // not the public hostname input of the same name
      if (name === "DOMAIN" && depth === 0 && tplEnv.DOMAIN !== undefined && tplEnv.DOMAIN !== "${DOMAIN}") return resolve(tplEnv.DOMAIN, 1);
      if (generate[name] !== undefined || knownInputs.has(name)) return "${" + name + "}";
      if (secretVars.has(name)) return "${" + secretVars.get(name) + "}";
      if (name in tplEnv) {
        const v = tplEnv[name];
        if (v === "${" + name + "}") { unresolved.add(name); return v; }
        return /\$\{[^}]+\}/.test(v) && depth < 4 ? resolve(v, depth + 1) : v;
      }
      if (name in plain) return plain[name];
      if (name === "DOMAIN") return "${DOMAIN}";
      // the default may itself hold references (`${A:-x.${B}}`): resolve them too
      const a = arg === undefined ? undefined : depth < 4 ? resolve(arg, depth + 1) : arg;
      if (op === "-" || op === "+") return m.startsWith("${") ? m.replace(/^(\$\{[A-Za-z_][A-Za-z0-9_]*:?[-+])[\s\S]*\}$/, (_x, head: string) => head + a + "}") : (a ?? "");
      unresolved.add(name);
      return "${" + name + "}";
    };
    let out = "";
    for (let i = 0; i < guarded.length; ) {
      const c = guarded[i];
      if (c === "$" && guarded[i + 1] === "{") {
        // find the matching brace, allowing nested `${...}` in the default
        let j = i + 2, d = 1;
        while (j < guarded.length && d > 0) {
          if (guarded[j] === "$" && guarded[j + 1] === "{") { d++; j += 2; continue; }
          if (guarded[j] === "}") d--;
          j++;
        }
        const whole = guarded.slice(i, j);
        const mm = /^\$\{([A-Za-z_][A-Za-z0-9_]*)(?::?([-?+])([\s\S]*))?\}$/.exec(whole);
        out += mm ? one(whole, mm[1], mm[2], mm[3]) : whole;
        i = j;
        continue;
      }
      if (c === "$") {
        const mm = /^\$([A-Za-z_][A-Za-z0-9_]*)/.exec(guarded.slice(i));
        if (mm) { out += one(mm[0], mm[1], undefined, undefined); i += mm[0].length; continue; }
      }
      out += c;
      i++;
    }
    return out.replaceAll(ESC, () => "$$");
  };

  // ---- domains from template.toml -----------------------------------------------------------
  interface Route { host: string; port?: number; path?: string }
  const normHost = (h: string) => {
    // underscores are not valid in hostnames; leave `${VAR_NAME}` references alone
    const x = h.replace(/\$\{[^}]*\}|_/g, (m) => (m === "_" ? "-" : m));
    return x.includes(".") || x.includes("${") ? x : `${x}.\${DOMAIN}`;
  };
  const routesBySvc: Record<string, Route[]> = {};
  for (const d of cfg.domains ?? []) {
    const host = normHost(subTpl(String(d.host ?? "${domain}")));
    const r: Route = { host };
    if (d.port != null) r.port = Number(d.port);
    if (d.path && d.path !== "/") r.path = String(d.path);
    (routesBySvc[d.serviceName] ??= []).push(r);
  }
  const allHosts = new Set(Object.values(routesBySvc).flat().map((r) => r.host));

  // ---- mounted config files ----------------------------------------------------------------
  const mounts = (cfg.mounts ?? []).map((m: any) => ({
    rel: String(m.filePath).replace(/^\.?\//, ""),
    content: subTpl(String(m.content ?? "")),
  }));
  const usedMounts = new Set<string>();

  // ---- services ----------------------------------------------------------------------------
  const services: Record<string, any> = compose.services ?? {};
  const out: Record<string, any> = {};
  const declared = new Set<string>(Object.keys(compose.volumes ?? {}));
  const routeOwner = new Map<string, string>();

  // services behind a compose profile are not started by `docker compose up`; leave them out
  for (const [svc, def] of Object.entries<any>(services)) {
    if (Array.isArray(def?.profiles) && def.profiles.length) {
      warn("note", "profile-service", `service ${svc} only runs with the compose profile ${def.profiles.join(", ")}; left out`, svc);
      delete services[svc];
    }
  }
  for (const def of Object.values<any>(services)) {
    if (Array.isArray(def?.depends_on)) def.depends_on = def.depends_on.filter((d: string) => d in services);
    else if (def?.depends_on && typeof def.depends_on === "object") for (const d of Object.keys(def.depends_on)) if (!(d in services)) delete def.depends_on[d];
  }
  for (const [svc, def] of Object.entries<any>(services)) {
    const o: Record<string, any> = {};
    if (!def.image && def.build) {
      warn("manual", "build", "service uses `build:`; the image must be built from source and pushed to a registry first", svc);
    }
    let image: string = def.image ? resolve(String(def.image)) : `${slug(id)}-${slug(svc)}`;
    // Bitnami removed versioned tags from `bitnami/*` on Docker Hub in 2025; they live on in `bitnamilegacy/*`
    const bitnami = /^(?:docker\.io\/)?bitnami\/([^:@]+):(?!latest$)(.+)$/.exec(image);
    if (bitnami) {
      const moved = `docker.io/bitnamilegacy/${bitnami[1]}:${bitnami[2]}`;
      warn("note", "bitnami-legacy", `${image} is no longer published; ${moved} is used (Bitnami's legacy repository, no further updates)`, svc);
      image = moved;
    }
    o.image = image;
    const base = imageBase(image);
    const isDb = DB_IMAGES.has(base);

    for (const [key, why] of [
      ["privileged", "privileged mode"], ["network_mode", "custom network_mode"], ["devices", "device passthrough"],
      ["cap_add", "extra capabilities"], ["pid", "host pid namespace"], ["sysctls", "sysctls"],
    ] as const) if (def[key]) warn("manual", `unsupported-${key}`, `${why} is not supported`, svc);
    // `user:` (for example "0:0" or "1000") is kept: some images need it to write to their volumes
    if (def.user != null && String(def.user).trim() !== "") o.user = resolve(String(def.user));
    if (def.deploy?.resources) warn("note", "resources", "resource limits dropped", svc);
    if (def.ulimits) warn("note", "ulimits", "ulimits dropped", svc);

    // command / entrypoint (kept as argv arrays; no image rebuild needed)
    const toArr = (v: any) => (v == null ? undefined : Array.isArray(v) ? v.map(String) : shlex(String(v)));
    const entry = toArr(def.entrypoint)?.map((x) => resolve(x));
    const cmd = toArr(def.command)?.map((x) => resolve(x));
    if (entry && entry.length === 0) warn("note", "empty-entrypoint", "an empty entrypoint (reset to the image default) is dropped", svc);
    else if (entry) o.entrypoint = entry;
    if (cmd && cmd.length === 0) warn("note", "empty-command", "an empty command (reset to the image default) is dropped", svc);
    else if (cmd && cmd.some((a) => a.includes("dokploy-traefik"))) warn("partial", "dokploy-proxy-hack", "the command talks to Dokploy's own proxy container (dokploy-traefik); it is dropped and the image default command is used", svc);
    else if (cmd) o.command = cmd;

    // depends_on
    const deps = Array.isArray(def.depends_on) ? def.depends_on : Object.keys(def.depends_on ?? {});
    if (deps.length) o.depends_on = deps.map(String);

    // environment (+ env_file: .env => all template.toml env)
    const env: Record<string, string> = {};
    const rawEnv = def.environment;
    const pairs: [string, string][] = Array.isArray(rawEnv)
      ? rawEnv.map((e: string) => { const i = e.indexOf("="); return i < 0 ? [e, `\${${e}}`] : [e.slice(0, i), e.slice(i + 1)]; })
      : Object.entries(rawEnv ?? {}).map(([k, v]) => [k, v == null ? `\${${k}}` : String(v)]);
    const envFiles: string[] = def.env_file == null ? [] : Array.isArray(def.env_file) ? def.env_file.map(String) : [String(def.env_file)];
    for (const f of envFiles) {
      if (/^(\.\/)?\.env$/.test(f)) for (const [k, v] of Object.entries(tplEnv)) env[k] = resolve(v);
      else warn("manual", "env_file", `env_file ${f} is not provided by the template`, svc);
    }
    for (const [k, v] of pairs) env[k] = resolve(v);
    for (const [k, v] of Object.entries(env)) {
      let value = v;
      for (const h of allHosts) value = value.replaceAll(`http://${h}`, `https://${h}`);
      env[k] = value;
    }
    for (const k of Object.keys(env)) if (env[k] === "") delete env[k];
    if (Object.keys(env).length) o.env = env;

    // volumes
    const vols: string[] = [];
    for (const v of def.volumes ?? []) {
      const str = resolve(typeof v === "string" ? v : `${v.source}:${v.target}${v.read_only ? ":ro" : ""}`);
      const parts = splitColon(str);
      let src = parts[0];
      const dst = parts[1];
      // `${VOLUME:-./data}`: a variable that only picks the data folder; use its default path
      const varPath = /^\$\{[A-Za-z_][A-Za-z0-9_]*:?-([^}]+)\}$/.exec(src);
      if (varPath && /^(\.{1,2}\/|\/|\.$)/.test(varPath[1])) {
        warn("note", "volume-variable", `volume source ${src} is a variable for a folder; its default ${varPath[1]} is used`, svc);
        src = varPath[1];
      }
      // compose reads `name/sub` (a slash, no leading ./) as a path relative to the project
      if (/^[A-Za-z0-9_][A-Za-z0-9_.-]*\/./.test(src) && !src.includes("${")) src = "./" + src;
      const ro = parts[2] === "ro";
      if (!dst) continue;
      if (/^(\.|\.\.)\/|^\.$/.test(src)) {
        const rel = src.replace(/^(\.\.\/files\/|\.\/|\.\.\/)/, "").replace(/\/$/, "");
        const matched = mounts.filter((m: any) => m.rel === rel || m.rel.startsWith(rel + "/"));
        if (matched.length) {
          for (const m of matched) { files[`files/${m.rel}`] = m.content; usedMounts.add(m.rel); }
          vols.push(`./files/${rel}:${dst}${ro ? ":ro" : ""}`);
          continue;
        }
        if (!/\.[A-Za-z0-9]+$/.test(rel)) { vols.push(`${slug(rel)}:${dst}${ro ? ":ro" : ""}`); declared.add(slug(rel)); continue; }
        warn("partial", "bind-mount-missing", `bind mount ${src} points at a file that template.toml does not provide; dropped`, svc);
        continue;
      }
      if (src.startsWith("/")) {
        if (src.includes("docker.sock")) {
          warn("manual", "docker-sock", "mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision", svc);
          continue;
        }
        const named = slug(src.replace(/^\/+/, "")) || "data";
        warn("partial", "host-path-to-volume", `host path ${src} is replaced by the named volume ${named}; Crabploy does not mount host paths, so the data starts empty`, svc);
        declared.add(named);
        vols.push(`${named}:${dst}${ro ? ":ro" : ""}`);
        continue;
      }
      declared.add(src);
      vols.push(`${src}:${dst}${ro ? ":ro" : ""}`);
    }
    if (vols.length) o.volumes = vols;

    // routes / port
    const routes = routesBySvc[svc] ?? [];
    const cp = (x: any) => {
      if (x == null) return undefined;
      const t = typeof x === "object" ? x.target : x;
      const n = Number(resolve(String(t)).split(":").pop()!.split("/")[0]);
      return Number.isFinite(n) && n > 0 ? n : undefined;
    };
    const exposed = cp((def.expose ?? [])[0]) ?? cp((def.ports ?? [])[0]);
    const hostMapped = (def.ports ?? []).some((p: any) => typeof p === "string" && /^\d+:\d+/.test(p));
    if (hostMapped && routes.length === 0) {
      warn("partial", "host-ports", `published host ports (${(def.ports ?? []).join(", ")}) are not exposed; add a domain route or reach the service on the app network`, svc);
    }
    for (const r of routes) r.port ??= exposed ?? IMAGE_PORTS[base];
    for (const r of routes) if (r.port == null) { r.port = 8080; warn("partial", "guessed-port", "container port could not be determined; defaulted to 8080", svc); }
    // Two services claiming the same host and path cannot both be served: the first one wins.
    for (const r of [...routes]) {
      const key = `${r.host}${r.path ?? "/"}`;
      const owner = routeOwner.get(key);
      if (owner && owner !== svc) {
        warn("partial", "route-conflict", `${key} is already routed to service ${owner} in the source template; this service's route was dropped`, svc);
        routes.splice(routes.indexOf(r), 1);
      } else routeOwner.set(key, svc);
    }
    const simple = routes.length === 1 && !routes[0].path;
    if (simple) {
      o.domain = routes[0].host;
      o.port = routes[0].port;
    } else if (routes.length) {
      o.routes = routes.map((r) => (r.path ? { host: r.host, path: r.path, port: r.port } : { host: r.host, port: r.port }));
      // the service's own port (used by its health check) is the port of its first route
      if (routes[0].port != null) o.port = routes[0].port;
    } else {
      const p = exposed ?? IMAGE_PORTS[base];
      if (p != null) o.port = p;
    }

    if (isDb && routes.length === 0) o.kind = "database";

    // health
    const hc = def.healthcheck?.test;
    let health: string | undefined;
    if (hc) {
      const text = Array.isArray(hc) ? hc.join(" ") : String(hc);
      const m = text.match(/https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0)(?::\d+)?(\/[^\s"'\]]*)?/);
      if (m) health = m[1] ?? "/";
      else if (!isDb) warn("note", "healthcheck", "command-style healthcheck dropped; a TCP check on the port is used", svc);
    }
    health ??= HEALTH_PATH[base];
    // A slow first start: a compose `start_period` of a minute or more, or an image known to start slowly.
    // Crabploy gives a new version 60s by default; give these that grace period on top.
    const startSecs = Math.max(durationSecs(def.healthcheck?.start_period), SLOW_START[base] ?? 0);
    if (startSecs >= 60) o.health_timeout = startSecs + 60;
    if (o.port != null || o.routes) {
      if (!health) {
        health = "tcp";
        if (!isDb && (o.domain || o.routes)) warn("note", "health-unknown", "no HTTP health path is known for this image; a TCP check on the port is used", svc);
      }
      o.health = health;
    }
    out[svc] = o;
  }

  // unreferenced mounted files are still shipped (harmless, may be used through directory mounts)
  for (const m of mounts) if (!usedMounts.has(m.rel)) files[`files/${m.rel}`] = m.content;

  // ---- fixed sample secrets become generated ones (or optional inputs for outside services) ----
  for (const c of replaceFixedSecrets(id, out, files, generate, inputs)) {
    if (c.kind === "generate") warn("note", "fixed-secret", `the fixed value of ${c.name} is generated per deploy instead (${c.spec})`);
    else warn("note", "own-credential", `${c.name} is a credential for an outside service; it is an optional input instead of the sample value`);
  }

  // ---- variables used but never defined -----------------------------------------------------
  for (const str of strings(out)) {
    for (const [name, hasDefault] of refs(str)) {
      if (!hasDefault && !(name in generate) && !(name in inputs)) unresolved.add(name);
    }
  }
  for (const name of [...unresolved].sort()) {
    if (name in generate || name in inputs) continue;
    inputs[name] = { description: "Value expected by the template; left empty if unset", required: false };
  }
  const unset = [...unresolved].filter((n) => !(n in generate));
  // An optional input may be left out of `.env`. A bare `${NAME}` would then make the deploy refuse
  // the file, so optional names get an explicit empty default: `${NAME:-}` (compose and Crabploy both
  // read it as "empty when unset"). Required inputs and generated secrets keep the bare form.
  const optional = new Set(unset.filter((n) => inputs[n] && !inputs[n].required));
  if (optional.size) {
    for (const k of Object.keys(out)) out[k] = withEmptyDefaults(out[k], optional);
  }
  if (unset.length) {
    warn("partial", "unset-vars", `${unset.length} variables have no value in template.toml and become optional inputs: ${unset.slice(0, 8).join(", ")}${unset.length > 8 ? ", ..." : ""}`);
  }

  // ---- unreferenced named volumes (declared but unused) are fine; compose-level extras ------
  for (const key of ["configs", "secrets"] as const) {
    if (compose[key]) warn("manual", `unsupported-${key}`, `top-level compose ${key} are not supported`);
  }

  // ---- files -------------------------------------------------------------------------------
  // Compose templates often rely on `restart: always` to retry until the database is up. Crabploy
  // starts services in dependency order, so an app that names no dependency would start first and
  // fail its health check. Give such apps a dependency on the template's database services.
  {
    const dbs = Object.keys(out).filter((k) => out[k].kind === "database");
    if (dbs.length) {
      for (const [k, o2] of Object.entries<any>(out)) {
        if (o2.kind !== "database" && (!o2.depends_on || o2.depends_on.length === 0)) {
          // never create a cycle: skip any database that (transitively) depends on this service
          const reaches = (from: string, target: string, seen = new Set<string>()): boolean => {
            if (from === target) return true;
            if (seen.has(from)) return false;
            seen.add(from);
            return ((out[from]?.depends_on ?? []) as string[]).some((d) => reaches(d, target, seen));
          };
          const deps = dbs.filter((d) => !reaches(d, k));
          if (deps.length) {
            o2.depends_on = deps;
            warn("note", "inferred-depends-on", `no depends_on in the source; ${deps.join(", ")} added so the database starts first`, k);
          }
        }
      }
    }
  }
  const only = Object.keys(out);
  const config: Record<string, any> =
    only.length === 1 ? { name: slug(id), ...out[only[0]] } : { name: slug(id), services: out };
  files["crabploy.toml"] =
    `# ${slug(id)}: generated from the Dokploy template by crabploy-templates. Do not edit by hand.\n` +
    toToml(config) + "\n";
  const varsDoc: Record<string, any> = { inputs, generate };
  files["vars.toml"] = toToml(varsDoc) + "\n";

  const meta: Record<string, unknown> = {
    id: slug(id),
    ...(input.meta ? pick(input.meta, ["name", "version", "description", "links", "tags"]) : {}),
    source: { repo: "Dokploy/templates", path: `blueprints/${id}` },
  };
  files["meta.json"] = JSON.stringify(meta, null, 2) + "\n";

  const status: Result["status"] = warnings.some((w) => w.level === "manual")
    ? "manual"
    : warnings.some((w) => w.level === "partial") ? "partial" : "ok";
  files["REPORT.md"] =
    `# ${id}\n\nStatus: **${status}**\n\n` +
    (warnings.length
      ? warnings.map((w) => `- [${w.level}] ${w.service ? `\`${w.service}\` ` : ""}${w.code}: ${w.message}`).join("\n") + "\n"
      : "No issues.\n") +
    `\nThis is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.\n`;
  return { id, status, warnings, files, services: Object.keys(out) };
}

function pick(o: Record<string, unknown>, keys: string[]) {
  const r: Record<string, unknown> = {};
  for (const k of keys) if (o[k] !== undefined) r[k] = o[k];
  return r;
}

/** Rewrites `${NAME}` to `${NAME:-}` for the given names, in every string of a value (keys untouched). */
export function withEmptyDefaults<T>(v: T, names: Set<string>): T {
  if (typeof v === "string") {
    return v.replace(/(\$+)\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (all, dollars: string, name: string) =>
      dollars.length % 2 === 1 && names.has(name) ? `${dollars}{${name}:-}` : all,
    ) as T;
  }
  if (Array.isArray(v)) return v.map((x) => withEmptyDefaults(x, names)) as T;
  if (v && typeof v === "object") {
    const r: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) r[k] = withEmptyDefaults(x, names);
    return r as T;
  }
  return v;
}

/** Dokploy's `jwt:N` (N a number) is a random hex string of N bytes, not a token. Returns N, or null for the signing forms. */
function jwtBytes(spec: string): number | null {
  const m = /^jwt:(\d+)$/.exec(spec);
  return m ? Number(m[1]) : null;
}
