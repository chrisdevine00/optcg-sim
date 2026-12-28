# Product

<!-- impeccable:product-schema 1 -->

Captured with the owner on 2026-12-09 (Impeccable `init`). `PROMPT.md` stays the source of truth for what to build; this file is the product record that design work reads. Where the two disagree on design, the entries marked "owner, 2026-12-09" are the newer decision.

## Platform

web

## Users

- **First user: the owner.** An OPTCG player who knows the rules, owns physical decks, and wants to get better at strategy and understand the competitive meta without grinding hundreds of paper games. He is a UX director; the bar for interaction design is professional.
- **Others later.** The door stays open for other OPTCG players, never at the owner's expense (owner, 2026-12-09: "Me first, others later").
- **Situation:** at a desktop, playing full games against the AI, training a main deck (Franky today) against the meta, running sealed events, and watching the AI play.

## Product Purpose

A browser-based One Piece Card Game simulator that is also a strategy teacher. Four jobs: play rules-accurate games against an AI; learn the game; learn strategy (coach, post-game review); learn the meta. Success for the design work that starts 2026-12-09: the owner wants to play it, and during play his eyes stay on the board.

## Positioning

The closest product, SeaKing, tells you that you missed lethal; this one teaches you how to see it next time. It runs on a rules-accurate engine (1,404 official Q&A rulings audited), with real card art loaded at runtime.

## Operating Context

- Real play happens at a table, on the official One Piece playmat, by handling cards: picking them up, tucking DON!! under a card, turning a card sideways. The owner wants play in the app to feel like that.
- Modes in use: Play against the AI, Train (plans, hard matchups, board lessons, mulligan drill), Hands-on table (the player does the table's bookkeeping by hand), Watch the AI, Sealed, Decks and the deck builder, Meta, Progress, Settings.
- A static site on GitHub Pages, without accounts; everything is saved in the browser. The one server (`server/`) is for playing with friends, and only a build that has its address uses it.

## Capabilities and Constraints

**Fixed (owner, 2026-12-09):**

- **No shipped art.** Card and Leader art loads at runtime. The repo holds three official images only: the deck card back, the DON!! card back and the DON!! card front.
- **Desktop first.** Designed at 1280×720 and 1920×1080 first, then iPad both ways up. Phone portrait is out of scope.

**In force today, open to change (owner left these unticked as fixed; not dropped):**

- The Play page bundle cap of 215 KB gzipped (214.3 KB on 2026-12-09).
- WCAG 2.2 AA and a full game by keyboard.

**Stated in the owner's brief of 2026-12-09:**

- Reduced motion and Effects "Calm" are respected in everything new.
- American English in all user-facing text.
- Rules logic lives only in `engine/`. The UI asks the engine what is legal.

**Undecided:**

- The product name. "OPTCG Sim" is a working name; the name and logo are decided with the design direction (Step 5, decision D1).
- Decisions D2 to D10 in the owner's plan of 2026-12-09.

## Brand Commitments

Binding, in the owner's words (2026-12-09):

- It should feel like a game you want to play, not a dashboard or a class.
- The board should be close to the real One Piece playmats, and play should feel like handling cards at a table.
- Leader and card art exist for everything and are underused.
- Far fewer words on every page.
- A slight sense of a z-axis when cards are picked up; effects that are noticeable without being intense; hints with more presence, such as a spotlight on a card.

**Retired (owner, 2026-12-09: "Replace them"):** PROMPT.md's "chrome is quiet, dark, and low-contrast", "feels like a well-made tool" and "do not imitate the official brand look". The game feel wins everywhere. Still no Bandai logos, and no Bandai art beyond the three shipped images.

Unofficial, non-commercial fan tool; not affiliated with or endorsed by Bandai, Shueisha or Toei Animation. The disclaimer stays in the footer of every page.

## Evidence on Hand

- The owner's desktop review of release 1.1.0 (2026-12-09): 17 slices with "done when" tests, a Keep list, and decisions D1 to D10 (`claude-code-prompt-design-revisions-2026-12-09.md`).
- The existing design record: `docs/design/` (`board.md`, `visual-system.md`, `tokens.css`, wireframes and comps `22-playmat.html`, `23-comp.html`, `24-interactions.html`).
- Card scans for every card at runtime (optcgapi; Limitless for OP-18), and the three shipped images in `app/public/card-backs/`.
- No logo exists. Sound effects are designed in `docs/design/sound.md`.

## Product Principles

1. The board is the product: actions, prompts and hints live on or beside the cards they concern.
2. Play like a table: what a hand does with a card at a real table is what the pointer does here.
3. Art leads, words follow: one line where a paragraph stood, detail on request.
4. The engine decides what is legal; the interface only shows and asks.
5. Effects have presence, and the player can always turn them down.

## Accessibility & Inclusion

Today the app is tested against WCAG 2.2 AA with automated checks on every route and is playable by keyboard; manual screen-reader passes are pending. The owner has not fixed this standard for the new design work (see Constraints). Reduced motion and Effects "Calm" are binding.
