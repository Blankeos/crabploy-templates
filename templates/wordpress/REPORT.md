# wordpress

Status: **partial**

- [partial] `wordpress` dokploy-proxy-hack: the command talks to Dokploy's own proxy container (dokploy-traefik); it is dropped and the image default command is used
- [note] `wordpress` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
