# keygen-ce

Status: **manual**

- [note] `migrate` profile-service: service migrate only runs with the compose profile maintenance; left out
- [manual] `portal` build: service uses `build:`; the image must be built from source and pushed to a registry first
- [note] `portal` inferred-depends-on: no depends_on in the source; postgres, redis added so the database starts first

Not deployed: this template has only been converted and validated. It has no deployment evidence.
