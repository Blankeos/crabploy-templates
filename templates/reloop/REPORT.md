# reloop

Status: **partial**

- [note] `proxy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `links` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] `smtp` host-ports: published host ports (465:465, 587:587) are not exposed; add a domain route or reach the service on the app network
- [partial] `inbound` host-ports: published host ports (25:25) are not exposed; add a domain route or reach the service on the app network
- [note] `proxy` inferred-depends-on: no depends_on in the source; postgres, redis, nats added so the database starts first
- [note] `links` inferred-depends-on: no depends_on in the source; postgres, redis, nats added so the database starts first
- [note] `dashboard` inferred-depends-on: no depends_on in the source; postgres, redis, nats added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
