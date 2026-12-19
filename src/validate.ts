// Offline validator for the DRAFT native template format (see GAPS.md for the proposed schema).
// It stands in for a future `crabploy validate` command so conversions can be checked without a server.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { parse as parseToml } from "smol-toml";
import { refs, splitColon, strings } from "./refs";
import { EXCEPTIONS, findFixedSecrets } from "./fixed-secrets";

export interface Issue { level: "error" | "warning"; where: string; message: string }

const NAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
const SVC = /^[a-z0-9][a-z0-9_-]*$/;
const GEN = /^((password|base64|base64url|hash|uuid)(:\d+)?|jwt:[A-Z0-9_]+:\{.*\})$/;
const KINDS = new Set(["app", "database"]);

export function validateTemplate(dir: string): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, message: string) => issues.push({ level: "error", where, message });
  const wrn = (where: string, message: string) => issues.push({ level: "warning", where, message });

  const read = (f: string): any => {
    const p = join(dir, f);
    if (!existsSync(p)) { err(f, "file is missing"); return undefined; }
    try { return parseToml(readFileSync(p, "utf8")); } catch (e: any) { err(f, `invalid TOML: ${e.message}`); return undefined; }
  };
  const cfg = read("crabploy.toml");
  const vars = read("vars.toml");
  if (!cfg) return issues;

  if (typeof cfg.name !== "string" || !NAME.test(cfg.name)) err("crabploy.toml", "`name` must be lowercase letters, digits and dashes");
  // one-service shorthand: the service fields sit at the top level, next to `name`
  if (cfg.services === undefined && typeof cfg.image === "string") {
    const { name, ...svc } = cfg;
    cfg.services = { [name]: svc };
  }
  const services = cfg.services;
  if (!services || typeof services !== "object" || Object.keys(services).length === 0) {
    err("crabploy.toml", "at least one [services.<name>] table is required");
    return issues;
  }

  // vars.toml
  const defined = new Set<string>();
  if (vars) {
    for (const k of Object.keys(vars.inputs ?? {})) defined.add(k);
    for (const [k, spec] of Object.entries<any>(vars.generate ?? {})) {
      defined.add(k);
      if (typeof spec !== "string" || !GEN.test(spec)) err("vars.toml", `generate.${k}: unknown generator "${spec}" (use password|base64|base64url|hash|uuid with optional :length, or jwt:SECRET:{payload})`);
      else if (spec.startsWith("jwt:") && !(spec.split(":")[1] in (vars.generate ?? {}))) err("vars.toml", `generate.${k}: it is signed with ${spec.split(":")[1]}, which is not generated`);
    }
  }

  const names = new Set(Object.keys(services));
  const routeKeys = new Map<string, string>();
  for (const [svc, s] of Object.entries<any>(services)) {
    const w = `services.${svc}`;
    if (!SVC.test(svc)) err(w, "service names use lowercase letters, digits, dashes and underscores");
    if (typeof s.image !== "string" || !s.image) err(w, "`image` is required");
    if (s.kind !== undefined && !KINDS.has(s.kind)) err(w, "`kind` must be app or database");
    if (s.port !== undefined && !(Number.isInteger(s.port) && s.port > 0 && s.port < 65536)) err(w, "`port` must be 1-65535");
    if (s.domain !== undefined && s.port === undefined) err(w, "`domain` requires `port`");
    if (s.domain !== undefined && s.routes !== undefined) err(w, "use either `domain` or `routes`, not both");
    if (s.kind === "database" && (s.domain !== undefined || s.routes !== undefined)) err(w, "database services are never routed publicly");
    for (const key of ["command", "entrypoint", "depends_on"] as const) {
      if (s[key] !== undefined && !(Array.isArray(s[key]) && s[key].every((x: unknown) => typeof x === "string"))) err(w, `\`${key}\` must be an array of strings`);
    }
    for (const d of s.depends_on ?? []) if (!names.has(d)) err(w, `depends_on "${d}" is not a service in this template`);
    if (s.health !== undefined && !(s.health === "tcp" || (typeof s.health === "string" && s.health.startsWith("/")))) err(w, "`health` must be \"tcp\" or a path starting with /");
    if (s.env !== undefined && (typeof s.env !== "object" || Array.isArray(s.env) || Object.values(s.env).some((v) => typeof v !== "string"))) err(w, "`env` must be a table of strings");
    const routes: any[] = s.domain !== undefined ? [{ host: s.domain, path: "/", port: s.port }] : (s.routes ?? []);
    for (const r of routes) {
      if (typeof r.host !== "string" || !r.host) err(w, "each route needs a `host`");
      if (!(Number.isInteger(r.port))) err(w, `route ${r.host} needs an integer \`port\``);
      if (r.path !== undefined && !(typeof r.path === "string" && r.path.startsWith("/"))) err(w, "route `path` must start with /");
      const key = `${r.host}${r.path ?? "/"}`;
      if (routeKeys.has(key) && routeKeys.get(key) !== svc) err(w, `route ${key} is also claimed by service ${routeKeys.get(key)}`);
      routeKeys.set(key, svc);
    }
    for (const v of s.volumes ?? []) {
      if (typeof v !== "string") { err(w, "`volumes` entries must be strings"); continue; }
      const [src, dst, mode] = splitColon(v);
      if (!dst || !dst.startsWith("/")) err(w, `volume "${v}" needs an absolute container path`);
      if (mode !== undefined && mode !== "ro") err(w, `volume "${v}": unknown mode "${mode}"`);
      if (src.startsWith("./")) {
        const p = join(dir, src);
        if (!existsSync(p)) err(w, `volume "${v}" refers to a file that is not in the template`);
        else if (!(statSync(p).isFile() || readdirSync(p).length >= 0)) err(w, `volume "${v}" is not a file or directory`);
      } else if (src.startsWith("/")) wrn(w, `volume "${v}" is a host path; it must exist on the server`);
    }
    for (const str of strings(s)) {
      for (const [name, hasDefault] of refs(str)) {
        if (!hasDefault && !defined.has(name)) err(w, `\${${name}} is used but not defined in vars.toml`);
      }
    }
  }
  // dependency cycles
  const state = new Map<string, number>();
  const visit = (n: string, trail: string[]) => {
    if (state.get(n) === 2) return;
    if (state.get(n) === 1) { err("crabploy.toml", `depends_on cycle: ${[...trail, n].join(" -> ")}`); return; }
    state.set(n, 1);
    for (const d of services[n]?.depends_on ?? []) if (names.has(d)) visit(d, [...trail, n]);
    state.set(n, 2);
  };
  for (const n of names) visit(n, []);
  if (cfg.name && vars && !(vars.inputs && "DOMAIN" in vars.inputs) && JSON.stringify(cfg).includes("${DOMAIN}")) err("vars.toml", "DOMAIN is used but not declared in [inputs]");
  // every deploy gets its own secrets: no fixed sample value may ship
  const keep = (EXCEPTIONS[basename(dir)] ?? EXCEPTIONS[typeof cfg.name === "string" ? cfg.name : ""])?.keep ?? {};
  const shipped = (rel: string): string[] => {
    const p = join(dir, rel);
    if (!existsSync(p)) return [];
    if (statSync(p).isFile()) return [rel];
    return readdirSync(p).flatMap((f) => shipped(join(rel, f)));
  };
  for (const rel of ["crabploy.toml", ...shipped("files")]) {
    if (/\.(png|jpe?g|gif|ico|woff2?|ttf|zip|gz)$/i.test(rel)) continue;
    const fixed = findFixedSecrets(readFileSync(join(dir, rel), "utf8"), keep);
    if (fixed.length) err(rel, `fixed secret values ship with the template: ${fixed.join(", ")} (generate them in vars.toml)`);
  }
  return issues;
}
