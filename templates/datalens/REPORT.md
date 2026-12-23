# datalens

Status: **ok**

- [note] `pg-us` volume-variable: volume source ${VOLUME_US:-./metadata} is a variable for a folder; its default ./metadata is used
- [note] `datalens` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [note] fixed-secret: the fixed value of POSTGRES_PASSWORD is generated per deploy instead (password:32)
- [note] fixed-secret: the fixed value of DL_CRY_KEY_VAL_ID_KEY_1 is generated per deploy instead (base64:32)
- [note] fixed-secret: the fixed value of US_MASTER_TOKEN is generated per deploy instead (password:20)

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
