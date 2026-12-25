# forgejo

Status: **partial**

- [partial] `forgejo` host-path-to-volume: host path /etc/timezone is replaced by the named volume etc-timezone; Crabploy does not mount host paths, so the data starts empty
- [partial] `forgejo` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `forgejo` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of FORGEJO_DATABASE_PASSWD is generated per deploy instead (password:32)

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
