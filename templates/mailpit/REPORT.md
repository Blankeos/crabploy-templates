# mailpit

Status: **partial**

- [note] `mailpit` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `mailpit` health-unknown: no HTTP health path is known for this image; a TCP check on the port is used
- [partial] unset-vars: 2 variables have no value in template.toml and become optional inputs: MP_UI_AUTH, MP_SMTP_AUTH

Not deployed: this template has only been converted and validated. It has no deployment evidence.
