# teable

Status: **partial**

- [note] random-port: variable public_db_port (randomPort) is replaced by a fixed port 8080; Crabploy does not publish host ports
- [note] `teable` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 7 variables have no value in template.toml and become optional inputs: BACKEND_MAIL_HOST, BACKEND_MAIL_PORT, BACKEND_MAIL_SECURE, BACKEND_MAIL_SENDER, BACKEND_MAIL_SENDER_NAME, BACKEND_MAIL_AUTH_USER, BACKEND_MAIL_AUTH_PASS

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
