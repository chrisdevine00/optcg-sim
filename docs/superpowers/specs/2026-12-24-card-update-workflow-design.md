# Card update workflow: design

Status: draft for the owner's approval, 2026-12-24.

## Why

The owner: "create a card update workflow that should catch every new release and make it playable… knowing how to play cards before they release is paramount."

So every new English card (boosters, extra boosters, starter decks, promos, anything else) should be noticed, and be playable in the simulator before its release date where a readable source exists.

## Goals

- A card with published text is playable within about 4 days of us being able to read it.
- A whole set is playable within 2 days of its official English card list appearing.
- A card that is not out yet is clearly marked and is not legal in Standard or Extra until its release date.
- A broken or silent job reaches the owner by email.
- A bad upstream refresh never damages cards we already have.
- No new bill and no server to look after.

The timing goals assume the owner merges the pull request within a day. Nothing merges by itself.

## Not goals

- Card art for unreleased cards. A preview card shows its text face until a data source has an image.
- Auto-merge, or auto-deploy without the owner's merge.
- Prices, spoilers as news, or a reveal gallery.
- Reading X, or any site that refuses automated reading.

## What is wrong today

`update.yml` runs on Mondays. Its last scheduled runs failed: optcgapi.com timed out, returned 18 broken OP-18 rows, or had one unreadable type line that stopped the whole run; one run hit a GitHub outage. The meta job shows green while GitHub refuses to open its pull request. It only sees released cards, and a new product must be added to a list in code (`LIMITLESS_PRODUCTS`).

## Facts this design rests on

- Next products (official English product pages): EB-06 2027-01-29, OP-19 2027-03-05, PEB-01 2027-04-23.
- Official full English card lists have appeared 5 to 28 days before release. Reveals start about 60 days before.
- The official EB-06 product page lists no individual cards. Official early reveals are mostly images posted on X, which refused a fetch. **So before the official card list appears, early cards will probably come from fan pages.** The trial run has to show which sources really work.
- optcgapi, Limitless, punk-records and the official card list had no EB-06 cards on 2026-12-24.
- The official site has no robots.txt and no terms page we could find. Its footer says text, images and data may not be reproduced without permission.

## Approaches considered

| | What | Trade-off |
|---|---|---|
| A. Repair the weekly job | Fix the failures and reject bad data | Cheap, but cards are playable only after release |
| **B. Follow the reveals (chosen)** | A free GitHub job for released data, plus a scheduled Claude session for new cards | Meets the goal. Loosens one rule of ADR 0007 and uses Claude plan usage |
| C. A fan spoiler feed | Card Kaizoku's data file | Faster, but needs their permission and its accuracy is unknown |

The owner chose B on 2026-12-24.

## The parts

### 1. The release calendar: `cards/releases.json`

One entry per product: code, name, English release date, expected card count, source link, and (when Limitless is needed) its Limitless page name. It replaces the `LIMITLESS_PRODUCTS` list in code, so a new set needs no code change. The Claude session adds entries when Bandai announces products.

The code learns the `PEB` product type (card ids like `PEB01-001`) everywhere product prefixes are listed today.

### 2. Preview cards: `cards/preview/<CARD-ID>.json`

A card typed from a reveal or the official list: all printed fields, the source link and date, and where it came from (`official` or `fan`) and in which language.

`cards:update` reads these as its lowest-priority source. `cards.json` and the set files are still only written by the script.

A preview record can also give the printed keywords (Blocker, Rush and so on), so a `revealed` card plays correctly. The tests that require verified text (`data.test.ts`, `dsl.test.ts`, coverage) accept preview cards.

Each built card gets:

- `preview`, while a preview record exists: `revealed` (not yet checked against the official English card list) or `listed` (checked);
- `availableFrom`: the release date of the product in the card's number (`EB06-012` takes EB-06's date), **whatever source the card came from**. Reprints keep their old numbers, so they are unaffected. A promo has no product: its preview record may give a date.

Rules:

- A card is `verified` only when `listed`.
- **While a preview record exists, its text and stats win.** A real source (optcgapi or Limitless) adds the image and printings, and any difference is listed in the pull request. The data job never edits or removes preview files.
- The Claude session settles differences. Once the card is `listed` and a real source has it, it removes the preview file and, where the source is wrong, writes a normal override.
- When the official card list differs from what was typed, the card is corrected, its script re-checked and retested, and it moves to `listed`.
- A promo with no announced date is legal once it is `listed`. A promo that reaches us only from a real source is already out.
- Japanese-only text is translated only when a set is within 14 days of release and no English text exists. It is marked as translated.
- A fan source is used only when no official page can be read. Sites that block automated readers are left alone.
- Reveal images are read, never saved in the repository.

### 3. Release-day gate (engine)

`deckIssues` takes today's date (UTC). A card with `availableFrom` after today is an `unreleased` error in Standard and Extra. The app and the friend-play server pass the date; the engine does not read a clock. So a set becomes legal on its release day with no job having to run.

One shared "is it released" check also keeps unreleased cards out of the Standard-legal filter, meta and training data, AI and random card pools, and Sealed. Coverage figures count released cards, with preview cards shown separately. `newestSet` ("data through OP-18") means the newest released set.

### 4. In the app

- A "Preview" chip with the release date on the card and in the deck builder. A `revealed` card adds "text may change".
- Unscripted cards keep the existing "Effect not automated" chip.
- **Playing before release (approved by the owner, 2026-12-24).** The app has no Free format in the deck builder, Setup or friend play, so the gate alone would make preview cards unplayable. So: an "Allow preview cards" switch on a Standard or Extra deck, honored in solo, AI and friend play. It keeps every other rule.

No other styling changes (a redesign is under way elsewhere).

### 5. The data job: `update.yml` (GitHub, free, Mondays and Thursdays, plus run-now)

Released cards, printings and the meta, as now, with these guards:

- A card we already have is never dropped or damaged by a bad row: it keeps its current data, and the row is listed.
- A scripted card's text is never changed by this job. The change is listed for the Claude session to check against official errata.
- If a refresh changes more than 25 existing cards' text or stats, or loses more than 2% of rows, the run takes new cards and printings only and reports it.
- A new card that cannot be read is skipped and listed. It does not stop the others.
- If one source is down, the others still run. A product in the calendar with no cards yet is normal, not an error.
- A stale or orphaned override is listed and the card keeps its current data.

The job fails loudly if it cannot open its pull request.

### 6. The Claude session (scheduled in the cloud)

Two scheduled tasks share one runbook (`docs/runbooks/card-preview.md`): **Mondays and Thursdays** (always does the work, so its run-now button does too), and **the other five days**, which stops at once unless a release is within 14 days. Each run:

1. Starts from the open preview branch if there is one, with `main` merged in, else from `main`.
2. Checks official news and products for new products, reveals, errata and ban changes. Updates the calendar; for bans, follows the existing ban-list procedure.
3. Types new cards into `cards/preview/`, and moves cards to `listed` when the official card list appears.
4. Adds the product's block number with its source (`new-set.md` step a). With no printed block yet, Standard legality stays "unknown", which warns.
5. Runs `cards:update`. Generated files that conflict after a merge are regenerated, not hand-merged.
6. Scripts and tests each card by `new-set.md` steps d to g: author tests, independent tests by a second agent that re-reads the source itself (this also checks the typing), then review.
7. If a card needs a new engine ability, adds it with its own test and says so in the pull request title. A card that does not fit stays "Effect not automated" and is listed with the reason.
8. Keeps **one** open pull request, on the branch `claude/card-previews`.
9. Records the run as a comment on a "Card update log" issue, so the watchdog sees it without a merge.

It reads official pages the way a person would: only what the run needs, a few seconds apart, no crawling. It never downloads art into the repository.

What the Claude Code docs say about scheduled cloud sessions (read 2026-12-24; the feature is a research preview):

- The network is limited by default, so the card sites must be added to the environment's allowed domains.
- It can run `npm ci` and unit tests, and push to `claude/` branches. Browser tests are left to CI.
- Opening pull requests and writing issue comments should work (REST through `gh api`) but must be proven by the first run.
- A failed run sends no email, and "Succeeded" does not mean the work was done. So the run record and the watchdog are required.
- Whether it can view a reveal image or fetch pages outside the allowed domains is not documented. The first run tests both.
- Run-now is a button on the task's page. The session cannot change its own schedule.

### 7. Failures: a watchdog (GitHub, daily)

One issue, "Card updates need attention", opened or updated (GitHub emails the owner) when:

- the data job has failed, or not succeeded in 5 days;
- the Claude session has not recorded a run in 5 days;
- a release is 14 days away or less and cards are missing or unscripted on `main` (for example, "EB-06 in 10 days: 40 of 68 in, 35 scripted; 28 more waiting in the open pull request"). Cards listed as deliberately unfinished do not count as unscripted.

The issue closes itself when all is well.

### 8. ADR 0018 (amends 0007)

A scheduled Claude session may read official pages at person scale to type in and check cards. The bulk pipeline still never fetches the official site. This puts card text from those pages into a public repository, and the site's footer says reproduction needs permission. The owner accepted this by choosing B; if Bandai objects, preview files and the session are removed and the data job carries on.

## Costs

- GitHub Actions: free for a public repository.
- Claude: the owner's plan usage, no per-card bill. A 120-card set is about 4 to 8 hours of agent work, EB-06 about 2 to 3. Token use has not been measured.

## What the owner does

- Turn on "Allow GitHub Actions to create and approve pull requests" (repository Settings, Actions, General).
- Approve creating the scheduled cloud session, and allow it to reach the card sites if its settings require it.
- Merge the pull requests.

## Testing and trial

Test-first: the guards (with the 2026-12-18 and 12-21 bad rows as fixtures), preview merging, the release gate, the calendar and the watchdog's rules.

Trial: one real run on EB-06, on this branch, before the pull request. It reports which sources could be read, how many cards were typed, scripted and tested, how long it took, and what failed. The scheduled session is not switched on until the trial has been seen.

## Left to the builder

File layout inside `cards/`, the exact form of the run record, chip wording, and how the guard thresholds are configured.
