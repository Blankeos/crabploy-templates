# crowdsec

Status: **partial**

- [partial] `crowdsec` bind-mount-missing: bind mount ../files/acquis.yaml points at a file that template.toml does not provide; dropped
- [partial] `crowdsec` host-path-to-volume: host path /etc/dokploy/traefik/dynamic/access.log is replaced by the named volume etc-dokploy-traefik-dynamic-access-log; Crabploy does not mount host paths, so the data starts empty
- [partial] `crowdsec` host-path-to-volume: host path /var/log/auth.log is replaced by the named volume var-log-auth-log; Crabploy does not mount host paths, so the data starts empty

Not deployed: this template has only been converted and validated. It has no deployment evidence.
