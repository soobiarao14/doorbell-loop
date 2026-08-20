# The Doorbell Loop

An **event-driven** demo: a GitHub Pull Request event is the heartbeat that
starts an automatic OpenCode code review. **No one types a prompt.** The PR
event itself wakes the loop, the workflow runs the reviewer, and a real review
appears on the PR.

## EVENT-DRIVEN LOOP

```
GitHub PR event
        ↓
OpenCode workflow
        ↓
automatic review
        ↓
review result
```

No typed prompt is required.

---

## What the demo repo contains

| Path                     | Purpose                                                       |
| ------------------------ | ------------------------------------------------------------- |
| `src/doorbell.js`        | A tiny deterministic event-loop module (the "doorbell" model)  |
| `test/doorbell.test.js`  | Unit tests for the module (Node's built-in test runner)       |
| `examples/demo.js`       | Prints a heartbeat timeline (`npm run demo`)                  |
| `.github/workflows/…`    | The GitHub event-driven workflow (see below)                  |
| `AGENTS.md`              | Instructions for the reviewer agent                           |
| `README.md`              | This file                                                     |

Run the project locally:

```sh
npm test        # 14 tests, all deterministic
npm run demo    # heartbeat timeline on the console
```

## What the Doorbell Loop demonstrates

Two ideas in one small throwaway project:

1. **The loop itself is event-driven.** `RingLoop.tick(nowMs)` in
   `src/doorbell.js` is a heartbeat handler: given a point in time it answers
   "is the doorbell ringing right now?" and "when is the next heartbeat?".
   Nothing runs unless a heartbeat fires. That is exactly the architecture of
   the review loop in this repository.

2. **The review loop is event-driven too.** The "heartbeat" is the GitHub
   Pull Request event. When a PR is opened (`opened`) or updated with new
   commits (`synchronize`), GitHub fires an event, the OpenCode GitHub
   integration starts, and the review runs — with zero prompts typed by a
   human.

## Why event-driven and not manually prompted

A manually prompted review looks like this:

```
human types "please review this PR"  →  opencode runs once  →  review
```

The Doorbell Loop replaces the human with an event:

```
ghost-free: no prompt at all
PR opened / synchronized  →  opencode runs  →  review
```

This is the difference between a *pull* model (someone must ask, every time)
and a *push* model (the event drives the work). Events are the heartbeat; the
agent only breathes when a heartbeat arrives.

## The GitHub PR event is the heartbeat

```
pull_request: [opened, synchronize, reopened, ready_for_review]
```

GitHub is the clock. Each PR event is a pulse:

- **`opened`** — a PR appears → first heartbeat → first automatic review.
- **`synchronize`** — new commits are pushed to the same PR → another
  heartbeat → the review re-runs against the new diff.
- **`reopened` / `ready_for_review`** — a draft PR is finished or a closed PR
  is reopened → another heartbeat.

No scheduled cron, no wall-clock timer, no human. The review fires *because
the event fired*.

## How the GitHub connector / workflow starts the review

The connector is the **OpenCode GitHub integration**:

- A workflow in `.github/workflows/` subscribes to `pull_request` events.
- The workflow runs the `anomalyco/opencode/github` action, which invokes
  `opencode github run` (the GitHub agent) on the event.
- The agent checks out the PR branch, inspects the real diff, reads the
  project code and tests (`src/doorbell.js`, `test/doorbell.test.js`),
  follows `AGENTS.md`, and posts the review result as a comment on the PR.

Because the workflow is triggered by the event (not by a prompt), the
integration is the connector between the heartbeat (GitHub) and the worker
(OpenCode).

## How `synchronize` re-fires the workflow

When you push more commits to the PR branch, GitHub emits `synchronize`. The
workflow starts again and OpenCode reviews the **updated** diff. This is what
we use to re-verify a fix: push a commit, and the loop beats again.

```
PR opened          →  automatic review (run #1)
push more commits  →  synchronize event → automatic review (run #2)
```

## How this differs from a scheduled heartbeat

A scheduled heartbeat (`on: schedule`, a cron expression) runs the workflow
on a wall-clock interval whether or not anything changed:

```
cron ⏰ → run → maybe nothing changed → wasted run
```

The Doorbell Loop has no cron. The heartbeat only fires when a PR changes:

```
PR event 🔔 → run → exactly one review per meaningful change
```

Event-driven beats scheduled every time: the work is always relevant, never
stale, and needs no prompt.

## The planted bug

`main` contains the correct baseline implementation; the demo pull request
contains **one deliberately planted bug** — an off-by-one error in
`ringsInWindow(...)`. The inclusive end-of-window ring is no longer counted.

The exercise (and the workflow) proves that an automatic, event-driven review
can find a planted bug that a lazy review would miss. `AGENTS.md` forces the
reviewer to check bounds and run the tests.

## Snapshot / evidence

| Item | Value |
| ---- | ----- |
| Repo | https://github.com/soobiarao14/doorbell-loop |
| PR with planted bug | https://github.com/soobiarao14/doorbell-loop/pull/2 |
| Workflow file | `.github/workflows/opencode-review.yml` |
| Automatic review run (`opened`) | https://github.com/soobiarao14/doorbell-loop/actions/runs/32368688488 |
| Automatic review run (`synchronize`) | https://github.com/soobiarao14/doorbell-loop/actions/runs/32368812095 |

Real run logs, PR numbers, event types, review text and results are saved
under `evidence/`. Both live reviews flagged the planted off-by-one bug with
no prompt typed.

## Teacher demo (5 minutes)

1. Open the PR page: the automatic review comment is already there.
2. Point out the review says "off-by-one / missing +1" and quotes the line.
3. Push a new commit to the PR branch (or use the pre-made one) and watch the
   `synchronize` event start a **second** automatic review run.
4. Open the Actions tab to show both runs were started by GitHub events —
   no prompt was typed anywhere.