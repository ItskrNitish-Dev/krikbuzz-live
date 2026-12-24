#!/usr/bin/env bash
# Publish only complete five-commit batches. Never rewrite the remote branch.
set -euo pipefail
remote=$(git ls-remote origin refs/heads/main | cut -f1)
if [[ -n "$remote" ]]; then
  git merge-base --is-ancestor "$remote" main || {
    echo 'Remote history diverges. Reconcile it before publishing.' >&2
    exit 1
  }
fi
git rev-list --reverse --first-parent main | awk 'NR%5==0' | while read -r sha; do
  if [[ -n "$remote" ]] && git merge-base --is-ancestor "$sha" "$remote"; then
    continue
  fi
  git push origin "$sha:refs/heads/main"
  remote=$(git ls-remote origin refs/heads/main | cut -f1)
  [[ "$remote" == "$sha" ]] || exit 1
done
