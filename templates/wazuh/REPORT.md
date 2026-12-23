# wazuh

Status: **partial**

- [note] `wazuh.indexer` ulimits: ulimits dropped
- [note] `wazuh.manager` ulimits: ulimits dropped
- [partial] `wazuh.manager` host-ports: published host ports (1514:1514, 1515:1515) are not exposed; add a domain route or reach the service on the app network
- [note] `wazuh` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
