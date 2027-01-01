# Changelog

All notable changes to OPTCG Sim are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the version is
[SemVer](https://semver.org/). The release number is the app's `package.json` version, which
`version.json` and the About page report. The rules engine's own `ENGINE_VERSION` is separate: it
versions saved game records.

## [Unreleased]

Weekly data refreshes (card data and tournament lists, by their reviewed pull requests) are collected
here and released as patch versions.

### Added

- Import a deck from the Decks page: paste a list, a link or a deck code, or choose a file. You see the
  deck and name it first, and it is always saved as a new one. Links from Limitless's deck builder work.
- Share a deck as a link that opens it here with its name and art, as text for OPTCGSim, or as a
  Limitless link.
- A deck's name is now the title in the deck builder. Press it, or the pencil, to change it; on the Decks
  page too. A new deck is named after its Leader until you name it.
- Learn looks and plays like the new home: a lesson's card, the question it answers, and Play between
  them. All 27 lessons are in a list beside the card, and a lesson's text is there when you want it.
  When you finish, the next lesson is one press away.
- A lesson tells you at a glance how it went: "Nice!" or "Not yet", with the two powers that met.
  Instructions are shorter; "Look closer" has the rest.
- Drills look like the lessons while you play them, too: bigger hands to judge, one clear instruction,
  and the time allowed under "Look closer". On a phone, nothing runs off the instructions any more.
- Drills start from the same screen, remember your options, and end with your result and what to try
  next. Progress shows the course as cards that light up as you finish them.
- Change your Leader's art on Home: press Change deck or Change opponent and pick a version under the
  card. Each side keeps its own, even when both have the same Leader.
- A new home you play from: your deck against the next opponent, with one Play button between them.
  Change either side from a list beside the Leader; your pick is there next time. Star a deck to keep
  it at the top.
- A shorter menu: Play, Decks and Learn, with My games and Settings at the right. Meta and Cards are
  now under Decks. Reviews is now My games, with your last games and what to work on.
- Games start with a roll of the dice. Tap your die, or pick it up and flick it, and it tumbles across
  the mat; your opponent rolls theirs. The higher roll chooses who goes first, a tie is rolled again,
  and only then are the hands drawn. It works against the AI, on one device and with friends. Skip
  lands the dice at once, and with reduced motion they are flat. You can still pick who chooses in
  Setup.
- Sound effects, from real recordings: cards shuffled, dealt, drawn and snapped down, dice that rattle
  and bounce, and a fighting game's swishes, punches and hits for the battle. A crowd cheers a win and
  jeers a loss; a lesson has a ding and a buzzer. They are off until you turn them on, in Settings or
  in a game's menu.
- On the playmat a turn starts with its name sweeping across the middle, blue for you and orange for
  your opponent. With Effects "Calm" or reduced motion there is no sweep: the bar says whose turn it is.
- The playmat, drawn again: your cards and your opponent's fill the screen, with one bar between them
  that says whose turn it is and holds the few buttons there are. It works on an iPad both ways up, on
  an iPhone and on a computer. Drag a card to play it, pull DON!! onto a card, and pull an attack from
  one card to another. Games end with a screen like the one they start with.
- The side panel makes room instead of covering itself: opening a card's details moves the tutorial
  step, the coach, Study or Watch down, so instructions and buttons stay readable. Card details and
  the event log can be minimized or removed, the coach removed, and the tutorial step, Study and
  Watch minimized. "Show" in the game menu brings a section back.
- Dragging feels like moving a card: it follows the pointer exactly, leans into the motion, is
  pulled into a spot as it nears it, snaps to the slot it will really take, and lands there in
  place of the real card. A drop off every spot springs home with "Not there". Cards can now be
  dragged by finger on a tablet; the card rides above the fingertip so it stays in view.
- Hands-on table (Settings → Play, or the game menu): do the table's bookkeeping yourself, as with
  real cards. Draw your card, place your DON!!, stand up your cards, rest DON!! to pay, turn your
  attacker sideways and put K.O.'d cards in the trash, by dragging, clicking, sweeping across your
  DON!!, or pressing Enter. Each part can be switched off, and "Do the rest" (D) finishes the steps
  left. The AI waits while you do them.
- The board works on every iPad both ways up: in portrait it is no longer refused (a smaller
  iPad shows the whole board scaled to the screen). Holding a finger on a card opens its preview
  without selecting it. Added to the Home Screen, the app opens full screen.
- On a tablet in portrait the log and the decision panel sit below the board, side by side, and the
  board takes the whole width, so the cards are larger than in landscape (94 px wide on an
  11-inch iPad, up from 76).
- Every card script is checked against Bandai's official Q&A rulings (all 48 Q&A files): 700
  rulings confirmed with a test each, and 13 cards fixed. Mr.4 & Miss.MerryChristmas (OP18-051) can
  now always place both Characters; Kung Fu Jugon, Fossa, Maser Saber, Color of Observation Haki
  and several OP-16 and EB-02 cards now follow the rulings. 29 rulings that need engine changes are
  listed in `docs/research/qa-audit/README.md`.
- Watch the AI (`/watch`): pick two decks and a strength for each side, and the AI plays both. The
  panel shows the other side's hand and the reason the AI gave for every move. Flag a move with a
  note (the game pauses for it), then copy the notes or download the game to share. The same seed
  plays the same game. Linked from Home, Play's setup and each matchup on the Train page.
- Spandam (OP18-079) as an opponent, with Bandai's official list. Buster Call now plays: it trashes
  every Character, puts Spandam at 0 Life and plays five Vice Admirals from the deck or trash.
- Hard matchups on the Train page for Franky: Rocks, Spandam and Saint Gunko are listed first, and
  "Play next" offers them first.
- A new training list, Franky · Trigger-proof tech: the Standard list with 2 Nola and a 4th
  Monkey.D.Luffy, for decks that remove your Characters with Life Triggers.
- Board lessons for the Franky deck (Train, then a Franky list, then "Board lessons"). Six set
  positions on the real board, each teaching one line in order and saying why: a free Stage every
  turn, Stages as Counters, Zambai's Rush, Franky resting a Blocker and attacking it, Thousand
  Sunny's second attack, and Monkey.D.Luffy stopping a Blocker. The wrong order is refused with the
  reason. The lines are our reasoning from card text.
- Combos by turn. In a game with a Franky list the coach has a Combos tab: what this turn is for,
  which combos are ready now and what the others are missing. The cards of a ready combo are marked
  on the board with a star; a checkbox in the tab turns the marks off. The Train page lists the
  same combos by the turn they start.
- A sealed event for OP-18 (Home, or "play a sealed event" on New game). Open six packs, build a
  40-card deck from what you open (any colours, any number of copies), and play three rounds
  against AI opponents who built from their own packs. Your Leader is the six-colour
  Monkey.D.Luffy ("Rainbow Luffy"). "Suggest a deck" builds a legal 40 you can change, and you
  can change your deck between rounds. Pack odds are estimates: Bandai does not publish them.
- A main deck. New games open with it, Home shows it with your record and the next deck to
  play, and Train lists it first. It starts as Franky · Standard; change it in Settings, or
  with "Make this my main deck" on any deck's preview.
- A page for each matchup of a training deck: the plan, what changes for that exact list, the
  cards to know, the opponent's lists with previews, your record and recent games, and drills.
  Franky now has a plan against every deck in the meta, the mirror included.
- The mulligan trainer can deal hands from your exact list (from a training deck's page).
- Progress shows your main deck's record against each deck it has met.
- Deck preview. A "Preview" button beside a deck (New game, Train, Decks, a Meta guide's lists)
  opens it before you choose it: as a list by cost or as a grid of cards, each with how many
  copies the deck runs. Click a card to read it.
- Deck names say what a list is built for: "Kaido · Tempo tech", "Rocks.D.Xebec · Standard",
  "Franky · Sanji Blocker tech". The tournament a list came from is shown under the name.
- A search now lays its cards out large across the middle of the board. Point at one to read it,
  click to choose, then Confirm. Cards the effect does not allow are greyed. "See the board"
  puts them away for a moment.
- "Spread hand" (or V) lays your whole hand out the same way.
- Effects (Settings, "Effects": Full or Calm; never under reduced motion). Foil on Leaders, Super
  Rares, Secret Rares and alternate arts, with a shine that follows the pointer on the big card
  in the preview. On the board: cards drop in, a hit flashes Life and shakes the board, a K.O.
  bursts, a new turn sweeps a banner, a win shows Victory with confetti.
- Home has a new look and four tiles to the parts of the app a visitor would miss (Train, drills,
  the meta, the rules).
- The tutorial shows where you are in its eight steps, glows around what to do next, keeps lit
  zones pulsing, and marks a completed step with a big "Step complete".
- Training decks and the Train page. Five ready-made decks (four Franky lists and a Luffy
  Green/Purple list) can be picked in Setup under "Training decks". Each has a page under Train
  (from Decks or Learn) that lines it up against every deck in the current meta, biggest first:
  a plan for the matchup, a Play button, and your win-loss record with that deck against that
  opponent. Records count games played from now on.
- When You're at Sea You Fight against Pirates!! (OP05-076) is automated.
- Settings, "Card backs": pick your own images for face-down cards (the card back and the DON!!
  card back). They are stored in your browser only and never uploaded; without one the board shows
  the official backs (see Changed).

### Changed

- A card's preview now lists what you can do with it (play, attack, add to the Counter, choose it),
  the same moves as the bar on the card. In a preview that stays open they are buttons.
- The AI and the coach now know the list of an added opponent (Spandam) when they guess its hidden
  cards. Before, they guessed from the most played cards of every colour.
- Card art in a grid appears at once instead of fading in.
- For maintainers: the nightly Lighthouse run scales its CPU slowdown to the speed of the machine
  it runs on, as the frame tests do, so scores from different nights can be compared; it prints
  the machine's benchmark and the rate it applied, and saves what the main thread was doing.
- DON!! cards are the size of every other card. Yours overlap in a row along your edge; rested
  ones are turned on their side.
- Your hand is held like a fan and shows less of each card until you point at one. Cards on the
  board are about 5% smaller to make the room.
- Page headings no longer show an outline after you navigate.
- Board input, second part. When you are attacked, the card that defends shows the running
  total with Confirm and Take the hit; tap Counter cards in your hand to add them. An Event
  [Counter] in hand can be selected and activated from its own bar. An effect of one of your
  cards is confirmed on that card. A Life card's choice (Use Trigger, Add to hand) sits beside
  your Life. A card you must trash can be dragged to your trash pile, and a Life card you keep
  can be dragged to your hand. The panel on the right still does all of it.
- The tutorial's steps describe the new way to act.
- Card backs no longer show white at their corners.
- Face-down cards show the official One Piece Card Game card backs by default (deck cards and DON!! cards), and DON!! cards in the cost area show the official DON!! front. They are shipped with the app and preloaded. Settings, "Card backs", still lets you use your own image instead.
- One card preview instead of two views. The preview appears on hover and stays when you click the card; the centred detail view is gone. The kept preview can be moved, put back and closed, and the board keeps working under it. A card's actions stay on the card's own bar.
- The attack line draws over the cards, so the cards between attacker and target no longer hide it.

- Board input, first part (owner's rule: drag only moves your own cards on your own side; every
  other action is select, a button on the card, a target, Confirm). Selecting one of your cards now
  shows its actions as buttons attached to the card; "Details" on that bar moves focus into the
  card's preview. An attack reads Attack, then "Choose a target" (tap one, or draw a
  line to it), then Confirm on the card. A line can also be drawn straight from the card. Block,
  counter, abilities and the trash and Trigger drags follow.
- The card preview beside a selected card has a bar: drag it to move the preview (its place is
  remembered on this device), ↺ puts it back, ✕ closes it.

### Fixed

- On the playmat, a changed power on an opponent's rested card reads the same way as the card.
- After a game ends, looking at cards on the playmat no longer replays the last hit and its shake.
- The End Phase follows the rule book's order: "at the end of this turn" effects now wait until every
  [End of Your Turn] effect, and anything it set off, has finished. A saved game
  still replays, unless this order changed what happened in it; then it opens read-only.
- "Reload to update" works while card pictures are still loading. On a slow connection it did nothing.
- On a slow device, the counter drill no longer moves the focus to "Take the hit", where Enter would
  have answered for you.
- On the shortest phone screens, an empty Trash no longer runs past the edge of the playmat.
- When an effect said to choose exactly 2 or more cards, one of them could never be chosen. Every card
  that fits can be chosen now.
- At Step pace the opponent answers when you attack after its turn; the game used to wait forever.
- Watch: new moves no longer scroll the panel's buttons out of sight.
- 27 rules the engine got wrong, found by checking every card against Bandai's Q&A: a negated
  Character no longer counts as having a [Trigger] or an [On Play]; a Character that leaves the field
  before its effect resolves no longer resolves it; effects that activate together resolve the turn
  player's first, and you choose the order of your own; cards K.O.'d together can each be saved by
  the other's replacement; "add all your Life" cannot be paid with no Life; Usopp's +1 cost and a
  -2 this turn end at the cost Bandai gives; Shanks's "cannot play from hand" lets effects play from
  hand. Games saved before this change open read-only ("older version"), as after every rules change.
- Two cards follow Bandai's Q&A where it differs from the rulebook or the card text: a [Prisoner of
  Impel Down] that Buggy (OP16-048) gives [Blocker] while it is being attacked can block that attack,
  and Otama (OP16-081) counts a cost 8 or more Character on either side.
- Defending with more than one Counter card. After one card that was not enough, the bar on your
  card offered "Confirm Counter", which sent that card alone and ended the defence. It now says how
  much more is needed and that you can tap another card. You can also drag Counter cards onto the
  card you are defending.
- A card can be read during any decision. Pointing at a card while defending, or during a long
  choice, now opens its preview; before, it stayed closed when the board had no clear space.
- The Rookie AI no longer declares an attack that cannot win, and neither does the Pirate AI when
  it runs out of thinking time.
- With a large hand, the leftmost card no longer sits under the "Spread hand" button, where it
  could not be pressed.
- On a training deck's matchup page, focus stays on a card's button after its card view closes.
- The card browser no longer stutters while a screen of card art arrives on a slow machine. Art
  that arrives together is shown together, already decoded, and the foil shine is drawn only on
  the card you point at, focus or select (it had been sitting faintly on every rare card).
- The Luffy (EB02-010) AI no longer uses its Leader's DON!! −2 at the start of every turn. It sent 2
  DON!! back with nothing spent, so its DON!! stayed near 4 all game; it now uses the ability after
  spending DON!!, and wins 19 of 40 test games against meta Leaders instead of 1.
- The Franky (OP18-021) AI no longer opens turns with its Leader's DON!! −1 or holds Franky OP18-034
  back until a Stage is out (his On Play plays the Stage himself). It wins 81 of 120 test games
  against meta Leaders instead of 50.

## [1.1.0] - date set at release

M11: the new ban list, OP-18, Franky and Luffy as trained archetypes, and the playmat board with full
card art.

### Added

- OP-18 "The Dominance of God": 118 of its 119 cards play fully (111 by script, 7 with no effect to
  script). Its card text comes from Limitless card pages, and its images from Limitless's image
  server, until optcgapi.com has the set.
- Franky (OP18-021) and Monkey.D.Luffy Green/Purple (EB02-010) as full archetypes: a deck guide
  each, AI game plans, a matchup row in every other guide, drills built around each Leader's
  ability, and "Practise with Franky" and "Practise with Luffy" links. Franky trains on his first
  top-8 list (2nd of 78, 2026-11-25), which needed Charlotte Pudding (OP08-067), now scripted.
- The playmat board: the real playsheet's zone layout drawn in our own style, a hand that peeks from
  the bottom edge, a detail view for any card, and drag and drop to play, attack and give DON!!.
- Settings: "Card faces" (Full card, Art window, Text first).

### Changed

- Full card art is the default everywhere: the board, the hand, previews, the card browser, the
  deck editor, the Meta Explorer and the guides. With Full card nothing is drawn over a card; what
  the print cannot say sits in small tags beside it.
- The ban list effective 2026-11-27: EB05-001 may not be used with OP13-001 or OP01-002.
- The tournament lists, as of 2026-11-28: 29 events, 2,026 decklists, 17 archetypes.
- A click on a card opens its detail view; an attack starts from "Attack…" there, from `A`, or by
  dragging.

### Fixed

- The AI playing Franky plays Charlotte Pudding before its Leader's DON!! −1 (it spent the DON!!
  elsewhere first), and Luffy's Sanji & Pudding goes first in the same way.
- A hidden-information leak in the AI's guess of the opponent's cards: an effect whose source had
  gone to a hidden zone could show which card it was.
- The card preview could become a keyboard stop when its text overflowed.

### Known limits

- OP18-117 Buster Call plays as stats only (it needs a whole-deck search the engine does not have).
- The Franky and Luffy guides are low confidence: few top results so far, and no written guide
  exists for either.
- Three archetypes in the lists have no guide yet: Buggy (OP09-042), Saint Gunko (OP18-060) and
  Luffy (ST10-002).
- The AI playing Luffy (Green/Purple) is weak: its game-plan rules cost it games.
- Drag and drop works with a mouse or pen, not by touch.
- Card images load from optcgapi.com, and OP-18's from Limitless; all carry the SAMPLE watermark.
- The 1.0.0 limits below still apply, except the card-image line.

## [1.0.0] - date set at release

The first release: M0 to M10.

### Added

- A rules engine for the One Piece Card Game Standard format in English; every card in the current
  tournament lists plays fully.
- Play: against the Rookie, Pirate, Warlord and Emperor AI, or a friend at the same device; a
  keyboard-complete board with a legal-move display, rewind in practice, and a followable
  opponent turn at a speed you choose.
- A tutorial for new players, and 20 short lessons.
- The coach: why a move is good, a lethal check that says what it can and cannot prove, and a
  warning before a clear mistake (off by default).
- Game review: saved games, a timeline of the turning points, and practice from any flagged moment.
- A deck builder with Standard legality, import and export in the common formats, and the 36
  current tournament lists.
- Four drills (mulligan, lethal, counter or take it, DON!! allocation), a rules reference with a
  "show me" board for each rule, a Meta Explorer with matchup grid and deck guides, and a progress
  page.
- The release shell: an About page with credits, the version line, third-party licences and a plain
  privacy statement; an error page that leaves saved data alone; an offline line; a Page not found
  page; an icon, a web manifest, a Content Security Policy; a deploy check that fetches the live
  site and compares its build id.
- Works offline after the first visit (the app and the card images you have seen are kept by a
  service worker); updates are offered, never forced mid-game.
- Tested against WCAG 2.2 AA with automated checks on every route; manual screen-reader passes pending.
  Keyboard-complete, 24 px targets, reduced motion, and no meaning carried by colour alone are
  design rules checked by those tests; the limits of the claim are listed below.

### Known limits

- There are four drills.
- 16 cards are playable as stats only (their effect scripts wait on an official-text check or a
  design decision).
- In the lethal drill, the "no lethal" items are limited to the case of too few attackers.
- The Warlord AI wins 61.5 percent of games against the Pirate AI, below the 65 percent target
  (200-game nightly measurement; 55 percent is the guarded floor).
- The Warlord and Emperor AI make you wait while they think: in the app's real time budgets a
  typical Warlord turn takes about 9 seconds, 2 to 4 seconds of it waiting for the AI (the design
  target is 8 seconds; the measured miss is recorded in `docs/design/board.md` section 5.2).
- Accessibility limits:
  - Text drawn over card art: its contrast is unverified, because the automated audit blocks card art.
  - With text spacing forced larger (WCAG 1.4.12), the main button on two board screens at 1280×720 wraps to three lines and its border is cut by 4 pixels; its label stays whole.
  - NVDA was scripted for the earlier milestones; the About, Page not found, update and offline screens have not been heard. VoiceOver has not been run. Both are pending.
- The frame-rate figure is main-thread frame cadence at 4 times CPU slowdown on a software
  compositor, not a count of frames shown; the compositor's partial and dropped frames are reported
  beside it in `docs/benchmarks.md`.
- English cards and the Standard format only.
- The tournament lists are as of the date the About page shows; when they are older than 60 days
  the page says so.
- Card images load from optcgapi.com; they carry its SAMPLE watermark, and when one is missing the
  card is drawn as text.
- The licence of this project's own code is to be chosen by the owner.
