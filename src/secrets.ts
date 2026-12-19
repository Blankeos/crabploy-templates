import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { parse as parseToml } from "smol-toml";

/** Generate one secret from a spec such as "password:32", "base64:64", "hash:32" or "uuid". */
export function genSecret(spec: string): string {
  const [kind, arg] = spec.split(":");
  const n = Number(arg) || 32;
  if (kind === "password") {
    const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    return Array.from(randomBytes(n), (b) => chars[b % chars.length]).join("");
  }
  if (kind === "base64") return randomBytes(n).toString("base64");
  if (kind === "base64url") return randomBytes(n).toString("base64").replace(/\+/g, "-").replace(/\//g, "_");
  if (kind === "hash") return randomBytes(Math.ceil(n / 2)).toString("hex").slice(0, n);
  if (kind === "uuid") return randomUUID();
  throw new Error(`unknown generator "${spec}"`);
}

/** `jwt:SECRET:{payload}`: an HS256 token signed with SECRET; `iat` now, `exp` ten years later. */
export function signJwt(secret: string, payload: string, now = Math.floor(Date.now() / 1000)): string {
  const claims = { iat: now, exp: now + 10 * 365 * 24 * 3600, ...JSON.parse(payload) };
  const sorted = Object.fromEntries(Object.entries(claims).sort(([a], [b]) => (a < b ? -1 : 1)));
  const enc = (s: string) => Buffer.from(s).toString("base64url");
  const signing = `${enc('{"alg":"HS256","typ":"JWT"}')}.${enc(JSON.stringify(sorted))}`;
  return `${signing}.${createHmac("sha256", secret).update(signing).digest("base64url")}`;
}

const q = (v: string) => `'${v.replace(/'/g, `'\\''`)}'`;

/**
 * Build the contents of a `.env` file from a template's vars.toml. The values are meant to be
 * loaded by the deploy environment (for example `varlock run -- crabploy deploy`).
 */
export function buildEnv(
  varsToml: string,
  provided: Record<string, string>,
  gen: (spec: string) => string = genSecret,
): string {
  const vars: any = parseToml(varsToml);
  const lines: string[] = [];
  const values: Record<string, string> = {};
  const entries = Object.entries<string>(vars.generate ?? {});
  for (const [k, spec] of entries) if (!spec.startsWith("jwt:")) values[k] = provided[k] ?? gen(spec);
  for (const [k, spec] of entries) {
    if (!spec.startsWith("jwt:")) continue;
    const [, secret, ...payload] = spec.split(":");
    values[k] = provided[k] ?? signJwt(values[secret] ?? provided[secret], payload.join(":"));
  }
  for (const [k] of entries) lines.push(`${k}=${q(values[k])}`);
  for (const [k, def] of Object.entries<any>(vars.inputs ?? {})) {
    if (k in (vars.generate ?? {})) continue;
    if (provided[k] !== undefined) lines.push(`${k}=${q(provided[k])}`);
    else if (def.required) throw new Error(`input ${k} is required (${def.description})`);
  }
  return lines.join("\n") + "\n";
}
