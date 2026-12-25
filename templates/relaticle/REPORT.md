# relaticle

Status: **partial**

- [note] `relaticle-horizon` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `relaticle-scheduler` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] `relaticle-reverb` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [partial] unset-vars: 8 variables have no value in template.toml and become optional inputs: REVERB_APP_SECRET, ANTHROPIC_API_KEY, OPENAI_API_KEY, OLLAMA_BASE_URL, OLLAMA_MODEL, SELF_HOSTED_AI_URL, SELF_HOSTED_AI_KEY, SELF_HOSTED_AI_MODELS

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
