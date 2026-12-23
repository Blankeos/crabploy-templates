# immich

Status: **partial**

- [partial] `immich-server` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `immich-server` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `immich-machine-learning` inferred-depends-on: no depends_on in the source; immich-redis, immich-database added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
