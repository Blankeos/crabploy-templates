// The template index: what `crabploy template` and the docs gallery read, so nobody clones this
// repository to use one folder. Generated from the templates, never edited; CI publishes it to the
// `index` branch.
//
//   index.json              every template: slug, name, description, category, status
//   templates/<slug>.json   one template: the same, its inputs, and each file with its hash at a commit
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { parse as parseToml } from "smol-toml";

/** Raise it only for a change an older `crabploy` cannot read: it then asks for an upgrade. */
export const INDEX_VERSION = 1;

/**
 * deployed: deployed for real and answered (DEPLOY-RESULTS.md). review: the converter left something
 * for a person (REPORT.md). validated: passes `crabploy deploy --dry-run`, not deployed.
 */
export type Status = "deployed" | "validated" | "review";
export type Entry = { slug: string; name: string; description: string; category: string; status: Status; handWritten?: true };
export type Detail = { version: number } & Entry & {
  commit: string;
  inputs: { name: string; description: string; required: boolean }[];
  files: { path: string; size: number; sha256: string }[];
};

/** Categories for well-known apps whose tags give none or a poor one. */
const SLUG_CATEGORY: Record<string, string> = { vaultwarden: "Security", jellyfin: "Media", excalidraw: "Productivity" };

/** Category -> tags. The first tag of a template that appears here decides. */
const CATEGORY_TAGS: Record<string, string[]> = {
  AI: ["ai", "llm", "mcp", "agents"],
  Monitoring: ["monitoring", "observability", "dashboard"],
  Analytics: ["analytics", "marketing"],
  Automation: ["automation", "workflow"],
  Media: ["media", "streaming", "video"],
  Security: ["security", "privacy", "authentication"],
  Database: ["database", "postgres", "postgresql"],
  Storage: ["storage", "file-sharing", "backup", "sync", "s3"],
  Business: ["finance", "business", "crm"],
  Messaging: ["email", "messaging", "chat", "communication"],
  CMS: ["cms"],
  "Dev tools": ["developer-tools", "development", "devops", "api", "docker"],
  Productivity: ["productivity", "notes", "documentation", "knowledge-base", "bookmarks", "project-management", "collaboration"],
  Networking: ["networking", "proxy"],
};
const CATEGORY_OF = new Map(Object.entries(CATEGORY_TAGS).flatMap(([c, tags]) => tags.map((t) => [t, c] as const)));

/** One plain sentence of at most 90 characters, without the upstream's "on Dokploy" wording. */
export function shortDescription(text = ""): string {
  const ascii = text.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[^\x20-\x7E]/g, " ");
  const sentences = ascii.replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s/);
  const plain = sentences.find((s) => !/dokploy/i.test(s) && s.length > 20);
  const first = plain ?? sentences[0].replace(/\s+(on|with|via)\s+Dokploy/gi, "");
  const one = first.replace(/\s*\(.*?\)\s*/g, " ").trim();
  return one.length > 90 ? `${one.slice(0, 87).replace(/\s+\S*$/, "")}…` : one;
}

/** The slugs DEPLOY-RESULTS.md records as deployed: a "passed" row, or a re-run that answered below 500. */
export function deployedSlugs(results: string): Set<string> {
  const section = (title: string) => results.split(new RegExp(`^## ${title}`, "m"))[1]?.split(/^## /m)[0] ?? "";
  const slug = "([a-z0-9][a-z0-9._-]*)";
  const out = new Set<string>();
  for (const m of section("Passed").matchAll(new RegExp(`^\\| ${slug} \\|`, "gm"))) out.add(m[1]);
  for (const m of section("Re-run").matchAll(new RegExp(`^\\| ${slug} \\|[^|]*\\|\\s*(\\d{3})\\s*\\|`, "gm"))) {
    if (Number(m[2]) < 500) out.add(m[1]);
  }
  for (const m of section("Hand-written templates").matchAll(new RegExp(`^\\| ${slug} \\| passed\\b`, "gm"))) out.add(m[1]);
  return out;
}

function detail(templatesDir: string, slug: string, commit: string, deployed: Set<string>): Detail {
  const dir = join(templatesDir, slug);
  const text = (f: string) => readFileSync(join(dir, f), "utf8");
  const meta = JSON.parse(text("meta.json"));
  const manual = /Status: \*\*manual\*\*/.test(text("REPORT.md"));
  const tag = (meta.tags ?? []).find((t: string) => CATEGORY_OF.has(t));
  const handWritten = meta.source?.handWritten === true;
  const inputs = (parseToml(text("vars.toml")) as any).inputs ?? {};
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => relative(dir, join(e.parentPath, e.name)).split(sep).join("/"))
    .sort();
  return {
    version: INDEX_VERSION,
    slug,
    name: meta.name ?? slug,
    description: handWritten ? (meta.description ?? "") : shortDescription(meta.description),
    category: meta.category ?? SLUG_CATEGORY[slug] ?? CATEGORY_OF.get(tag) ?? "Other",
    status: deployed.has(slug) ? "deployed" : manual ? "review" : "validated",
    ...(handWritten ? { handWritten } : {}),
    commit,
    inputs: Object.entries<any>(inputs).map(([name, d]) => ({
      name,
      description: d.description ?? "",
      required: d.required === true,
    })),
    files: files.map((path) => {
      const bytes = readFileSync(join(dir, path));
      return { path, size: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") };
    }),
  };
}

const RANK: Record<Status, number> = { deployed: 0, validated: 1, review: 2 };

/** Every file of the index, by path. `commitOf` gives the commit a template's files are read at. */
export function buildIndex(templatesDir: string, deployResults: string, commitOf: (slug: string) => string): Record<string, string> {
  const deployed = deployedSlugs(deployResults);
  const slugs = readdirSync(templatesDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
  const details = slugs.map((s) => detail(templatesDir, s, commitOf(s), deployed));
  // what has been run for real comes first, everywhere the index is shown
  details.sort((a, b) => RANK[a.status] - RANK[b.status] || a.name.localeCompare(b.name, "en", { sensitivity: "base" }) || (a.slug < b.slug ? -1 : 1));
  const entries = details.map(({ version, commit, inputs, files, ...entry }) => JSON.stringify(entry));
  return {
    "index.json": `{"version":${INDEX_VERSION},"templates":[\n${entries.join(",\n")}\n]}\n`,
    ...Object.fromEntries(details.map((d) => [`templates/${d.slug}.json`, JSON.stringify(d, null, 1) + "\n"])),
  };
}

/**
 * The commit that last changed each template, so an entry only changes when its template does.
 * A folder that is not exactly what that commit holds (or is not committed) is an error: the
 * hashes would not match what people download.
 */
export function commitsOf(repo: string): (slug: string) => string {
  const git = (...args: string[]) => {
    const r = Bun.spawnSync(["git", "-C", repo, ...args]);
    if (!r.success) throw new Error(`git ${args[0]}: ${r.stderr.toString().trim()}`);
    return r.stdout.toString();
  };
  if (git("status", "--porcelain", "--", "templates").trim()) throw new Error("commit the changes under templates/ first");
  if (git("rev-parse", "--is-shallow-repository").trim() === "true") throw new Error("needs the full git history (fetch-depth: 0)");
  const last = new Map<string, string>();
  let commit = "";
  for (const line of git("log", "--format=@%H", "--name-only", "-m", "--first-parent", "--", "templates").split("\n")) {
    if (line.startsWith("@")) commit = line.slice(1);
    const slug = line.match(/^templates\/([^/]+)\//)?.[1];
    if (slug && !last.has(slug)) last.set(slug, commit);
  }
  return (slug) => {
    const c = last.get(slug);
    if (!c) throw new Error(`templates/${slug} has no commit`);
    return c;
  };
}
