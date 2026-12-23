# crowdsec

Status: **partial**

- [partial] `crowdsec` bind-mount-missing: bind mount ../files/acquis.yaml points at a file that template.toml does not provide; dropped
- [partial] `crowdsec` host-path-to-volume: host path /etc/dokploy/traefik/dynamic/access.log is replaced by the named volume etc-dokploy-traefik-dynamic-access-log; Crabploy does not mount host paths, so the data starts empty
- [partial] `crowdsec` host-path-to-volume: host path /var/log/auth.log is replaced by the named volume var-log-auth-log; Crabploy does not mount host paths, so the data starts empty

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
