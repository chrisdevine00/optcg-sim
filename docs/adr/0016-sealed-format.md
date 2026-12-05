# ADR 0016: A sealed format in the engine, and the six-colour event Leader

**Status:** Accepted, 2026-12-04 (owner decision: the plan approved that day, slice 3) · **Amends:** ADR 0003 (the public engine API)

## Context
The owner asked for "a sealed mode for op18. look to see how those events are played and then create a mode where I can simulate that style event and play against an opponent", and, asked which Leader: "Rainbow Luffy. Most Sealed Tournaments use this leader. Please be sure to get this correct."

How sealed is played, from Bandai's own documents (read 2026-12-04):
- **The sealed rules sheet** (`tournament_rules_manual_op02.pdf`, the sheet the OP-18 release event page links as "Rules for Sealed"): six packs suggested, the same number for every player; "players build a 40-card deck"; players bring a 10-card DON!! deck; players "can ignore deck colour requirements based on their leader"; "There is no 4-card limit"; the unused cards are a sideboard, and cards may be swapped between games while the deck stays legal; "a Swiss draw format" is suggested. Nothing else is changed, so Life comes from the Leader. An older version of the sheet (`..._op03.pdf`, used by the Sealed Battle events) says to use the Leader handed out at the event; the current one says "You may bring your own leader".
- **Floor Rules v1.6.0:** best of one, 35-minute rounds.
- **The Leader.** Stores decide; many run "Rainbow Luffy leader only". The card is a Monkey.D.Luffy Leader of all six colours, 5000 power, Strike, Straw Hat Crew, with two lines of text: "This Leader can only be used in designated events according to the rules." and "This Leader is treated as a card with all card names, types, and attributes according to the rules." It has no number and is not on the official card list; the text comes from optcgapi's promo rows and matches retailer listings and the Asia "8 Packs Battle" rule sheet. The 2023 printing shows 4 Life; Bandai's errata of 17 November 2023 makes it 5, and later printings print 5. The card data has three rows for it: `P-700` (5 Life), `P-800` (4 Life, the 2023 printing) and `P-900` (5 Life, Sealed Battle 2024 Vol.2).
- **Not published:** what a pack holds. Counts of opened English boxes give 12 cards: 7 Commons, 3 Uncommons, 2 Rare-or-better, with about 4 Leaders, 7 Super Rares and 0.6 Secret Rares in a 24-pack box.

The engine could not start such a game: `createGame` checks both decks with the CR rules (50 cards, the Leader's colours, 4 copies), and replaying a saved game runs the same check. `GameSetup` had no format.

## Decision
- **`DeckFormat` gains `sealed`** (`engine/src/deck.ts`): exactly 40 cards (`SEALED_DECK_SIZE`); no colour check; no copy limit; no ban or rotation check; the Leader must be an event Leader; and, when the caller passes the pool, every copy must come from it (`notInPool`). `deckSizeFor(format)` and `copyLimitFor(format)` export the numbers, and the deck builder reads them instead of keeping its own.
- **`GameSetup.format?: 'sealed'`** (`engine/src/api.ts`, the frozen public API). `createGame` checks both decks in that format. It is saved with the game (`record.start.setup`), so a sealed game resumes and replays. Omitted, nothing changes: every existing record replays as before, and `ENGINE_VERSION` is not bumped.
- **Event Leaders** (`EVENT_LEADERS` = `P-700`, `P-800`, `P-900`; the list itself is `EVENT_LEADER_IDS` in `@optcg/cards`): legal in a sealed deck only (`eventLeader` in every other format, which also corrects the data's "legal in Extra Regulation"); and a check of such a Leader's name, type or attribute holds (`Def.allIdentities`, read in the one matcher, `effects/eval.ts`).
  - *Readings:* "If your Leader is [X]", "has the {X} type" and "type includes" are true, and a `not` of such a check is false. It is multicoloured (six colours); a condition that needs a one-colour Leader is false. Its printed type and attribute still read as printed where something lists them.
  - **No script.** A script must cite verified card text, and these cards cannot be verified against the official list. Their text is rules, not an effect, so the engine applies it, and `automation()` reports them as having nothing to script.
- **The app's sealed events use `P-900`** (5 Life), for both players.
- **Packs** (`cards/src/packs.ts`, `cards/data/packs/OP-18.json`): slots and odds as data, marked `estimate` with their source; `openPack(spec, draw)` takes its random numbers from the caller, and the app passes the engine's seeded generator, so a pool is its seed.
- **The AI** (`ai/src/sealed/build.ts`, `ai/src/knowledge.ts`): a deck from a pool by printed value along a cost curve; and, for an event Leader, a prior of the sealed set at pack rates in place of tournament lists. The event Leader has no playbook, so the default one (from the AI's own deck) applies.

## Alternatives rejected
- **Checking sealed decks in the app only**, and starting the game through a scenario (which skips deck validation). Rules would live outside `engine/`, and a scenario has no mulligan.
- **A ruleset object on `GameSetup`** (deck size, copy limit, colours as separate options). More surface on a frozen API for one format; a second format can add a second literal.
- **The Leader from the player's packs, or any Leader.** Both are allowed by the current sheet. The owner chose Rainbow Luffy; six packs hold about one Leader, often none.
- **`P-800` with its Life raised to 5 in the engine.** The data would say 4 and the game 5. `P-900` prints 5.
- **Scripts for the three cards** carrying an `allIdentities` clause. Tried: three tests require a scripted card to be verified against a cited source and to have its own test file; the citation would have been a retailer listing.

## Consequences
- A sealed game is an ordinary game with 40-card decks: Life 5 from the Leader, a 10-card DON!! deck, the same mulligan.
- Colour is not checked in a sealed deck even though this Leader has every colour, so a later choice of another Leader rule needs only the Leader check changed.
- The pack odds are estimates and the app says so wherever it shows them. A set is added by adding its pack file.
- `P-800` shows 4 Life in the card browser, as printed. It is not used.
