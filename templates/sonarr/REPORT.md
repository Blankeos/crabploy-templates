# sonarr

Status: **partial**

- [partial] `sonarr` host-path-to-volume: host path /path/to/tv is replaced by the named volume path-to-tv; Crabploy does not mount host paths, so the data starts empty
- [partial] `sonarr` host-path-to-volume: host path /path/to/downloads is replaced by the named volume path-to-downloads; Crabploy does not mount host paths, so the data starts empty
- [note] `sonarr` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
