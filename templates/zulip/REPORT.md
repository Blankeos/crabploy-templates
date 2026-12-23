# zulip

Status: **manual**

- [note] `zulip` ulimits: ulimits dropped
- [note] `zulip` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] unsupported-secrets: top-level compose secrets are not supported
- [note] `database` inferred-depends-on: no depends_on in the source; memcached, rabbitmq, redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
