# trilium-next

Status: **partial**

- [partial] `trilium_next` host-path-to-volume: host path /root is replaced by the named volume root; Crabploy does not mount host paths, so the data starts empty
- [partial] `trilium_next` host-path-to-volume: host path /etc/timezone is replaced by the named volume etc-timezone; Crabploy does not mount host paths, so the data starts empty
- [partial] `trilium_next` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `trilium_next` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

Not deployed: this template has only been converted and validated. It has no deployment evidence.
