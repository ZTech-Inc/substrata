#!/usr/bin/env bash
# em-dash-guard.sh: PostToolUse hook (matcher: Edit|Write|MultiEdit).
# Blocks (exit 2) when the file just written/edited contains an em dash (U+2014)
# or "--" used as a dash, in source OR markdown. Delegates to
# scripts/find-em-dashes.mjs (the single source of truth), which correctly
# ignores markdown "---" rules, HTML comments, CLI flags, decrements, URLs, and
# CSS custom-property "--name" identifiers, and skips build-record dirs.
# Receives the tool-call JSON on stdin; pulls tool_input.file_path.

set -uo pipefail

input="$(cat)"

extract_path() {
  if command -v python3 >/dev/null 2>&1; then
    printf '%s' "$input" | python3 -c 'import json,sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
ti = d.get("tool_input", {}) or {}
print(ti.get("file_path") or ti.get("path") or "")' 2>/dev/null
  else
    printf '%s' "$input" | grep -oE '"file_path"[[:space:]]*:[[:space:]]*"[^"]+"' | head -n1 | sed -E 's/.*"file_path"[[:space:]]*:[[:space:]]*"([^"]+)".*/\1/'
  fi
}

file_path="$(extract_path)"
[ -z "${file_path:-}" ] && exit 0
[ -f "$file_path" ] || exit 0

# Resolve the scanner relative to this hook (.claude/hooks -> ../../scripts).
here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
script="$here/../../scripts/find-em-dashes.mjs"
{ [ -f "$script" ] && command -v node >/dev/null 2>&1; } || exit 0

out="$(node "$script" "$file_path" 2>/dev/null)"; rc=$?
if [ "$rc" -ne 0 ]; then
  {
    echo "Blocked: $file_path contains an em dash (U+2014) or a double hyphen used as a dash."
    echo "The portfolio-factory standard forbids both, anywhere (including code comments). Replace each with a comma, colon, semicolon, period, or parentheses, without changing the meaning."
    printf '%s\n' "$out"
  } >&2
  exit 2
fi

exit 0
