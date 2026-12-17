# ethora-core

Status: **manual**

- [manual] `config` env_file: env_file [object Object] is not provided by the template
- [note] `centrifugo` ulimits: ulimits dropped
- [note] `xmpp` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `xmpp` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `api` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `config` inferred-depends-on: no depends_on in the source; mongo, mongo-init, redis added so the database starts first
- [note] `minio` inferred-depends-on: no depends_on in the source; mongo, mongo-init, mysql, redis added so the database starts first
- [note] `verify` inferred-depends-on: no depends_on in the source; mongo, mongo-init, mysql, redis added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
