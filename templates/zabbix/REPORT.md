# zabbix

Status: **ok**

- [note] `zabbix-server-pgsql` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `zabbix-java-gateway` inferred-depends-on: no depends_on in the source; postgres added so the database starts first
- [note] `zabbix-snmptraps` inferred-depends-on: no depends_on in the source; postgres added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
