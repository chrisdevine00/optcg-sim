# A simpler menu, and a home you play from

The owner approved concept A on 2026-12-28, with B's layout for changing the deck or the opponent.
The owner approved this document the same day. Nothing is built: the screens are drawn in Figma first
(page "Menu and home"), the owner checks them, then the app is built.

Concepts (private to the owner): https://claude.ai/artifact/7jnzVmixgpsBfWdxysPz6f. The sketches
below are enough to build from. Items marked **(call)** are proposals made while writing this up,
not things the owner has said.

## Why

"There's too much going on." The menu has nine items, Home has 26 things to press, and starting a
game with a deck you choose goes through Home, a setup page and a dialog. The owner wants to be in a
game almost at once, with a favorite deck or one picked on the spot, on a screen that shows "this
deck versus that deck".

**Goals**

- A returning player starts a game with one press from the home screen.
- Changing the deck or the opponent happens on that same screen: open, pick, Done.
- Three menu items, plus My games and a gear.
- Every feature and every address that works today still works.

**Not in scope:** phone portrait as a designed layout; the board; the contents of Learn, Progress,
Settings, the deck builder, guides, Sealed and Watch; resuming an unfinished game (the store has a
slot for one, but nothing writes to it).

**It fails if** the home screen becomes a dashboard, a second yellow button appears on it, or a
feature can only be found by someone who knows its address.

## The menu

    O OPTCG SIM   Play  Decks  Learn                              My games  (gear)

| Item | Goes to | Current on |
|---|---|---|
| Logo, Play | `/` | `/`, `/play`, `/sealed`, `/watch`, `/friends` |
| Decks | `/decks` | `/decks`, `/meta`, `/cards`, `/train` and everything under them |
| Learn | `/learn` | `/learn`, `/drills`, `/rules`, `/tutorial` |
| My games | `/reviews` | `/reviews`, `/progress` |
| Gear, named "Settings" | `/settings` | `/settings` |

- No address changes, so old links and bookmarks keep working.
- **Decks** gets three tabs at the top of the page: Decks, Meta, Cards. They are links to `/decks`,
  `/meta` and `/cards`, shown on those three pages only. Pages under them (a deck, a guide, the
  matchup grid) keep their own back link.
- **Train** loses its button on Home. Each training deck's row on Decks has "Matchup plans", which
  opens `/train/<deck>`. The plans keep their own pages.
- **My games** is today's Reviews list, renamed, with a column beside it: what to work on, games won
  and lost, lessons done, and "All my progress" to `/progress`. That page keeps everything it has.
- **Friends:** the friend-play branch adds a tenth menu item for devices that joined a group. It
  becomes "Play a friend" under Other ways to play, shown to the same devices only.

## The home screen

    +------------------------------/-------------------------------+
    |        [ your Leader ]      /        [ their Leader ]        |
    |                          [ PLAY ]                            |
    |             You           /             Pirate AI            |
    |           FRANKY         /                ENEL               |
    |          Standard       /              Consistency           |
    |       ( Change deck )  /            ( Change opponent )      |
    | Last game: lost to Linlin  Review it      Other ways to play |
    +--------------------------------------------------------------+

- It replaces Home and the New game page. `/` and `/play` both show it. An address with a deck or
  opponent in it (`/play?p1=...&opp=...`) opens it with those chosen, and `start=1` still goes
  straight to the game. All the parameters Setup reads today are kept.
- **Play** is the only yellow button. Pressed, its plate turns to VS and the game opens. The
  3.2-second versus intro is not shown after it: this screen already was that screen **(call)**.
  The VS holds at least 0.9 s, or until the game has loaded. Rematches, links, Sealed and Watch keep
  the intro.
- **What it opens with (call):**
  - Your deck: the last one you picked here, or today's main deck if you never picked.
  - Opponent: until you pick one, the next matchup, as Home suggests today: it moves on as you play.
    A deck without a matchup plan gets Kaido. Once you pick an opponent, it stays until you change
    it. Train still offers the next matchup.
  - Level: the last one you picked, or Pirate.
  - Only picks made on this screen are remembered, at the moment of the pick. Games opened from an
    address, Train, Meta, the tutorial or a sealed event never change them. Two on this device and
    the game options last until you leave the page; they are not remembered.
- **Bottom left** shows one line, the first that applies: "Continue the tutorial, step 4 of 8";
  "Last game: lost to Linlin. Review it"; "Learn the game" if the tutorial was never finished;
  otherwise nothing. "Start the tutorial again" moves to the tutorial's row on Learn **(call)**.
- **Other ways to play** (bottom right, opens upward): Play a friend, Two on this device, Sealed
  event, Watch the AI.
- **First visit:** today's question ("Have you played One Piece Card Game before?") still comes
  first, alone. "I know the rules" now shows the face-off, against Kaido, Pirate AI, as its text says.
- The offline line stays. The card-data line moves to About. The disclaimer stays in the footer.

## Changing the deck

    +--------------------------------------+-----------------------+
    |                                      |  YOUR DECK            |
    |   [ your      ]   You                |  [ Leader or build  ] |
    |   [ Leader,   ]   FRANKY             |  Favorites            |
    |   [ larger    ]   Standard           |  > Franky    7 won... |
    |   [           ]   [ DONE ]           |    Enel      2 won... |
    |                                      |  Every deck           |
    |                                      |    Linlin    0 won... |
    |                                      |  Build a deck         |
    +--------------------------------------+-----------------------+

- Your side grows to fill the left; the opponent's side becomes the list. Play is hidden, and Done
  takes the yellow.
- Pressing a row changes the big card at once and saves the choice. There is nothing to cancel:
  Done, Escape and the browser's Back all return to the face-off **(call for Escape and Back)**.
- A row is the Leader's picture, name, build, and your record with that deck ("Not played yet"
  without one). A saved deck shows its own name, with the Leader below it.
- The record counts finished games against the AI with that deck, whatever the opponent. Rewound
  games and games replayed from a review do not count, as on Train today.
- Favorites come first, then Every deck: your own, training decks, then tournament lists. A favorite
  is not repeated below. With no favorites, that heading is left out.
- A saved deck that is not legal is listed with its problem count and can be picked; see "When Play
  cannot start".
- "Build a deck" opens `/decks`.

## Changing the opponent

The mirror image: their Leader grows on the right, your side becomes the list, headed "Against".

- The four AI levels sit on top: Rookie, Pirate, Warlord, Emperor. They change the level only, never
  the deck. Each level's one-line description shows under the control when it is chosen **(call)**.
- A search field like the deck list's goes under the levels. The concept left it out, but every
  tournament list can be an opponent, which is too many to scroll **(call)**.
- The order is tournament lists by share, then training decks, your own, and the two tutorial decks.
  The record in a row is yours *against* that deck, with any of your decks. Saved games know the
  opponent's archetype, not its exact list, so lists of one archetype show the same record, and your
  own and the tutorial decks show none. The saved-game format does not change **(call)**.
- **Game options**, at the foot, swaps the list for today's options: who chooses first, skip empty
  windows, always skip to my decisions, seed, and "What plays automatically". A back link returns to
  the list. Not drawn yet.
- **Two on this device** uses the same screen: the levels are replaced by the two name fields, "You"
  and "Pirate AI" by those names, and the row records are left out. Choosing it opens this list.
  "Play the AI" on the same panel goes back. Not drawn yet.

## Favorites

- A star on each deck's row on Decks and on the deck's preview adds or removes a favorite.
  Any number; newest last. They are saved in this browser.
- "Main deck" goes away as a setting and as words. The stored main deck becomes both the deck the
  home screen opens with and the first favorite, once. "Make this my main deck" becomes the star.
- Progress and Train, which start from the main deck today, start from the home screen's deck, so
  picking another deck there changes what they open with.
- Settings' export does not carry favorites, as it does not carry the main deck today **(call)**.

## Long names, small windows, motion

- Names shrink to fit their longest word and wrap to two lines at most, as the playmat branch's
  versus screen does. "Vegapunk" just fits at full size beside the larger card; "Donquixote
  Rosinante" must take two lines without touching the card or the button.
- **iPad portrait:** the halves stack, yours on top. When changing, the side being changed takes the
  top and the list the lower part, in two columns. For the opponent, their half moves to the top.
- **Narrower than 768 px, or zoomed in:** one column, scrolling, nothing cut off at 320 px wide.
  This is for zoom, not a phone design.
- The sides slide and grow for 320 ms. With reduced motion or Calm effects they change at once.

## When Play cannot start

- While cards load, Play stays in place, dimmed and named "Loading". The rest works.
- If a deck has a problem or its cards did not load, Play is off and one sentence under that side's
  name says why, with "Fix it" (to the builder) or "Retry".
- A remembered deck that no longer exists falls back to the built-in one, as today. A remembered
  opponent falls back to today's suggestion.
- The home screen appears without waiting for saved games. Records and the last-game line fill in
  when they are ready, in space already held.

## Keyboard and screen readers

- The page keeps one `h1`, for screen readers: "Franky against Enel, Pirate AI".
- Opening a list moves focus to its heading; closing returns it to the button that opened it.
- Each list is one radio group: arrows move and choose, Tab leaves it. Typing in the search does not
  change the choice.
- The side that is hidden or covered cannot be reached. Every target is at least 44 px.

## Approaches considered

- **A, face-off, with B's list for changes (chosen).** Matches the owner's picture of the hero
  screen; one press to play. Costs a press on Done after a swap.
- **B, your deck large with the opponents always listed.** Fastest for changing opponents, but the
  matchup is not the picture.
- **C, face-off with a row of decks under each side.** Changes in one press, but busier, and it shows
  only a handful of decks.
- **Play instead of Done in the lists.** Saves a press, but gives the screen two places to start.
  Done was shown to the owner with this trade-off and approved.

## Constraints

- Build after both open branches are in `main`: playmat (PR 1), then friend play (PR 2). They change
  the header, the versus screen, the setup and Settings.
- The opening dice from the playmat branch still roll after the VS: skipping the intro must not skip
  the dice.
- The first page's JavaScript stays under 100 KB gzipped, and Play under its own cap. The face-off
  loads after the first paint, as the main deck card does today.
- No card images in the repository. Rules and deck legality come from the engine and the existing
  deck check.
- Watch keeps the current step-by-step setup.

## Done means

- From `/`, a returning player reaches a game with one press; a swap adds three (open, pick, Done).
- Every address the app has today opens the same thing, except `/` and `/play`, which open the
  face-off.
- Every option on today's setup page can be reached and still takes effect.
- No page scrolls sideways at 320 px, and the accessibility checks pass on the home screen, both
  lists, the game options and My games.
- Tests written for the old Home, setup page and nine-item menu are rewritten for this behavior, not
  deleted; the reference pictures are remade.
- `DECISIONS.md` and `STATUS.md` are current, and the design docs that describe Home and the menu.

## Left to the builder

Component structure, stored key names, how the panel is recorded for Back, the order of the work, and
exact sizes between the drawn widths. Draw game options and two on this device in the same style and
show the owner before calling them finished.
