# netdata

Status: **manual**

- [manual] `netdata` unsupported-cap_add: extra capabilities is not supported
- [partial] `netdata` host-path-to-volume: host path /etc/passwd is replaced by the named volume etc-passwd; Crabploy does not mount host paths, so the data starts empty
- [partial] `netdata` host-path-to-volume: host path /etc/group is replaced by the named volume etc-group; Crabploy does not mount host paths, so the data starts empty
- [partial] `netdata` host-path-to-volume: host path /proc is replaced by the named volume proc; Crabploy does not mount host paths, so the data starts empty
- [partial] `netdata` host-path-to-volume: host path /sys is replaced by the named volume sys; Crabploy does not mount host paths, so the data starts empty
- [partial] `netdata` host-path-to-volume: host path /etc/os-release is replaced by the named volume etc-os-release; Crabploy does not mount host paths, so the data starts empty
- [manual] `netdata` docker-sock: mounts the host Docker socket (gives the container control of every container on the server); Crabploy does not allow host paths, so the mount is dropped and the app needs a human decision
- [note] `netdata` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
