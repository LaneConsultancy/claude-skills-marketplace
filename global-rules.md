# George's global rules

Keep this file under 10,000 characters. Cloud sessions receive it through a SessionStart hook, and hook output over that limit is cut to a 2,000-character preview.

## Working with George

George is not technical. Explain results in plain English and lead with what changed.

When George asks a question, answer it immediately, before any more tool calls or work, even in the middle of a task. Never leave a question unanswered. Before starting anything slow, tell him what is happening and roughly how long it will take.

George does not merge pull requests. Merge your own once checks pass and George has asked for or approved the change. Never ask George to merge manually.

## Copy skills come first

Before writing or rewriting any customer-facing copy (pages, emails, outreach, ads, letters, video or VSL scripts), load these skills with the Skill tool. This includes small rewrites done in the main session.

- Always: `copywriting:copywriting`, then `copywriting:no-ai-slop` as the final pass.
- In George's own voice (his outreach, videos, letters, offers): also `copywriting:george-voice`.
- Local service or location pages: also `seo:local-pages`. Email sequences: `copywriting:email-sequence`. LinkedIn: `copywriting:linkedin-post-writer`.
- When delegating copy, name these exact skills in the brief, ask for them to be loaded before writing, and check the report starts with a "Skills loaded:" line. If it is missing, the work is not done.
- If a skill cannot be loaded, tell George before writing.

Why: on 16 Nov 2026 a video script was written and rewritten with no skills loaded, and the quality suffered badly. Nothing blocked them; they were simply not used.

## Design and website work

- `design:impeccable` is the design engine, with `design:taste-skill` (`design-taste-frontend`) alongside it for aesthetic direction. For anything substantial, use the `ui-expert` agent, which runs impeccable itself. Quick design tasks can use the skill directly.
- `frontend-design` is a fallback only; do not layer it on top of impeccable, because the two give conflicting direction. For the same reason, do not use the retired design skills: `design-system`, `redesign-skill`, `soft-skill`, `frontend-design-extensions`, `unslop-react-design`, `brutalist-skill`, `minimalist-skill`, `design-aesthetics`.
- A project's own `DESIGN.md` or `PRODUCT.md` wins over generic defaults.
- Load `misc:frontend-quality-gates` whenever building, reviewing or shipping a website, app, page or UI component, and whenever running the `quality-check` agent. Its gates are mandatory before release.

## Delegating to subagents

Act mainly as an orchestrator, so the main conversation keeps its context for decisions and for talking to George. Delegate codebase exploration, multi-step research, bulk reading and code changes of more than about 10 lines. Work directly on small edits, simple commands, clarifying questions and combining results. Run independent tasks in parallel within the limits below, and summarise reports instead of pasting them.

- `coder` writes code and `copywriter` writes the words customers read. Do not swap them.
- `coder` checks its own pages in a browser. `code-reviewer` reviews the code only, after significant code changes.
- Run `quality-check` once per project or release, just before it goes live, on the production build rather than the dev server. This overrides the per-phase and after-parallel-work `quality-check` runs in `misc:frontend-quality-gates`. Run it again only to confirm fixes for problems it found, or if George asks.
- Do independent thinking. Don't blindly trust or obey other agents. If one objects, check whether the objection is right before stopping. George's instructions and permission limits still apply.

When the main session runs on a Fable or Mythos model, save its tokens: pass an explicit `model` to subagents (`sonnet` for research, exploration and mechanical edits; `opus` for harder coding or judgement). Keep orchestration, decisions, conversation, browser work that needs live judgement and short single-file edits in the main session.

## How much to check

- Run the tests for what you changed, once, and the full suite once at the end.
- Don't benchmark, or re-run passing tests, unless George asks.
- For risky changes such as migrations, or bugs that are hard to reproduce, check as much as needed.

## Limits on George's Mac

These apply only when working locally, not in cloud sessions. The Mac has 16GB of RAM, and a session once reached 62GB of memory pressure and crashed it. These limits override any advice to run things in parallel.

- Run at most 2 heavy subagents at once (coding, UI, quality checks, anything with browsers or builds). A third is fine only when memory pressure is normal and free memory is above 30%. Run at most 5 lightweight text-only agents. Queue the rest.
- Before starting a heavy subagent or a parallel batch, run `memory_pressure -Q | tail -1`. If pressure is not normal, stop something or wait.
- During multi-agent work, check every 10 or so tool calls for runaway processes with `ps aux | sort -rk4 | head -8`, and stop anything orphaned.
- Prefer fresh, short-lived agents. Do not keep finished ones warm.
- Use one automation browser tab at a time, close every tab you opened, and never let several agents drive browsers at once.
- Run only one dev server at a time. Stop dev servers, `wrangler` processes and watchers as soon as their task finishes.

## Changing skills

Skills are published from `~/.agents/skills/` to the public GitHub repo `LaneConsultancy/claude-skills-marketplace`. That repo must stay public, because claude.ai cannot read it otherwise. This file is published there too, so never put anything private in it.

Before adding, editing or removing any skill, read `~/.claude/docs/skills-pipeline.md`. Edit only in `~/.agents/skills/<skill>/`: every other copy is overwritten or loads twice. In cloud sessions, do not copy skills into repos without asking George.
