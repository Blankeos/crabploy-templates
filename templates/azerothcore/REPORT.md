# azerothcore

Status: **partial**

- [partial] `azerothcore-auth` host-ports: published host ports (3724:3724/tcp) are not exposed; add a domain route or reach the service on the app network
- [partial] `azerothcore` host-ports: published host ports (8085:8085/tcp) are not exposed; add a domain route or reach the service on the app network
- [note] `azerothcore-client-data` inferred-depends-on: no depends_on in the source; azerothcore-database, azerothcore-realm-config added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
