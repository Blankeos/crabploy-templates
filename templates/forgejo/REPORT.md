# forgejo

Status: **partial**

- [partial] `forgejo` host-path-to-volume: host path /etc/timezone is replaced by the named volume etc-timezone; Crabploy does not mount host paths, so the data starts empty
- [partial] `forgejo` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `forgejo` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

Not deployed: this template has only been converted and validated. It has no deployment evidence.
