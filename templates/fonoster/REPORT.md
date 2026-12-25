# fonoster

Status: **partial**

- [note] `dashboard` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] `routr` host-ports: published host ports (5060:5060/udp, 5060-5063:5060-5063) are not exposed; add a domain route or reach the service on the app network
- [partial] `rtpengine` host-ports: published host ports (10000-10100:10000-10100/udp, 8080:8080) are not exposed; add a domain route or reach the service on the app network
- [partial] `envoy` host-ports: published host ports (8449:8449) are not exposed; add a domain route or reach the service on the app network
- [note] own-credential: APISERVER_SMTP_AUTH_PASS is a credential for an outside service; it is an optional input instead of the sample value
- [note] `dashboard` inferred-depends-on: no depends_on in the source; postgres, influxdb, nats added so the database starts first
- [note] `autopilot` inferred-depends-on: no depends_on in the source; postgres, influxdb, nats added so the database starts first
- [note] `rtpengine` inferred-depends-on: no depends_on in the source; postgres, influxdb, nats added so the database starts first
- [note] `asterisk` inferred-depends-on: no depends_on in the source; postgres, influxdb, nats added so the database starts first
- [note] `envoy` inferred-depends-on: no depends_on in the source; postgres, influxdb, nats added so the database starts first

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
