#!/usr/bin/env bash
set -euo pipefail

# Universal model-agnostic installer for George's skills and global rules.
# Installs into ~/.agents/skills and symlinks into Antigravity/Gemini and Cursor.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SKILL_DEST="${AGENTS_SKILLS_DIR:-$HOME/.agents/skills}"
RULES_DEST="${AGENTS_RULES_FILE:-$HOME/.agents/AGENTS.md}"
CODEX_RULES_DEST="${CODEX_RULES_FILE:-$HOME/.codex/AGENTS.md}"

mkdir -p "$SKILL_DEST" "$(dirname "$RULES_DEST")" "$(dirname "$CODEX_RULES_DEST")"

installed=0
for source in "$ROOT"/plugins/*/skills/*/; do
  [ -f "$source/SKILL.md" ] || continue
  name="$(basename "$source")"
  target="$SKILL_DEST/$name"
  temp="$SKILL_DEST/.${name}.tmp.$$"
  rm -rf "$temp"
  mkdir -p "$temp"
  rsync -a "$source" "$temp/"
  rm -rf "$target"
  mv "$temp" "$target"
  installed=$((installed+1))
done

rules_temp="${RULES_DEST}.tmp.$$"
cp "$ROOT/global-rules.md" "$rules_temp"
mv "$rules_temp" "$RULES_DEST"

codex_temp="${CODEX_RULES_DEST}.tmp.$$"
cp "$ROOT/codex-global-rules.md" "$codex_temp"
mv "$codex_temp" "$CODEX_RULES_DEST"

# Wire Antigravity / Gemini and Cursor if present or requested
for link_dir in "$HOME/.gemini/config/skills" "$HOME/.gemini/skills" "$HOME/.cursor/skills"; do
  mkdir -p "$link_dir"
  for s in "$SKILL_DEST"/*/; do
    [ -f "$s/SKILL.md" ] || continue
    name="$(basename "$s")"
    ln -sfn "$SKILL_DEST/$name" "$link_dir/$name"
  done
done

mkdir -p "$HOME/.gemini/config"
ln -sfn "$RULES_DEST" "$HOME/.gemini/GEMINI.md"
ln -sfn "$RULES_DEST" "$HOME/.gemini/config/AGENTS.md"

printf 'Installed %s skills and global rules for Codex, Antigravity/Gemini, and Cursor.\n' "$installed"
