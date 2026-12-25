import { describe, expect, test } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { buildIndex, commitsOf, deployedSlugs, shortDescription } from "../src/index";

function repo(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "tpl-index-"));
  for (const [rel, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), text);
  }
  return dir;
}

const template = (slug: string, o: { status?: string; meta?: object; vars?: string } = {}) => ({
  [`templates/${slug}/crabploy.toml`]: `name = "${slug}"\nimage = "x:1"\n`,
  [`templates/${slug}/vars.toml`]: o.vars ?? "",
  [`templates/${slug}/meta.json`]: JSON.stringify({ id: slug, source: {}, ...o.meta }),
  [`templates/${slug}/REPORT.md`]: `# ${slug}\n\nStatus: **${o.status ?? "ok"}**\n`,
});

describe("index", () => {
  test("lists what was deployed first, with a category from the tags and the files' hashes", () => {
    const dir = repo({
      ...template("aaa", { status: "manual" }),
      ...template("bbb", { meta: { name: "Bee", tags: ["self-hosted", "llm"], description: "Bee helps you write long texts." } }),
      ...template("zzz", { vars: '[inputs.DOMAIN]\ndescription = "Host"\nrequired = true\n[inputs.KEY]\n[generate]\nS = "uuid"\n' }),
      "templates/zzz/files/conf/a.yml": "a: 1\n",
    });
    const files = buildIndex(join(dir, "templates"), "## Passed: 1\n\n| Template | Shape |\n|---|---|\n| zzz | one |\n", (s) => `commit-of-${s}`);
    expect(JSON.parse(files["index.json"]).templates).toEqual([
      { slug: "zzz", name: "zzz", description: "", category: "Other", status: "deployed" },
      { slug: "bbb", name: "Bee", description: "Bee helps you write long texts.", category: "AI", status: "validated" },
      { slug: "aaa", name: "aaa", description: "", category: "Other", status: "review" },
    ]);
    const zzz = JSON.parse(files["templates/zzz.json"]);
    expect(zzz.commit).toBe("commit-of-zzz");
    expect(zzz.inputs).toEqual([
      { name: "DOMAIN", description: "Host", required: true },
      { name: "KEY", description: "", required: false },
    ]);
    expect(zzz.files.map((f: any) => f.path)).toEqual(["REPORT.md", "crabploy.toml", "files/conf/a.yml", "meta.json", "vars.toml"]);
    expect(zzz.files[2]).toEqual({ path: "files/conf/a.yml", size: 5, sha256: createHash("sha256").update("a: 1\n").digest("hex") });
  });

  test("a deploy counts only when it answered", () => {
    const md =
      "## Passed: 1\n| Template | S | H |\n| one | x | 200 |\n\n## Did not pass: 1\n| two | x | 502 |\n\n" +
      "## Re-run (a)\n| three | x | 302 |\n| four | x | 502 |\n\n## Hand-written templates\n| five | passed: ok |\n| six | failed |\n";
    const got = deployedSlugs(md);
    expect(["one", "two", "three", "four", "five", "six"].filter((s) => got.has(s))).toEqual(["one", "three", "five"]);
  });

  test("descriptions lose the upstream's sales sentence and stay short", () => {
    expect(shortDescription("Self-host X on Dokploy in minutes. X is a small tool for writing notes.")).toBe("X is a small tool for writing notes.");
    expect(shortDescription("Run X on Dokploy.")).toBe("Run X.");
    expect(shortDescription("word ".repeat(40)).length).toBeLessThanOrEqual(90);
  });

  test("each template points at the commit that last changed it, and uncommitted changes are refused", () => {
    const dir = repo({ ...template("aaa"), ...template("bbb") });
    const git = (...a: string[]) => {
      const r = Bun.spawnSync(["git", "-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "core.hooksPath=/dev/null", ...a]);
      if (!r.success) throw new Error(r.stderr.toString());
      return r.stdout.toString().trim();
    };
    git("init", "-q");
    git("add", ".");
    git("commit", "-qm", "one");
    const first = git("rev-parse", "HEAD");
    writeFileSync(join(dir, "templates/bbb/vars.toml"), "[generate]\n");
    expect(() => commitsOf(dir)).toThrow("commit the changes");
    git("commit", "-qam", "two");
    const of = commitsOf(dir);
    expect(of("aaa")).toBe(first);
    expect(of("bbb")).toBe(git("rev-parse", "HEAD"));
  });
});
