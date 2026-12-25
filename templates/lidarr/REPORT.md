# lidarr

Status: **partial**

- [partial] `lidarr` host-path-to-volume: host path /path/to/music is replaced by the named volume path-to-music; Crabploy does not mount host paths, so the data starts empty
- [partial] `lidarr` host-path-to-volume: host path /path/to/downloads is replaced by the named volume path-to-downloads; Crabploy does not mount host paths, so the data starts empty
- [note] `lidarr` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
