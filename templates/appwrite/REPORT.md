# appwrite

Status: **manual**

- [note] `appwrite-console` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `appwrite-realtime` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `appwrite-mqtt` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `appwrite-mqtt` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `clickhouse` ulimits: ulimits dropped
- [manual] `openruntimes-executor` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [partial] `openruntimes-executor` host-path-to-volume: host path /tmp is replaced by the named volume tmp; Crabploy does not mount host paths, so the data starts empty
- [manual] `orchestrator` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `mongodb` ulimits: ulimits dropped
- [partial] unset-vars: 4 variables have no value in template.toml and become optional inputs: _APP_REALTIME_TAIL_RATE, _APP_MQTT_WS_PORT, _APP_QUEUE_NAME, _APP_REGION
- [note] `appwrite-console` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `appwrite-browser` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `appwrite-autogravity` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `appwrite-exiftool` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `appwrite-geo` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `openruntimes-executor` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first
- [note] `orchestrator` inferred-depends-on: no depends_on in the source; clickhouse, postgresql, redis, mariadb, mongodb added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
