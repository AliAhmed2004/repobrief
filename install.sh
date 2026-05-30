#!/usr/bin/env bash
# repobrief — installer shim.
# Thin wrapper around bin/install.js.
#
# One-line install:
#   curl -fsSL https://raw.githubusercontent.com/AliAhmed2004/repobrief/main/install.sh | bash
#
# Local clone:
#   bash install.sh [flags]

set -euo pipefail

REPO="AliAhmed2004/repobrief"

# Require Node ≥18
if ! command -v node >/dev/null 2>&1; then
  echo "repobrief: Node.js (≥18) required." >&2
  echo "  macOS:  brew install node" >&2
  echo "  Linux:  https://nodejs.org or nvm" >&2
  exit 1
fi

NODE_MAJOR=$(node -p "process.versions.node.split('.')[0]")
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "repobrief: Node $NODE_MAJOR too old. Need ≥18." >&2
  exit 1
fi

# If inside a local clone, run directly
here="$(cd "$(dirname "${BASH_SOURCE[0]:-}")" 2>/dev/null && pwd)" || here=""
if [ -n "$here" ] && [ -f "$here/bin/install.js" ]; then
  exec node "$here/bin/install.js" "$@"
fi

# Curl-pipe path: delegate to npx
if ! command -v npx >/dev/null 2>&1; then
  echo "repobrief: npx required (ships with Node ≥18)." >&2
  exit 1
fi

exec npx -y "github:$REPO" "$@"
