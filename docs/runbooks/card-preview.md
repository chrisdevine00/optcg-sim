# Runbook: preview cards (the scheduled Claude session)

Design: `docs/superpowers/specs/2026-12-24-card-update-workflow-design.md`; ADR 0018. Goal: every new English card is playable before its release. The owner merges; nothing merges itself.

## The two scheduled tasks

Both are cloud scheduled tasks on this repository, created by the owner or with their yes.

- **Card previews:** Mondays and Thursdays. Prompt: "Follow docs/runbooks/card-preview.md." Its "Run now" button always does the work.
- **Card previews, release weeks:** the other five days. Prompt: "Run `npm ci` and `npm run cards:due`. If it exits 1, do step 9 and stop. Otherwise follow docs/runbooks/card-preview.md."

The environment needs "Limited" network access with these domains added: `en.onepiece-cardgame.com`, `onepiece.limitlesstcg.com`, `optcgapi.com`, and the fan sites of step 2 that the trial showed to work. Cron is read as UTC; pick a minute off the hour.

## Each run

1. **Start where the last run stopped.** If `claude/card-previews` has an open pull request, check it out and merge `origin/main` into it (never rebase). Otherwise branch from `origin/main`. Then `npm ci`.
2. **Look for news.** Official products, news, errata (`/news/notice_<set>.html`) and ban pages (`/news/restriction.html`), and reveals.
   - Add or correct products in `cards/releases.json` (name, English release date, source; `expectedCards` once known).
   - A ban list change follows `new-set.md` "Ban list change".
   - Official pages first. A fan page only when no official page can be read, and never a site whose `robots.txt` refuses automated readers. Read what the run needs, a few seconds apart; no crawling.
3. **Type the cards.** One `cards/preview/<ID>.json` per card (`PreviewRecord` in `cards/scripts/preview.ts`): every printed field as printed, the source URL, today's date, `kind` and `language`.
   - `stage: "revealed"` until you have compared it with the official English card list; then `"listed"`.
   - Japanese only: translate it only when the set is within 14 days of release and no English text exists (`language: "ja"`).
   - A promo with an announced date gets `availableFrom`.
   - **Never save a picture** in the repository. Read a reveal image and throw it away.
4. **Block.** Add the product to `cards/format/standard.json` as `new-set.md` step a says. With no printed block yet, leave it: Standard legality stays "unknown", which warns.
5. **Build the data.** `npm run cards:update -- --guard`, then `npm run cards:measure`. Never hand-edit `cards/data`; a merge conflict there is solved by running this again.
6. **Script and test** each new card by `new-set.md` steps d to g: override not needed while the preview record holds the text; author tests; independent tests by a second agent that **re-reads the source itself** and reports any difference from the record; then an adversarial review.
7. **New mechanics.** Add the engine shape with its planted test (`new-set.md` step c) and say "engine change" in the pull request title. A card that does not fit this run goes in `cards/preview/deferred.json` as `"<ID>": "<why>"` and plays for its stats.
8. **One pull request**, from `claude/card-previews`: cards added, cards moved to `listed`, corrections, cards deferred, sources used, and what could not be read. `npm run typecheck`, `npx vitest run cards/test` and the new cards' tests pass first.
9. **Record the run**, also when there was nothing to do or something failed: comment on the open issue titled "Card update log" (create it the first time) with the date and one line.

   `gh api repos/{owner}/{repo}/issues/<n>/comments -f body="2026-12-28: no new cards."`

A corrected record on a scripted card fails that card's test (its text hash) until the script and tests are redone in the same run. After the first run, check that the log comment shows the owner as its author: the watchdog ignores anyone else's.

Cards that are not previews join the decks of the seeded tests. If `server/test/leaks.test.ts` then fails because a game no longer reaches its position ("expected kind 'choose'"), find a new seed and action count for that row; do not loosen the check.

The tournament-deck job writes nothing under 10 events or 500 decklists and says so in its run summary. If it stays held back, the organizers' decklists are probably private; the file keeps its last lists.

## When a card's source catches up

`cards:update` lists where optcgapi or Limitless differ from a preview record. Once a card is `listed` and a source has it: delete the preview file; where the source is wrong, write a normal override (`cards/overrides/<ID>.json`); run step 5.

## The watchdog

`card-watchdog.yml` (daily) opens "Card updates need attention" when the data job or this session has been silent for 5 days, or a release is within 14 days with cards missing or unfinished. Fix the cause; it closes the issue itself. GitHub switches schedules off after 60 days without repository activity.
