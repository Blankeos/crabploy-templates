# noray-go

A connection orchestrator and UDP relay for online multiplayer games, as a 6 MB static binary. It is a Go port of
[Noray](https://github.com/foxssake/noray) made for Godot and Netfox style netplay: players register over TCP, a UDP
registrar learns their public address, and when two players cannot reach each other directly, each gets a UDP port on the
server that relays their traffic.

This template is **written by hand**. It is not converted from a Dokploy template.

```sh
git clone https://github.com/Blankeos/crabploy-templates
cd crabploy-templates/templates/noray-go

crabploy env init            # nothing is required; writes an empty .env
crabploy deploy --dry-run    # check the file, sends nothing
crabploy deploy
crabploy status              # noray-go  healthy  -  ghcr.io/blankeos/noray-go:latest
                             #   ports 8890, 8809/udp, 49152-49351/udp
```

## ⚠️ The image is not published yet

The template names `ghcr.io/blankeos/noray-go`. As of 2026-12-17 the noray-go repository has no workflow that publishes an
image and no release, and the image could not be pulled anonymously. Until it is published, build and push it yourself
and put the name you pushed in `image`:

```sh
git clone https://github.com/Blankeos/noray-go && cd noray-go
docker build -t ghcr.io/<you>/noray-go:v1 .
docker push ghcr.io/<you>/noray-go:v1        # a private registry works too: set CRABPLOY_REGISTRY_USER and _PASSWORD
```

Crabploy deploys images; it does not build them.

## 🔌 Ports

| Port | What | Published as |
|---|---|---|
| TCP 8890 | Players register and ask for connections. Crabploy checks it before calling the deploy healthy. | `8890` |
| UDP 8809 | The address registrar. | `8809/udp` |
| UDP 49152-49351 | One relay port per relayed connection (200 by default). | `${RELAY_PORTS}/udp` |

The metrics port (8891) is not published. Other apps on the server can reach it at `noray-go:8891`.

## 🧱 Read this before you deploy

- **Open the ports in your cloud firewall** (TCP 8890, UDP 8809, the relay range). Crabploy does not touch the firewall, and
  Docker publishes them past `ufw`.
- **Keep the relay range small.** Docker starts one helper process per published port. A container with 2049 UDP ports took
  about 23 s to start and 29 s to stop in a test, against 1.4 s and 0.6 s for 201 ports. Each relayed connection uses one
  port, so 200 means 200 relayed connections at the same time. Set `RELAY_PORTS` in `.env` (for example `49152-49651`) to
  change it; the same variable sets the published range and the one noray-go listens on. More is possible if Docker runs with
  `"userland-proxy": false`.
- **An update is not zero-downtime.** A port has one owner, so the old version stops before the new one starts. About one
  second for this service in a test. Players connected during the update are disconnected. A version that fails its check is
  removed and the old one starts again.
- **Crabploy does not proxy these ports.** Traffic goes straight to the container: no HTTPS, no logs, no rate limits.
- **Preview deployments run without the ports**, because the real service owns them.

More in the Crabploy guide to [game servers and other published ports](https://crabploy-docs.carloantonioct.workers.dev/game-servers).

## Inputs

All optional (see `vars.toml`): `RELAY_PORTS`, `ENABLE_WORDS_OID`, `RELAY_WAIT_FOR_PEER`, `LOG_LEVEL`. noray-go has no secrets
and needs no domain. Other settings (traffic limits, id lengths, timeouts) are `NORAY_*` environment variables, listed in the
[noray-go README](https://github.com/Blankeos/noray-go#%EF%B8%8F-configuration); add them under `[env]`.

## Licence

noray-go is MIT licensed. Noray, which it ports, is MIT licensed too.
