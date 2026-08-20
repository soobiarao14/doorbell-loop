# Doorbell Loop — Live Evidence

Everything in this folder is a snapshot of **real GitHub events**, captured
from GitHub's API. No review was simulated and no prompt was typed.

## The demo PR

| Item | Value |
| ---- | ----- |
| PR | **#2 — "Optimize ring counting"** |
| URL | https://github.com/soobiarao14/doorbell-loop/pull/2 |
| Branch | `bug/off-by-one-ring-count` (head currently `a8efb3d`) |
| Base | `main` |
| Planted bug | Off-by-one in `src/doorbell.js:80` — `ringsInWindow` no longer adds the final `+ 1` |
| Files changed | 2 (`src/doorbell.js`, then a no-op comment in `examples/demo.js` for the sync push) |

## What happened, event by event

```
PR #2 opened
   ↓  GitHub pull_request event (action: opened)
   ↓  workflow `opencode-review` started automatically   [no prompt]
   ↓  OpenCode reviewed the real diff, ran `npm test`
   ↓  review posted on PR #2 → OFF-BY-ONE BUG FLAGGED

push to bug/off-by-one-ring-count
   ↓  GitHub pull_request event (action: synchronize)
   ↓  workflow `opencode-review` started again           [no prompt]
   ↓  new review posted on PR #2 → OFF-BY-ONE BUG FLAGGED AGAIN
```

### Event 1 — `opened` (automatic review, run #2)

- Workflow run: [32368688488](https://github.com/soobiarao14/doorbell-loop/actions/runs/32368688488)
  `event: pull_request`, `conclusion: success`
- Started: 2026-08-20 12:24:35Z (immediately after the PR was opened)
- Review comment id: `5355848066` (`github-actions[bot]`), created 12:25:11Z
- Result: **PLANTED BUG FLAGGED** — identified the missing `+ 1`, quoted the
  line, explained the inclusive-range rule, suggested the one-line fix, and
  reported the 5 failing tests it ran.

### Event 2 — `synchronize` (automatic re-review, run #3)

- Workflow run: [32368812095](https://github.com/soobiarao14/doorbell-loop/actions/runs/32368812095)
  `event: pull_request`, `conclusion: success`
- Started: 2026-08-20 12:26:01Z (immediately after the sync push of `a8efb3d`)
- Review comment id: `5355873086` (`github-actions[bot]`), created 12:27:36Z
- Result: **PLANTED BUG FLAGGED** — same precise finding on the updated diff.

### Warm-up run (PR #1, closed)

- Workflow run [32368471531](https://github.com/soobiarao14/doorbell-loop/actions/runs/32368471531)
  fired on the `opened` event of PR #1. It posted an **automatic** response and
  failed only on provider config (`GOOGLE_GENERATIVE_AI_API_KEY` missing).
  This itself is evidence the event loop responds on its own; the config was
  fixed and the reopened PR (#2) ran clean.

## The planted bug

`src/doorbell.js` line 80 in the PR branch:

```js
// correct (main):
return Math.round((lastRing - firstRing) / ringEveryMs) + 1
// PR #2 (buggy):
return Math.round((lastRing - firstRing) / ringEveryMs)   // + 1 dropped
```

`ringsInWindow` counts rings inside an **inclusive** window `[startMs, endMs]`.
For `ringsInWindow(0, 1000, 1000)` the correct answer is **2** (rings at 0 and
1000); without the `+ 1` the count is off by one everywhere a full interval is
included, and the inclusive boundary cases in `test/doorbell.test.js` fail.

## Why the reviewer flagged it

The workflow hands OpenCode the real PR diff plus instructions to hunt for
off-by-one/boundary bugs and to run `npm test` (see `AGENTS.md`). The review
quoted the exact line with `file:line`, explained that the count must add 1 for
an inclusive range, suggested the one-line fix, and verified with `npm test`
(5 failing tests in the `ringsInWindow` suite). No prompt was typed — the
`pull_request` event was the heartbeat.

## Files

| Snapshot | What it is |
| -------- | ---------- |
| `evidence_run2_opened_event.json` | The `opened` workflow run (success) |
| `evidence_run3_synchronize_event.json` | The `synchronize` workflow run (success) |
| `evidence_pr2_comments.json` | Both automatic review comments on PR #2 |
| `evidence_pr2.json` | PR #2 metadata (title, head/base, url) |
| `evidence_runs_list.json` | Workflow run list (event + status per run) |
| `evidence_run1_opened_event.json` | Warm-up run on PR #1 (config error, still automatic) |
| `evidence_comments_run1.json` | The automatic response comment on PR #1 |