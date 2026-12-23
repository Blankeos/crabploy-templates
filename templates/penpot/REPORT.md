# penpot

Status: **partial**

- [note] `penpot-frontend` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of PENPOT_DATABASE_PASSWORD is generated per deploy instead (password:32)
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: PENPOT_SMTP_USERNAME, PENPOT_SMTP_PASSWORD
- [note] `penpot-exporter` inferred-depends-on: no depends_on in the source; penpot-postgres, penpot-redis added so the database starts first
- [note] `penpot-mailcatch` inferred-depends-on: no depends_on in the source; penpot-postgres, penpot-redis added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
