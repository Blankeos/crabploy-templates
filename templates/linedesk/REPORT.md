# linedesk

Status: **manual**

- [note] `proxy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] `livekit` host-ports: published host ports (7881:7881, 7882:7882/udp, 5060:5060/tcp, 10000-10100:10000-10100/udp) are not exposed; add a domain route or reach the service on the app network
- [manual] `livekit-sip` unsupported-network_mode: custom network_mode is not supported
- [note] `web` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
