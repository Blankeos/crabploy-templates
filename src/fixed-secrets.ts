// Upstream compose files often ship fixed sample secrets (`POSTGRES_PASSWORD: postgres`, a demo JWT
// secret, an encryption key copied from a README). Every copy of the template would share them, so
// they become `[generate]` entries: each deploy gets its own value on first `crabploy env init`.
// Credentials for an outside service (an OpenAI key, a Stripe key, SMTP) can't be generated; they
// become optional inputs instead.
import { createHmac } from "node:crypto";

/** Names that hold a secret. */
export const SECRET_NAME =
  /(SECRET|PASSWORD|PASSWD|_PASS$|^PASS$|_KEY$|_KEY_|^KEY_|APIKEY|API_KEY|TOKEN|SALT|ENCRYPT|CRYPT|PRIVATE|SIGNING|CREDS|_IV$|NONCE|HMAC)/i;
/** Secret-sounding names that hold something else (a user name, an algorithm, a length...). */
const NOT_SECRET_NAME =
  /(_FILE$|_PATH$|_URL$|_URI$|_HOST|_PORT|_USER$|USERNAME|ENABLE|_ALGORITHM|_ALGO|_EXPIR|_TTL|_LENGTH|_HEADER|_FIELD|_TYPE|_MODE|_NAME$|ISSUER|_ISS$|AUDIENCE|_AUD$|_ROLES|_DIR$|_ID$|_PREFIX|_MIN$|_MAX$|_REQUIRED|_POLICY|_STRATEGY|_PROVIDER|_LIFETIME|_DURATION|_ROTATION|_TIMEOUT|_SIZE|_COUNT|_LIMIT|_ROUNDS|_FORMAT|_VERSION|_LOCATION|_STORE|_BACKEND|_METHOD|_SOURCE|_TRANSPORT|_DISK|CONNECTOR|_SIGNIN|(?<!SECRET_)ACCESS_KEY$)/i;
/** Values that are settings, not secrets. */
const NOT_A_SECRET =
  /^(true|false|yes|no|on|off|none|null|unused|local|plain|enabled|disabled|\d+(\.\d+)?[a-z]{0,2}|[a-z][a-z0-9+.-]*:\/\/.*|\/.*|@\/.*|<redacted>|`.*`)$/i;
/** Credentials for a service outside the template: the person brings their own. */
const EXTERNAL =
  /(OPENAI|OPENROUTER|ANTHROPIC|STRIPE|SES_|_SES|SMTP|GOOGLE|WORKOS|UPSTASH|PLATINUM|FIREBASE|POSTMARK|COINBASE|TURNSTILE|LICENSE|POSTHOG_KEY|VAPID|SENTRY|TWILIO|SLACK|GITHUB|DISCORD|TELEGRAM|ZABBIX|^AWS_|_AWS_)/i;

/**
 * Per-template exceptions, each checked by hand against the upstream template:
 * `keep`: names whose fixed value is not a secret of this deploy (with the reason);
 * `format`: how the generated value is written where an app needs a fixed shape.
 */
export const EXCEPTIONS: Record<string, { keep?: Record<string, string>; format?: Record<string, { spec: string; write: string }> }> = {
  airbyte: {
    keep: {
      SEGMENT_WRITE_KEY: "Airbyte's own public telemetry key, the same for every install",
      // these name entries in Airbyte's secret store; the values are names, not secrets
      AB_INSTANCE_ADMIN_CLIENT_ID_SECRET_KEY: "a secret-store entry name",
      AB_INSTANCE_ADMIN_CLIENT_SECRET_SECRET_KEY: "a secret-store entry name",
      AB_INSTANCE_ADMIN_PASSWORD_SECRET_KEY: "a secret-store entry name",
      AB_JWT_SIGNATURE_SECRET_KEY: "a secret-store entry name",
      DATAPLANE_CLIENT_ID_SECRET_KEY: "a secret-store entry name",
      DATAPLANE_CLIENT_SECRET_SECRET_KEY: "a secret-store entry name",
    },
  },
  supabase: { keep: { GOTRUE_SMTP_PASS: "the bundled test mail server, reachable only inside the app, takes any password" } },
  "pre0.22.5-supabase": { keep: { GOTRUE_SMTP_PASS: "the bundled test mail server, reachable only inside the app, takes any password" } },
  "almog-evolution-api": { keep: { CACHE_REDIS_PREFIX_KEY: "a Redis key prefix" } },
  ente: {
    keep: {
      ENTE_S3_B2_EU_CEN_KEY: "an S3 access key id (a user name), the same in the bundled storage",
      ENTE_S3_SCW_EU_FR_V3_KEY: "an S3 access key id (a user name), the same in the bundled storage",
      ENTE_S3_WASABI_EU_CENTRAL_2_V3_KEY: "an S3 access key id (a user name), the same in the bundled storage",
    },
  },
  fluxer: { keep: { FLUXER_LIVEKIT_API_KEY: "the LiveKit key name; its secret is set next to it in the LiveKit config" } },
  "ethora-core": { keep: { CRYPTOPAIR_SECRET: "an encrypted sample value the app ships and decrypts itself, not a key" } },
  openanalytics: { keep: { QUERY_SIGNING_KEY_ID: "the id of a key, not the key" } },
  thingsboard: { keep: { Password: "documentation text in a shipped file" } },
  zitadel: {
    // Zitadel's default policy wants upper and lower case, a digit and a symbol
    format: { ZITADEL_FIRSTINSTANCE_ORG_HUMAN_PASSWORD: { spec: "password:24", write: "${NAME}Aa1!" } },
  },
};

export interface Change { kind: "generate" | "input"; name: string; spec?: string }

const b64url = (b: Buffer) => b.toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
const fromB64url = (s: string) => Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
const isJwt = (v: string) => /^eyJ[\w-]+\.ey[\w-]+\.[\w-]+$/.test(v);

/** The generator for a fixed value, keeping the shape the app expects. */
export function specFor(value: string): { spec: string; write: string } {
  const laravel = value.match(/^base64:([A-Za-z0-9+/]+=*)$/);
  if (laravel) return { spec: `base64:${Buffer.from(laravel[1], "base64").length || 32}`, write: "base64:${NAME}" };
  const n = value.length;
  if (/^[0-9a-f]+$/i.test(value) && n >= 16) return { spec: `hash:${n}`, write: "${NAME}" };
  // a Fernet-style key: 32 bytes, URL-safe base64
  if (n === 44 && /^[A-Za-z0-9_-]{43}=$/.test(value) && /[-_]/.test(value)) return { spec: "base64url:32", write: "${NAME}" };
  if (n >= 24 && /^[A-Za-z0-9+/]+={0,2}$/.test(value) && n % 4 === 0 && /[+/=]|[0-9]/.test(value) && /[a-z]/.test(value) && /[A-Z]/.test(value)) {
    return { spec: `base64:${(n / 4) * 3 - (value.match(/=*$/)![0].length)}`, write: "${NAME}" };
  }
  // keep the length when it is long enough to matter (some apps want exactly 16 or 32 characters)
  return { spec: `password:${n >= 16 ? Math.min(n, 128) : 32}`, write: "${NAME}" };
}

const urlCreds = (value: string, literal: string, write: string) =>
  value.replace(/(:\/\/[^:/@\s]*:)([^@\s]+)(@)/g, (m, a, pw, b) => (pw === literal ? a + write + b : m));

/**
 * Replace fixed secrets in the services' env tables and in shipped text files. Mutates `out`,
 * `files`, `generate` and `inputs`; returns what changed, for the report.
 */
export function replaceFixedSecrets(
  id: string,
  out: Record<string, any>,
  files: Record<string, string>,
  generate: Record<string, string>,
  inputs: Record<string, { description: string; required: boolean }>,
): Change[] {
  const ex = EXCEPTIONS[id] ?? {};
  const keep = ex.keep ?? {};
  const changes: Change[] = [];
  const byLiteral = new Map<string, { name: string; write: string }>(); // literal -> generated name
  const usedNames = new Set([...Object.keys(generate), ...Object.keys(inputs)]);

  const candidate = (k: string, v: string) =>
    SECRET_NAME.test(k) && !NOT_SECRET_NAME.test(k) && !(k in keep) && v.length >= 4 &&
    !v.includes("$") && !v.includes("{{") && !/\s/.test(v) && !NOT_A_SECRET.test(v);

  /** The generated name for a literal, created on first sight. */
  const nameFor = (key: string, literal: string) => {
    const seen = byLiteral.get(literal);
    if (seen) return seen;
    const fmt = ex.format?.[key];
    const { spec, write } = fmt ?? specFor(literal);
    // a name the template already generates means the same secret (one database password)
    let name = key.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
    if (!(name in generate) || generate[name] !== spec) {
      if (usedNames.has(name) && !(name in generate)) name = `${name}_GEN`;
      while (name in generate && generate[name] !== spec) name = `${name}_2`;
    }
    if (!(name in generate)) {
      generate[name] = spec;
      usedNames.add(name);
      changes.push({ kind: "generate", name, spec });
    }
    const r = { name, write: write.replace("NAME", name) };
    byLiteral.set(literal, r);
    return r;
  };

  const external = (key: string) => {
    const name = key.toUpperCase().replace(/[^A-Z0-9]+/g, "_");
    if (!(name in inputs) && !(name in generate)) {
      inputs[name] = { description: `Your own ${name}, if you use that service`, required: false };
      changes.push({ kind: "input", name });
    }
    return name;
  };

  const envs = Object.values(out).filter((o) => o.env) as { env: Record<string, string> }[];

  // 1. plain fixed secrets in env tables
  for (const o of envs) {
    for (const [k, v] of Object.entries(o.env)) {
      if (!candidate(k, v) || isJwt(v)) continue;
      if (EXTERNAL.test(k)) { o.env[k] = "${" + external(k) + ":-}"; continue; }
      o.env[k] = nameFor(k, v).write;
    }
  }
  // 2. the same secrets inside shipped text files (KEY=value, KEY: value, "key": "value")
  const lineRe = /^(\s*-?\s*(?:export\s+)?["']?)([A-Za-z_][A-Za-z0-9_.-]*)(["']?\s*[=:]\s*["']?)([^"'#\s,]+)(["']?\s*,?\s*(?:#.*)?)$/;
  for (const [path, text] of Object.entries(files)) {
    if (path === "crabploy.toml" || path === "vars.toml" || /\.(png|jpe?g|gif|ico|woff2?|ttf|zip|gz)$/i.test(path)) continue;
    const lines = text.split("\n");
    let touched = false;
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(lineRe);
      if (!m || !candidate(m[2], m[4]) || isJwt(m[4]) || EXTERNAL.test(m[2])) continue;
      lines[i] = m[1] + m[2] + m[3] + nameFor(m[2], m[4]).write + m[5];
      touched = true;
    }
    if (touched) files[path] = lines.join("\n");
  }
  // 3. demo tokens signed with one of the fixed secrets: signed again with the generated one
  const signers = [...byLiteral.entries()];
  const resign = (v: string): string | null => {
    if (!isJwt(v)) return null;
    const [h, p, s] = v.split(".");
    for (const [literal, { name }] of signers) {
      if (b64url(createHmac("sha256", literal).update(`${h}.${p}`).digest()) !== s) continue;
      const claims = JSON.parse(fromB64url(p).toString("utf8"));
      delete claims.iat;
      delete claims.exp;
      const tname = `${String(claims.role ?? "token").toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_JWT`;
      const spec = `jwt:${name}:${JSON.stringify(claims)}`;
      if (!(tname in generate)) { generate[tname] = spec; changes.push({ kind: "generate", name: tname, spec }); }
      return "${" + tname + "}";
    }
    return null;
  };
  for (const o of envs) for (const [k, v] of Object.entries(o.env)) { const r = resign(v); if (r) o.env[k] = r; }
  for (const [path, text] of Object.entries(files)) {
    if (path === "crabploy.toml" || path === "vars.toml") continue;
    const next = text.replace(/eyJ[\w-]+\.ey[\w-]+\.[\w-]+/g, (t) => resign(t) ?? t);
    if (next !== text) files[path] = next;
  }
  // 4. connection strings that embed a replaced password: postgres://user:<password>@db/...
  for (const [literal, { write }] of byLiteral) {
    for (const o of envs) for (const [k, v] of Object.entries(o.env)) o.env[k] = urlCreds(v, literal, write);
    for (const [path, text] of Object.entries(files)) {
      if (path === "crabploy.toml" || path === "vars.toml") continue;
      files[path] = urlCreds(text, literal, write);
    }
  }
  return changes;
}

/** Fixed secrets still left in a template's text (for validation): `KEY = value` pairs. */
export function findFixedSecrets(text: string, keep: Record<string, string> = {}): string[] {
  const found: string[] = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^\s*-?\s*(?:export\s+)?["']?([A-Za-z_][A-Za-z0-9_.-]*)["']?\s*[=:]\s*["']?([^"'#\s,]+)["']?\s*,?\s*(?:#.*)?$/);
    if (!m) continue;
    const [, k, v] = m;
    if (k in keep) continue;
    if (isJwt(v) || (SECRET_NAME.test(k) && !NOT_SECRET_NAME.test(k) && v.length >= 4 && !v.includes("$") && !v.includes("{{") && !NOT_A_SECRET.test(v))) found.push(k);
  }
  return found;
}
