#!/bin/sh
# Runs the real Crabploy client's `deploy --dry-run` on every converted template.
# usage: scripts/validate-engine.sh <templates-dir> <crabploy-binary> [report.tsv]
# Each template is copied to a scratch directory first, so `.env` files never land in the templates.
set -u
dir="$1"; bin="$2"; report="${3:-/dev/stdout}"
scratch="$(mktemp -d)"
: > "$report"
for t in "$dir"/*/; do
  name="$(basename "$t")"
  [ -f "$t/crabploy.toml" ] || continue
  w="$scratch/$name"; cp -R "$t" "$w"
  sets=""
  if [ -f "$w/vars.toml" ]; then
    # only the inputs the template requires; optional ones keep their defaults
    for v in $(awk '/^\[inputs\./ { gsub(/^\[inputs\.|\].*$/, ""); cur=$0; req[cur]=1 } /^required *= *false/ { req[cur]=0 } END { for (k in req) if (req[k]) print k }' "$w/vars.toml"); do
      sets="$sets --set $v=$(printf '%s' "$v" | tr 'A-Z_' 'a-z-').$(printf '%s' "$name" | tr '_' '-').test"
    done
  fi
  out="$(cd "$w" && env -i PATH="$PATH" CRABPLOY_CONFIG_DIR="$scratch/cfg" "$bin" env init $sets --yes 2>&1 && env -i PATH="$PATH" CRABPLOY_CONFIG_DIR="$scratch/cfg" "$bin" deploy --dry-run --yes 2>&1)"
  code=$?
  if [ $code -eq 0 ]; then printf 'pass\t%s\t\n' "$name" >> "$report"
  else printf 'fail\t%s\t%s\n' "$name" "$(printf '%s' "$out" | tr '\n\t' '  ' | cut -c1-300)" >> "$report"; fi
  rm -rf "$w"
done
rmdir "$scratch/cfg" 2>/dev/null; rmdir "$scratch" 2>/dev/null
