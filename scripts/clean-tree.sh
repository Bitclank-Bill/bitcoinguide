#!/bin/sh
# Deploy only a reviewed commit (as My Go-To does): no uncommitted changes and no untracked files (an untracked migration would
# otherwise be applied to production). Prints the commit being deployed, for the release record.
set -e
cd "$(dirname "$0")/.."
if ! git diff --quiet || ! git diff --cached --quiet || [ -n "$(git ls-files --others --exclude-standard)" ]; then
  echo "Refusing to deploy: the working tree isn't clean. Commit or remove these first:" >&2
  git status --short >&2
  exit 1
fi
echo "Deploying commit $(git rev-parse HEAD)"
