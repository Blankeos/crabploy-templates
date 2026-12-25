# frappe-lending

Status: **partial**

- [note] `backend` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `queue-default` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `queue-long` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `queue-short` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `scheduler` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `websocket` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [partial] unset-vars: 1 variables have no value in template.toml and become optional inputs: NGINX_PID
- [note] `configurator` inferred-depends-on: no depends_on in the source; db, redis-cache, redis-queue, redis-socketio added so the database starts first
- [note] `create-site` inferred-depends-on: no depends_on in the source; db, redis-cache, redis-queue, redis-socketio added so the database starts first
- [note] `migration` inferred-depends-on: no depends_on in the source; db, redis-cache, redis-queue, redis-socketio added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
