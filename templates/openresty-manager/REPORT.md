# openresty-manager

Status: **partial**

- [partial] `openresty-manager` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [partial] `openresty-manager` host-path-to-volume: host path /etc/resolv.conf is replaced by the named volume etc-resolv-conf; Crabploy does not mount host paths, so the data starts empty
- [note] `openresty-manager` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
