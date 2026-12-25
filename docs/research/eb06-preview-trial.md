# Trial: EB-06 before release (2026-12-24)

The first run of `docs/runbooks/card-preview.md`, done in a local session, 36 days before EB-06 (2027-01-29).

## Result

3 cards added, scripted and playable: EB06-022 Arlong, EB06-045 Nami, EB06-047 Monkey.D.Luffy. All `revealed` (unconfirmed). Author tests 8, independent tests 29, review PASS (`docs/reviews/m6b-EB-06.md`). Standard legality unknown (no block seen). About half an hour of work, most of it checking sources.

## What could be read

| Source | Result |
|---|---|
| Official product page | No individual cards |
| Official card list | No EB-06 series yet |
| Official news page | No EB-06 reveals in readable form |
| Limitless, optcgapi | No EB-06 |
| opdeckguide.com (33 card numbers) | **Its robots rules refuse Claude. Do not use.** One page was fetched before the rules were read; it was deleted unused. |
| onepiecetopdecks.com (11 cards with text) | A direct download was refused. The page reader (WebFetch) could read it, but it rewords long effects. |
| Card Kaizoku | Not tried: needs their permission |

So only the 3 cards whose effects came through word for word were typed. The other 8 (EB06-001, 002, 009, 016, 036, 053, 055, 058) have text only as a rewording, which is not good enough to script from.

## What this means

- **Before the official list appears, coverage will be thin.** The design's target (playable within about 4 days of a reveal) is not met by what a session can read today: 3 of 11 shown cards.
- **The official list is the real source.** It has appeared 5 to 28 days before release; a set of 60 to 120 cards then fits inside the 2-day target.
- Fan text is unconfirmed: each card says "text may change".

## Not tested

A cloud scheduled session (network access, `gh api` comment author, pull request, viewing a reveal image): none exists yet. The data and watchdog workflows have not run on GitHub.

## Ways to get more cards early

- The owner or a friend pastes card text or a screenshot into a session.
- Permission from Card Kaizoku for its data file.
