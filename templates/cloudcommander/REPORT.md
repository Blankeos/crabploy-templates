# cloudcommander

Status: **partial**

- [partial] `cloudcmd` host-path-to-volume: host path /root is replaced by the named volume root; Crabploy does not mount host paths, so the data starts empty
- [partial] `cloudcmd` host-path-to-volume: host path / is replaced by the named volume data; Crabploy does not mount host paths, so the data starts empty
- [note] `cloudcmd` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
