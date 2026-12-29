# Testing: time and statistics

The rule for every test that touches a clock or a sample of games. It exists because per-push CI
and the nightly each failed for reasons that were not defects (DECISIONS 2026-11-27, "Tests:
deterministic per push, timing measured nightly, rate checks by confidence interval"): a worker
wait of 3 s on a shared runner, a rate of 0.74 against a line of 0.80 over 19 samples, a timeout
set at four times the idle time on a loaded laptop.

## 1. Per push is deterministic

A test that runs on every push gives the same answer on every machine, under any load. So it never
asserts a wall-clock number. Instead:

- **A budget is tested as a budget.** The AI honours `aibudget=iterations`: the rollouts a search
  reports stay within its iteration budget (`ai/test/budget.test.ts`). Its millisecond budget is
  tested on an **injected clock** (`SessionOptions.now`, `HintOptions.now`) that advances a fixed
  tick per read, so "stops when the clock says the budget is spent" is a count, not a stopwatch.
- **A UI animation queue is tested on a controlled clock.** `vi.useFakeTimers()` fakes `setTimeout`
  and `performance.now`; the real `GameController` plays real AI turns in process and reports
  virtual milliseconds (`app/test/ai-pacing.test.ts`). The worker answers at once in virtual time;
  how long a real worker takes is a budget question (above), not a pacing one.
- **A sleep-and-poll helper is a hang guard.** `until(cond, 25_000)` and `{ timeout: 20_000 }` say
  "this must happen, and if it never does, fail", with room for a loaded runner. They are never a
  bound on how fast.
- **Timeouts are hang guards.** `vi.setConfig({ testTimeout })` is multiplied by
  `TEST_TIMEOUT_SCALE` (default 2) in `test-setup/timeouts.ts`, and `vitest.config.ts` sets 30 s for
  files that set none. Write the idle-machine number the file needs; the scale is the headroom.
- **No `performance.now()` / `Date.now()` in an assertion.** Reading them to *report* (a timing
  block in a JSON file, a console line) is fine.

## 2. Real milliseconds are measured nightly, and never deleted

The product requirements stated in milliseconds stay: the tier budgets in PROMPT (Rookie 10 ms,
Pirate 100, Warlord 1,500, Emperor 5,000, and the app's `BUDGETS[tier].ms`), the hint's p95, the
300-decision review inside 60 s (PLAN row 19), and board.md §5.2 pacing against the real worker.
They run in the nightly workflow behind `TIMING=1`, `REVIEW_GATE=1` and `E2E_FULL=1`
(`npm run test:timing`; the Playwright line in `.github/workflows/nightly.yml`), and they

- **report numbers** to `test-results/` whatever the verdict (`timing-budget.json`,
  `timing-hint.json`, the e2e annotations and console line, `.cache/m8wp7/gate-*.txt`);
- **assert against a generous bound**, about 1.5 times the requirement (2 times for the worker's
  wait on a shared runner), chosen so noise passes and a search twice as slow still fails;
- **say which number is which** in the message: the observed value, the requirement and the bound.

A new wall-clock requirement gets both halves: a deterministic per-push test of the mechanism that
honours it, and a nightly measurement of the number.

**The Perf workflow** (`perf.yml`: Lighthouse on six routes, then the frame specs) follows the same
rule, and both of its steps mean the same machine by "CPU 4x": the reference machine (Apple M4 Pro)
slowed four times. A hosted runner is two to three times slower than the reference and differs
two-fold from night to night, so with `PERF_CALIBRATE=1` each step first times the runner with one
arithmetic workload (`cpuBenchMs`, reference 15.5 ms) and applies `calibratedRate(4, host)`: 1.3x on
a 46.7 ms runner, 2.1x on a 29.8 ms one, and those two gave the same Lighthouse score on every route
(DECISIONS 2026-12-04). The benchmark and the rate applied are in the first line of
`lighthouse-results/lighthouse.md` and in every `frames-*.json`; quote them with any score. Run
without `PERF_CALIBRATE` (the reference machine, or to compare with an old run) the multiplier is 4.
The bounds do not move: Lighthouse performance 85 nightly and 90 for a release (`--release`),
accessibility 90.

When a Lighthouse bound is missed, read `lighthouse-results/lighthouse-diagnostics.json` before the
code: for each route's median run it lists every task over 50 ms with its split by kind of work.
Script time points at the page's code; "other" is usually the main thread waiting (for the
compositor, which on a hosted runner draws and decodes in software). Dispatch with `traces: true`
for that run's Chromium trace, and compare a task's wall time with its processor time (`dur` and
`tdur` on its `RunTask` event). The calibrated score is the reference machine's: a wait that only a
slow software renderer has will not fail it, so guard such a mechanism with a per-push test.

## 3. Statistics: a rate over sampled games is a confidence interval

Never `expect(wins / games).toBeGreaterThanOrEqual(p)`, and never a threshold over a handful of
situations (`rate >= 0.8` over 19 activations). Use `ai/test/support/rate.ts`:

```ts
expectRateAtLeast(hits, n, target, { label });   // fails only if the rate is evidently below target
expectRateAtMost(hits, n, target, { label });    // fails only if the rate is evidently above target
expectTalliesMeetThresholds(plan);               // every game-plan tally, all failures reported
```

They fail only when the **one-sided 99% Clopper-Pearson bound** of the observed rate lies wholly on
the wrong side of the target (`ai/test/support/stats.ts`; the Wilson bound at the same confidence
is printed beside it). With the true rate exactly on the line, a check fails at most 1% of the time,
whatever n is (`ai/test/stats.test.ts` proves that by exact enumeration); a rate well past the line
fails with near certainty. Every message prints the observed rate, n, the bound and the target.

What that means in practice, so a threshold is chosen knowing it: a check passes the shortfall that
n cannot distinguish from the target. At n = 12 against 75% it takes 4 wins or fewer to fail; at
n = 200 against 95% it takes 181 or fewer. A gate that must catch a smaller regression needs a
larger n (the nightly's 200 games), not a tighter test. Say in the test which regression its n can
see.

When a sample is small by construction (turns of one review fixture, 9 turns), the same check
applies; if it cannot see what matters, move the requirement to a measurement with a count of its
own instead of lowering the bar.

## 4. Checklist for a new test

1. Does it read a clock? Inject one, or fake timers. If it is a real-time requirement, section 2.
2. Does it compare a rate to a line? Section 3.
3. Does it poll or wait? Give the wait a hang-guard size, not a bound.
4. Does it fail when the behaviour it guards breaks? Apply the mutation (ignore the budget, drop the
   bias, disable compression), see it fail, revert, and record that in the commit or the review.

**Browser tests and the opening.** `playwright.config.ts` stores `optcg.intro.v1` = `off` and
`optcg.dice.v1` = `off` for every test, so a game goes straight to the board with its seeded coin.
`slice16-versus.spec.ts` tests the intro and `dice.spec.ts` the roll, each with an empty storage. The friend
tests always roll: a friend game has no other opening.

## 5. Visual baselines

Pixel comparison is the one check whose failures are mostly the renderer, not a defect, so it runs in
the nightly (the `visual` job) and on dispatch, never per push (DECISIONS 2026-11-27 "M10 plan"). Per
push keeps the saved screenshots and axe.

- **What:** `app/e2e/visual/screens.spec.ts`, 15 screens at 1280x720 and 1920x1080 (30 files in
  `app/e2e/__visual__/<project>/NN-name.png`). Every card-art host is aborted (cards are text faces; no
  Bandai art enters an image), the date is fixed, reduced motion is on, fonts are awaited, game screens
  start from fixed scenarios and seeds with the AI on iteration budgets. `npm run test:visual` runs it
  (`VISUAL=1`).
- **Playmat mode:** `app/e2e/visual/playmat.spec.ts`, 4 screens (screens 16 to 19: the opening and a
  battle, at 1180x820 and 1024x1473, by touch). It sets its own sizes, so there is one file each, in the
  `720p` folder. The shipped card backs and DON!! front are aborted there too. The first ones
  are from run 51368773579 (2026-12-23).
- **Baselines come from Linux only.** Dispatch the "Visual baselines" workflow (`visual-baseline.yml`),
  download the `visual-baselines` artifact (or dispatch with `commit: true` for a PR from the branch
  `visual/baselines`), read every image against `docs/design/principles.md` and the PROMPT's design
  checks, and commit them in a commit that says what changed on screen. Never commit images made on a
  Mac, and never edit baselines by hand: update only through the workflow.
- **Absent baseline or other platform: a skip, never a failure.** Each spec prints why it skipped (no
  baseline for that name, or "baselines are made on Linux"). `VISUAL_ANY_OS=1` runs the specs on another
  platform to check that they execute; with `--update-snapshots` it would write non-Linux images into
  `__visual__`, so delete them before committing.
- **A nightly diff** uploads `visual-diffs` (expected, actual, diff). Read it: a real change means new
  baselines through the workflow; noise means fix the spec's determinism, not the tolerance
  (`maxDiffPixelRatio` 0.002, in `playwright.config.ts`).
- `app/test/visual-support.test.ts` guards the harness per push: every `IMAGE_SOURCES` origin is aborted,
  and `__visual__` holds only spec-named PNG files under 600 KB.

## Browser tests on a slow machine

GitHub's machines are several times slower than a Mac. What failed at random there (DECISIONS 2026-12-28), and how to write it instead:

- **A place on the board:** read it after `startGame`, which waits for the cards to land. After a move, or a hand that is shown, use `settledBox` (`app/e2e/support/drag.ts`).
- **A finger:** use `drag(…, { touch: true })`. It does not wait for the page between points; one that does is held still by a slow page, which is a long press.
- **What fails only on GitHub:** record it there. A throwaway branch with its own `ci.yml` can be started by `gh workflow run ci.yml --ref <branch>`; have it run the one test many times and upload what it logs. Chromium on Linux and on a Mac do not treat a finger alike.
- **Something the game does by itself** (the opponent's turn): it goes on while a test waits. Hold it until the test is ready, as `leave-game.spec.ts` holds the AI's script.
- **Two places that are compared:** read them in one `page.evaluate`. After the window changes, wait for the new layout first; it comes about 0.1 s later.
- **Something that is shown briefly:** start `page.waitForFunction` before the press that causes it; it looks on every frame.
- **An answer from a worker:** wait for its mark (`blunder-status`), not for a time, and start the game with `aibudget=iterations`.
- **A page that opens saved data:** name its heading; the first one on the page is a stand-in.
- **What is spoken:** `#announce-assertive` empties itself after a second. Record it; do not read it once.

To see such a failure here, slow the page: `Emulation.setCPUThrottlingRate` over a CDP session (page only, not its workers), or start Chrome through `taskpolicy -b` (everything, on the Mac's slow cores). A page that stops now and then (a loop of up to 0.9 s, at random moments, from an init script) finds more than one that is slow all the time. A finger heard of late: give `Input.dispatchTouchEvent` a `timestamp`.
