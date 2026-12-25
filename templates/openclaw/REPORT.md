# openclaw

Status: **partial**

- [note] `browser` healthcheck: command-style healthcheck dropped; a TCP check on the port is used
- [note] own-credential: OPENROUTER_API_KEY is a credential for an outside service; it is an optional input instead of the sample value
- [partial] unset-vars: 29 variables have no value in template.toml and become optional inputs: ANTHROPIC_API_KEY, OPENAI_API_KEY, GEMINI_API_KEY, XAI_API_KEY, GROQ_API_KEY, MISTRAL_API_KEY, CEREBRAS_API_KEY, VENICE_API_KEY, ...

This is about the conversion only. Templates that were also deployed for real are listed in DEPLOY-RESULTS.md.
