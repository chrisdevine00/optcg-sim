# ADR 0018: A scheduled Claude session types preview cards from official and fan pages

**Status:** Accepted, 2026-12-24 (owner decision) · **Amends:** ADR 0007, ADR 0014 · **Design:** `docs/superpowers/specs/2026-12-24-card-update-workflow-design.md`

## Context
The owner wants every new card playable before release. No data source we use carries unreleased cards in time, and Japanese release dates now give almost no lead over English ones.

## Decision
- A scheduled Claude session may read official pages at person scale to type in and check cards (`cards/preview/`, `docs/runbooks/card-preview.md`), and fan pages when no official page can be read, marked as such.
- The bulk pipeline (`cards:update`, `update.yml`) still never fetches the official site.
- Scripting stays agent-run, never in CI (ADR 0014); it now also runs in a cloud scheduled task.
- Unreleased cards are held out of Standard and Extra by date, unless a deck allows preview cards.

## Consequences
- Card text read from official pages goes into a public repository. The site's footer says its text, images and data may not be reproduced without permission; the owner accepted this. If Bandai objects, the preview files and the session are removed and the data job carries on.
- Text typed from a reveal can be wrong. Such cards say "text may change" until checked against the official list.
- The session uses the owner's Claude plan.

## Alternatives rejected
Repairing the weekly job only (cards playable after release). A fan spoiler feed (needs its owner's permission; accuracy unknown).
