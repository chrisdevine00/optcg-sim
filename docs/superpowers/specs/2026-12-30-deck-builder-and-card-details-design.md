# The deck builder and a card's details: design

Approved by the owner on 2026-12-30 in Figma (file `rzQazGYVgalj7XLAbEOJjo`, sections 9 to 12): "I like it. build everything in preview." Nothing is pushed until the owner says so.

## Why

- A card in the deck builder could not be opened, its − and + were ambiguous between two rows of cards, and a deck row held an Art button nobody needed.
- Details looked and behaved differently on the site, in a game and in training. The owner: "a lot of times I couldn't scroll when I needed to on mobile and I couldn't launch the detail at all in other cases."

## What was wrong (reproduced on a 390 × 664 touch screen)

| Where | Fault | Cause |
|---|---|---|
| Site | At the end of the window, or beside its scroller, a swipe moves the page behind it | No scroll lock, no `overscroll-behavior` |
| Site | The versions scroll inside the scrolling window | A second scroller, 232 px high |
| Site, phone | The close button scrolls away | `position: static` at 560 px and less |
| Game, phone | The text is cut off and cannot be reached | A held card is drawn 646 px high with up to 866 px in it, takes no touch, and goes when the finger lifts |
| Game | A tap on a card of yours that can act never offers its details | Only a card that can do nothing opens |
| Training, phone | A tap opens nothing | The reader is not drawn on `phone` and `line` |
| Deck builder | A press on a card does nothing | No click handler |

## Rules for every details view

1. One scroller, and it holds everything under the name. A swipe anywhere on the view moves it. The page behind never moves.
2. Name and close stay in view.
3. The order is: name, types, what you can do here, the numbers, the text, the card number.
4. A tap or a press on any face-up card leads to its details, in one step or by the card's name in the bar. Nothing depends on keeping a finger down.
5. Not shown: rarity, set, block, verification, sources, repairs. A warning shows only when something is wrong (effect not automated, banned, not out yet).

## Site window (`cards/Inspector.tsx`)

Desktop 912 px wide (card 368, words 440, padding 32, gap 40), the same height for every card. iPad upright 770 (card 280). Phone: the full screen, card 208 beside the numbers, what you can do here in a bar at the foot.

Versions stand under the card and wrap; one press uses one (in the deck in the builder, everywhere elsewhere), "Use in every deck" is a link beside its name. The slot after the types: nothing in Cards; "4 in this deck" when reading a deck; − 4 + and "Deck: 50 of 50" in the builder; the event's own in Sealed, with no versions.

A whole deck (`DeckPreview.tsx`) uses the same window: Play and Edit (or the choice, in Setup), Characters, Events, Stages, the list, then its description, cost curve, source and star.

## Game

- **Beside the mat** (computer, iPad on its side): 352 px over the opponent's side; 512 with a smaller card for a text over 200 characters. Upright iPad: 400. Never over the bar.
- **Side panel:** the whole card at the panel's width when there is room.
- **Phone:** a sheet from the foot of the screen, at most to 56 px under the top. A press above it closes it.
- **Opening:** a finger held on a card opens it, and it stays. A tap on a card that cannot act opens it. When a tap selects a card, the bar says its name, and a press on the name opens it.
- State under the name ("2 DON!! · Rested"); a changed number is green or red with what it was. No art choice. The list of moves goes: the bar and the card's own menu have them.
- Kept from before: the corners that resize it, the wheel, the passing preview under the mouse.

## Training

The same view, under the task. On a phone the same sheet, below the guide's strip.

## Deck builder

Header: back, the Leader's card (opens its details), name, "My build · Standard", ⋯ (Rename, Change Leader, Change format, Allow preview cards, Import a list, Export, Play against it, Delete deck), Play. Search and Filters. Cards with a count tag, no controls; a press opens details. Rows: cost, picture, name, − 4 + at the end. One line of checks; Play is off until the deck is legal. Phone: tabs "Add cards" and "Deck: 50".

Filters: a panel from the button (full screen on a phone, with "Show N cards"). Kind, Cost, four switches. "Filters, 2" counts what the player changed. Chips under the search take one off. An empty result says why, and offers the cards a filter hides.

Cards of the deck are no longer first in the grid.

## Rejected

- Closing a held card on lift (2026-12-22): it cannot be scrolled.
- Opening details on every tap in a game: a tap plays and attacks, and the sheet would cover the bar that asks.
- A second scroller for versions or text: it is the fault being fixed.
