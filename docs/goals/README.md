# Goals — autonomous agent loops with human arbitration

`docs/goals/` holds the **why**: durable objectives an AI agent works toward across
sessions. Work items — the **how** — are GitHub Issues on the
[Projects board](https://github.com/users/angelstreet/projects/3), not a `docs/tasks/`
folder. The split exists so an agent has a stable steering file, and the owner has a
clear arbitration point before any work runs.

## The loop

1. Agent reads the goal file (end state, guardrails, gates).
2. Agent proposes work as a GitHub Issue on the [Projects board](https://github.com/users/angelstreet/projects/3).
3. **Human arbitrates.** Nothing executes before the owner approves the issue.
4. Agent executes approved work only, inside the goal's guardrails.
5. Agent reports with evidence (pull request, test output, or a comment on the issue).
6. Agent appends one line to the goal's Log.

## Hard rules (all goals, all agents)

- **Never self-approve.** Only the owner approves proposed work and marks a goal done.
- **Code changes go through branches and pull requests**, never directly to `main`. The project lead bot merges a pull request after review and green CI.
- **Guardrails live in the goal file.** They apply no matter which model or session runs the loop. If a guardrail blocks the obvious approach, propose an issue to change the guardrail; don't work around it.
- **Escalate on ambiguity.** If success criteria can be read two ways, stop and ask.
- **Evidence over claims.** A report links the pull request, the test output, or the issue. Secrets and environment variables are never committed or changed in code. Deploys go through Vercel on merge to `main`.

## Goal file format

```markdown
# GOAL-NN — <title>
**Status:** active | paused | done
**Arbitrator:** the owner

<one-paragraph description>

## End state (success criteria)   ← measurable; when true, the goal is done
## Exists today / Gap             ← honest current state, updated as work lands
## Guardrails                     ← hard rules; an agent must never cross
## Arbitration gates              ← actions that always need human approval
## Active tasks                   ← links to open GitHub Issues, if any
## Log                            ← one line per event, newest first
```

## Current goals

| Goal | Title |
|------|-------|
| GOAL-01 | [Keep per-patch snapshots current](GOAL-01-per-patch-snapshots.md) |
| GOAL-02 | [Keep fairness and draft scoring accurate](GOAL-02-scoring-accuracy.md) |
| GOAL-03 | [Keep public sharing honest](GOAL-03-public-sharing.md) |
| GOAL-04 | [Comp-vs-comp win probability](GOAL-04-comp-win-probability.md) |
