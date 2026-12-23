# xsshunter

Status: **manual**

- [manual] `xsshunterexpress-service` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `xsshunterexpress-service` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [manual] `xsshunterexpress-trufflehog` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `xsshunterexpress-trufflehog` inferred-depends-on: no depends_on in the source; xsshunterexpress-db added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
