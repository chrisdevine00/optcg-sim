# Deck codes and names: implementation plan

**Goal:** move a deck between this app, Limitless, OPTCGSim and a friend with one copy and one paste, and make a deck's name easy to change.

**Spec:** `docs/superpowers/specs/2027-01-01-deck-codes-and-names-design.md` (approved 2027-01-01: "Build it"). Built in one session, test first, with one fresh review of the whole branch at the end.

**Architecture:** codes and links are read and written by pure functions in `cards/src/deckcode.ts`. Whatever is pasted becomes a plain list plus what came with it (name, format, art), so the list parser, its report and its fixes stay the one way in. Legality is the engine's.

**Constraints:** no new dependency; nothing fetched; no change to the playmat; old formats still read; Play's bundle under 227 KB; one gold button on a screen; 44 px touch targets.

**Most likely to bite a player:** a link cut by a chat app; text around a link ("try this: ..."); a card this copy of the app does not know; the same link opened twice; a rename left empty.

| # | Files | Gives | Proven by |
|---|---|---|---|
| 1 | `cards/src/deckcode.ts` | `encodeDeckCode`, `decodeDeckCode`, `limitlessLink`, `readPaste`, `cleanDeckName` | `cards/test/deckcode.test.ts`: every meta and starter list there and back; each character changed; each cut length; newer, too long, random text |
| 2 | `store.ts`, `names.ts` | `autoName`, `suggestName`, `isUnnamed` | `app/test/deck-names.test.ts` |
| 3 | `ImportDialog.tsx`, `importing.ts`, `DecksRoute.tsx`, `Editor.tsx` | Import on Decks, `/decks/import#d=`, file button, name, Save deck | `app/e2e/deck-codes.spec.ts` |
| 4 | `ShareDialog.tsx` (was `ExportDialog.tsx`) | Link, OPTCGSim, Limitless, other formats | the same |
| 5 | `DeckName.tsx`, builder header, `DeckGrid.tsx` | name as heading, pencil, rename on tiles | `app/e2e/deck-names.spec.ts` |
| 6 | docs, audit routes, old specs | STATUS, DECISIONS, flows F17, CHANGELOG | the suites; screenshots at phone, iPad, desktop |
