# glpi

Status: **partial**

- [partial] `glpi-web` host-path-to-volume: host path /etc/timezone is replaced by the named volume etc-timezone; Crabploy does not mount host paths, so the data starts empty
- [partial] `glpi-web` host-path-to-volume: host path /etc/localtime is replaced by the named volume etc-localtime; Crabploy does not mount host paths, so the data starts empty
- [note] `glpi-web` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] `glpi-web` inferred-depends-on: no depends_on in the source; glpi-mysql added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
