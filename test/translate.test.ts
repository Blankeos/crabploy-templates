import { describe, expect, test } from "bun:test";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createHmac } from "node:crypto";
import { parse as parseToml } from "smol-toml";
import { translate, shlex } from "../src/translate";
import { validateTemplate } from "../src/validate";
import { buildEnv } from "../src/secrets";

// A one-service template uses the shorthand (the service fields at the top level); tests read both
// forms as `services.<name>`.
const cfgOf = (r: ReturnType<typeof translate>) => {
  const c = parseToml(r.files["crabploy.toml"]) as any;
  if (c.services === undefined && typeof c.image === "string") {
    const { name, ...svc } = c;
    return { name, services: { [r.services[0]]: svc } };
  }
  return c;
};
const varsOf = (r: ReturnType<typeof translate>) => parseToml(r.files["vars.toml"]) as any;

function materialize(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "ct-test-"));
  for (const [rel, content] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, rel)), { recursive: true });
    writeFileSync(join(dir, rel), content);
  }
  return dir;
}

describe("translate", () => {
  test("single container with a published container port becomes a routed service", () => {
    const r = translate({
      id: "adminer",
      compose: `services:\n  adminer:\n    image: adminer:4.8.1\n    ports:\n      - 8080\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "adminer"\nport = 8080\nhost = "\${main_domain}"\n`,
    });
    const s = cfgOf(r).services.adminer;
    expect(s.image).toBe("adminer:4.8.1");
    expect(s.domain).toBe("${DOMAIN}");
    expect(s.port).toBe(8080);
    expect(r.status).toBe("ok");
  });

  test("generated secrets become deploy variables and keep service hostnames unchanged", () => {
    const r = translate({
      id: "app",
      compose: `services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: \${DB_PASSWORD}\n    volumes:\n      - data:/var/lib/postgresql/data\n  web:\n    image: example/web:1\n    depends_on:\n      - db\n    environment:\n      DATABASE_URL: postgres://u:\${DB_PASSWORD}@db:5432/app\nvolumes:\n  data: {}\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\ndb_password = "\${password:24}"\n[config]\nenv = ["DB_PASSWORD=\${db_password}"]\n[[config.domains]]\nserviceName = "web"\nport = 3000\nhost = "\${main_domain}"\n`,
    });
    const c = cfgOf(r);
    expect(c.services.db.kind).toBe("database");
    expect(c.services.db.env.POSTGRES_PASSWORD).toBe("${DB_PASSWORD}");
    expect(c.services.web.env.DATABASE_URL).toBe("postgres://u:${DB_PASSWORD}@db:5432/app");
    expect(c.services.web.depends_on).toEqual(["db"]);
    expect(varsOf(r).generate.DB_PASSWORD).toBe("password:24");
  });

  test("path routing is kept as routes with their own ports", () => {
    const r = translate({
      id: "split",
      compose: `services:\n  api:\n    image: example/api:1\n  ui:\n    image: example/ui:1\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "api"\nport = 3001\nhost = "\${main_domain}"\npath = "/api"\n[[config.domains]]\nserviceName = "ui"\nport = 3002\nhost = "\${main_domain}"\n`,
    });
    const c = cfgOf(r);
    expect(c.services.api.routes).toEqual([{ host: "${DOMAIN}", path: "/api", port: 3001 }]);
    expect(c.services.ui.domain).toBe("${DOMAIN}");
    expect(c.services.ui.port).toBe(3002);
  });

  test("each template variable defined as a domain becomes its own input", () => {
    const r = translate({
      id: "two-hosts",
      compose: `services:\n  web:\n    image: example/web:1\n  server:\n    image: example/server:1\n`,
      templateToml: `[variables]\nfrontend_domain = "\${domain}"\nbackend_domain = "\${domain}"\n[[config.domains]]\nserviceName = "web"\nport = 3000\nhost = "\${frontend_domain}"\n[[config.domains]]\nserviceName = "server"\nport = 80\nhost = "\${backend_domain}"\n`,
    });
    const c = cfgOf(r);
    expect(c.services.web.domain).toBe("${DOMAIN}");
    expect(c.services.server.domain).toBe("${BACKEND_DOMAIN}");
    expect(varsOf(r).inputs.BACKEND_DOMAIN.required).toBe(true);
  });

  test("env_file .env is replaced by the template.toml env", () => {
    const r = translate({
      id: "envfile",
      compose: `services:\n  app:\n    image: example/app:1\n    env_file:\n      - .env\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\nsecret = "\${base64:32}"\n[config.env]\nBASE_URL = "http://\${main_domain}"\nSECRET_KEY = "\${secret}"\n[[config.domains]]\nserviceName = "app"\nport = 4000\nhost = "\${main_domain}"\n`,
    });
    const env = cfgOf(r).services.app.env;
    expect(env.BASE_URL).toBe("https://${DOMAIN}");
    expect(env.SECRET_KEY).toBe("${SECRET}");
    expect(r.warnings.some((w) => w.code === "env_file")).toBe(false);
  });

  test("mounted config files are shipped under files/ and referenced relatively", () => {
    const r = translate({
      id: "cfg",
      compose: `services:\n  app:\n    image: example/app:1\n    volumes:\n      - ../files/conf/app.xml:/etc/app/app.xml:ro\n`,
      templateToml: `[[config.mounts]]\nfilePath = "/conf/app.xml"\ncontent = "<a/>"\n`,
    });
    expect(cfgOf(r).services.app.volumes).toEqual(["./files/conf/app.xml:/etc/app/app.xml:ro"]);
    expect(r.files["files/conf/app.xml"]).toBe("<a/>");
  });

  test("compose $$ escapes are preserved and are not treated as variables", () => {
    const r = translate({
      id: "esc",
      compose: `services:\n  app:\n    image: example/app:1\n    command: sh -c "echo $$HOME"\n`,
    });
    expect(cfgOf(r).services.app.command).toEqual(["sh", "-c", "echo $$HOME"]);
    expect(varsOf(r).inputs.HOME).toBeUndefined();
  });

  test("unsupported features are reported as manual, never silently dropped", () => {
    const r = translate({
      id: "priv",
      compose: `services:\n  app:\n    image: example/app:1\n    privileged: true\n  b:\n    build: .\n`,
    });
    expect(r.status).toBe("manual");
    expect(r.warnings.map((w) => w.code)).toContain("unsupported-privileged");
    expect(r.warnings.map((w) => w.code)).toContain("build");
  });

  test("two services on the same host and path: first wins and the conflict is reported", () => {
    const r = translate({
      id: "dup",
      compose: `services:\n  a:\n    image: example/a:1\n  b:\n    image: example/b:1\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "a"\nport = 1\nhost = "\${main_domain}"\n[[config.domains]]\nserviceName = "b"\nport = 2\nhost = "\${main_domain}"\n`,
    });
    expect(cfgOf(r).services.b.domain).toBeUndefined();
    expect(r.warnings.map((w) => w.code)).toContain("route-conflict");
  });

  test("conversion is deterministic", () => {
    const input = {
      id: "det",
      compose: `services:\n  a:\n    image: example/a:1\n    environment:\n      X: \${P}\n`,
      templateToml: `[variables]\np = "\${password:16}"\n[config.env]\nP = "\${p}"\n`,
    };
    expect(translate(input).files).toEqual(translate(input).files);
  });

  test("shlex follows compose word splitting", () => {
    expect(shlex(`sh -c "a && b" 'c d'`)).toEqual(["sh", "-c", "a && b", "c d"]);
  });
});

describe("validate", () => {
  const good = () =>
    translate({
      id: "ok",
      compose: `services:\n  db:\n    image: postgres:16\n  web:\n    image: example/web:1\n    depends_on: [db]\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "web"\nport = 80\nhost = "\${main_domain}"\n`,
    });

  test("a converted template validates", () => {
    expect(validateTemplate(materialize(good().files)).filter((i) => i.level === "error")).toEqual([]);
  });

  test("reports undefined variables, missing files and cycles", () => {
    const files = { ...good().files };
    files["crabploy.toml"] = `name = "x"\n[services.a]\nimage = "i"\ndepends_on = ["b"]\nvolumes = ["./files/missing.conf:/etc/m.conf"]\n[services.a.env]\nK = "\${UNDEFINED}"\n[services.b]\nimage = "i"\ndepends_on = ["a"]\n`;
    const errors = validateTemplate(materialize(files)).filter((i) => i.level === "error").map((i) => i.message);
    expect(errors.some((m) => m.includes("UNDEFINED"))).toBe(true);
    expect(errors.some((m) => m.includes("not in the template"))).toBe(true);
    expect(errors.some((m) => m.includes("cycle"))).toBe(true);
  });

  test("rejects a public route on a database service and a domain without a port", () => {
    const files = { ...good().files };
    files["crabploy.toml"] = `name = "x"\n[services.a]\nimage = "i"\nkind = "database"\ndomain = "\${DOMAIN}"\nport = 5432\n[services.b]\nimage = "i"\ndomain = "\${DOMAIN}"\n`;
    const errors = validateTemplate(materialize(files)).filter((i) => i.level === "error").map((i) => i.message);
    expect(errors.some((m) => m.includes("never routed publicly"))).toBe(true);
    expect(errors.some((m) => m.includes("requires `port`"))).toBe(true);
  });
});

describe("gen-env", () => {
  test("generates secrets, uses provided inputs and requires required ones", () => {
    const vars = `[inputs.DOMAIN]\ndescription = "d"\nrequired = true\n[generate]\nS = "password:8"\n`;
    const env = buildEnv(vars, { DOMAIN: "a.example.com" }, () => "xyz");
    expect(env).toBe("S='xyz'\nDOMAIN='a.example.com'\n");
    expect(() => buildEnv(vars, {})).toThrow(/DOMAIN/);
  });

  test("a host path becomes a named volume and says so", () => {
    const r = translate({
      id: "media",
      compose: `services:\n  media:\n    image: media:1\n    ports:\n      - 80\n    volumes:\n      - /path/to/your/media:/media\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "media"\nport = 80\nhost = "\${main_domain}"\n`,
    });
    expect(cfgOf(r).services.media.volumes).toEqual(["path-to-your-media:/media"]);
    expect(r.warnings.some((w) => w.code === "host-path-to-volume")).toBe(true);
    expect(r.status).toBe("partial");
  });

  test("the Docker socket mount is dropped and needs a human", () => {
    const r = translate({
      id: "agent",
      compose: `services:\n  agent:\n    image: agent:1\n    ports:\n      - 80\n    volumes:\n      - /var/run/docker.sock:/var/run/docker.sock\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "agent"\nport = 80\nhost = "\${main_domain}"\n`,
    });
    expect(cfgOf(r).services.agent.volumes).toBeUndefined();
    expect(r.status).toBe("manual");
  });

  test("a template env named DOMAIN keeps its own value (a full URL), not the hostname input", () => {
    const r = translate({
      id: "vault",
      compose: `services:\n  vault:\n    image: vault:1\n    ports:\n      - 80\n    environment:\n      DOMAIN: \${DOMAIN}\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\n[[config.domains]]\nserviceName = "vault"\nport = 80\nhost = "\${main_domain}"\n[config.env]\nDOMAIN = "https://\${main_domain}"\n`,
    });
    expect(cfgOf(r).services.vault.env.DOMAIN).toBe("https://${DOMAIN}");
  });

  test("a domain variable that no route uses follows the primary hostname instead of becoming an input", () => {
    const r = translate({
      id: "origins",
      compose: `services:\n  app:\n    image: app:1\n    ports:\n      - 80\n    environment:\n      ORIGINS: \${origins}\n`,
      templateToml: `[variables]\nmain_domain = "\${domain}"\norigins = "\${domain}"\n[[config.domains]]\nserviceName = "app"\nport = 80\nhost = "\${main_domain}"\n`,
    });
    expect(Object.keys(varsOf(r).inputs)).toEqual(["DOMAIN"]);
  });
});

describe("translate: dry-run gaps", () => {
  const one = (compose: string, templateToml = "") => translate({ id: "app", compose, templateToml });

  test("an optional variable the template never defines gets an empty default", () => {
    const r = one(`services:\n  app:\n    image: app:1\n    environment:\n      SMTP_HOST: \${SMTP_HOST}\n`);
    expect(cfgOf(r).services.app.env.SMTP_HOST).toBe("${SMTP_HOST:-}");
    expect(varsOf(r).inputs.SMTP_HOST.required).toBe(false);
  });

  test("jwt:N is a random hex secret of N bytes", () => {
    const r = one(`services:\n  app:\n    image: app:1\n    environment:\n      KEY: \${key}\n`, `[variables]\nkey = "\${jwt:32}"\n`);
    expect(varsOf(r).generate.KEY).toBe("hash:64");
    expect(cfgOf(r).services.app.env.KEY).toBe("${KEY}");
  });

  test("a *_secret variable that signs a throwaway token becomes a random secret", () => {
    const r = one(`services:\n  app:\n    image: app:1\n    environment:\n      S: \${jwt_secret}\n`, `[variables]\njwt_secret = "\${jwt:db_password}"\n`);
    expect(varsOf(r).generate.JWT_SECRET).toBe("password:64");
  });

  test("references nested inside a default are resolved", () => {
    const r = one(
      `services:\n  app:\n    image: app:1\n    environment:\n      URL: \${ROOT_URL:-http://\${APP_HOST}:3000}\n`,
      `[variables]\nmain_domain = "\${domain}"\n[config]\n[config.env]\nAPP_HOST = "\${main_domain}"\n`,
    );
    expect(cfgOf(r).services.app.env.URL).toBe("${ROOT_URL:-http://${DOMAIN}:3000}");
  });

  test("a route host reached through an alias variable is its own hostname input", () => {
    const r = one(
      `services:\n  app:\n    image: app:1\n`,
      `[variables]\ndash = "\${domain}"\napi = "\${domain}"\napi_url = "\${api}"\ndash_url = "\${dash}"\n[[config.domains]]\nserviceName = "app"\nport = 1\nhost = "\${api_url}"\n[[config.domains]]\nserviceName = "app"\nport = 2\nhost = "\${dash_url}"\n`,
    );
    const hosts = (cfgOf(r).services.app.routes as any[]).map((x) => x.host).sort();
    expect(hosts).toEqual(["${API}", "${DOMAIN}"]);
  });

  test("a service behind a compose profile is left out, and nothing depends on it", () => {
    const r = one(`services:\n  app:\n    image: app:1\n    depends_on: [tool]\n  tool:\n    image: tool:1\n    profiles: [maintenance]\n`);
    expect(r.services).toEqual(["app"]);
    expect(cfgOf(r).services.app.depends_on).toBeUndefined();
  });

  test("folder volumes given as a variable default or as name/sub become named volumes", () => {
    const r = one(`services:\n  app:\n    image: app:1\n    volumes:\n      - \${DATA_DIR:-./metadata}:/data\n      - app/config:/config\n`);
    expect(cfgOf(r).services.app.volumes).toEqual(["metadata:/data", "app-config:/config"]);
  });
});

describe("translate: user", () => {
  test("a service's user is kept", () => {
    const r = translate({ id: "app", compose: `services:\n  app:\n    image: app:1\n    user: "0:0"\n` });
    expect(cfgOf(r).services.app.user).toBe("0:0");
  });
});

describe("translate: images", () => {
  test("a versioned bitnami image moves to bitnamilegacy", () => {
    const r = translate({ id: "app", compose: `services:\n  db:\n    image: docker.io/bitnami/mongodb:5.0\n` });
    expect(cfgOf(r).services.db.image).toBe("docker.io/bitnamilegacy/mongodb:5.0");
  });
});

describe("translate: slow starts", () => {
  test("a start_period of a minute or more becomes a longer health_timeout", () => {
    const r = translate({ id: "app", compose: `services:\n  app:\n    image: app:1\n    expose: [80]\n    healthcheck:\n      test: ["CMD", "true"]\n      start_period: 2m\n` });
    expect(cfgOf(r).services.app.health_timeout).toBe(180);
  });
  test("a short start_period keeps the server default", () => {
    const r = translate({ id: "app", compose: `services:\n  app:\n    image: app:1\n    expose: [80]\n    healthcheck:\n      test: ["CMD", "true"]\n      start_period: 30s\n` });
    expect(cfgOf(r).services.app.health_timeout).toBeUndefined();
  });
});

describe("translate: fixed sample secrets", () => {
  test("a fixed database password is generated per deploy, in the env and in connection URLs", () => {
    const r = translate({
      id: "shop",
      compose: `services:\n  db:\n    image: postgres:17\n    environment:\n      POSTGRES_USER: postgres\n      POSTGRES_PASSWORD: postgres\n  web:\n    image: shop:1\n    environment:\n      DATABASE_URL: postgresql://postgres:postgres@db:5432/postgres\n`,
    });
    const c = cfgOf(r);
    expect(c.services.db.env.POSTGRES_PASSWORD).toBe("${POSTGRES_PASSWORD}");
    expect(c.services.db.env.POSTGRES_USER).toBe("postgres");
    expect(c.services.web.env.DATABASE_URL).toBe("postgresql://postgres:${POSTGRES_PASSWORD}@db:5432/postgres");
    expect(varsOf(r).generate.POSTGRES_PASSWORD).toBe("password:32");
    expect(validateTemplate(materialize(r.files))).toEqual([]);
  });

  test("a key keeps the shape the app expects", () => {
    const r = translate({
      id: "keys",
      compose: `services:\n  app:\n    image: app:1\n    environment:\n      CREDS_KEY: f34be427ebb29de8d88c107a715460196d8e2f0c3a7b9e1d2c4f6a8b0c2e4f6a\n      APP_KEY: base64:ygtEUxD0fB3vUchihbUYqUzN57rfNi9ERfDEdjE0aQk=\n      LANGFLOW_SECRET_KEY: PP_G4Gwm1lOkyG8r8N0LrdlpWXZ7Tyq5CVyfBquuw-A=\n      DB_ENC_KEY: supabaserealtime\n`,
    });
    const g = varsOf(r).generate;
    expect(g.CREDS_KEY).toBe("hash:64");
    expect(cfgOf(r).services.app.env.APP_KEY).toBe("base64:${APP_KEY}");
    expect(g.APP_KEY).toBe("base64:32");
    expect(g.LANGFLOW_SECRET_KEY).toBe("base64url:32");
    expect(g.DB_ENC_KEY).toBe("password:16");
  });

  test("a credential for an outside service becomes an optional input, and settings stay", () => {
    const r = translate({
      id: "chat",
      compose: `services:\n  app:\n    image: chat:1\n    environment:\n      OPENAI_API_KEY: sk-xxxx\n      NEXTAUTH_SECRET: your_secure_key\n      S3_ACCESS_KEY: admin\n      PASSWORD_HASH_ROUNDS: "12"\n`,
    });
    const env = cfgOf(r).services.app.env;
    expect(env.OPENAI_API_KEY).toBe("${OPENAI_API_KEY:-}");
    expect(varsOf(r).inputs.OPENAI_API_KEY.required).toBe(false);
    expect(env.NEXTAUTH_SECRET).toBe("${NEXTAUTH_SECRET}");
    expect(env.S3_ACCESS_KEY).toBe("admin"); // an access key id is a user name
    expect(env.PASSWORD_HASH_ROUNDS).toBe("12");
  });

  test("a demo token signed with a fixed secret is signed again from the generated secret", () => {
    const secret = "your-super-secret-jwt-token-with-at-least-32-characters-long";
    const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
    const signing = `${enc({ alg: "HS256", typ: "JWT" })}.${enc({ role: "anon", iss: "demo", iat: 1, exp: 2 })}`;
    const token = `${signing}.${createHmac("sha256", secret).update(signing).digest("base64url")}`;
    const r = translate({
      id: "auth",
      compose: `services:\n  app:\n    image: auth:1\n    environment:\n      JWT_SECRET: ${secret}\n      ANON_KEY: ${token}\n`,
    });
    const g = varsOf(r).generate;
    expect(cfgOf(r).services.app.env.ANON_KEY).toBe("${ANON_JWT}");
    expect(g.ANON_JWT).toBe('jwt:JWT_SECRET:{"role":"anon","iss":"demo"}');
    // and the env builder signs it with the secret it wrote next to it
    const env = Object.fromEntries(buildEnv(r.files["vars.toml"], { DOMAIN: "auth.example.com" }).trim().split("\n").map((l) => l.split("=").map((x) => x.replace(/^'|'$/g, ""))));
    const [h, p, s] = env.ANON_JWT.split(".");
    expect(createHmac("sha256", env.JWT_SECRET).update(`${h}.${p}`).digest("base64url")).toBe(s);
  });

  test("Dokploy's signed-token helper becomes a jwt generator", () => {
    const r = translate({
      id: "supa",
      compose: `services:\n  app:\n    image: supa:1\n    environment:\n      ANON: \${anon_key}\n`,
      templateToml: `[variables]\njwt_secret = "\${password:32}"\nanon_payload = """{\n  "role": "anon",\n  "exp": \${timestamps:2030-01-01T00:00:00Z}\n}\n"""\nanon_key = "\${jwt:jwt_secret:anon_payload}"\n[config]\nenv = ["X=1"]\n`,
    });
    expect(varsOf(r).generate.ANON_KEY).toBe('jwt:JWT_SECRET:{"role":"anon"}');
    expect(r.warnings.some((w) => w.code === "unsupported-jwt")).toBe(false);
  });

  test("validation fails when a fixed secret ships", () => {
    const dir = materialize({
      "crabploy.toml": `name = "x"\nimage = "x:1"\n[env]\nPOSTGRES_PASSWORD = "postgres"\n`,
      "vars.toml": "",
    });
    expect(validateTemplate(dir).some((i) => i.message.includes("fixed secret values"))).toBe(true);
  });
});
