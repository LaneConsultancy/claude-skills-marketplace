# George Skills Marketplace

Model-agnostic shared skill library and global rules for **Antigravity / Gemini**, **Codex**, **Cursor**, **Hermes**, and any agent supporting `SKILL.md` and `AGENTS.md`.

Currently contains **69 skills** across **11 themed plugins**.

## Universal Install (Antigravity / Gemini, Codex, Cursor)

```bash
set -euo pipefail
tmp_dir="$(mktemp -d)"
git clone --depth 1 https://github.com/LaneConsultancy/claude-skills-marketplace.git "$tmp_dir/skills-marketplace"
bash "$tmp_dir/skills-marketplace/scripts/install-skills.sh"
rm -rf "$tmp_dir"
```

This installs all skills into `~/.agents/skills/`, symlinks them for Antigravity/Gemini and Cursor, and installs the global rules into `~/.agents/AGENTS.md`, `~/.gemini/GEMINI.md`, `~/.gemini/config/AGENTS.md`, and `~/.codex/AGENTS.md`.

## Codex Desktop / CLI

`codex plugin marketplace add LaneConsultancy/claude-skills-marketplace`

The native marketplace manifest lives at `.agents/plugins/marketplace.json`.

## Codex Cloud Environment

Use this as both the environment **setup** and **maintenance** script:

```bash
set -euo pipefail
tmp_dir="$(mktemp -d)"
git clone --depth 1 https://github.com/LaneConsultancy/claude-skills-marketplace.git "$tmp_dir/skills-marketplace"
bash "$tmp_dir/skills-marketplace/scripts/install-codex-cloud.sh"
rm -rf "$tmp_dir"
```

Repository-specific instructions belong in each repository's checked-in `AGENTS.md`.

## Published Rules

- `global-rules.md`: Model-agnostic global rules (source: `~/.agents/AGENTS.md`).
- `codex-global-rules.md`: Global rules plus Codex subagent model budget (source: `~/.codex/AGENTS.md`).

All generated content passes a secret-scan gate before commit and push.
