# noray-go

Status: **ok**

Written by hand for Crabploy. It is not converted from Dokploy/templates.

- The image `ghcr.io/blankeos/noray-go` is **not published yet**: the noray-go repository has no publishing workflow and no release. The README says how to build and push it.
- Published ports (`publish`), no domain, `health = "tcp"`. Updates use `recreate` and are not zero-downtime.

Deployment evidence: see DEPLOY-RESULTS.md (a real deploy against a throwaway Crabploy server in Linux containers; TCP 8890 and the UDP registrar answered; not run on a real server, with real players, or from a published image).
