import assert from "node:assert/strict"
import { readFile, unlink, writeFile } from "node:fs/promises"

// Vite embeds both public build arguments in the browser application.
const host = process.env.VITE_KEYGEN_HOST ?? ""
const labels = host.split(".")
const dnsLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/
assert(
  host.length <= 253 && labels.length >= 2 && labels.every(label => dnsLabel.test(label)) &&
    /^[a-z]/.test(labels.at(-1)) && !["api.keygen.sh", "api.keygen.dev"].includes(host),
  "VITE_KEYGEN_HOST must be the lowercase DNS name of your self-hosted API",
)
assert.match(
  process.env.VITE_KEYGEN_ACCOUNT_ID ?? "",
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/,
  "VITE_KEYGEN_ACCOUNT_ID must be a lowercase UUID",
)

// Remove the hosted font and serve the upstream theme bootstrap as a local script.
// The production CSP permits scripts only from this origin.
const html = await readFile("dist/index.html", "utf8")
const font = /<link\s+rel="stylesheet"\s+href="https:\/\/assets\.keygen\.sh\/fonts\/owners\/keygen\.css"\s*\/?>/
const theme = /<script>([\s\S]*?)<\/script>/
const bootstrap = html.match(theme)
assert.match(html, font, "Review the upstream font declaration before updating the packaging")
assert(bootstrap?.[1].includes("keygen.theme"), "Review the upstream theme bootstrap")
const notice = "<!-- Packaged for self-hosting: hosted font removed and theme bootstrap served locally. -->"
await writeFile("dist/index.html", html.replace(font, notice).replace(theme, '<script src="/portal-theme.js"></script>'))
await writeFile("dist/portal-theme.js", bootstrap[1])
// Cloudflare Pages headers are irrelevant to this Nginx deployment.
await unlink("dist/_headers")

const nginx = await readFile(new URL("nginx.conf", import.meta.url), "utf8")
await writeFile("portal-nginx.conf", nginx.replace("__API_HOST__", host))
