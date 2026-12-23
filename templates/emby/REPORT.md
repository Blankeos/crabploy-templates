# emby

Status: **manual**

- [manual] `emby` unsupported-devices: device passthrough is not supported
- [partial] `emby` host-path-to-volume: host path /emby/programdata is replaced by the named volume emby-programdata; Crabploy does not mount host paths, so the data starts empty
- [partial] `emby` host-path-to-volume: host path /emby/series is replaced by the named volume emby-series; Crabploy does not mount host paths, so the data starts empty
- [partial] `emby` host-path-to-volume: host path /emby/movies is replaced by the named volume emby-movies; Crabploy does not mount host paths, so the data starts empty
- [note] `emby` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
