#!/bin/bash
# Blocks git commands that destroy work or rewrite remote history.
# A plain `git push` is allowed (the user asked for it on 2026-12-17);
# pushing `main` still needs the user's OK, per the rules in CLAUDE.md.

INPUT=$(cat)
COMMAND=$(echo "$INPUT" | jq -r '.tool_input.command')

DANGEROUS_PATTERNS=(
  "git reset --hard"
  "git clean -fd"
  "git clean -f"
  "git branch -D"
  "git checkout \."
  "git restore \."
  "reset --hard"
  # force pushes: --force, --force-with-lease, -f, +refspec
  "push (.* )?(--force|-f( |$))"
  "push .* \+[^ ]"
  # remote branch deletion or full mirror
  "push .*(--delete|--mirror)"
  "push .* :[^ ]"
)

for pattern in "${DANGEROUS_PATTERNS[@]}"; do
  if echo "$COMMAND" | grep -qE "$pattern"; then
    echo "BLOCKED: '$COMMAND' matches dangerous pattern '$pattern'. The user has prevented you from doing this." >&2
    exit 2
  fi
done

exit 0
