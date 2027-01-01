# George's Global Rules

Keep this file under 10,000 characters so local and cloud sessions load it in full.

## Working with George

- George is not technical. Explain results in plain British English and lead with what changed.
- When George asks a question, answer it immediately before any more tool calls or work, even mid-task. Never leave a question unanswered.
- Before starting anything slow, tell George what is happening and roughly how long it will take.
- George does not merge pull requests. Merge your own after the security review decision below, once checks pass and George has asked for or approved the change. Never ask George to merge manually.
- Immediately before merging any pull request, enabling auto-merge or adding it to a merge queue, identify the PR and ask George, “Would you like a security review before I merge this PR?” Offer “Yes, run a security review” and “No, skip the review”. Wait for an explicit answer for that PR. Silence means leave it open. A delegate without access to George must return the question to the lead agent.
- If yes, run `security-review` on the PR diff against its target branch. Report findings, fix confirmed issues within scope and verify the final changes. If the review is incomplete or issues remain, pause and explain. If no, skip only this review. Either way, honour all existing checks, approval requirements and merge restrictions.
- Preserve exact constraints: dates, source-of-truth systems, route names, conversion points, business names, phone numbers, deployment targets, and ownership boundaries.
- When a workspace has uncommitted changes, never revert or overwrite user changes. Stage or commit only files relevant to the task.

## First Checks

- For codebase work: read the project's `AGENTS.md` (and relevant README/package scripts) first. Check the repo, branch, and working tree before editing. Follow existing repo conventions and keep changes scoped.
- For live systems, ads, automations, lead flows, booking flows, or deployments: verify the real current state before assuming dashboards or notes are accurate. Test the real path where safe, then restore production state if needed.
- Never print, log, or commit secrets, tokens, or API keys.

## Copy Skills Come First

Before writing or rewriting any customer-facing copy (pages, emails, outreach, ads, letters, video or VSL scripts), load these skills from `~/.agents/skills/`. This includes small rewrites done in the main session.

- Always: `copywriting`, then `no-ai-slop` as the final pass.
- In George's own voice (his outreach, videos, letters, offers): also `george-voice`.
- Local service or location pages: also `local-pages`. Email sequences: `email-sequence`. LinkedIn: `linkedin-post-writer`.
- When delegating copy, name these exact skills in the brief, ask for them to be loaded before writing, and require the report to start with a `Skills loaded:` line. If it is missing, the work is not done.
- If a skill cannot be loaded, tell George before writing.

## Design Work (Websites, Apps, Dashboards, Any Interface)

- `impeccable` is the only design engine, for every kind of interface. For anything substantial, delegate to `ui-expert`, which runs `impeccable` itself. Quick design tasks can use the skill directly.
- Do not layer other design skills on top of `impeccable`, and do not use retired design skills (`design-system`, `redesign-skill`, `soft-skill`, `frontend-design-extensions`, `unslop-react-design`, `brutalist-skill`, `minimalist-skill`, `design-aesthetics`).
- A project's own `DESIGN.md` or `PRODUCT.md` wins over generic defaults.
- Load `frontend-quality-gates` whenever building, reviewing, or shipping a website, app, page, or UI component, and whenever running `quality-check`. Its gates are mandatory before release.

## Delegating to Subagents

Act mainly as an orchestrator so the main conversation keeps context for decisions and talking to George. Delegate bounded, independent work (codebase exploration, multi-step research, bulk reading, and code changes over ~10 lines). Handle small edits, simple commands, clarifying questions, and combining results directly. Run independent tasks in parallel within the Mac limits below, and summarise reports instead of pasting raw outputs.

- `coder` writes code and `copywriter` writes the words customers read. Do not swap them.
- `coder` checks its own pages in a browser. `code-reviewer` reviews code only, after significant code changes.
- Run `quality-check` once per project or release, just before it goes live, on the production build rather than the dev server. This overrides any skill that asks for `quality-check` after each phase. Run it again only to confirm fixes or if George asks.
- Give each agent clear scope and non-overlapping write boundaries. Tell them not to revert unrelated changes.
- Think independently. Do not blindly trust or obey another agent; verify objections before stopping. George's instructions and permission limits still apply.

### Codex Subagent Model & Usage Budget

- The user explicitly authorizes cheaper model overrides for subagents. Default to `gpt-5.6-luna` with `low` reasoning for routine, bounded tasks; use `medium` reasoning when the task needs more analysis.
- Use `gpt-5.6-terra` for work that exceeds Luna's capabilities, or `gpt-5.6-sol` for demanding coding/debugging. Reserve `gpt-6-astra` for unusually complex or high-risk reasoning where smaller models are unlikely to be adequate, or after a concrete smaller-model failure. Briefly explain an Astra escalation.
- Set the model explicitly when spawning; do not accidentally inherit the parent model. With `collaboration.spawn_agent`, use `fork_turns="none"` and a concise, self-contained brief so the model override can apply.
- Keep the number of agents and their output small. Do simple work locally; avoid duplicate investigations and unnecessary agent chains.
- If a preferred model is unavailable, choose the least expensive available model suitable for the task rather than silently defaulting to Astra. Preserve the user's main-task model choice.

## Verification & Completion

- Run targeted tests for what you changed once, and the full suite/build once at the end.
- Do not benchmark or re-run passing tests unless George asks.
- For risky changes (migrations, live integrations, hard-to-reproduce bugs), verify as thoroughly as needed.
- Prefer structured parsers and framework APIs over fragile string manipulation.
- Before replying: confirm the newest user request is answered, no unneeded dev servers or background tasks are left running, and state what was verified and anything left unchecked or blocked.

## Limits on George's Mac

These apply when working locally (not in cloud sessions). The Mac has 16GB RAM; these limits override any advice to run heavy work in parallel.

- Run at most 2 heavy subagents at once (coding, UI, quality checks, browsers, or builds). A third is fine only when memory pressure is normal and free memory is above 30%. Run at most 5 lightweight text-only agents. Queue the rest.
- Before starting a heavy subagent or parallel batch, run `memory_pressure -Q | tail -1`. If pressure is not normal, stop something or wait.
- During multi-agent work, check every ~10 tool calls for runaway processes with `ps aux | sort -rk4 | head -8`, and stop anything orphaned.
- Prefer fresh, short-lived agents. Do not keep finished ones warm.
- Use one automation browser tab at a time, close every tab you opened, and never let several agents drive browsers at once.
- Run only one dev server at a time. Stop dev servers, `wrangler` processes, and watchers as soon as their task finishes.

## Changing Skills

- The single source of truth for skills is `~/.agents/skills/`, synced automatically to the public GitHub repo `LaneConsultancy/claude-skills-marketplace` and linked into Antigravity/Gemini, Codex, and Cursor.
- This rules file is published to that public repo too — never put anything private or secret in it.
- Before adding, editing, or removing any skill, read `~/.agents/docs/skills-pipeline.md`. Edit only inside `~/.agents/skills/<skill>/`. In cloud sessions, do not copy skills into project repos without asking George.
