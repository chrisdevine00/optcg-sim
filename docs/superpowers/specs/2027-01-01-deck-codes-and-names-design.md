# Deck codes, import, and deck names: design

**Status:** approved by the owner (2027-01-01: "Build it") and built.

## Why

The owner and their friends find decks on Limitless and play on OPTCGSim. A deck should move between those places and this app with one copy and one paste, and go to a friend as one link. They also asked for renaming a deck to be "easy and obvious in this flow and in the general deck building experience".

## What the owner decided

- Read Limitless links and OPTCGSim text first.
- Make two kinds of link: one that opens the deck in this app, and a Limitless link for everyone else. OPTCGSim text must work too: they and their friends use it.
- Upload means paste, or a button to choose a file, which works on a phone.
- An Import button on the Decks page. The deck is shown first, then saved as a new one. Nothing they have is replaced.
- Renaming gets more thought, in the import and in the builder.

## Approaches

| Way | For | Against |
|---|---|---|
| **A. Our own code, holding the whole deck (the pick)** | No server; works offline; never expires; carries name and art; ours to version | A link about two lines long |
| B. Limitless's code inside our link | One format to keep | No name; its art numbers are not ours; breaks if they change it |
| C. A six-letter code looked up on a server | Shortest; can be read aloud | Needs the Cloudflare server, which is not set up; stored decks to look after; no server, no deck |

## What it does

### Import (Decks page, next to New deck)
1. One window: a box to paste in, and **Choose a file** (.txt or .json). Dropping a file still works.
2. What was pasted is recognized without asking: our link or code, a Limitless builder link, OPTCGSim text, the other text lists, or our JSON.
3. The deck shows: the Leader, a **Name** field already filled in, the cards and counts, and anything that is not legal. Problem lines keep today's report and fixes.
4. **Save deck** makes a new deck and opens it. A deck that is not legal can be saved and says so. A list with no Leader can be saved, and the builder asks for one.
5. Import in a deck's menu opens the same window. It fills that deck only if it is empty; otherwise it also saves a new deck.

A Limitless tournament page's address has no cards in it, and that site does not let other sites read its pages. Pasting one says to use "Copy to Sim" there.

### Share (the deck menu's Export, renamed Share)
| Choice | Gives |
|---|---|
| Link to this app (first) | Opens the deck here; carries cards, format, name and chosen art |
| OPTCGSim | `1xOP01-001` lines, the Leader first, nothing else |
| Limitless link | Opens the deck in Limitless's builder; cards only |
| Other formats | The list with names, `4 OP01-016`, and JSON, as today |

Each has Copy. Text and JSON keep Download.

### Opening a link
It opens the same preview, with Save deck. Nothing is saved until that is pressed. The deck is in the part after `#`, which browsers do not send to any server.

### Names
- **Builder:** the deck's name is the heading, with a pencil. Pressing it edits it in place. The Leader and format are the line under it. Enter or leaving keeps the name; Esc brings the old one back; an empty name does too. Rename stays in the menu.
- **New decks:** a deck still called "New deck" takes a name from its Leader when one is chosen ("Zoro deck", then "Zoro deck 2"). A name the player typed is never changed.
- **Import:** the Name field is filled from the link or JSON, or from the Leader.
- **Decks page:** each of the player's own decks has Rename next to Edit.

## Codes from strangers
- The code has a version and a check, so a cut or mistyped one is refused whole: "This deck code is damaged. Copy it again."
- A newer version says to reload the app to update.
- Limits on the length of a code, the size of a file, the number of cards and the length of a name are checked before anything is read.
- Unknown cards are named and left out only with the player's yes. Unknown art falls back to the usual picture.
- Names are shown as plain text. No address in a paste is ever fetched.

## Where it goes
Reading and writing codes in `cards/`, with no page code; legality stays the engine's `deckIssues`; windows in `app/src/decks/`. No new service and no change to the playmat.

## Tests
Unit: every format there and back, every starter and meta list, damaged, cut, too long and newer codes, and a Limitless code checked by hand. Browser, at the project's sizes: import by paste and by file, open a link, save, share, and rename in all three places, by keyboard and by touch.

## Not in this work
QR codes, photos, a public deck page, reading other sites' pages, OPTCGSim's own saved files, short codes from a server.

## Checked and not checked
- **Checked:** a Limitless link built by hand opened the right three cards and counts in its builder, and its own "Copy Import Link" gave the same code back. Its tournament pages' "Copy to Sim" gives `4xOP01-016` lines (read in the page's own script).
- **Not checked:** OPTCGSim itself. Two guides show the same lines and one says the Leader goes first. One real copy in each direction by the owner settles it.
