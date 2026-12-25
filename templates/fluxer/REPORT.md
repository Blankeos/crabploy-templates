# fluxer

Status: **manual**

- [note] `caddy` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] unsupported-configs: top-level compose configs are not supported
- [note] `meilisearch` inferred-depends-on: no depends_on in the source; postgres, valkey, nats added so the database starts first
- [note] `seaweedfs` inferred-depends-on: no depends_on in the source; postgres, valkey, nats added so the database starts first
- [note] `livekit` inferred-depends-on: no depends_on in the source; postgres, valkey, nats added so the database starts first
- [note] `static-proxy` inferred-depends-on: no depends_on in the source; postgres, valkey, nats added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
