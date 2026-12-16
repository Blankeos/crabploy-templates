import { randomBytes, randomUUID } from "node:crypto";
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
  if (kind === "hash") return randomBytes(Math.ceil(n / 2)).toString("hex").slice(0, n);
  if (kind === "uuid") return randomUUID();
  throw new Error(`unknown generator "${spec}"`);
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
  for (const [k, spec] of Object.entries<string>(vars.generate ?? {})) lines.push(`${k}=${q(provided[k] ?? gen(spec))}`);
  for (const [k, def] of Object.entries<any>(vars.inputs ?? {})) {
    if (k in (vars.generate ?? {})) continue;
    if (provided[k] !== undefined) lines.push(`${k}=${q(provided[k])}`);
    else if (def.required) throw new Error(`input ${k} is required (${def.description})`);
  }
  return lines.join("\n") + "\n";
}
