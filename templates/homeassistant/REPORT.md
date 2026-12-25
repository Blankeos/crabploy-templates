# homeassistant

Status: **partial**

- [partial] `homeassistant` host-path-to-volume: host path /opt/homeassistant is replaced by the named volume opt-homeassistant; Crabploy does not mount host paths, so the data starts empty
- [partial] `homeassistant` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [partial] `homeassistant` host-path-to-volume: host path /run/dbus is replaced by the named volume run-dbus; Crabploy does not mount host paths, so the data starts empty
- [note] `homeassistant` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `homeassistant` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
