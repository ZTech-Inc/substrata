#!/usr/bin/env bash
# stop-gate.sh: Stop hook. Blocks (exit 2) if any tracked file in the repo
# contains an em dash (U+2014) or "--" used as a dash. Delegates to
# scripts/find-em-dashes.mjs (single source of truth): scans .ts/.tsx/.css/.json/
# .md and friends, skips node_modules/.next/.git/.claude/.portfolio-factory/
# .impeccable, and ignores markdown "---", HTML comments, CLI flags, decrements,
# URLs, and CSS "--name" identifiers.
#
# The full build/typecheck gate is intentionally NOT run here (too slow per turn);
# the pipeline runs it explicitly at each phase boundary.

set -uo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
root="$here/../.."
script="$here/../../scripts/find-em-dashes.mjs"
{ [ -f "$script" ] && command -v node >/dev/null 2>&1; } || exit 0

out="$(node "$script" "$root" 2>/dev/null)"; rc=$?
if [ "$rc" -ne 0 ]; then
  {
    echo "Blocked: em dashes (U+2014) or double-hyphen dashes found in the repo. Replace them with commas, colons, semicolons, periods, or parentheses (never change meaning). scripts/find-em-dashes.mjs and the em-dash-sweep agent do this. Occurrences:"
    printf '%s\n' "$out"
  } >&2
  exit 2
fi

exit 0
