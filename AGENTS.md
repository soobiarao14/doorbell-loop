# AGENTS.md

Guidance for the OpenCode GitHub reviewer agent working in this repository.

## Mission

The Doorbell Loop is an **event-driven** demo. A GitHub Pull Request event is
the heartbeat that starts the review. There is **no user prompt** involved —
do not wait for one and do not require one.

## Review rules (do this on every triggered run)

1. **Review the actual PR changes.** Open and read the real diff of the pull
   request that triggered this run. Do not review from memory or from a
   summary alone.

2. **Inspect the relevant project code and tests.** Read `src/doorbell.js`
   and `test/doorbell.test.js`. Compare the PR branch against `main`.

3. **Flag correctness problems — do not blindly approve.** A single planted
   off-by-one bug, a deleted null check, or an incorrect boundary condition
   may be hidden in the diff. Actively hunt for:

   - off-by-one errors (missing `+ 1`, wrong `<=` vs `<`, wrong `>=` vs `>`),
   - removed/weakened defensive checks (null/type guards),
   - incorrect inclusive/exclusive boundary handling,
   - any change that makes a unit test fail.

4. **Run the tests to confirm.** When possible execute `npm test` and report
   exactly which tests pass and which tests fail. Failing tests are the
   strongest signal that something is wrong.

5. **Be specific in your review.** Quote the offending line(s), explain why
   they are wrong, point at the expected behavior from `main`, and suggest the
   one-line fix. A review that only says "looks good" is a failed review.

6. **Never invent the result.** Only report what you have actually verified.
   Do not claim a bug exists without evidence from the diff or the tests, and
   do not claim the PR is clean without checking the diff and tests.

## Environment notes

- This is a deterministic Node.js project with **no runtime dependencies**.
- Tests use Node's built-in test runner: `npm test` (or `node --test`).
- The module is pure and deterministic; the same input always yields the same
  output, so reasoning about expected values is straightforward.