# container-monitoring

Status: **manual**

- [manual] `cadvisor` unsupported-privileged: privileged mode is not supported
- [manual] `cadvisor` unsupported-devices: device passthrough is not supported
- [partial] `cadvisor` host-path-to-volume: host path / is replaced by the named volume data; Crabploy does not mount host paths, so the data starts empty
- [partial] `cadvisor` host-path-to-volume: host path /var/run is replaced by the named volume var-run; Crabploy does not mount host paths, so the data starts empty
- [partial] `cadvisor` host-path-to-volume: host path /sys is replaced by the named volume sys; Crabploy does not mount host paths, so the data starts empty
- [partial] `cadvisor` host-path-to-volume: host path /var/lib/docker/ is replaced by the named volume var-lib-docker; Crabploy does not mount host paths, so the data starts empty
- [partial] `cadvisor` host-path-to-volume: host path /dev/disk/ is replaced by the named volume dev-disk; Crabploy does not mount host paths, so the data starts empty
- [manual] `node-exporter` unsupported-pid: host pid namespace is not supported
- [partial] `node-exporter` host-path-to-volume: host path / is replaced by the named volume data; Crabploy does not mount host paths, so the data starts empty
- [note] `grafana` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
