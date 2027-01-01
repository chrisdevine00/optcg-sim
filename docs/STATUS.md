# Status

**Phase:** 5 Build, slice pass (ADR 0012), starting at M0. Phases 1–4 gated 2026-10-28.
**Milestone:** **Playmat mode merged to `main` (2026-12-23): see its section below. Friend play on its branch, PR open.** **Every-card project done (2026-12-22): see its section below.** **M11 New ban list, OP-18, Franky and Luffy, playmat board: closed 2026-11-29 as release 1.1.0** (checkpoint 12, below; tag waits on the owner with `v1.0.0`). **M6b Card pool and live updates: in progress** (PLAN §2a, row 17b). Done: M6b-0, M6b-1, M6b-5, M6b-6, M6b-7; M6b-2 engine waves 1 to 4; blocks 5 and 4 scripted, reviewed and on `main` (Standard coverage 48.1%). Blocks 3 to 5 done except 16 cards waiting on the owner or kept stats-only; engine waves 1 to 8 and G68 to G71 done; Standard coverage 74.3%. **M10 Polish and release: built 2026-11-27** (review FAIL, fix round, green; release 1.0.0 deployed, not tagged: waits on the owner's S3 session, screen-reader passes and licence). **M9 Meta, drills, rules, progress: built 2026-11-26** (review FAIL, fix round, green). **M7 Tutorial and coach: built 2026-11-25**; owner's session 2 and screen-reader runs open. **M8 Review breadth: built 2026-11-26** (review FAIL, fix round, green). **M6 Deck builder: done 2026-11-23** (review FAIL, fix round, re-review 1 PASS). **M5b AI breadth: done 2026-11-23 under the time-box, with the Warlord-vs-Pirate target (65%) NOT met:** 123/200 (61.5%) every nightly, no tested change beat noise on fresh seeds (DECISIONS 2026-11-23; carried to docs/BACKLOG.md #1); the nightly asserts a 55% floor. **M4b Effects breadth: done 2026-11-16.** All 182 meta-list cards play fully. L Learning slice done 2026-11-09. M5a done 2026-11-05. M4a done 2026-10-29. M3 done 2026-11-05. M0, M1 and M2 done 2026-10-28.
**Run the app:** `npm install && npm run dev` then open http://localhost:5173/optcg-sim/ and go to `/cards` for the card browser
**Deployed:** https://chrisdevine00.github.io/optcg-sim/ (release 1.1.0; each deploy builds exactly the commit whose CI passed and checks the live `version.json` names it)

## Where everything stands (2026-12-30)

**Live:** the new home and menu, the 42 starter deck choices, the touch and card detail fixes, the update job's fix, the training redesign and `DESIGN.md` (pull request 28), and the drills' guide during a run (pull request 29). Also live: an empty Trash that stays on the shortest phone windows (30), a Leader's version on Home (31), and "Reload to update" with slow pictures and the counter drill's focus (32), the End Phase in the rule book's order (33, ENGINE_VERSION 0.5.24) and each side's own art (34, below).

**Branches and working copies, tidied (owner, 2026-12-28: "reconcile all the sessions and branches").** Every branch whose commits are all in `main` was removed, here and on GitHub, with the old working copies. To bring one back, on the owner's Mac:
- `.git/branches-before-cleanup-2026-12-28.txt` and `.git/remote-branches-before-cleanup-2026-12-28.txt`: each branch and its commit.
- `.git/worktree-leftovers-2026-12-28/`: the uncommitted files of the removed working copies (review notes, scratch scripts).

**Kept, not merged:** `spike/cf-trial` (friend play on Cloudflare), `perf/efficiency-audit` and `perf-derive-layer` (speed work, not reviewed for `main`), `a11y-nvda`, and older `worktree-agent-*` branches whose work reached `main` in other commits or was replaced.

**Waiting on the owner:**
- [ ] Cloudflare for friend play, then a test game.
- [ ] The two scheduled sessions for card releases, and which sites they may read.
- [ ] A try on a real iPhone and iPad: home, starter decks, training, quick taps after a drag.
- [x] Whether they like the home's motion (d1c2edaa): "Looks good" (2026-12-29).

## Deck codes, import and names (2027-01-01, on `claude/deck-codes-e96df2`)

Built, not pushed. Import on the Decks page (paste, file, our link, a Limitless link), Share in a deck's menu (our link, OPTCGSim, Limitless, the older formats), and a deck's name as the builder's title with a pencil, also on the Decks page. Design and plan: `docs/superpowers/specs/2027-01-01-deck-codes-and-names-design.md`, `docs/superpowers/plans/2027-01-01-deck-codes-and-names.md`.

**Checked:** types, lint, contrast and sizes (Play 222.9 KB of 227); 13,362 app and card tests; the browser tests of decks, starter decks, home, privacy, release and the accessibility audit at 720p and 1080p; screenshots at phone, iPad and desktop sizes; a fresh review, its four findings fixed.

**Not checked:** OPTCGSim itself; a real iPhone or iPad; the engine's, AI's and server's own tests, whose code did not change; the rest of the browser tests.

**Waiting on the owner:** a deck copied out of OPTCGSim pasted here, and one of ours pasted into it; a yes to push.

## New sound effects (2026-12-31, on `claude/real-sound-effects-eb7a31`)

The owner asked for real recordings for real-life sounds and arcade battle sounds for the rest, with options. Three battle sets (arcade fighter, war drums, steel and storm), two card sets and two dice sets are made from CC0 recordings (`docs/research/sound-sources.md`, `scripts/sound/`). They are on a private listening page: https://claude.ai/artifact/2LBDHtNFnzp1MwW8EV4AEm

**Chosen (2026-12-31):** Fighter for attack, counter, K.O., card effect and Trigger; Drums for the Blocker; Table for all cards and dice; no announcer. A hit on a Leader sounds the same for either side and is never a thud or an explosion.

**Also chosen (2026-12-31):** the attack is its swish only, without the punch (`b-air`). A turn starts with a name plate on the mat, which has no turn banner today: the full sweep across the midline, with the "in and out" sound (`inOut`), the same for either side.

**Last picks (2026-12-31):** Crunch for a hit, Big crowd for a win, Stadium jeers for a loss (CC BY-SA 3.0, credited on the About page). For right and wrong the owner asked for "a ding" and "a buzzer": four of each are on the page.

**Built:** all 23 sounds are in the game (`docs/design/sound.md`), the dice, the shuffle and the deal too, and the turn's name plate is on the mat. The owner then picked the bell and the flat buzzer, with one change to the bell: "it gets lower too quickly. it should remain bright." Its high ring died in a tenth of a second and left a low hum; now a glockenspiel tuned to that ring goes on in its place (`e-step.brightFull`). To change a sound, edit `CHOSEN` in `scripts/sound/ship.mjs`.

**Checked:** types, lint, contrast and sizes (Play 222.7 KB of 227); the app's unit tests; at 720p, the browser tests of sound, the mat, the dice, effects, privacy, updates, settings, the tutorial, training and the accessibility audit. New tests cover the files, the dice's sounds, offline, and the plate with full and reduced motion.

**Not from this work:** `decks-keyboard.spec.ts` "the deck list is one stop" fails about half the time, on `main` too (8 of 16 runs): the second card added by keyboard sometimes does not arrive.

**Not checked:** how it sounds (the owner's ears decide); a real iPad or iPhone; the engine's, AI's and server's own tests, whose code did not change; the rest of the browser tests.

**Open:**
- [x] The brighter bell, and a pull request: "Yes, open it" (2026-12-31).
- [ ] The owner's yes to merge.
- [ ] A listen on a real iPad and iPhone.

## Bug hunt (from 2026-12-31, on `claude/bug-hunt-78236e`)

The owner plays in a browser on their Mac and reports oddities here.

| Report | State |
| --- | --- |
| After a game's end, looking at cards on the mat's last board shook it again, each time | Live (2026-12-31, pull request 37) |
| The changed power on an opponent's rested card (9000 on Luffy ST30-012) read the opposite way to its print | Fixed on the branch, not live |

**The shake after the end:** `mat/hits.ts` showed the last hit whenever the game *was* over, and the board is drawn again each time a card is looked at. It now shows as the game ends, once. The side panel's board (`Fx.tsx`) was right already. A test plays a won and a lost game to the end and looks at three cards; it fails without the fix, and passes in Chromium and WebKit.

**The turned badge:** the numbers added to an opponent's card are turned round to read level, and on a rested card that left them against its print. There they now read as the print does, like on your own rested cards. The rule is one for all three marks (changed power, changed cost, gained keyword). A test measures the angle of the power on both sides, standing and rested.

## A card lost to fast typing in the deck builder (2026-12-31, on `claude/lucid-zhukovsky-e862f1`)

Down and + pressed right after a search could put the + in the search box and add no card. Fixed: Down now goes to the new results at once (DECISIONS 2026-12-31). Pull request 40; the owner said to put it live (2026-12-31).

**Checked:** the test that failed 8 of 16 runs passes 32 of 32, unchanged; a new test with no time between the keys fails without the fix (4 of 4) and passes 32 of 32; the deck specs at 720p and 1080p (52 passed with one review spec, 12 skipped by design); types, lint and `npm test` (60,355).

**Not checked:** Safari, and the rest of the browser tests (CI runs them).

## The mat after a hit (2026-12-30, on `claude/mat-after-hit`)

A hit taken while a card's details were open dropped the game from the mat to the side panel in Safari's engine (the owner's report). Fixed; DECISIONS 2026-12-30.

**Checked:** the fault repeated in WebKit at every such hit (18 of 18 runs), none in 12 after the fix; new tests for both engines, which fail without it; types, lint, the app's unit tests, the mat's and details' browser tests at 720p.

**Not checked:** a real iPad or iPhone.

## Card details and the deck builder (2026-12-30, pull request 35)

Pressing a card opens its details everywhere, in one order, and they scroll; the deck builder and its filters are new (DECISIONS 2026-12-30). Built on the owner's "build everything in preview". The owner then asked for it to be put live ("Put it live", 2026-12-30): pull request 35. Plan: `docs/superpowers/plans/2026-12-30-deck-builder-and-card-details.md`.

**Checked:** types, lint, contrast, sizes (Play 222.6 KB of 227); the app's unit tests (2,120); every browser test at 720p except the reference pictures (failures were old wording, moved to the new design, or timing on a loaded Mac; each passes run again). `details.spec.ts` drives a real finger input in Chromium: windows scroll to their end on a phone, any card opens in a game, the longest text reads to its end at 320 x 568. Safari on a simulated 11-inch iPad: hold, tap and the name in the bar each open a card. Safari on a simulated iPhone: a card's window opens, drags and closes.

**Not checked:** a real iPhone or iPad, the 1080p browser run, friend play's own browser tests on a computer here.

**Reference pictures:** `02-inspector` and `12-builder` were made again on GitHub (run 52849294711). Comparing them found two faults before release, both fixed: the Counter tags over the hand had lost their look, and a card without its picture had no numbers in the builder.

**Open:**
- [x] The owner's look at the preview, then their yes to push (2026-12-30).

## Each side wears its own art (2026-12-30, `claude/own-leader-art`)

Two sides with the same Leader each keep their own version, on Home, in the opening, in the game and at its end; a version picked for the opponent no longer changes your cards (DECISIONS 2026-12-30). "Skip empty windows" is now "Skip steps where you can’t act". The owner asked for it to be fixed, merged and put live (2026-12-30).

**Checked:** types, lint, sizes (Play 221.2 KB of 227); the app's unit tests (2,117); 186 browser tests at 720p (Home, setup, the opening, sealed, the playmat, board states, training) and Home at 1080p. Safari on a simulated 11-inch iPad, both ways up: the row of versions shows whole and a tap changes the card.

**Not checked:** a real iPhone or iPad.

## A Leader's version on Home (2026-12-29, merged as pull request 31)

While a side is being changed, its Leader's printings are under the large card (DECISIONS 2026-12-29). Also fixed: the bar beside a list row and the corner tabs now move, as they were meant to.

**Checked:** types, lint, contrast, sizes (first load 88.2 KB of 100, Play 220.9 of 227); the app's unit tests (2,114); Home's browser tests at 720p and 1080p, and the setup, deck keyboard and leaving tests at 720p. Looked at from 320 x 640 to 1920 x 1080, with two, three and six versions.

**Not checked:** a real iPhone or iPad, the full browser suite, the reference pictures.

**Open:**
- [x] The owner’s yes to merge ("push it live", 2026-12-29).
- [x] Two sides with the same Leader shared one version in a game: fixed 2026-12-30, above.

## Drills, during a run (2026-12-29, merged as pull request 29)

The three board drills have the lessons' guide; the hand (mulligan), the list of lines, the answer and "Leave drill?" have the same look (DECISIONS 2026-12-29). The mat is unchanged. A new test in `m9-drills` checks, for all four drills at four phone and two iPad sizes, that nothing in a drill's guide runs past its edge or lies on another control, timed, open and closed.

**Checked:** types, lint, build and sizes (first load 88.2 KB of 100, Play 220.8 of 227); the app's unit tests (2,112); the browser tests at 720p for drills, training, Progress, the main deck, the training settings, the playmat's default and the audit (170). Looked at in Safari's engine at desktop, iPad both ways and iPhone sizes, first items only; all 20 lethal items of one run measured at three phone sizes.

**Not checked:** a real iPhone or iPad, VoiceOver, the 1080p browser run. The reference picture `09-drill-mulligan` was made again on GitHub (run 52485399206); no other picture changed.

**Open:**
- [x] In a game on the shortest phone windows (375 x 553), an empty Trash ran 2 px past the screen's edge. Fixed in the mat's styles with the owner's yes (2026-12-29, DECISIONS).
- [ ] For the owner: the time menu says 50%, 100%; seconds would say it directly.

## Training on the home's stage (2026-12-29, merged as pull request 28)

Learn, drills, the tutorial's end and Progress have the look and the motion of the new home: a card, a question and one Play; lists beside the card; "Nice!" or "Not yet" with the two powers; one ending for everything, with the next thing one press away (DECISIONS 2026-12-28). Design: `docs/superpowers/specs/2026-12-28-training-stage-design.md`. The stage is `app/src/stage/`; the guide beside the mat is `app/src/guide/`. The mat is unchanged.

**Checked:** every unit test (60,345 passed); the browser suite at 720p (581 passed; the 4 that failed were corrected and pass), with training, Learn, home and the playmat run again on the final code; types, lint, contrast; sizes (first load 88.1 KB of 100, Play 220.8 of 227, Learn 97.3); Lighthouse for Learn 100. Looked at every new screen at desktop, iPad both ways and iPhone sizes, all 36 scenes at five sizes, by mouse, finger and keyboard, with reduced motion, and with progress saved before the change. With `main` (ae0b1f46) merged in.

**After Home base's look (2026-12-29):** upright, the opponent's whole top row shows under the guide (on a low phone window, as much as in a game); the lower part of Progress has the new look; the footer's space before "About" shows in Safari. Run again on that code: the app's unit tests (2112), and the browser tests for training, Progress, drills, tutorial, home and the playmat.

**Not checked:** a real iPhone or iPad, VoiceOver, the 1080p browser run.

**Open:**
- [ ] The owner's look.
- [x] `m11d-drills` failed on GitHub twice: its contrast check met the last drill's card halfway through its fade (reproduced by holding the fade at 200 and 250 ms; clean once it is gone). The shared check (`m9-support.ts`) now waits until a leaving card is gone; its first version waited only for a fade already running, and missed the moment before it (found at 1080p on pull request 29).
- [x] Reference pictures made again on GitHub (run 52460411827) and compared: `11-progress` changed as meant; `01-board-explore` at 1080p was taken too, a difference in smoothing nobody can see. The playmat's pictures still match.
- [x] On a small phone, Home's lists of decks opened scrolled past the card. Fixed as in Learn, with a test (`slice8-home`).

## The design system (2026-12-29, documents only, in the same pull request)

`DESIGN.md` is written again for the black table look, and the private Figma kit has a drawing of every address at desktop, upright iPad and phone sizes; a sideways iPad uses the desktop layout unless it has its own (DECISIONS 2026-12-28).

**Checked:** every color, corner and spacing value in `DESIGN.md` against `tokens.css`; formatting. No code changed, so no app tests were run.

**Open:**
- [ ] The owner's look at the screens drawn without them: all but the home, the pickers, the menu pages and the playmat.
- [ ] The proposed code changes, ranked at the end of `DESIGN.md`. Training uses the new parts on its own pages first.
- [ ] `PRODUCT.md` still says phone portrait is out of scope, while the app now has phone layouts: the owner's file, so not changed.

## The official starter decks (2026-12-28, on `claude/starter-decks-1fbd05`, in a pull request with the new home)

Every official English starter deck out so far, ST-01 to ST-38 (42 choices, one per Leader), as a group of its own in the lists of decks, playable by both sides (DECISIONS 2026-12-28). The lists and their sources: `docs/research/starter-decks.json`. Searching and grouping are in `app/src/decks/deck-filter.tsx`, for any list of decks.

**Checked:** each deck has a Leader and 50 known cards within the copy limits, and every card plays fully; 42 Pirate games, each deck on both seats, with no error; with `main` (49b39577) and the new home merged in: CI's selection of unit tests (19,075 passed), the server's (249), and the whole browser suite at 720p (666 passed), with the starter decks at phone, iPad and desktop sizes; the friends pages (57) just before `main` was merged; Play 221.9 KB of 227. **Not checked:** a real iPad or iPhone.

**Open:**
- [ ] The owner's choice: buttons for each kind of deck in Home's lists too, or the heading alone as now.
- [x] Merged and live (2026-12-28).
- [ ] A look on a real iPad and iPhone.

## A simpler menu and a home you play from (2026-12-28, in the pull request of `claude/starter-decks-1fbd05`)

Home is the face-off: your deck against the next opponent, and Play. The menu is Play, Decks and Learn, with My games and a gear. Meta and Cards are tabs of Decks; Reviews is My games (DECISIONS 2026-12-28). Design: `docs/superpowers/specs/2026-12-28-menu-and-home-design.md`; the owner approved the Figma screens the same day.

**Checked:** app unit tests 2011; the browser specs at 720p and 1080p and the mat keyboard ones (what failed was corrected and run again, not the whole suite a second time); friend play, both suites; the update prompt; contrast; sizes (first load 87.4 KB of 100, Play 223.3 of 227). Looked at beside the Figma at 1440, 1211, 1180 and 820 wide.

**The motion** (d1c2edaa: the rays, the sliding list, hover and press, the corner tabs) is what the owner asked for on 2026-12-28; they have not yet said whether they like the result. The starter decks were tried with it at desktop, iPad and iPhone sizes: every row fits, and picking one shows it.

**Not checked:** a real iPad. The nightly iPad test "by default the mat fills the screen" (run 52306879705) was corrected on `main` after that run (0d273507); in Safari's engine here, both ways up, it passes 6 of 6.

**Open:**
- [x] Merged and live (2026-12-28).
- [x] The Linux reference pictures, made again on GitHub (run 52439003680) and read: ten screens at two sizes changed, all from the new menu and pages; the boards and the playmat still match. Reading them found the deck piles' numbers turned gray on the board by the Cards page's `.count` rule: fixed, with a test (`m4b-fix`). On phones the seam and Play stood 32 px below where the decks meet: fixed, with a test (`slice8-home`).
- [ ] A look on a real iPad.

## The card detail by mouse, and three messages in the bar (2026-12-28, on `claude/mat-detail-only`, in a pull request)

The wheel scrolls the detail of the card under the mouse, its corners can be pulled from there, and the chosen size is kept in this browser. The mat's bar says why an Event [Counter] cannot be used, that an attack already fails, and which DON!! are better returned (DECISIONS 2026-12-28).

**Checked**, with `main` merged in: `detail-hover.spec.ts` with a real mouse wheel and a corner pulled from hover, at desktop, iPad and iPhone sizes, in Chromium and in WebKit; on the old build it fails (10 of 11; the eleventh guards what must not change). The whole browser suite, 1,088 passed and two failed, both timing faults of keyboard tests that the old build has too: `tutorial-keyboard` "the eight steps", at step 5, where the test sends five keys in 22 ms (2 of 20 there), and `review-m8-keyboard` "History, Enter, N" (10 of 100 there, 4 of 100 here). Friend play's pages 57, app unit tests 1,988 and the blunder warning's 8, server tests 249, the iPad test in WebKit 4 of 4, types, lint. By finger in real Safari on an iPhone 17 Pro in the iOS Simulator, before the merge. Play 224.3 KB of 227 (GitHub counts about 0.4 more). **Not checked:** a real iPhone or iPad, Safari on an iPad Simulator.

**Open:**
- [x] Merged and live (2026-12-28).
- [ ] The screen-reader scripts walk the side panel only; none walks the mat yet.
- [ ] In Playwright's WebKit, "Try again" on the mat that did not load does not bring it (`chunk-failures`, which CI runs in Chromium only; the same on the old build, and for a hint that did not load). To be looked at in real Safari.

## Browser tests by finger that failed at random (2026-12-28, on `claude/mystifying-yonath-7672e9`, in a pull request)

`drag-feel`, `playmat`, `m11-board`, `card-size` and `leave-game` (DECISIONS 2026-12-28, three entries). Three faults in the game came out of it, all by finger:

- after a quick drag, Chromium gave the next tap no click (its fling); the board now claims a drag's moves, and so does a thrown pack card;
- on a busy page a quick tap or drag was taken for a long press;
- a tap just after a held card was ignored.

`blunder`, `m9-progress`, `hidden-differential` and `dice` "a turned tablet" were corrected apart, and are on `main`.

**Checked on GitHub's machine, on a throwaway branch:** the tests that lost a tap, 40 runs each, and the whole browser suite, none failed. **Checked here:** 152 runs with the page stopped at random or slowed, none failed; the new tests fail on the old build. **Not checked:** a real iPhone or iPad.

**Open:**
- [x] Merged and live (2026-12-28).
- [ ] `dice` "you roll, the AI rolls" is corrected in a pull request of its own (`claude/dice-words-test`).
- [ ] Two tests that can still fail on a very slow machine, as before: `slice6-drag-mirror` "a card with nowhere to go" (reads a card's place while the hand lands) and `slice16-versus` "left alone" (6 seconds of real time).
- [ ] The owner's look on a real iPad and iPhone.

## Friend play's server tests on slow machines (2026-12-28, on `main`; the longer wait in a pull request)

Three tests failed now and then on CI, and a failure on `main` holds up the deploy. All three, and two more found under load, were faults of the tests; nothing in `server/src` changed (DECISIONS 2026-12-28).

**Checked:** each of the three failures reproduced (the first in a neighboring test, by the same cause); then `npm run test:server` on the merged code, 30 runs of 30 passed (240 tests each), six of them slowed to 150 to 194 seconds, where CI's slowest took 111. Lint and type check clean. **Known limit:** three suites at once on a Mac's slow cores alone (about 490 seconds a run) still run into the 30 and 180 second limits of the longest tests; CI is at least four times faster than that. With the longer wait: 18 of 20 runs passed on a busy Mac; the two that failed took 271 and 317 seconds, and only whole random games failed, on their 30 second limit (about 7 seconds on CI).

**Open:**
- [ ] Merge the pull request with the longer wait.

## The dice roll for first player (2026-12-27, on `claude/dice-roll-6c8a4d`, PR open)

A new game opens with a roll of 3D dice on the mat; the winner chooses first or second, then hands are drawn (DECISIONS 2026-12-27). Research: `docs/research/first-player-roll.md`; design: `docs/superpowers/specs/2026-12-27-dice-roll-design.md`.

**Built:** the `roll` decision (`GameSetup.dice`) in the engine; the die (`scripts/make-die.py`, Blender) and its throws (`app/src/play/dice/`); the roll in games against the AI, on one device and between friends (`PROTOCOL` 3); flat dice without 3D or with reduced motion; the moments a sound can use (`dice/moments.ts`).

**Checked:** before the last merge of `main`: the engine suite, 46,101 passed; the 720p browser suite with the keyboard project, 618 passed. After it: the server suite, 248 passed; app, AI and rules unit tests, 3,047 passed; the dice, mat and Setup browser specs, 85 passed; the two-player tests on the real server program, 4 of 4; WebKit at iPad sizes. Watched frame by frame at phone, iPad (both ways up), desktop and side panel sizes, and in real Safari on an iPhone 17 Pro in the iOS Simulator. **Not checked:** a real iPhone or iPad, Safari on an iPad Simulator (this session had no access to one), VoiceOver.

**Checked with sound effects merged in (2026-12-28):** the dice, intro and sound browser specs together at 720p and 1080p, 55 passed; two players on the real server program, 4 of 4; the server suite, 248 passed; the app's unit tests and the wider browser specs. The Play route is 225.9 KB of 227. On a Mac with its lid closed the sound specs need Chrome's `--disable-audio-output`: the sleeping sound hardware stops the audio clock.

**Open:**
- [ ] The owner's go-live. The app and the friends server go out together: a friend game open during the deploy asks to reload.
- [ ] The owner's look on a real iPad and iPhone.
- [ ] The intro test on GitHub's machine: the page stood still while the dice's scene was built (DECISIONS 2026-12-28). Building it now takes half as long, and a roll no longer plays in slow motion on a slow machine; only a run on GitHub can show that this is enough.
- [ ] Sounds for the dice, if the owner wants them (`dice/moments.ts` has the moments). Sound effects are merged into this branch, and the dice are silent.

## Sound effects (2026-12-27, on `claude/sound-effects-bfc0a2`, in a pull request)

Seventeen short sounds made in code, for games on both boards, Watch, friend games, lessons and drills, with a switch in Settings and in the game menu. Off until turned on. Design: `docs/design/sound.md` (DECISIONS 2026-12-27).

**Checked:** the sounds measured (length, peak, loudness, no clipping); unit tests for which event makes which sound, the switch, bursts, and audio blocked; browser specs on both boards and in a lesson (`sound.spec.ts`), 254 existing ones that the change could touch, and the 57 of the friend pages. Types, lint and the full build pass (Play 226.3 KB of 227 with `main` merged), and so do CI's own selection of unit tests (18,828) and all of the app's (1,971). In Safari in the iOS Simulator (iPhone 17 Pro): the switch and its sample, a turn against the AI, Rewind, going to the background and back, and turning it off, with the level Safari's own audio engine gave out read off as designed.

The Linux reference pictures of Settings were made again and read (run 52234497289).

**Not checked:** the per-card rules tests, which CI leaves to the nightly run (no card or engine file changed). Nobody has listened yet: the sounds were judged by measurement only. A real iPhone or iPad (its silent switch, the player's own music, the speaker) and VoiceOver with sound on.

**Open:**
- [ ] The owner listens and says what to change. (Sound starts off: decided by the owner.)
- [ ] Merge, on the owner's yes.

## Card update workflow (2026-12-24, on `main`)

Design: `docs/superpowers/specs/2026-12-24-card-update-workflow-design.md`; plan: `docs/superpowers/plans/2026-12-24-card-update-workflow.md`; runbook: `docs/runbooks/card-preview.md`.

**Built:** release calendar, preview cards, the release-day gate with "Allow preview cards", guards on the data job (now Mondays and Thursdays), the watchdog.

**Open:**
- [x] The EB-06 trial (`docs/research/eb06-preview-trial.md`): 3 cards in, scripted and tested.
- [x] Merged (chrisdevine00/optcg-sim#7).
- [x] Actions may create pull requests.
- [ ] 2026-12-28, on `claude/update-job-noise-fix`: the job no longer proposes lost punctuation, note-only changes or a thin meta (DECISIONS). Not pushed. chrisdevine00/optcg-sim#19 and #21 should be closed unmerged.
- [ ] Owner: the two scheduled Claude tasks and the sites they may reach (runbook).

## Training on the mat (2026-12-27, on `claude/training-redesign-673f83`, PR open)

The tutorial, lessons, drills, deck lines and "Show me" are played on the mat, with a guide beside or above it (DECISIONS 2026-12-27). Design: `docs/superpowers/specs/2026-12-27-training-on-the-mat-design.md`; plan: `docs/superpowers/plans/2026-12-27-training-on-the-mat.md`.

**Built:** the guide and its card reader (`guide/`); 36 scenes for 18 lessons (`lessons/`) at `/learn/<lesson>/play`; Learn, the lesson pages and Progress redrawn; `scenes` in `progress.v1`, with deck lines copied in.

**Checked:** app unit tests, 1,898 passed; the browser specs of training, the mat, reviews and the audit; lessons played in Safari in the iOS Simulator (iPhone 17 Pro, iPad Pro 11-inch both ways up). On Linux (run 52150082711) every reference picture of the mat still matches; only the two of Progress changed, and were read and replaced. **Not checked:** a real iPhone or iPad, VoiceOver.

**Learn's speed (2026-12-28):** the picture at the top is asked for before the others (DECISIONS 2026-12-28); the nightly Perf run had Learn at 81.

**Known:** on a phone the guide's strip makes the mat's cards smaller than in a game, by the mat's own rules. The audit's findings on the mat (the 2 px name marker, the 21 px hand, the phases under the bar's words) are the same in a game; they are listed as known in `audit-routes.ts`.

**Open:**
- [ ] The owner's look on a real iPad and iPhone.
- [ ] A drill's answer is still a page of its own, not on the mat.

## Playmat redesign (2026-12-27, on `main`)

Merged with chrisdevine00/optcg-sim#4. Its first deploy failed on the Play route's size cap (DECISIONS 2026-12-27); the cap is now 225 KB.

The mat drawn again from the owner's design round: one bar between the two sides, everything else is cards. Design: `docs/superpowers/specs/2026-12-26-playmat-redesign-design.md`; plan: `docs/superpowers/plans/2026-12-26-playmat-redesign.md`. It replaces the plate, the sheet and the floating prompts described in the next section.

**Built:** the mat upright, sideways, on a phone and on a desktop (`board/matLayout.ts`); the bar (`mat/MatBar.tsx`, `barContent.tsx`); drag to play, give DON!! and attack; the attack line; the ending screen; the trays for a trash and for cards to choose. In games a window too small for the side panel (a phone) always has the mat. Every device starts games on the mat (owner, 2026-12-27); the side panel, with the coach, is one switch away in the menu.

**Project-wide:** black instead of navy, Phosphor icons, thinner outlines (1.5 px playable, 2.5 px selected), outlined buttons for deciding and gold for going on, the numbered cost die, frost on cards that do not refresh, three dots for the menu, the attack line, the ending screen.

**Tests:** the full unit suite on the last commit, 59,785 tests passed, 0 failed; CI on `main` passed (run 52081937244); the playmat specs, 29 of 29; the friend pages' mat tests; Safari's engine on an emulated iPad, 4 of 4. In the iOS Simulator, in real Safari on an iPhone 17 Pro and an iPad Pro 11-inch: layout, playing by drag, giving DON!!, attacking by drag, turning mid-attack. The visual baselines were remade on Linux (run 52069789068) and all 36 read: every image changed with the black theme, and screens 20 and 21 (the phone) are new.

**After the owner's first look (2026-12-27):** the bar is raised over the attack's arrow; the card detail is resized by its corners on both boards and scrolls as one (DECISIONS 2026-12-27).

**Open:**
- [ ] The owner's look on a real iPad and iPhone.
- [ ] The normal board still shows a changed power as a side tag with ▲/▼, not the mat's number on the card.
- [ ] A sixth Character: the engine pays first, as the rules say, and Cancel gives the DON!! back. The owner asked to choose first.

## Playmat mode (2026-12-23, on `main`)

A game screen with no side panel, for touch play on an iPad (DECISIONS 2026-12-22 and 2026-12-23; board.md §6.5). Design: `docs/superpowers/specs/2026-12-22-playmat-mode-design.md`; plan: `docs/superpowers/plans/2026-12-22-playmat-mode.md`. It was merged to `main` with chrisdevine00/optcg-sim#1.

**Built:** the mat sideways and upright, the plate, the ≡ menu, the log, floating prompts and the sheet, press and hold, Watch with its drawer, turning the iPad during a game, and the default for touch tablets. Cards are 104 px wide at 1180 × 820 (83 in the normal layout) and 167 px at 1024 × 1473 (94). Some changes reach the normal layout as well: a running game asks before it is left, key hints follow the last input (a touch hides them), and at Step pace the AI answers your attack.

**Tests** (all local):
- On `687ae5ad`, the last code commit, after the final review's fixes: 720p browser suite 846 passed, 40 skipped, 0 failed; the `mat-keys` project 10 passed, 1 skipped; Safari's engine (WebKit) on an emulated iPad, 4 passed; every unit test in the repo, 59,413 passed, 0 failed; typecheck, lint and build clean. The Play route is 220.3 KB gzip (cap 222).
- On `15e9582d`, before those fixes: the full 1080p browser project, 423 passed, 454 skipped, 0 failed. Not run again since.
- After the fix for the prompt that jumped (the PR's first CI failure): the mat's, keyboard and drag specs, 328 passed, 2 skipped; WebKit, 4 passed; unit tests, 59,414 passed; build clean, Play 220.4 KB. CI runs the full browser suite.
- After the iPad check's fixes and the merge of `main` (`38620e31`): the mat, keyboard, defense, Watch, hotseat, tablet and drag specs, 409 of 412 passed, 2 skipped besides; the 3 that failed ran while the Mac was overloaded and passed 8 of 8 repeats each. App unit tests, 1381 passed; build clean, Play 220.6 KB. CI runs the rest.
- **iPad check in the iOS Simulator (2026-12-23, iPad Pro 11-inch, iOS 27.3, real Safari):** default on, drag, press and hold, attack, defense with a Counter, prompts, turning mid-attack, hotseat, full screen, the ≡ menu and its switch, scrolling lists, Watch and its note with the on-screen keyboard. What it found is fixed (DECISIONS 2026-12-23, "What the iPad check in real Safari changed").
- **Not checked:** a real iPad, an Apple Pencil, a trackpad, VoiceOver, the Home Screen app, and the mini and 13-inch sizes in Safari.

**Open:**
- [x] The iPad check in the iOS Simulator (above).
- [ ] A few minutes on a real iPad by the owner, with a Pencil if there is one.
- [x] The visual baselines, remade on Linux (run 51368773579) and each changed image read: four new ones (screens 16 to 19) and `14-settings` for the new switch. The other 11 changed images come from work already on main: the side panel stack (01, 03, 07, 08; `08-study` failed the nightly of 2026-12-23), the inspector without its Esc hint and the OP-17 name's apostrophe (02), and the P-055 text (12). Screens 16 to 19 were remade after the iPad check (run 51461263435): only End turn and "Spread hand" changed.
- [x] Large Android tablets stay on (owner, 2026-12-23).
- [x] Pushed, with a PR open (chrisdevine00/optcg-sim#1, 2026-12-23), and merged.
- [x] Friend play passes `playmat` (on its branch, chrisdevine00/optcg-sim#2).

**Follow-ups, not fixed:**
- Hotseat on the mat, sideways: when the first Counter is staged the defense prompt grows and can change sides, because where it was it would cover the ≡ menu.
- Both layouts: by finger, a selected card's action bar closes only when something else is tapped. After the last DON!! is given, Rewind goes back into giving DON!!.
- Both layouts: the browser's Back, a reload and a closed tab leave a running game without a question. So does leaving a "Play from here" game from a review.
- Normal layout: in Watch stopped move by move, flagging a decision pauses it, and Next move, Play and `.` then do nothing until `K` or Resume.
- The mat: a card's action bar is 12 px taller, for a finger, and covers a little more of its neighbors. A board full of Characters was not tried with every prompt.

## Wrong printing pictures (2026-12-28, PR 10 open)

- PR 3 (merged): the Manga printings of OP18-031 and OP09-078 load their Limitless scans through an `artworks` override. The second PR does the same for 54 more printings, each compared by eye (DECISIONS 2026-12-27).
- PR 10: every other printing compared with its card's Limitless scans. Eight more pictures fixed, and Buggy's Manga OP09-051_p2 moved off Zoro-Juurou OP05-067.
- Open: the 14 unclear groups, 15 printings whose optcgapi file is a placeholder, and SP Gold Shanks (OP-13), which we do not list. All in `docs/research/identical-printing-art.md`.

## Live fixes (2026-12-23)

Three fixes and new Study reference pictures, on `main` ahead of the playmat branch (PR 1) and the friend play branch: the deploy's fork check, Step pace, Watch's panel. See `docs/DECISIONS.md`. Both branches merge `main` in; they already hold the same Step pace fix and the same deploy condition.

## The side panel is a stack (2026-12-22, live)

Pushed to `main` on 2026-12-22 (owner's yes). Design: `docs/superpowers/specs/2026-12-22-rail-stack-design.md`. It touches `Game.tsx`, `Decision.tsx`, `Rail.tsx` and `Dialogs.tsx`, which the playmat branch also changes: whichever merges second takes both sides (playmat mode has no rail, so `railStack` runs only without `L.mat`).

## Every-card project (started 2026-12-18)

Goal: every English card released by 2026-12-18 plays fully, in Standard and Extra Regulation (PLAN Amendment A2; plan `docs/superpowers/plans/2026-12-18-every-card.md`; design `docs/superpowers/specs/2026-12-18-every-card-design.md`). Standing approval: each set is pushed once reviewed and through the local gate. Readings with no ruling go to OPEN-QUESTIONS "Readings taken (every-card project)" and wait for the owner until Task 17. `cards:report` "All English cards": 3,024 cards, 1,171 unscripted at the start (counts below are unscripted cards on the 2026-12-15 data; Task 4 may change them).

- [x] Task 1: the coverage report counts every English card
- [x] Task 2: random Extra Regulation games in the property run
- [x] Task 3: PLAN A2, ADR 0014, DECISIONS, STATUS, OPEN-QUESTIONS (pushed with Tasks 1 and 2)
- [x] Task 4: refresh the card data to 2026-12-18, check ST-37, ST-38 and the 11 promos. **The optcgapi refresh was not taken** (it drops line breaks in 268 texts and its new OP-18 rows have shifted columns and lost Triggers); the data is rebuilt from the 2026-11-28 cache (kept in `.cache/cards/`; never run `--refresh` without reading the diff). No English card is new since 2026-12-15. ST-37, ST-38 and the promos match the official list (`docs/research/ST-37-38-release-check.md`; P-040, P-108, P-116, P-118 are not on the official list yet and were checked on Limitless).
- [x] Task 5: OP-08 (100): **100% plays fully, pushed 2026-12-18.** 100 cards scripted; ~2,000 author and independent tests; one engine gap (G1 attack cost, OP08-043). Review FAIL (R1 sev4 crash with Newgate gone, R2 and R3 sev3: Trigger payability counted the revealed Life card; "top or bottom in any order" gave no order choice), fix round, re-review PASS (~2,200 games). ENGINE_VERSION 0.5.22. 23 readings logged. **Pace:** about 7 agent-hours (audit 0.3, wave 0.5, scripting 4×0.3, independent tests 5×0.3, review 0.8, fixes 1.5, re-review and ledger 0.8), about **14 cards an hour**, wall clock about 5 hours with groups in parallel. **Switch rule:** Sonnet kept for scripting and independent tests: 0 severity-3 findings in scripts (all three were engine-side), independent tests disagreed with 1 of 100 scripts (1%). Play is at 215.9 of 216 KB gz: OP-07's engine wave must make room or raise the cap.
- [x] Task 6: OP-07 (108): **100% plays fully, pushed 2026-12-18.** 108 cards scripted; ~960 independent tests (1 disagreement, OP07-053's order, fixed by the OP-08 order decision). Engine wave: "until the end of your next turn", "your opponent reveals their hand", a replacement that rests an opponent's Character, a `rested` watcher that counts costs (`docs/research/m6b-wave-op07.md`); no ENGINE_VERSION change. Review FAIL (R1 sev3: Gloriosa's self-exclusion also hit the cards printed [Gloriosa]; fixed by carrying the printed name "Gloriosa (Grandma Nyon)"), re-review PASS; 680 OP-07 games. Deferred: the board does not show a revealed hand (BACKLOG 31). Play cap 217 KB (DECISIONS); Play 216.4 KB locally. 27 readings logged. **Pace:** about 3.5 agent-hours, about 30 cards an hour.
- [x] Task 7: OP-06 (106): **100% plays fully, pushed 2026-12-18.** ~1,000 author and independent tests; engine wave: a move cost on either player's card, an opponent's hand to their deck with a shuffle, "cannot attack your Leader" as a player restriction, a permanent attack on active Characters (`docs/research/m6b-wave-op06.md`; an opponent's cost is their effect for watchers too, DECISIONS). Review FAIL (R1 sev3: Reject's "Then, add Life" applied to both modes, Q61; R2 sev3: Play 2 bytes over the cap, solved by the bundle trim that leaves unread JSON out, Play 206.7 KB), fix round, re-review PASS; 640 OP-06 games. 27 readings logged. **Pace:** about 5 agent-hours (audit 0.3, scripting 4x0.3, independent 5x0.25, wave 0.6, review 0.7, fixes 0.4, re-review 0.15), about **21 cards an hour**.
- [x] Task 8: OP-05 (101): **100% plays fully, pushed 2026-12-19.** ~1,500 author and independent tests (2 disagreements, both settled by the wave: OP05-087 a test using unscripted Fukurou; OP05-096's "Then, draw" belongs to the third mode only, as OP06-116). Engine wave: a replacement binds every card it covers, a permanent skip-Refresh, draw and Life-to-hand watchers, a trash-to-deck shuffle cost, and **the extra turn** (OP05-119; turns counted per player, durations per player; `docs/research/m6b-wave-op05.md`); ENGINE_VERSION 0.5.23. Review PASS (5 findings, severity 2 or less; 1,040 games, 15 extra turns taken). Deferred: the AI, coach and Train still read whose turn is next by parity (review R3). 23 readings logged. **Pace:** about 5.5 agent-hours, about **21 cards an hour**.
- [x] Task 9: EB-01 (52): **100% plays fully, pushed 2026-12-19.** ~1,000 author and independent tests (1 disagreement: EB01-022 Inazuma Q8 needs OP02-049 Ivankov, unscripted until Task 13; with Ivankov planted the engine gives both orders). Engine wave: a K.O. watcher for either player and the card itself, a shares-a-color filter, look at the opponent's Life and reorder, a [Counter] attack redirect (`docs/research/m6b-wave-eb01.md`); no ENGINE_VERSION change. Review PASS (4 findings, severity 2 or less; 940 EB-01 games). 15 readings logged. **Pace:** about 3.3 agent-hours, about **16 cards an hour**.: all 52 scripted on `cards/EB-01`; engine wave G1 to G4 built (a `koed` watcher for any Character that sees its own K.O., a different-color filter, the opponent's Life reordered, a [Counter] redirect; `docs/research/m6b-wave-eb01.md`), its four cards scripted; Q&A ledger 25/25 tested; ENGINE_VERSION unchanged; Play 207.0 KB. Next: independent tests, review
- [x] Task 10: ST-10 to ST-14 together (66): **100% plays fully, pushed 2026-12-19.** About 1,100 author and independent tests. ST-13 engine wave: face-up Life cards to the deck bottom instead of the hand (ST13-003), look at your Life and put 1 on top of your deck, trash from the top or bottom of Life, turn Life face down, add face-up, trash all face-up Life. Review FAIL (lint; ST13-003 'If you do' after the redirect), fixed and re-reviewed PASS; ST12-016 offers the opposing Leader (M6b-Q48); ST10-001 Q14 now runs on the real OP05-100 Enel. 19 readings logged. No ENGINE_VERSION change. **Pace:** 11.8 hours wall clock (including a 2.5-hour usage-limit stop, run alongside OP-05, EB-01 and the promos), about **7 cards an hour of wall clock**.
- [x] Task 11: block 2 promos (31): **100% plays fully, pushed 2026-12-19.** 8 data fixes (P-055 Counter, P-076 attribute, three keywords, three typos); 150 author and 269 blind tests, 0 disagreements; ledger rows QA-promo Q24 to Q29 tested. Review FAIL on lint only, fixed; the refCount trap (a card leaving the field gets a new id) is now documented on `refCount` and pinned by a test, with no live bug in 1,934 scripts. Deferred: P-059's prompt says "choose", not "return" (the engine's `select` verb). 15 readings logged. No engine change. **Pace:** about 2.5 hours wall clock from audit to push, about **12 cards an hour**.
- [x] Task 12: OP-04 (107): **100% plays fully, pushed 2026-12-19.** 511 author and 991 blind tests (0 disagreements); 62 ledger rows tested. Engine wave: `battleEnded` timing, `koed` in battle by this Character, the attacker's power as a number (no ENGINE_VERSION change: new cards only). 7 data fixes (OP04-046 text, the Baroque Works names of OP04-069 to -072, OP04-088 types, OP04-104 attribute) plus two missing [Blocker]s (OP04-028, -110). Review FAIL (lint, stale coverage, an OP06-088 test using Rebecca), fixed; OP04-024 Sugar's Leader check moved to an effect condition (DECISIONS 2026-11-24). Deferred: the same name truncation in OP-01, OP-02 and P-148 (review R6). 32 readings logged. **Pace:** about 2.0 hours wall clock from audit to push (10:37 to 12:34), about **54 cards an hour**.
- [x] Task 12: OP-03 (102): **100% plays fully, pushed 2026-12-19.** 472 author and 963 blind tests; 50 ledger rows (48 tested, 1 not applicable). Engine wave: `damageDealt` (when this card's attack deals damage), Nami's `deckOutWins` (a negated Nami still loses, per QA-OP09), `setCost` applied before other cost changes, look-at-top can trash the chosen cards (no ENGINE_VERSION change: new cards only). 13 data fixes. Review FAIL (lint, two OP03-017 tests using Ace as a stand-in), fixed; OP03-001 Ace follows QA-OP17 and CR 10-2-16-1 (before [Blocker]) over QA-OP03 Q4; OP03-078 Issho's random pick from the face-down hand confirmed correct. 800 random OP-03 games clean. 27 readings logged. **Pace:** about 3.0 hours wall clock from audit to push (12:40 to 15:40), about **34 cards an hour**, run alongside the OP-02 audit and scripting.
- [x] Task 13: OP-02 (98): **100% plays fully, pushed 2026-12-19.** 450 author and 945 blind tests; 83 ledger rows, all tested. Engine wave: a `donGiven` watcher fired once per DON!!, a delayed step at the end of this battle, `donReturned` over either player (no ENGINE_VERSION change: new cards only). 9 data fixes (the Baroque Works names of OP02-063 to -065, OP02-112 Bell-mère, OP02-071 power and errata, OP02-002 errata, FILM types, a typo). OP02-049 Ivankov scripted: EB01-022 Q8 now passes on the real card. Blind tests found OP02-022 and -024 matching the exact type where the text says "a type including" (fixed). Review FAIL (lint only: the merge-time Prettier pass was being OOM-killed on large merges, now batched), fixed; three earlier scripts corrected to exact types. 800 random OP-02 games clean. 26 readings logged. **Pace:** about 3.2 hours wall clock from audit to push (13:55 to 17:07), about **31 cards an hour**, run alongside OP-03's review and OP-01's audit. OP-01 (101) follows.
  - OP-01 (101): **100% plays fully, pushed 2026-12-19.** About 470 author and 960 blind tests, 0 disagreements; Q&A ledger 100 of 100 tested. Engine wave: a deck search to hand with reveal, a reveal on the random pick from the opponent's face-down hand (shown to both, remembered by the controller), the opponent's top Life to the bottom of their deck (no ENGINE_VERSION change). DECK_RULES: OP01-075 Pacifista, any number in a deck. Review FAIL on two data errors, fixed: OP01-087's text lacked "Character" (the script allowed a Stage) and OP01-034 carried a wrong type; 36 readings copied into OPEN-QUESTIONS. The readings checker now covers OP-01 and ST-01 to ST-09. 800 games clean. Play 210.1 KB. An AI game test timed out under load (228 s against 180 s); measured alone it takes 33.6 s against 27.3 s on main for that test, with the file's total about equal (96.8 s against 94.6 s), so no slowdown worth chasing. **Pace:** about 4.7 hours wall clock from audit to push (15:58 to 20:39), about **21 cards an hour**, run alongside OP-02's finish and ST-01 to ST-09's scripting.
- [x] Task 14: ST-01 to ST-09 together (110), plus the block 1 promos (33): **100% plays fully, pushed 2026-12-19. Block 1 is done.** About 700 author and 1,160 blind tests; 2 disagreements (ST03-016, settled for the engine per CR 7-1-3-1-3 and logged as a reading). Q&A ledger: 126 rulings, all tested. Engine: a `battling` timing (ST05-010 Zephyr) and "If you do" after a K.O. now needs the K.O. to happen (no ruling; logged as a reading; only ST08-013 changes); no ENGINE_VERSION change. 10 data fixes from the audit. Review FAIL on one ledger slip of the lead's (renamed test titles), fixed with four minor findings (ST07-010 and ST07-015 labels worded for the opponent who chooses; ST04-001 "up to 1"). 800 random games clean. About 40 readings logged. Play 210.7 KB. **Pace:** about 5.0 hours wall clock from audit to push (18:15 to 23:15), about **29 cards an hour**, run alongside OP-01's finish.
- [x] Task 15: the remaining promos (40: P-071 to P-117, the Live Action promos P-136 to P-148, and OP14-020): **100% plays fully, pushed 2026-12-21.** About 190 author and 353 independent tests (0 disagreements). Engine wave: a player-level "cannot activate [Blocker]" (P-097; ST01-012 moved onto it, the other 14 such cards checked and right), and the DON!! −N lookahead for a later cost (review R1, P-086); no ENGINE_VERSION change. Review FAIL (R1 P-086, R2 lint), fixed with R3 to R6. 23 + 9 readings logged. **Exceptions (ADR 0007 addendum, DECISIONS 2026-12-21):** nine cards play but are `verified: false`, with no English official source: P-086 (Limitless only), P-114, P-136, P-138, P-139, P-140, P-142, P-147, P-148 (official Japanese list); listed in `cards/test/unverified-scripted.ts` and on the walk-through. The Live Action promos stay "unknown" in Standard (no English block). The readings check now fails loudly when it has nothing to check. Play 211.5 KB. **Pace:** 13:06 to 16:25, about 3.3 hours, about **12 cards an hour**.
- [x] Task 16: the 16 held cards: **all play fully, pushed 2026-12-21** (15 scripted; OP10-064 plays by its keyword). Engine wave held-G1 to G4: a battled-this-turn record (OP12-020 Zoro; recorded only in games holding a card that reads it, review H1), a Leader gives one DON!! Phase DON!! to itself (OP13-003 Roger), a deck-out loss due at the end of the turn (OP15-022 Brook; the AI scores it, and the game screen warns "loses at end of turn"), a player's [On Play] negated (OP09-081 Teach); Imu's deck rule in DECK_RULES; no ENGINE_VERSION change. Zoro's effect is not offered without a battle (QA-OP12 Q23, Q25). About 100 author and 170 independent tests (2 disagreements: Zoro, fixed; Imu's start-of-game order, the known CR conflict RL-30 / Q-T1). Review FAIL (H1), fixed with H2, H3. The card data was re-audited blind at the owner's request and matched field for field (`docs/reviews/m6b-held.md`). The merge script no longer takes "theirs" on hand-written files; an audit of 150 merges found one lost DECISIONS entry (restored) and nothing lost in code. Play 212.4 KB. **Pace:** 13:06 to 16:55 in parallel with Task 15, about 3.8 hours for 16 cards and four engine gaps, about **4 cards an hour**.
- [x] Task 17: Done, and the readings with the owner: **done 2026-12-22.** `cards:report` 100% of the 3,024 English cards (the 10 unknown-legality cards not counted; the nine promos with no English source play from the Japanese text, ADR 0007 addendum). The nightly is green (run 50916411137; the Warlord group 3 tallies now run as two shards and a merge, 44 and 69 minutes). Readings walk-through with the owner (`docs/READINGS-WALKTHROUGH.md`): 24 items asked one at a time, the other 353 triaged against the owner's rulings, 16 more asked; the owner changed 4 directly (Brook, Imu's search choice, Rayleigh, Shakuyaku) and settled the principles behind about 20 more (a cost is not an effect except a K.O. or DON!! −N; "If X … Then" follows CR 4-10-2; player-level [Blocker] locks judged live; Q-T1 closed for the CR; Hyouzou {Merfolk} and P-038 {Dressrosa} by the owner's report); every other row is marked "owner: kept". Also: the merge script's "theirs" bug fixed and an audit of 150 merges (one DECISIONS entry restored); fast paths for three live derivations with a lockstep test over every scripted card.

**Every-card project: done (2026-12-22).** Every English card released by 2026-12-18 plays fully in Standard and Extra Regulation. **Now:** friend play, on its own branch (plan `docs/superpowers/plans/2026-12-19-friend-play.md`): see "Friend play" below. Follow-up fixed 2026-12-22: a deck-out win (Nami, OP03-040 and P-117) has its own words on the end screen; it showed "Leader was hit at 0 Life".

## Friend play (started 2026-12-22, on its own branch; nothing of it is live)

Goal: two friends play each other over the internet, from one private group link (spec `docs/superpowers/specs/`, plan `docs/superpowers/plans/2026-12-19-friend-play.md`).

- **Built, on the branch only (Tasks 1 to 12, 2026-12-23):** the server (`server/`, for Cloudflare's free plan), the game screen, the friends pages, friend games in History, the deploy job, the tests in CI and in the nightly, the privacy texts, and the owner's runbook `docs/runbooks/friend-play.md`.
- **Tested with two browsers and the real server program, on this Mac only** (`E2E_FRIENDS=real npm run test:e2e:friends`, about 2 minutes, `wrangler dev`, no login): a whole game played to its end by the rules, a rematch, both Histories; either player closing the browser and coming back to the same decision; the server stopped and started in mid-game; a concede while the other is away; a sealed game; rewinds allowed and declined; "Cancel game" by each side. Over the wire neither player got a card that they had not been shown, as far as the check can tell (DECISIONS 2026-12-23 says what it can't), and in each game it finds every leak that it plants itself. Every game is dealt anew.
- **Tested by hand, the same way:** "End game" after the real 3 minutes; and a new version with changed cards in mid-game (the old page says to update, the new one that the game ended because the site was updated, and each History has one "Unfinished" row).
- **Never run yet:** the deploy job, the server at Cloudflare, the new step of the nightly, and a game between two real devices. The deploy job's shell was run locally and the server's deploy only as a dry run. Without the two Cloudflare secrets it skips itself and stays green, and without the variable `VITE_FRIENDS_URL` the site is built as before.
- **`main` merged in (2026-12-23):** with its side panel stack. The banner of a friend game has a place in it that can't be minimized or removed (DECISIONS 2026-12-23). The Play route's cap is 218 KB.
- **Reviewed as a whole (2026-12-23), and its findings fixed** (DECISIONS 2026-12-23 "After the review of the whole branch"): a player whose device sleeps counts as disconnected after 75 seconds, a finished game whose board can't be shown says who won, and the build stamp has a protocol number.
- **Full local gate on `3ad3a6f3` (2026-12-23), all green:** typecheck, lint, `npm test` 59,700, `test:server` 238, both builds with `check:bundle` (Play 217.1 of 218 KB), `test:e2e:friends` 56, and the main browser suite 937 passed, 161 skipped, 0 failed with `--workers=4` (the default of 7 gives false failures on this Mac under load). Only words in three documents changed after it.
- **`main` merged in again (2026-12-23):** the three live fixes (`cef27821`). The Step pace change does not reach a friend game: it has a loop of its own (`FriendController.pump`), with no AI, no Pause and no Step.
- **`main` with playmat mode merged in (2026-12-23):** a friend game can be played on the mat (DECISIONS, "Friend games in playmat mode"). Tested sideways and upright, with a whole game between two browsers on the real server program. The Play route is 222.9 KB gzip here, cap 224.
- **Next here:** open as PR 2 (owner's yes, 2026-12-23). Merging it, the Cloudflare setup and any deploy wait for the owner's yes.
- **Only the owner can do, once it is on `main`:** the steps of the runbook (the Cloudflare account and token, the group's secret, the address), then a game between two real devices (Mac and iPad), with one of them asleep for a while.

## Design revisions (2026-12-09): slices 3 to 17 done; the owner asked (2026-12-10) for the slices to run without a stop between them

The owner reviewed release 1.1.0 on desktop and wrote a plan of 17 slices and 10 decisions (`claude-code-prompt-design-revisions-2026-12-09.md`). It runs in steps, one slice at a time, each waiting for the owner.

- **2026-12-15, owner requests: done.** The pack opening is a live 3D pack with Open pack and Next pack; every English printing is in the data (3,024 cards, 5,679 printings), can be chosen per deck or everywhere, and alternate arts come out of packs (DECISIONS, same date). Play is at 214.9 of 215 KB gz: the next addition to it needs room made first. ST-37, ST-38 and the 11 new promos play fully (40 scripts, 20 official rulings tested). The nightly's failures are fixed in code (DECISIONS, same date); the browser games and the screenshot comparison passed on GitHub on 2026-12-16 (run 49873135000).
- **Step 0, design capability setup: done.** The Impeccable design skill 4.13.2 (engine 0.1.36, the Claude Code build) is in `.claude/skills/impeccable/` with its five subagents in `.claude/agents/`, no edit hook and telemetry off. The design context is `PRODUCT.md` (the owner's answers of 2026-12-09). The baseline critique of Home and the board is `docs/design/baseline-audit.md`. Nothing in the app changed.
- **2026-12-10:** the owner decided the ten findings the plan did not cover (DECISIONS 2026-12-10; the table at the end of `docs/design/baseline-audit.md`): additions to slices 1, 2, 3, 4, 8 and 13, a new slice 6b (colors into tokens), and a second option for D2.
- **Step 1, slice 1 (the bug sweep): done and accepted 2026-12-10.** (DECISIONS 2026-12-10 "Slice 1".)
  - Only a Stage reads "Free Stage" on its combo chip; the searcher and the Leader read "Combo" (`comboChip`, `app/src/train/combos.ts`).
  - The deck preview has one close control, the × in its header.
  - American spelling in every string the app shows, in the coach's explanations (`ai/src`), the content files (`docs/content`), the playbooks and the generated third-party notice. Identifiers, storage keys, test ids and file names keep their spelling (`'defence'`, `'practised'`, `about-licences`, `scripts/licences.ts`). `README.md` and `CHANGELOG.md` are not shown in the app and were not changed.
  - Board lessons: End turn is shown unavailable ("not in this step") while the step does not allow it (`TutorialFilter.endTurnHeld`, set by `LineRunner` only; the tutorial is unchanged). No lesson showed "Next lesson" or a finished state before a move; lesson 2 opens on a real prompt (Shark Submerge 3's optional effect), which is intended.
  - Keys: Enter on a card already chosen confirms a complete choice; the Trigger prompt's focus starts on "Add to hand" when Activate is unavailable; a letter on the selected card's bar (P, A, I) works wherever the focus is. E stays End turn off the bar.
  - Layout: the two coach badge sizes under the 12 px floor (10 and 11 px) are 12 px. The opponent's top row at the top edge is the playmat arrangement (owner, 2026-12-02) and was left. The turn bar covered by the Attack chip did not reproduce and was left.
  - Play page: 214.4 of 215 KB gz (was 214.3). Before and after screenshots: `.cache/slices/slice-1/` (not committed).
- **Step 2, decisions D2 to D10: decided 2026-12-10** (DECISIONS, same date). The owner accepted slice 1 and took all nine recommendations.
- **Step 3, bundle headroom: done 2026-12-10.** The dialogs and the coach's on-request sections are their own chunks (DECISIONS, same date). Play is at 207.0 of 215 KB gz, 8.0 KB of room; the cap is unchanged (208.0 after slice 3). A larger saving (the main thread's copy of the AI data, about 43 KB gz) is described there and not done.
- **Step 4, slice 2 (card details stop covering the board): done and accepted 2026-12-10.** The card preview has one place, inside the rail, at every moment; it follows the selection; drag-to-move is gone (DECISIONS, same date; board.md §3.12). Until slice 3, a preview shown during a tall decision covers the top of that panel, never its buttons. Play is at 206.2 of 215 KB gz. Screenshots: `.cache/slices/slice-2/` (not committed).
- **Slice 3 (actions and prompts on the board): done 2026-12-10, waiting for the owner's review.** Every decision but the idle Main phase is answered in a prompt on the board beside the card or zone it concerns; the Hands-on step prompt sits beside its pile or card; the rail keeps the log at full height, End turn and the card preview. Bars and prompts hold their side once shown (`beside.ts`). A refused lesson step says what comes first at the card pressed. "Why?" and Rewind show on the log line in use. (DECISIONS, same date; board.md §3.9.) The card bars stay, and the prompt sits clear of them. The lesson step card, the result, the coach and Rewind stay in the rail.
- **Slice 4 (whose turn, which phase, what next): done 2026-12-10.** The midline has a filled turn plate, the phase, and what the game waits on; a prompt never covers them. Legal cards get a quiet 2 px ring in every waiting phase (the opening hand and a prompt's card included); the coach's pick is the spotlight, only after a hint is asked. "Hint outlines" On / Off in Settings (`optcg.hints.v1`). The automatic ★ combo chip and its switch are gone (D4). Phase colors wait for Step 5 (`--color-hint`, `data-phase`). (DECISIONS, same date.) Play is at 208.6 of 215 KB gz. Screenshots: `.cache/slices/slice-4/`.
- **Slice 5 (DON!! handling): done 2026-12-10.** Given DON!! are cards tucked under the card's left edge, countable; pressing a DON!! in the cost area's fan carries it and all on top of it (one gesture, one log line); in the Hands-on table one drag or one sweep does a DON!! step whole; Hands-on is Done for you / Guided / By hand with "Customize" in Settings and the game menu (D5). (DECISIONS, same date.) Play is at 209.1 of 215 KB gz. Screenshots: `.cache/slices/slice-5/`.
- **Slice 6 (drag anything; board matches the table): done 2026-12-10.** Any face-up card lifts; with nowhere to go it springs back and says why at the card. The opponent's side is mirrored in the playmat arrangement (Life right, deck and Trash left; D3). (DECISIONS, same date.) Screenshots: `.cache/slices/slice-6/`.
- **Slice 6b (colors into tokens): done 2026-12-10.** 62 written-out colors are `--c-…` tokens at the end of `tokens.css`; no stylesheet outside it writes a color; value for value the same (DECISIONS, same date).
- **Slice 7 (design direction): done 2026-12-11.** The owner chose "Playmat" (D1). It is the shipped dark theme; `DESIGN.md` is the rulebook; the preview looks are removed (DECISIONS, same date). The display face is Barlow Condensed (2026-12-12). Open with the owner: the light theme, the logo and name.
- **Slice 8 (Home): done 2026-12-12.** The main deck leads with its Leader; one Play button; list, variation and copy from the card; first run shows only the question (DECISIONS, same date).
- **Slice 9 (cut the words): done 2026-12-12.** Page intros are one line with the detail behind a details control; matchup plans fold; the sealed builder is in view on load (DECISIONS, same date).
- **Slice 10 (game setup): done 2026-12-13.** Play and Watch share one setup (summary first, steps behind it); Home's Play button opens it in a dialog, and a game starts in two clicks (DECISIONS, same date).
- **Slice 11 (decks and the builder): done 2026-12-13.** Decks is one filterable list of rows (Leader, built for, one action, details); builder rows show a thumbnail (DECISIONS, same date).
- **Slice 12 (Train and Settings): done 2026-12-13.** Train is numbered steps with the hard matchups one click away; a breadcrumb and the nav say where you are; mulligan cards can be read; Settings leads with Hands-on table (DECISIONS, same date).
- **Slice 13 (effects with presence): done 2026-12-13.** A carried or selected card tips back in 3D; hints have a pool of light and the coach's pick a spotlight; hits, K.O.s and the turn banner are large (DECISIONS, same date). The owner confirms the feel.
- **Slice 14 (Watch the AI): done 2026-12-13.** Half speed by default; the move and its reason on the board's midline; "Next move" a control of its own; an Export group (DECISIONS, same date).
- **Slice 15 (deck insight): done 2026-12-13.** Every deck preview shows a cost curve; every deck on the Decks page and in a preview shows one or two playstyle tags worked out from its list (DECISIONS, same date).
- **Slice 16 (versus intro): done 2026-12-14.** Every game from its start (Play and Watch) opens with the two Leaders facing each other for 3.2 seconds or until skipped; still under Calm and reduced motion (DECISIONS, same date).
- **Slice 17 (pack opening): done 2026-12-14.** Each sealed pack is ripped open and its cards turned one by one, forward and back, with "Skip to the full pool"; still under Calm and reduced motion (DECISIONS, same date).
- The 17 slices of the owner's design revisions are done.

## Follow-up plan (2026-12-14): slices A to H from the owner's answers, one at a time, each waiting for the owner

The owner answered the open questions from the slices' hand-offs one by one (DECISIONS 2026-12-14 "The owner's answers"). The plan made from them:

- **A. The hand after a mulligan: done 2026-12-14, revised the same day, waiting for the owner.** The opening hand and, after Redraw against the AI, the new hand are a spread over the dimmed board like a searcher's cards; the new hand waits for **Play** (DECISIONS, same date).
- **B. Watch starts stopped: done 2026-12-14.** Watch opens stopped; Next move plays one move with its reason and waits; Play runs it.
- **C. Stronger effects: done 2026-12-14.** More lift and lean on pick-up, a bigger and longer turn banner, bigger and longer bursts. Calm still removes only movement.
- **D. Hands-on table icons: done 2026-12-14, the icon list to be confirmed by the owner at the review.** The action bar and chore icons on the board larger and darker; the icon list shown to the owner first.
- **E. Setup's deck picker: done 2026-12-14.** The same filterable list as on Decks, with tags and a preview button.
- **F. Playstyle tags: done 2026-12-14; the tag corrections wait for the owner (docs/research/tag-proposals-2026-12-14.md).** Every shipped deck checked against known One Piece deck resources and color norms; proposed tags approved by the owner before any change; a mark (icon and color) per tag; tags in setup, Train and the Sealed opponents.
- **G. Pack opening in 3D (two slices): G1 and G2 done 2026-12-14**; the OP-18 pack art approved by the owner and shipped 2026-12-15. **Rebuilt 2026-12-15 from the owner's review:** a live 3D pack (tilt, bend, foil), Open pack then Next pack, the thrown card on top, effects for cards above Rare (DECISIONS, same date). G1: the official OP-18 pack art as a shipped exception (shown to the owner before it is committed); the pack modeled in Blender (installed) with the notch near the top on the right, torn down the right side, rendered as a short transparent video; the sealed pack live and leaning. G2: GSAP (approved, Sealed page only); the 12 cards a face-down pile that turns over and throws like the owner's Laws of UX deck (`~/Developer/imovepixels/src/lib/laws-deck.ts`); all 12 images loaded during the tear; one name for skipping, "Skip to the full pool".
  - **2026-12-17, the owner's fifth review: changed, waiting for the owner.** The strip falls away instead of curling; the tear's light is a point that runs down the tear and blooms into a six-point starburst at the bottom, chosen from five tried (DECISIONS, same date). Then (2026-12-18) a smaller, quicker starburst, and a brushed grain in every foil (DECISIONS, 2026-12-18). Committed, not pushed.
  - **2026-12-17, the owner's fourth review: changed.** Plain Leaders only among the first ten cards, unfoiled; a Leader as the 12th card is always an alternate art; a cleaner cut (DECISIONS, same date).
  - **2026-12-17, the owner's third review: changed.** Only the 12th card can be above Rare (alternate arts included), light instead of confetti, a spin that shows the top card's face, a tap (never a drag) opens a card, no Esc tag in card details, stronger foils with a sweep (DECISIONS, same date). The white pack the owner saw in Safari is not reproduced; two safeguards are in. Committed, not pushed.
  - **2026-12-17, the owner's second review: changed.** Gentler pack, narrower strip, cards face up, a tighter pile, a foil for each rarity, and the card that stuck to the mouse fixed (DECISIONS, same date). Committed, not pushed.
- **H. The finger-drag Counter test: done 2026-12-14.** The hand's cards slide into place after the hand is shown; the test read the grip point mid-slide and pressed the cost area instead. Both Counter-drag tests now wait for the card to be still (`settledBox`, `app/e2e/support/drag.ts`); 50 of 50 pass under parallel load (4 of 50 failed before). Was: (`drag-feel.spec.ts:152`): passes alone, fails when run in parallel, with or without recent changes; find why and fix.
- **Held for later by the owner:** how cards are reordered during a search; the owner describes it when ready.
- **Deferred by the owner:** the light theme (hidden, unused) and the logo and name.

## Slice 0 (2026-12-04): the Perf workflow's `/cards` failure, found and fixed

On the branch `claude/zen-sammet-e790cc`, **not merged**: `main` still fails the nightly Perf run until it is.

- **Cause** (DECISIONS 2026-12-04): on a hosted runner the main thread waited for the compositor, which decodes a screen of about 100 scans in software; the page added one frame, one fade layer and, on rare cards, one foil layer per scan. No JavaScript cost; the owner's Mac never showed it.
- **Fix** (`app/src/art/`, `app/src/styles/`): scans are shown in 100 ms batches, decoded first; the foil layer exists only on a card that is showing its sheen; a tile's scan appears without a fade.
- **Measured on hosted runners at the fixed 4x:** `/cards` 74 before (runner benchmark 46.7 ms), 91 and 93 after on two runners at 46.7 and 46.8 ms. `/play` does the same work as before and read 87 to 90 on those runners.
- **The measurement:** Lighthouse's CPU rate is now scaled to the runner as the frame specs' is (`PERF_CALIBRATE`, set in `perf.yml`); two runners at 46.7 and 29.8 ms gave the same scores on every route (`/cards` 100, `/play` 98; runs 47466310225 and 47466321461, both green). The bounds are unchanged. The run also writes `lighthouse-diagnostics.json`, and the Lighthouse files now reach the artifact (`lighthouse-results/`).
- **Open:** BACKLOG §21 (the first render of the grid is what is left on `/cards`; the Play route bundle is at 214.0 of 215 KB gz; a card-back scaling flake at the edge of the visual tolerance).

## Where we are (2026-11-29, checkpoint 12: M11 closed as release 1.1.0)

- **M11 is done** (plan M11, tracks A to D; CHANGELOG 1.1.0). Since the track notes below:
  - **Full card art everywhere** (DECISIONS 2026-11-28 "Full card art is the default through the whole app"): the card browser, deck editor, Meta tiles and guide chips follow "Card faces" (default Full card).
  - **OP-18 art from the Limitless image CDN** (ADR 0015 amended; DECISIONS 2026-11-29): all 119 OP-18 cards show their scans until optcgapi has the set. The data was rebuilt from the 2026-11-28 optcgapi cache: a 2026-11-29 refresh had lost line breaks in 19 starter-deck texts upstream and was not taken (BACKLOG §15).
  - **2026-11-30, owner's edits:** the card preview can be dragged, put back and closed, and the detail view drags by its header; Settings "Card backs" lets the player use their own card-back images, stored in their browser only (DECISIONS 2026-11-30; the owner's three images are in `local/card-backs/`, gitignored).
  - **2026-11-30, second round of owner's edits:** the attack line draws over the cards; the centred detail view is gone and the one preview stays when a card is clicked (non-modal, actions on the card's bar only); the official card backs are committed (`app/public/card-backs/`), default and preloaded. The owner chose to commit them knowing the repo is public; the art rule now has that one exception (DECISIONS). Slice 2 of the input rule still waits for the owner's go-ahead.
  - **2026-11-30, training decks:** the owner's five lists ship as `training:<slug>` decks (`app/src/decks/training.ts`), and `/train/<deck>` lines each up against the meta with a plan, a Play link and a per-matchup record (saved games gained `myDeck` and `opponentArchetype`). OP05-076 scripted (block-2 exception). Not built: mulligan items drawn from the exact lists, playbook tuning for cards only these lists run (Law OP09-069, Sanji OP07-064 and Nami PRB02-012 in Franky), plans for the three guide-less archetypes, a by-matchup table on Progress (BACKLOG).
  - **2026-11-30, overnight (owner away, told to implement without approval):** card back corners fixed; board input slice 2 (defence, Event Counters, effect choices and Life cards on the card bar; trash and keep-a-Life-card drags; tutorial wording); the DON!! front; Effects (foil, board moments, Settings switch) and the tutorial's user-experience pass. All in DECISIONS, newest first. Open: CI time with effects on, the items in BACKLOG §18–§20.
  - **2026-12-02, owner's edits:** searched cards and the whole hand spread large across the middle of the board (the spread, board.md §3.16; V or "Spread hand"); DON!! cards at card size in an overlapped row; the hand fanned and peeking at 0.3; no focus ring on page headings. Cards are 5 to 6% smaller (76 x 106 at 1280x720). DECISIONS 2026-12-02. Open: board.md's coordinate tables, the rows arrangement (BACKLOG §21).
  - **2026-12-04, plan of four slices approved** (names and preview; Franky as the main deck with training for two lists; an OP-18 sealed event; the Perf job). **Slice 1 built:** deck names are the Leader and what the list is built for (`cards/src/builds.ts`, `build` on every meta list, `npm run meta:builds`), and any deck can be previewed as a list or a grid with counts (`DeckPreview.tsx`) from Setup, Train, Decks and the Meta guides (DECISIONS 2026-12-04). Next: slice 2, then slice 3; the Perf job is offered as its own session.
  - **2026-12-04, slice 2 built:** Franky · Standard is the main deck (`decks/mainDeck.ts`: Setup's default, a card on Home, first on `/train`, Settings and "Make this my main deck"); training plans against every deck of the meta and notes for the two lists the owner trains (`train/plans.ts`); a page per matchup (`/train/<deck>/<Leader>`); a training path; mulligan hands dealt from the exact list (`listItems`); "Your main deck by matchup" on Progress (DECISIONS 2026-12-04). Next: slice 3, the OP-18 sealed event.
  - **2026-12-04, slice 3 built: an OP-18 sealed event** (`/sealed`; ADR 0016; DECISIONS 2026-12-04). The engine has a `sealed` deck format and `GameSetup.format`; the six-colour event Leader (`P-900`) counts as every name, type and attribute; packs are data with estimated odds (`cards/data/packs/OP-18.json`); the AI builds a 40-card deck from a pool and guesses a sealed opponent's cards from the set. The event is saved in this browser (`optcg.sealed.v1`); a round's result is read from the saved games. With this the four slices of the 2026-12-04 plan are built; the Perf job runs in its own session.
  - **2026-12-05, board lessons and combos by turn** (DECISIONS 2026-12-05): six Franky lessons on the real board (`app/src/lines/`, `/train/<deck>/lines/<lesson>`), each an ordered line with the wrong order refused; nine Franky combos by turn (`app/src/train/combos.ts`) in a new coach tab, marked on the board when the engine offers their first move, and listed by turn on `/train/<deck>`. Tests: `app/test/lines.test.ts`, `app/test/combos.test.ts`, `app/e2e/lines.spec.ts`.
  - **2026-12-05, Spandam and the hard matchups** (DECISIONS 2026-12-05): OP-18 wave G7 (a search of the deck as a `play` source, `shuffleDeck`) and OP18-117 Buster Call, the last unscripted OP-18 card; the official Spandam list as an extra archetype (`app/src/decks/extra-archetypes.ts`); hard matchups first on `/train/<deck>`; the training list `training:franky-trigger` (Nola); AI-against-AI numbers in `docs/research/franky-hard-matchups.md`. Parts 2 and 3 of the plan (matchup lessons, the coach's matchup watch) are not built.
  - **2026-12-05, why the AI's Spandam wins** (DECISIONS; `docs/research/franky-hard-matchups.md`): no card error; the AI's prior now reads `docs/research/extra-lists.json`; five Franky lists all win 18 to 24 of 100, so the list is not the lever. Open: the AI does not play around Life Triggers.
  - **2026-12-06, the Q&A audit** (DECISIONS 2026-12-06; `docs/research/qa-audit/`): all 48 of Bandai's Q&A files, 1,404 rulings; 700 confirmed by tests (`engine/test/qa/`), 13 card scripts fixed, 29 engine gaps as expected failures (BACKLOG §30), 653 on unscripted cards. `engine/test/qa-ledger.test.ts` keeps the ledger complete.
  - **2026-12-07, 27 of the audit's 29 engine gaps fixed** (DECISIONS 2026-12-07, ENGINE_VERSION 0.5.20): negation in card filters and last-known keywords; effects of cards that left the field; conditions read at activation; effects that activate together form one wave (turn player first, the player orders their own); cards removed together are offered replacements first; "all your Life" needs one; Usopp's cost order; Shanks's play ban; the room-making trash. The last two (OP16-048 Q31, OP16-081 Q43) follow the Q&A, the owner's call (ENGINE_VERSION 0.5.21).
  - **2026-12-06, watch mode** (DECISIONS 2026-12-06): `/watch` (`app/src/watch/`) and `GameConfig.mode: 'watch'`: the AI plays both seats, each from its own worker with its own deck; the panel shows the other hand, each decision's reason and figures, and flags with notes that copy out as text or download with the game record. Repeatable by default. Tests: `app/test/watch.test.ts`, `app/e2e/watch.spec.ts`.
  - **2026-12-05, three reports from the owner's sealed games** (DECISIONS): the defence bar no longer commits a Counter that saves nothing as its first button, and Counter cards drag onto the defended card; the card preview opens during tall decisions (`placeDock` fallback) and lists the card's moves (`play/game/moves.ts`); Rookie and Pirate's out-of-time fallback no longer declare an attack that cannot win. Asked for next: a mode to watch the AI play a deck.
  - **2026-12-07, plan of three slices approved** (owner): **A** a better drag feel, by mouse, pen and touch (`drag.tsx`, a new `motion.ts`); **B** an iPad pass in the iOS Simulator (layout, the long-press preview, Safari details); **C** a "hands-on table" setting where the player does the table's bookkeeping by hand (untap, draw, place and rest DON!!, turn attackers sideways, trash cards), as a presentation layer over the engine's events, with no engine change. Each slice goes live on its own. **Slice A built** (DECISIONS 2026-12-07 "The drag reworked"): the card follows the pointer exactly, leans, is pulled into and snaps to the place it will go, hands over to the real card, and a refused drop says "Not there"; touch drag works. **Slice B built** (DECISIONS 2026-12-07 "The board on an iPad"): every iPad both ways up (portrait no longer gated; under 968 px the page is laid out 1024 wide and scaled), the long-press preview, Safari details, a WebKit iPad smoke run (`ipad.yml`). **Slice C built** (DECISIONS 2026-12-07 "The hands-on table"): Settings → Play → Hands-on table, five groups; steps read from the engine's events and replayed by hand (`chores.ts`), the AI waits; drag, click, sweep, Enter and D. All three slices of the plan are built and live (e6a1faae; CI green after one rerun of the known hint flake, BACKLOG §25; the iPad WebKit run green both ways up). Open: BACKLOG §17 (hands-on in hotseat, iPad checks not done by hand); the Play route is at 213.9 of 215 KB gz.
  - **2026-12-08, the stacked portrait board** (owner; DECISIONS 2026-12-08; `computeStacked` in `layout.ts`): a tablet in portrait gets the board across the whole width and the rail below it, the log and coach beside the decision panel. Cards 94 px wide on an 11-inch iPad (76 before). Checked in iPad Safari in the Simulator.
  - **Board input rule, slice 1 built 2026-11-30** (DECISIONS "Board input"; board.md §4.1, §4.2, PD-9): the owner's rule is that drag only moves your own cards on your own side and every other action is select, card button, target, Confirm. Built: the action bar on the selected card (replaces the detail view's menu; "Details" opens the view) and the attack flow (Attack, choose a target by tap or a drawn line, Confirm on the card); tutorial t4 reworded. **Waiting on the owner to try it live before slice 2:** block, counter (tap to stage, one confirm on the attacked card), abilities, effect targets, drag to trash, drag a Trigger card to hand, the other tutorial prompts.
  - **Franky's AI fixed after the release** (DECISIONS 2026-11-30): its bonus for the Leader's DON!! −1 whenever a Stage was in hand, and a "Stage before Franky OP18-034" rule that misread his On Play (it plays the Stage itself), both cost games; removed, seeds 1 and 2 corrected; 50 → 81 wins of 120.
  - **Luffy's AI fixed after the release** (DECISIONS 2026-11-29 "Luffy's DON!! −2: no bonus"): the playbook's bonus for the Leader's DON!! −2 on every turn made it open each turn with it and keep its DON!! near 4 (1 win in 40); bonus removed, seed 1 now checks it is used after spending DON!!; 19 wins in 40, Sanji & Pudding first 45/48.
  - **Franky's Pudding-first fixed** (DECISIONS 2026-11-29 "Franky's Pudding first"): the nightly of 59514340 failed seed 5 (23/59, 27/52 against 0.8); the bias now counts DON!! spent elsewhere first and a second copy, and rewards the play; a 40-game sweep reads 43/46 (Luffy's seed 3 10/13, was 5/14).
  - **Release 1.1.0:** `app/package.json` 1.1.0, CHANGELOG entry, README; the release e2e reads the version from `package.json`. Not tagged: `v1.0.0` and `v1.1.0` wait on the owner (S3, screen-reader passes, licence).
- **Open from M11:** the owner looks at the live board; guides for Buggy OP09-042, Saint Gunko OP18-060 and Luffy ST10-002 (BACKLOG §15); OP18-117 Buster Call (G7); touch drag (BACKLOG §17); the next card refresh must handle the optcgapi starter-text regression.

## M11 track notes (2026-11-28)

- **M11 Track D, the interface revision: built 2026-11-28** on the owner's approvals of the wireframe, two design comps and the interaction prototype (`docs/design/wireframes/22-playmat.html`, `23-comp.html`, `24-interactions.html`; `board.md` revision 4; DECISIONS 2026-11-28, two "M11 interface" entries). The card-face sign-off is closed.
  - **Board:** the official playsheet's zone arrangement in our own style (`computePlaymat` in `app/src/play/board/layout.ts`; positions checked against the Play Guide and recorded in `board.md` §3.15). Cards 80 × 112 at 1280×720 and 119 × 166 at 1920×1080. Windows too short or narrow for 76 px cards keep revision 2's single Leader row.
  - **Cards:** "Card faces: Full card / Art window / Text first" in Settings (default Full card, the whole scan with its SAMPLE watermark). With Full card nothing is drawn on a card: a changed power or cost, given DON!!, a gained keyword, state and the action are small tags beside it; plates stay for the other two faces, while a scan loads and when no image loads (so all of OP-18, which has no images yet). The board draws the artwork chosen in the deck.
  - **Interaction:** the hand peeks and a hovered or focused card slides up whole; a click, Enter or `I` on any card opens the **detail view** (scan at reading size, the card in our own type, its action menu), which replaced the inspector and the action popover, so a click on an attacker no longer starts targeting ("Attack…" there, `A`, or a drag does); **drag and drop** to play, attack (still confirmed) and give DON!! (mouse and pen).
  - **Gate:** typecheck, lint, prettier, unit 35,044, build (Play route 207.2 KB gz, cap 215), full Playwright 625 passed at both sizes with one test race fixed after (`pirate.spec.ts`, 10 of 10 after); frames at 4x CPU p95 16.8 ms, 0.0 to 0.3% over 25 ms; Lighthouse 99 to 100 performance, 100 accessibility; axe 0 violations with art on and off and on the detail view. Review `docs/reviews/m11d-review.md` FAILED on one severity 3 (the dragged card was drawn faded); one fix round fixed R1 to R10 and S1 to S3.
  - **Live:** on main at f76e9c53 (rebased over the lead's hover-dock Tab guard, kept on the unpinned preview); CI green on each of the three pushes, deployed. Visual baselines regenerated on Linux (run 46189648495), read at both sizes and committed; art is blocked there, so boards show the text fallback faces on the playmat. The Settings screen's baseline spec now waits for the page, not the store gate's heading (two Linux runs shot a blank page). Run-to-run noise on the other screens is at most 0.005% of pixels (tolerance 0.2%).
  - **Open for this track:** the owner looks at the live result; BACKLOG §17 (touch drag, hand reorder, drag tests in hotseat and the tutorial, 1366×650).
- **OP-18 "The Dominance of God" is in** (plan M11 Track B; ADR 0015; DECISIONS 2026-11-27 and 2026-11-28 "OP-18 …"). optcgapi.com has no OP-18 yet, so `cards:update` reads the 119 Limitless card pages (`LIMITLESS_PRODUCTS` in `cards/scripts/sources.ts`, cached in `.cache/cards/limitless/`), records `dataSource: "limitless"` per card, adds no image host (text faces), and switches each card back to optcgapi as soon as optcgapi has it, printing the differences. Block 5 cited from the official series page (OP18-031 and OP18-065 print X); every card's fields agree with the official list.
- **Scripted: 111 of 119** (105 scripts plus 7 vanilla; OP-18 coverage 99.2%). Slice first (Franky OP18-021 and the Franky and Luffy decks' 15 cards, on main at 3bfc6941 for Track C), then the other 89 in four groups, then 6 more after engine wave G3–G6. Engine waves G1–G6 (Stage Counters, a K.O. cost on your Stage, hand to Life top or bottom face-up, "all Life" costs, permanent play-cost reduction, a revealed hand card's [Trigger]); no ENGINE_VERSION bump (no earlier script reaches them). **OP18-117 Buster Call held** (G7: a whole-deck search and shuffle, BACKLOG §15). Audit `docs/research/m6b-audit/OP-18.md`; readings `docs/research/OP-18-scripting*.md`; review `docs/reviews/m6b-OP-18.md` PASS twice (slice; rest), 0 severity 3/4, fix rounds done (R8 `giveDon each` with no target pick, R9 the Play label's cost carried to BACKLOG §15). ~1,260 blind independent tests. Open readings M6b-Q94 to Q98.
- **Standard coverage** (cards:report): block 5 99.6%, block 4 98.4%, block 3 98.9%, block X 100%; block 2 held.
- **Meta refreshed 2026-11-28** (9e28295a, after Track C): 29 events, 2,026 decklists, 17 archetypes. Buggy OP09-042, Saint Gunko OP18-060 and Luffy ST10-002 show "Guide pending" (no guide or playbook; BACKLOG §15, offered to the owner); Franky and EB02-010 (Track C) keep their hand-picked lists; the pinned fixture is unchanged; the lethal bank admits only items that agree under the pinned and live priors. Stale banner reset (lists as of 2026-11-28).

## Earlier (2026-11-27, checkpoint 11)

- **`main` (pushed):** through M9 (checkpoint 10), the test hardening (DECISIONS 2026-11-27 "Tests: deterministic per push…", `docs/runbooks/testing.md`) and **M10 Polish and release, built** (`docs/design/m10-plan.md`; DECISIONS 2026-11-27 "M10 plan", "M10 WP0" … "M10 WP9", "M10 fix round", "M10 release gate"):
  - **Measured, with fixed throttles:** `npm run perf:lighthouse` (desktop, 4x CPU, 40 ms RTT, 10 Mbit/s) and `npm run perf:frames` (rAF cadence plus compositor frame states from a Chrome trace), both in `perf.yml` (nightly and dispatch) and `docs/benchmarks.md`. First paint no longer waits for IndexedDB (gated pages show their heading and a status; a late database is adopted when nothing was written). Bundle: initial JS 86.4 KB gz (cap 100 KB), a per-route table (Play 196.1 KB gz, cap 215).
  - **Accessibility:** an automated audit over every route at both sizes (axe at WCAG 2.2 AA, heading focus, Tab sweep, target size; 200%/400% zoom, text spacing, forced colours and reduced motion on eight deep states), a keyboard-only full game against the Warlord (nightly), the per-criterion audit `docs/design/a11y-passes/m10-wcag-audit.md`, the `m10` screen-reader script and the VoiceOver listening sheet `docs/design/a11y-passes/M10-listening-pass.md`. Claim, as shipped: "Tested against WCAG 2.2 AA with automated checks on every route; manual screen-reader passes pending."
  - **Release shell:** About (version, credits, third-party licences generated at build, privacy, accessibility, report a problem), an error boundary that keeps saved data, 404, offline line, our own icons and manifest, a Content-Security-Policy and `no-referrer`, CHANGELOG, README, version 1.0.0; the deploy builds the CI-passed commit and verifies the live site.
  - **Polish:** the deck builder by keyboard (one Tab stop per grid, 127 → 12 stops), import sanitising, Setup's unavailable-card state, the midline, the hover preview made hoverable (1.4.13), the AI wait split into transfer, queue, setup and search (the warm-up was measured at zero gain and removed).
  - **Visual regression:** 15 screens at both sizes, Linux baselines with art blocked (`app/e2e/__visual__/`), compared nightly; regenerate with the "Visual baselines" workflow.
  - **Owner session 3 kit:** `docs/design/usability/S3-kit.md` (90 minutes, SUS, a sourced import list and a seed progress file).
  - Review `docs/reviews/m10-review.md` FAILED on one severity 3 (the deploy built `origin/main`, not the CI-passed commit); one fix round fixed it and R2–R15 plus WP5's W5-1 to W5-4. Found while gating and fixed: 10 review e2e specs broken by the CSP (an eval-based test probe; CI was red for five pushes before it was noticed, and the site stayed on the last green build), and the recurring `tutorial-keyboard` failure (a race with the auto-skipped block window, then Tab before the button was drawn: 16/16 under load).
  - Gate (0463481f): typecheck, lint, prettier, unit 32,773, property and golden at 2,000 games, build, e2e 563 + the fixed tutorial spec; CI green on every push since (each read before the next).
- **M10 done criteria:**
  - Lighthouse performance and accessibility ≥ 90 — **met**: hosted runner, release mode (5 runs), performance 98 to 100 and accessibility 100 on all six routes (perf run 46075234222); reference machine 100/100.
  - 60 fps trace during card animations on a throttled profile — **met on the reference machine** (4x CPU: p95 16.7 ms, 0.0 to 0.6% of frames over 25 ms; trace artefacts in `perf.yml`); the hosted nightly runs a host-calibrated 4x (DECISIONS "M10 release gate"). Stated as main-thread frame cadence; compositor partial/dropped frames are reported beside it.
  - WCAG 2.2 AA audit with manual NVDA and VoiceOver passes — **automated half met** (0 violations over 39 states at both sizes); **the NVDA (`script=m10`/`all`) and VoiceOver passes are owed** by the owner.
  - Deployed URL in STATUS.md — **met** (above).
- **Honest limits:** the Warlord's typical turn takes 9.2 s against board.md's 8 s line (the search budget; nightly bound 12 s, recorded in board.md §5.2 and BACKLOG §14); text-spacing (1.4.12) wraps the board's primary button 4 px past the rail; contrast of text over card art is unverified (the audit blocks art); the L screen-reader dry spec still fails on an unreached F15 step; the first nightly with every M10 job is in progress (Emperor, Pirate, control and game-plan jobs green; the visual job's first compare failed on two real changes, About's per-build version panel, now masked, and Settings' heading focus, baselines updated).
- **Nothing is running** except the dispatched nightly (46068291174).
- **Next steps, in order:**
  1. Owner: S3 session from the kit; NVDA (`gh workflow run a11y-nvda.yml -f browsers=both -f script=all`) and VoiceOver from the listening sheet; choose the licence; then the fix round for S3 findings, the CHANGELOG date and the `v1.0.0` tag.
  2. OP-18 done except OP18-117 (G7). Meta refreshed 2026-11-28. When optcgapi has OP-18: settle the reported differences and drop OP-18 from `LIMITLESS_PRODUCTS`.
  3. BACKLOG (§10 review search, §14 M10 carries, M6-14 builder filters if the owner wants them).
- **Waiting on the owner:** M10: S3 session (kit `docs/design/usability/S3-kit.md`), NVDA and VoiceOver passes, the licence choice, the About/privacy/credits copy and favicon sign-off, the `v1.0.0` tag after S3; say yes to deferring M6-14 (BACKLOG §2). M9: confirm the nine-item nav at 1280, read the 24 "Show me" sentences and the drill answer copy, dispatch `gh workflow run a11y-nvda.yml -f script=m9`; read on the official card list: EB05-031 (cost), B4-V1 to B4-V7, B3-V1 to B3-V8 (OPEN-QUESTIONS); allow GitHub Actions to create PRs; VoiceOver pass; delete the DuelVoyager screenshots.
- **Cards still waiting (16):** official-list read (11): EB05-031, EB03-034, EB04-048, OP13-084, OP14-094, OP14-103, PRB02-017, OP10-010, OP10-064, OP11-031, ST15-005 (EB-05-V1, B4-V1 to V7, B3-V1 to V4); stats-only by decision (5): D1 OP13-003, OP13-079, OP15-022; D5 OP09-081; D7 OP12-020. Also for the owner: B3-V5 to V8 and W8-V1 (OP12-113 and OP12-101 [Trigger], ST22-011 cost clause, the blocks of ST-22 to ST-25 and ST-28, ST14-014's truncated name).
- **Process lessons kept in the briefs:** prompts must not depend on hidden cards (static hidden-gate check); "Then" after a failed "If" does not resolve; a colon-less "If" is an effect condition (the Once Per Turn is spent when it fails); test helpers no longer swallow the next empty pick; never skip step g; a test-then-push command must stop on a failed test (`set -e`); full-suite runs time out under heavy load, so judge failures from a run on a quiet machine; a newly scripted card can break an older test that used it as an "unscripted" stand-in (mark it `asVanilla` there); optcgapi prints the official `{X} type` (exact) as `"X" type`, and the substring form is always `type including "X"`; an activated [Trigger] whose "If" fails goes to the trash; agents must never kill processes they did not start. A gate written as `( set -e; a; b ) > log` does not stop on a failed step in this shell (zsh): chain steps with `&&` and read every step's log before pushing (2026-11-25: a 2,000-game leak failure passed an "ALL-OK" gate this way and was caught only by reading the log).

## Phase plan

| Phase | Gate deliverables | State |
| --- | --- | --- |
| 1 Research | docs/research/rules-digest.md, data-sources.md, competitive-teardown.md, meta-landscape.md, strategy-concepts.md | **Gated 2026-10-28** (all five deliverables) |
| 2 Plan | docs/PLAN.md, docs/ARCHITECTURE.md, docs/adr/ | **Gated 2026-10-28** (revision 2 after two reviews; see docs/plan-review-1.md) |
| 3 Deep research | docs/research/effect-dsl.md, rulings.md; docs/content/archetypes/, curriculum.md, glossary.md, sources.md | **Gated 2026-10-28** (competitive-player review: 20 findings, 0 severity-3 open; see docs/content/review-1.md) |
| 4 Design | docs/design/principles.md, board.md, flows.md, visual-system.md, learning-ui.md, wireframes/, review-1.md | **Gated 2026-10-28** (review 1: 50 findings plus 2 verification passes; 0 severity-3 or severity-4 open) |
| 5 Build | M0 through M10 per PROMPT.md, plus M6b (card pool and live updates, added 2026-11-17, amendment A1) after M6 | In progress: M0–M3, M4a, M4b, M5a, L, M5b (strength target not met, time-box), M6, M7, M8, M9 and M10 built; M6b in progress (OP-18 batch waits on upstream); release 1.0.0 deployed, tag waits on the owner (S3, screen-reader passes, licence) |

## Done

- Monorepo scaffold: npm workspaces `engine`, `cards`, `ai`, `app`; TypeScript strict, Vite + React, Vitest, Playwright, ESLint (with package-boundary rules) and Prettier; CI workflow green; deploy workflow publishes to GitHub Pages after green CI (live placeholder).
- Track A (rules): `docs/research/rules-digest.md` from Comprehensive Rules v1.2.1 (2026-08-28). 137 cited items, test checklist, 13 open questions copied to OPEN-QUESTIONS.md, corrections to PROMPT.md logged in DECISIONS.md.
- Track D part 2 (strategy): `docs/research/strategy-concepts.md`, 16 concepts with AI evaluation features. Open questions copied.
- Track C (UX teardown): `docs/research/competitive-teardown.md`. Hands-on for Untap.in (to its login wall) and the Bandai browser app (to its terms); secondhand for SeaKing, OPTCGSim and TTS. DuelVoyager and SeaKing disallow Anthropic agents in robots.txt, so DuelVoyager material from the first attempt was removed and is not used (see Blockers).
- Track D part 1 (meta): `docs/research/meta-landscape.md` and `meta-lists.json`. 12 archetypes by leader ID, 36 tournament lists (every list checked at 50 cards, ≤4 copies, with a source link; 3 random lists re-verified card-for-card against the live Limitless API on 2026-10-28). Open questions M1 to M10 and two decisions logged.

- Track B (card data): `docs/research/data-sources.md`. The research recommended the official card list as primary. That was overruled because the official site's terms forbid reproducing its data. Decision (ADR 0007): optcgapi.com with mechanical repairs, hand-verified overrides for every scripted card, and a hand-kept, cited `standard.json` for blocks and bans. Images are hotlinked from optcgapi with a text-only fallback; all available art carries the SAMPLE watermark.
- Phase 2: `docs/ARCHITECTURE.md` and `docs/PLAN.md` revision 2, ADRs 0001–0013, `docs/plan-review-1.md`. A skeptical-engineer review and a UX-director review found 4 severity-4 and 11 severity-3 issues; all are fixed or partly accepted with reasons. Key changes:
  - a vertical slice first (Rocks and Kaido, Pirate, learning slice, owner session), then breadth;
  - replacement hooks, last-known information and scenario starts in the engine;
  - leak-proof projection;
  - a per-turn AI budget, with iteration budgets in CI;
  - an `Explanation` schema;
  - estimate re-baselined from 264 h to about 720 h.

- Phase 3:
  - **Track E:** `effect-dsl.md`. 97.7% of clauses are tagged. All 182 meta cards are covered by 28 effect primitives, 12 costs and 17 timings. There are 7 paper scripts, including Rosinante's replacement.
  - **Track F:** `rulings.md`. 49 official rulings, with engine tests, close R1–R12, R14, S3, S4 and B4. Three corrections went into the rules digest.
  - **Track G:** 12 archetype guides, a 27-lesson curriculum, a glossary and a sources list.
  - **Guide review:** a competitive-player review found 6 severity-3 errors (misread cards, a curriculum flag that would punish correct play). All are fixed and verified against card text (`docs/content/review-1.md`).
  - **onepiece.gg scrub:** that material was removed from `strategy-concepts.md` (it disallows Anthropic agents). About 26 claims were re-sourced from Shonen TCG and Bounty TCG; 7 heuristics are now listed as gaps.

- Phase 4 (`docs/design/`):
  - **Documents:** principles, board, visual system with `tokens.css`, card-face study, flows, learning UI, 20 example explanations, accessibility (keyboard spec), usability plan.
  - **Wireframes:** 31 clickable screens (`wireframes/index.html`; press the backtick key for states).
  - **Review:** 50 findings, 22 spec conflicts resolved, and two verification passes ending in PASS, with axe at 0 violations.
  - **Carried to M3** (severity 2): the defence card preview overlaps Character slots 1–2, and tablet button sizes need fixing.

- M0:
  - design tokens in `app/src/styles/tokens.css`, which is now the source of truth;
  - Inter (48 KB) and Fraunces (37 KB, wght-only) self-hosted;
  - `scripts/contrast.ts` runs in `npm run build` and in unit tests, with 72 pairs and 0 failing;
  - an e2e test proves the fonts load and numerals are tabular.

  Tests: 6 unit and 2 e2e, all green.

- **M1 Cards** (done 2026-10-28):
  - 2,799 cards (5,079 printings) through OP-17, from optcgapi.com with audited repairs;
  - all 182 meta cards verified (189 overrides);
  - `standard.json`;
  - the art module with a text-card fallback and a working image service worker;
  - the `/cards` browser, at 70.8 KB gzipped initial JS.

  Review `docs/reviews/m1-review.md`: PASS after two fix rounds (4 + 1 severity-3 fixed). Tests: 69 unit, 36 e2e runs (720p and 1080p).
  Carried to M3: M1-37 (the Banned/Rotated chip clips the counter value at 1280) and M1-38 (the inspector header can cover the first text line at 561–640 px).

- **M2 Engine core** (done 2026-10-28): the frozen public API is implemented. It covers every non-effect rule, scenarios, replacement hooks, last-known information, the CR 8-6 pending queue, leak-proof projection (handles re-keyed in hidden zones, damage decisions that reveal nothing), versioned records with per-turn snapshots, and a semantic hash.
  - Tests: 310 engine tests, including 132 independent tests written blind; 183 todos wait for M4 effects.
  - Benchmark: median `reduce` about 4 µs.
  - Nightly property run: 10,000 games with varying seeds.
  - Review `docs/reviews/m2-review.md`: PASS after one fix round (3 severity-4 hidden-information leaks fixed, each with a test that fails against the old code).
  - Carried: M2-19 (`autoSkip` must not skip forced picks among hidden cards) must be fixed before M4a; M2-17 and the severity-1 nits go with it.

## In progress

### M3 Playable board: done 2026-11-05
- **Review:** `docs/reviews/m3-review.md` went through 4 fix rounds and 4 re-reviews. Re-review 4 (2c203ce) is a PASS, with no severity 3 or 4 open.
  - The hotseat hidden-information leaks were fixed structurally: veiled screens render only from a branded `PublicView`, and a differential test requires identical veiled screens across hidden-card variations (DECISIONS, 2026-10-29).
  - M3-41 to M3-43 were fixed in d3ed657.
- **Carried, with targets:** M3-18 (M10), M3-23 (DECISIONS, 2026-10-29).
- **Screen-reader pass: PASS** in NVDA r4 (run 42127510881; `docs/design/a11y-passes/m3-nvda-{chrome,firefox}-r4.md`), after the fixes in 0d5ab88, 81ba6df and the r2/r3 follow-ups (F21, F7, F8, F15 partly). Open, carried: F3 and F15 (sev 2: NVDA's first Tab lands on the decision heading; `.` does nothing on the heading after Done on your own effect's pick) and F2 (the same defect) → L's manual screen-reader pass; FF5 and F22 fixed after r4 ("You lose" against the AI; "You are"); severity 1 items F13 leftovers, F16–F20, FF3 → M10. VoiceOver stays the owner's.
- **Last exit criterion, the screen-reader pass** (PLAN M3; accessibility.md §11.2):
  - **The scripted NVDA pass runs** (`.github/workflows/a11y-nvda.yml`, Guidepup; recorded run 40866547375 at 6f826f2). **Both records FAIL** (`docs/design/a11y-passes/m3-nvda-chrome.md`, `m3-nvda-firefox.md`):
    - F1 (severity 3, both browsers): focus is lost to the page body after playing from the menu, after Done on a pick, after the order choice, and at the end of the AI turn.
    - FF1 (severity 3, Firefox): only the first assertive message is spoken.
    - Ten findings at severity 2, among them `.` swallowed by NVDA's browse mode, no AI turn summary, a silent attack confirm that also shows a wrong result while a [When Attacking] effect is pending, and the order decision having no grab, move or drop.
  - **Fixes written 2026-11-05** (on `main` as 0d5ab88 and 81ba6df, DECISIONS 2026-11-05 "M3 NVDA pass fixes"): F1 and FF1 and every severity 2 finding except F3 and FF2 (not reproduced in Chromium; hardened) are fixed in code with e2e checks. Nothing was heard in NVDA. **Next: the `a11y-nvda.yml` re-run on `main`** (dispatched 2026-11-05) and record the result; F2, F3, FF2 and the F1/FF1 speech need that run to confirm.
  - M3 is marked done when that record has no open severity 3 or 4 finding.
  - The VoiceOver pass is the owner's (see Blockers).

### M4a Effects slice: done 2026-10-29
- **Built:** 37 Rocks and Kaido scripts, the DSL runtime, and a benchmark of about 4,000 to 5,600 two-turn simulations per second in a worker (target 1,000; ADR 0008 confirmed).
- **Independent card tests:** 314 black-box tests, merged in b05c19e. One rules disagreement (B-1, optional Event costs) was ruled under CR 8-3-1-4 and fixed.
- **Review** `docs/reviews/m4a-review.md` (70c6aa8): FAIL, then fixed in two phases:
  - **Phase A, engine** (292f730): ordered [On Play]s, the nightly false positive, the validator, DON!! −X optional (E-Q12 closed, RL-52), the hash.
  - **Phase B, app** (d3ed657): [Activate: Main] in the UI, effect log lines and announcements, prompts matching flows F6 and F8, setup copy.

  ENGINE_VERSION is 0.5.2.
- **CI:** 2 min 35 s, with Playwright in 3 shards and per-push full games starting from a late-game scenario. The turn-1 full games run nightly (`E2E_FULL=1`).
- **Re-review 1 (42833ee): PASS.** No severity 3 or 4 finding is open, and every fix has a test that fails on revert. A probe over 1,500 games (520,544 card-naming events) found no log line naming a card the viewer couldn't see. Non-blocking findings are carried with targets (see Next). The Nightly workflow was dispatched once by hand (M4a-20): run 40848871925.

### M5a AI slice: done 2026-11-05
- **Engine (additive):** `projectForSearch` (the view plus a search skeleton with every hidden card stripped) and `determinize`; queries `battle`, `usedThisTurn`, `CardView.played`. The leak property now covers the skeleton. ENGINE_VERSION unchanged (0.5.2).
- **AI:** the **Pirate** tier, a greedy per-turn planner over 4 determinized states (archetype prior from the sourced lists), scored by rollouts and a named heuristic; `planTurn`/`decide`/`cancel` in the worker, with the plan kept there; playbooks `ai/playbooks/OP17-039.json` and `OP17-058.json`; the `Explanation` builder (public facts only).
- **Results** (`docs/benchmarks.md`): Pirate beat Rookie in **200 of 200** iteration-budgeted games (Rocks and Kaido, swapped seats; Wilson 95% interval 98.1–100%). Game-plan assertions: 12 planted-position tests pass; nightly over 40 Pirate-vs-Pirate games, every seed with 10+ cases meets its threshold (two seeds have too few cases to enforce). E12, E13 and E16 match `explanations.md` exactly. AI turns at 1× measured 1.0–6.8 s in the browser.
- **App:** Pirate is selectable (and the default) on setup; "Why?" on AI log lines and W open the move's explanation (carried M3-23 done); the worker plans during the turn-start segment and searches while moves animate; the worker gets only the AI seat's own search view and public card data.
- **CI:** a 20-game strength smoke runs in `npm test` per push; the 200-game run, the 40-game game-plan run and a turn-1 pacing game at 1× run nightly (`npm run test:strength`, `nightly.yml`).
- **Tests:** 1,010 unit tests (164 todo), 116 e2e runs passed (28 skipped by design).

- **Review (`docs/reviews/m5a-review.md`, 2bab1d8): FAIL.**
  - **Severity 4:** M5a-01, the "Why?" chip's presence depends on the AI's private option count, so it leaks Trigger and Counter facts.
  - **Severity 3:**
    - M5a-02: `projectForSearch` copies a non-viewer's decision verbatim. It is not live, since nothing sends such a skeleton to the worker.
    - M5a-03: the AI's follow-up picks and grouped DON!! are not announced.
  - **Severity 2:** 11 findings. Verified: Pirate made the same decision in all 1,307 hidden-card variations, E12, E13 and E16 match the doc, Pirate is the right default per flows F3a, and pacing is 6.7 s (not flaky).
  - **Fix round 1 (DECISIONS 2026-10-29): every finding fixed except two severity-2 parts carried to M10** (board.md's dwell compression; the pre-existing midline overlap at 1280×720).
    - M5a-01: one public-only "Why?" builder (`ai/src/search/why.ts`) for every AI decision, forced or not; no term reasons, no "Only legal move.", no `search-incomplete` for the AI; "thinking" only on the AI's own turn. Guards: `ai/test/why-differential.test.ts` and the controller twin tests; both fail on the M5a code.
    - M5a-02: the skeleton keeps only the public shape of another player's decision and is opaque; `engine/test/property/skeleton-diff.test.ts` compares reachable pairs and fails on the M5a code.
    - M5a-03: a merged log line is announced again, whole; a live-region test.
    - **Re-review 1 (`docs/reviews/m5a-review.md`): PASS.** Every guard was checked by reverting its fix. Strength 60/60 vs Rookie (reduced run), typical turns 1.0–7.5 s, the 15-move turn 10.0 s (within board.md §5.2's heavy-turn budget; the 8 s target holds for typical turns only). Open, with targets:
      - M5a-17 (sev 2): the take template says the Life card "goes to its hand" / "drops to N−1 Life" before damage resolves, which is false for [Banish], [Double Attack] or a Trigger → **L** (explanations are its core).
      - M5a-10 (sev 2, partly fixed): the strength gates catch broken rollouts but not a too-small search (a 1-iteration Pirate passes) → **M5b**, which owns the tier gates.
      - M5a-16 (sev 2, partly fixed): the midline activity text overprints the turn label at 1280×720 → **M10**.
      - Severity 1: M5a-18 (no guard for the own-turn "thinking" gate, worker `reset`, `planTurn` cancel) and M5a-21 (Setup's turn-time copy) → **L**; M5a-19 (considering beat scales with speed), M5a-20 (`peekNext` wait counts as board time), M5a-22 ("its deck's biggest counter" wording) → **M10**.
    - **Pacing follow-up (2026-11-05, on resume):** the fix round's new holds made the late-game AI turn 11.5 s and the per-push pacing e2e failed. Dwell compression (board.md §5.2) is now built from elapsed board time, not the plan (which would leak a long turn ahead); the late turn takes 10.0 s, and the check follows §5.2: typical turns ≤ 8 s, heavy turns bounded (DECISIONS 2026-11-05; benchmarks.md "Pacing"). Carried to M10 is now only the midline overlap.
    - Strength (benchmarks.md): 200/200 vs Rookie; 66/100 vs a shallow (no-rollout) Pirate, gate 60%, control 21/40; 100/100 with the opponent's list left out of the prior. Game-plan assertions now run with and without the biases; search alone finds 7 of 10 seeds in planted positions.

### L Learning slice: both halves built and merged; review and the screen-reader pass next
- **Engine and AI half** (merged earlier): `lethal` (`public` and `actual`), the tiered answers, the guided count's data, `reviewMissedLethal`, the `lethal` worker request. **A1 corrected** (c2e4054): `public` lethal models every [Counter] effect in the prior; the UI suites pass on top of it.
- **UI half** (merged 2026-11-05, DECISIONS 2026-11-05 "L UI" entries):
  - **Carried:** M4a-16, M4a-18, M5a-18 guards, M5a-21 (Setup copy matches benchmarks.md; Rookie measured).
  - **Coach strip** in the rail (Why, Lethal, chevron; `L` and `C` keys) and the **tiered detector**: tiers 1 to 3, Checking/Proven/Refuted/Unknown, the Trigger note, the always-on settings at priority 4 with a badge and a polite line, Show on the line. It runs `public` only, in a second worker holding only the player's own data. Not offered in hotseat.
  - **"Count it with me"**: four questions in the tall coach, checked by `checkGuidedCount`; the board sandbox is replaced by a table in the panel (DECISIONS).
  - **Battle panel**: "What they could have" (public bound) on your attack, "What you have" on defence, rule footnotes.
  - **Missed-lethal review** end to end: after a game, "Review this game" runs the check in a worker; Overview with a turn timeline, flag list and Explanation; Study (restored read-only board); Play from here; Practice this (a lethal puzzle, judged on its turn).
  - **Tests:** 1,084 unit tests before this branch's last additions (`npm test`), with new `app/test/coach.test.ts`, `review.test.ts`, `carried.test.ts`, `ai-guards.test.ts`; `app/e2e/learning.spec.ts` (keyboard-only tiers, Count it with me, always-on, hidden-information pair, battle panel, unpayable Event, the planted game through Study and Practice, axe on every panel, screenshots in `.cache/l/`).
- **Not done:** the opponent's-turn threat check (the skeleton refuses a foreign decision, M5a-02), the "lethal given away" flag, the board sandbox for the guided count, "Do step 1", the Hint, DON!! math and Tempo sections, "DON!! math on the board", the opponent row and Life sparkline on the review timeline, History, any-hand puzzles with a harder hand than the real one (all in DECISIONS), and the manual screen-reader pass of the new panels (nothing here was heard in a screen reader).

### Verification caveats
- A worktree that symlinks the main tree's `node_modules` resolves `@optcg/*` to the main tree. Use `npm ci` in the worktree.
- Set `E2E_PORT`, so you don't reuse another copy's preview server.
- CI is the ground truth.

## Next (slice pass, PLAN.md §1)

**Current next step (2026-11-24): the EB-05 scripting batch (runbook) and M6b-2 wave 2 (M6b-0, -1, -5, -6, -7 and wave 1 done). Then the M6b-3 batches (OP-18 and EB-05 first; OP-18 needs `cards:update -- --refresh` once upstream has it), with M6b-5 update pipeline in parallel. Then M7 to M10. The items below are history.**

**Roadmap (owner-approved 2026-11-17, amendment A1; DECISIONS "Full Standard card pool and live updates (M6b)", ADR 0014):** M5b, then M6, then **M6b Card pool and live updates** (PLAN §2a, row 17b), then M7 to M10. M6b scripts every Standard-legal card (block 5, then 4, then 3; block 2 held until the post-2027-03-31 rotation is announced), builds `meta:update` and the scheduled `update.yml`, adds the app update prompt and a default playbook for any leader. `meta:update` is no longer an M9 item.

- **OP-18 and EB-05 import (2026-11-17, stats only, separate from M6b):** `cards:update -- --refresh` added **EB-05 (61 cards)**; the snapshot is now 2,860 cards in 61 set files; 0 changed or removed cards, so no scripted card needs re-verifying. EB-05's Standard legality is "unknown" (no cited block yet; listed in `standard.json` `gaps`): add its `blocksByProduct` entry from the printed icon on the official series page. **OP-18 was not in optcgapi** (it releases 2026-11-20): run `npm run cards:update -- --refresh` again once upstream has it.

0. **2026-11-09:** L-16 fixed (5ae807a, tests only): a planted test per bound term; all 15 mutations (the 13 of the review, reduced pass off, DECK_OPS emptied) now fail a test; the lead re-applied `addDon` and reduced-pass-off and saw each fail. #3/#4 (`gainTotal`, permanent `gain`) and #8/#9 are pinned at bound level only: no position was found where the mutant refutes and the full search proves. Suites: `npm test` 1,134 passed, Playwright 152 passed (28 skipped by design). Also: the coach vanished at 1280×800/900 (rail 280 px); fixed in f2d51a5 (DECISIONS 2026-11-09). S1 scenarios and `docs/design/usability/S1-kit.md` ready (task 1.5's record link pending). In flight: the L screen-reader script for the NVDA harness (worktree agent).
0. **L re-review 2: PASS (2026-11-06, `docs/reviews/l-review.md` "## Re-review 2").** Open with targets: L-03 sev 2 → M5b (search throughput); L-16 sev 2 (9 of 13 `bound.ts` mutations and the reduced pass survive the suite; reviewer's `addDon` planted case; L-12 test should assert `proven`) → **fix next**, before the screen-reader pass; L-17 sev 1 and L-15 → M10. History below.
   - **Paused 2026-11-05 night: L fix round 2.** L re-review 1 (`docs/reviews/l-review.md`, 8ae2afa) FAILED. Open: L-03 (sev 3, Unknown on 72% of searched positions, target under about 30%), L-12 (sev 3, the attackers bound ignores draw and search into a Rush Character), L-13 (sev 3, the screen-reader Trigger note says "any hand" when the certainty is `needed-hidden-info`), and L-14's ai part (the screen-reader caveat has no test; the `lethal-games.test.ts:141` gate counts bound answers as decided, so it can't fail on L-03). The app part is merged (1b100e0: Unknown states the public defence bound; tests for the Counter extras and the coach focus rescue). L-15 (sev 1) goes to M10.
   - **The ai/ round-2 work in progress** is on branch `worktree-agent-a94ee856e00d82aad` (worktree `.claude/worktrees/agent-a94ee856e00d82aad`, WIP commits fcbeff4 "search-free refutation bound" and de121fb). It is unverified: review it, finish it or redo it, then run the soundness harness, the leak differential and the reviewer's rate probe (3 seeds, 1.5 s cap).
   - **2026-11-06: WIP reviewed.** The search-free refutation bound (`bound.ts`) is right in principle but had two soundness holes: opponent discards (OP17-075 X.Drake, OP17-049 Linlin) were treated as neutral, and duplicate copies' one-shot effects were counted once. The L-12 `actual`-mode fix and the L-13 wording are in it, untested. A worktree agent is finishing it on the same branch (fix both holes, a bound-vs-search agreement property with mutations, L-12/L-13/L-14 tests, the gate on searched positions, the reviewer's rate probe).
   - **Paused 2026-11-06 after rounds 2 and 3** (branch HEAD 2e61e85, commits fe644ec, dee56ea, 326751e, 2e61e85; not on main, not pushed; the agent's numbers, not yet re-checked by the lead).
     - Done and tested: both holes, plus a third (OP17-056 / OP17-052 replay a Character or Event, so [On Play] effects can fire more than once per copy; now counted, or no bound); L-12 (the repro is a test; in `public`, a "no lethal" while holding a draw card says draws are not counted and is never `any-hand`); L-13; L-14 ai part; the `lethal-games` gate over searched positions (6 games, regression floors only).
     - Soundness: any-hand harness 0 broken (160 × 4, 316 replays); bound-agreement property 0 violations (38 refutations); leak differential 0; mutations caught (the bound and handLoss/copies/replay ones only by planted tests). Typecheck, eslint and vitest ai+app (169) green; Playwright not run.
     - **L-03 still open:** Unknown 310 of 701 searched (44%; Rocks 34%, Kaido 53%). The share of searched positions fell, but **Unknown over all 1,181 decisions is 26%, the same as before**, because the replay accounting makes the attackers bound answer fewer positions (748 → 480). The remaining Unknowns are late-game Kaido boards; Kaido's Counter prior rests and draws, so a closed-form proof does not apply, and two proof attempts were measured and dropped (DECISIONS 2026-11-06).
     - **Round 4 (2026-11-06):** a profile showed 62% of search time in `summaryHash`; the transposition table now memoises only the attacker's decisions (about 27k → 57k nodes/s), `engine/src/hash.ts` computes both digests in one pass (identical output; engine suite and golden hashes pass), the cap split is 10% cheap path / 85% reduced-defender pass, and Blockers count in the bound (sound, little effect). No new proof path.
     - **Measured (lead re-checked the soundness runs):** Unknown **242 of 701 searched (35%)**, **20.5% of all 1,181 decisions** (was 72% and 26%); Rocks 28%, Kaido 40%; median 238 ms; E01 12 ms, E20 95 ms. Harness 160 × 4: 85 proven, 316 replays, 0 broken; bound agreement 0 violations; leak differential 0. **L-03 target (about 30%) still missed**; the rest are late-game boards the reduced search decides only after 250k–700k nodes. Next lever: a cheaper incremental state key than the summary hash (engine-side).
     - **Squash-merged to main 2026-11-06**; lint, build, `npm test` (1,118 passed) and Playwright (152 passed, 28 skipped by design) green; pushed. Next: L re-review 2 (judge L-03 on both measures).
1. **L Learning slice: done 2026-11-09.** Screen-reader pass (scripted NVDA, accessibility.md §11.4): **PASS** in Chrome (`docs/design/a11y-passes/l-nvda-chrome-r4.md`, run 42676731643) and Firefox (`l-nvda-firefox-r5.md`, run 42678583126), app commit 26b5c99, every §11.4 step plus F3 and F15 heard in both. Took three fix rounds (DECISIONS 2026-11-09 "L screen-reader fix round 1/2/3"): the attack confirm now focuses Confirm attack with the maths as its description (NVDA clicks a heading, no keydown); L moves focus into the coach only at tier 3; polite lines are queued 300 ms apart; the optional-effect prompt describes Use and Skip; review focus and announcements. F3 fixed (heard); F15 not reproduced, no counterfactual (sev 1; `.` does not advance a paused AI, against §3.13: open question). Firefox after Chrome in one job lost NVDA speech (r3, r4); the workflow now runs one job per browser (3a8a4ec). Carried: **L-SR25 (sev 2)**, the Concede game-over lines are written before focus moves and NVDA drops them (both browsers) → M10, or with the next a11y touch; severity 1 L-SR6, 8, 9, 14, 17, 18 (guided count: Next before Check my count), 19 (the hand estimate is not reachable from Confirm attack; raise to 2 if players must learn it), 26, 27, FF-L2 → M10. Harness: the L-SR4 step-10 check reads the last region text (false negative in Firefox r5); per-phrase cross-check into the log. Not a human listening pass; VoiceOver stays the owner's.
2. **Owner usability session S1** on the real game (`usability-plan.md`).
3. **M4b entry items: done 2026-11-09, merged to main.** Suites green after the merge (1,206 unit, property and golden 14, Playwright 151 plus one Pirate full game that passed 6 of 6 on rerun: watch it in CI). M4a-17 (typed hidden-zone walk, `cards/src/hidden.ts`), the "you may" cost check (`cards/src/optional-cost.ts`; no mismatch in the 37 scripts), M4a-19 (four guards, each seen to fail on revert), and the three M4a-10 engine gaps (one replacement offer per removal event; one End Phase batch per player; delayed effects ignore source negation), tested with planted scripts in `engine/test/hooks/m4a10-latent.test.ts`. ENGINE_VERSION unchanged (0.5.2), goldens unchanged. See DECISIONS 2026-11-09 "M4b entry items".

### M4b Effects breadth: done 2026-11-16
- **Scope:** 143 unscripted meta-list cards over 10 archetypes (Robin 16, Luffy & Ace 25, Sabo 19, R/G Luffy 11, Purple Enel 17, Black Luffy 5, Hancock 16, Rosinante 13, Yellow Enel 7, Kalgara 14; each card assigned to the first archetype by rank that lists it).
- **Plan (DECISIONS 2026-11-16):** wave 1: one agent audits all 143 cards against the runtime's `IMPLEMENTED` list and implements the missing shapes with planted tests. Wave 2: archetype scripting agents in parallel worktrees. Wave 3: independent black-box tests. Then an adversarial review.
- **Wave 1 (runtime): done 2026-11-16, merged to main (1756d8b; `npm test` 1,302 passed).** Audit of all 143 cards: `docs/research/m4b-runtime-audit.md` (34 gaps, all closed; 68 cards need nothing new; none unexpressible). The permanent layer (power, cost, base power, keyword grants, restrictions, `tiers`) is a staged `derive` input (`engine/src/effects/layers.ts`); new timings (cardPlayed, eventActivated, blockerActivated, lifeRemoved, lifeBecameZero, koed), costs (lifeToHand, turnLifeFaceUp, mill, rest, move), actions (cost, playCost, giveDon, skipRefresh, trashLifeUntil, forEach, restrictions on a player and on blocking, activate onPlay), Life moves, `lookAtTop` extensions, `rules.alsoNamed`. 52 planted tests in `engine/test/cards/m4b/`; 31 hard-card drafts in `docs/research/m4b-drafts/hard-cards.json` (validated by `cards/test/m4b-drafts.test.ts`) for wave 2. ENGINE_VERSION unchanged (0.5.2), goldens unchanged. Decisions: DECISIONS 2026-11-16 "M4b wave 1"; four new open questions M4b-1 to M4b-4. 
- **Wave 2 (scripting): done and merged 2026-11-16** (918baa1, 3e4a33d, 574de28, c0c05c0, 768f719). **All 182 meta-list cards play fully: 180 scripted, 2 vanilla (OP12-114, OP08-099).** About 700 author tests in `engine/test/cards/`. Readings per group in `docs/research/m4b-wave2/*.md`; ambiguities in OPEN-QUESTIONS M4b-5 to M4b-7. Engine: `pick.totalCost` now sums current cost (OP17-119, OP17-118), ENGINE_VERSION 0.5.3. The golden re-record guard accepts a new SCRIPTS_VERSION (DECISIONS 2026-11-16). `ai/test/support/vanilla.ts` keeps lethal-solver fixtures that were written with then-unscripted cards.
- **Perf (189c51c):** negation checks no longer derive the permanent layer; layer reads share a memo; the golden test's quadratic replay loop fixed (30 s timeout removed). Two-turn sims/s: Sabo 1,866, Luffy & Ace 2,205, Purple Enel 2,840, Hancock 3,169, Rocks vs Kaido 4,190 (target ≥1,000; `docs/benchmarks.md`). A compile-time guard in `engine/src/derive.ts` fails if a permanent negate shape is added.
- **Coverage in the browser (e4ef4ac):** a readout of cards that play fully in scope and of the meta-list cards, an "Automated only" filter, inspector chips (automated, keywords only, no effect, not automated), Setup copy that counts vanilla cards as playing fully.
- **Wave 3, independent tests: merged** (3d4baa2, 29a994a, c18a5ee, 248a6d3): 143 cards, about 1,300 black-box tests written from card text and rules only, 17 `it.fails` for disagreements in `engine/test/independent/cards/m4b/DISAGREEMENTS-{a,b,c,d}.md`. Main ones: "give up to N DON!!" cannot give fewer (four authors, eight cards; M4b-4); OP05-098's leader effect asked as optional; OP08-115 vs its siblings on "Then" after a failed "If"; OP15-119 always reveals; OP17-095 one replacement for two Characters; OP15-032 resting DON!!.
- **Suites:** `npm test` 3,862 passed, 17 expected fail; Playwright green in CI.
- **M4b review (`docs/reviews/m4b-review.md`, 33be90e): FAIL.** No severity 4 (no leak, no wrong result). Severity 3: M4b-01 OP05-098's mandatory add offered as optional; M4b-02 ST10-010 the wrong player chooses (official Q&A: the activating player, face-down); M4b-03 "give up to N DON!!" cannot give fewer (official Q&A: 0..N; the four independent authors were right); M4b-04 Pirate throws "No card instance" in 10 of 60 full games on new decks; M4b-05 the UI is stuck on a look-at-top with no eligible card. 8 at severity 2 (OP08-115 "Then", OP15-119 reveal, OP06-058 bottom order, nightly leak property red on M4b decks, face-up Life not drawn, look panel hides ineligible cards, log wording, two independent tests encode wrong readings), 5 at severity 1. Verified: done criterion met literally; 3,600 random games over all 144 pairings clean; lethal soundness with scripts 0 unsound over 450 positions; e2e 186 of 186.
- **Fix round 1: merged 2026-11-16** (f2cbe42 AI and app; the engine and cards commit after it). Every severity 3 fixed with a test seen to fail on revert: OP05-098 mandatory; ST10-010 the activating player chooses face-down; `giveDon` gives 0..N (existing decision kinds, no UI change); empty public hidden-zone picks ask nothing, while a look with cards seen but none eligible still asks (skipping would tell the opponent no match exists; the UI now finishes at max 0); Pirate's dead-card crash fixed with a rookie fallback on unexpected errors (72 Pirate games over 72 pairings, 0 crashes). Severity 2: OP08-115 "Then" gated; OP15-119 reveal optional; OP06-058 the owner orders their bottom cards, hidden from the other player; the nightly leak property green at 10,000 games with M4b decks on both seats and real scripts; face-up Life drawn; the look panel lists every looked-at card; log words for every modifier kind. Independent tests: no `it.fails` left (B-2 and D-2 rewritten to the official rulings). ENGINE_VERSION 0.5.4. OPEN-QUESTIONS M4b-1, -3 to -7 and E-Q5 closed; M4b-2 open (sev 1).
- **Re-review 1: PASS** (`docs/reviews/m4b-review.md` "## Re-review 1"). No severity 3 or 4 open. The reviewer revert-checked every severity 3 fix; 132 Pirate v Pirate games over every ordered pairing of the 12 leaders: 0 crashes, 0 fallbacks; lethal soundness with scripts over 300 positions: 0 unsound; leak, skeleton and link-tracker properties at 10,000 games green; vitest 3,923 passed, Playwright 196 passed.
- **Carried, with targets:** M4b-19 (sev 2, the face-up Life tile: a cream name block, not art; only the top name readable with two or more; not inspectable, so a public card's Counter, Trigger and cost are unreachable) → **fixed 2026-11-17**: face-up Life cards are drawn with art (text-card fallback), fanned so each name shows, and inspectable by pointer and keyboard on both seats; face-down Life still never names itself (`app/e2e/m4b-19.spec.ts`). Severity 1 left: with a text-card fallback the rotated card shows a sideways name fragment behind the caption → M10. Severity 1: M4b-14 (`koed` reads printed values) → **fixed 2026-11-25** (W57-R3: `koed` and `removed` filters read last-known information); M4b-15 remainder, M4b-16 readout copy, M4b-20 log and tile nits → M10; M4b-18 API gaps (no public "is scripted" query, `Decision.max` is remaining picks, canonical-order picks) → M5b if the AI needs them, else M10. OPEN-QUESTIONS M4b-2 open.
- **Not verified by anyone:** whether the AI ever chooses to give fewer than all DON!! (it takes the first, largest option); ST31-005 and EB03-053 [On K.O.] in the browser; full 1080p games.
- **CI repair (8167824):** `main`'s CI had failed at typecheck since 26b5c99 (2026-11-09): `app/test/a11y-harness.test.ts` pulled in the harness's type import of `@guidepup/guidepup`, which installs only in the a11y workflow. The harness now types the Guidepup objects locally; CI green again.
- **Not waiting for:** S1 (folded in when it happens); the meta refresh (now `meta:update` in M6b-0, then a weekly `update.yml` PR from M6b-5).

### M6b Card pool and live updates: in progress (started 2026-11-23)

**M6b-0 infrastructure** (PLAN §2a step 1; DECISIONS 2026-11-23 "M6b-0" ×2):
- [x] ADR 0014 check: Limitless API needs no key for tournament data; docs and terms allow scheduled reads; robots.txt allows (optcgapi, play and docs.limitlesstcg have none). Limit 50 requests per 5 min, so 7 s apart.
- [x] `npm run meta:update` (`scripts/meta-update.ts`, `cards/scripts/meta.ts`): candidate `meta-lists.json`, `cards/data/play-frequency.json` (committed: 34 events, 2,024 decklists), report. Candidate not applied by hand; first reviewed update PR in M6b-5. First run: same 12 Leaders; 45 meta-list cards unscripted (new lists use them); OP09-081 Teach close to the top 12; 4 promos missing from the card source (P-108, P-116, P-135, P-153); OP-18 events skipped until OP-18 is in the snapshot.
- [x] Tagger port: `npm run cards:measure` / `cards:report`, `cards/data/coverage-report.json`. **Standard coverage 351 of 2,011 (17.5%)**: block 5 31.3%, block 4 17.6%, block 3 17.1%, block 2 (held) 11.2%; 246 unknown legality; backlog 1,660 cards.
- [x] Per-game scripts version in records (`scriptsVersionOf`; M4b-17 closed as far as it can be; done criterion "an old record stays live after an unrelated card is scripted" has its test).
- [x] Per-set script chunks (`cards:effects-index`, `loadScripts`, engine refuses unloaded scripts).
- [x] Test decks pinned (`ai/test/fixtures/meta-lists.pinned.json`).
- [x] Per-push card tests for changed cards only (`npm run test:ci`, `cards/scripts/card-tests.ts`; a change to the engine, card data, the loader or a shared kit runs them all); `npm test` in full nightly.
- [x] Re-baselined (PLAN §1, DECISIONS "M6b-0 re-baseline"): **M6b about 830–880 h without block 2**, plus about 240 h if block 2 survives the rotation (was 1,000–1,100 h).

**M6b-5 update pipeline: built 2026-11-23** (DECISIONS "M6b-5"): `update.yml` (weekly `cards` and `meta` jobs, PRs on `update/cards` and `update/meta`), `scripts/cards-pr-body.ts`, `scripts/update-pr.sh`, `docs/runbooks/new-set.md`, the script text-hash test. Done criterion still open: a real update PR for the next set after OP-18 and EB-05, run through the runbook. **Owner: allow Actions to create pull requests** (Settings → Actions → General → "Allow GitHub Actions to create and approve pull requests"); until then each run pushes the branch and its summary links to open the PR by hand.

**M6b-6 app updates: built 2026-11-23** (app shell precache, offline, update prompt never mid-game, `version.json`; e2e `app/e2e/update.spec.ts`; IndexedDB records moved to M8). **M6b-7 AI for any Leader: built 2026-11-23** (default playbook from the AI's own deck; synthetic prior from play frequency; lethal stays conservative against a guessed deck). DECISIONS "M6b-6 and M6b-7".

**M6b-1 runtime audit: done 2026-11-23** (`docs/research/m6b-runtime-audit.md`, per-card evidence in `docs/research/m6b-audit/`): 1,175 cards, 883 need nothing new, 292 need one of 67 gaps, 15 need one of 9 design items (decided: DECISIONS "M6b-1 decisions"). 40 open questions M6b-Q1 to Q40. **M6b-2 wave 1: done 2026-11-24** (G1 to G10, `docs/research/m6b-wave1.md`, ENGINE_VERSION 0.5.5; DECISIONS "M6b-2 wave 1"): 84% of audited cards and 88% of pool weight now expressible, 54 of EB-05's 55. **EB-05 batch: done 2026-11-24** (runbook a to h): 53 of 55 effect cards scripted (EB05-052 waits for wave 2, EB05-031 for the official list), about 275 author and 573 independent tests, review `docs/reviews/m6b-EB-05.md` PASS (0 sev 3/4; 6,000 random games and 60 Pirate games clean; 9 of 9 mutations caught), fix round done. Standard-wide Limitless verification done 2026-11-24 (1,950 cards verified with printed keywords; 2,013 verified in all; coverage 20.6%). **M6b-2 wave 2: done 2026-11-24** (D4 and G11 to G19, ENGINE_VERSION 0.5.6, `docs/research/m6b-wave2.md`). **OP-17 batch: done 2026-11-24** (54 OP-17 cards plus EB05-052, OP17-018, -020, -043, -116 after wave 2; review `docs/reviews/m6b-OP-17.md` PASS, 0 sev 3/4; 3,000 random and 70 AI games clean; 24 of 24 mutations caught by the independent tests). **OP-16 batch: done 2026-11-24** (95 cards; 7 wait for waves 3+: OP16-024, 041, 074, 079, 080, 100, 109): review `docs/reviews/m6b-OP-16.md` FAIL on OP16-R1 (OP16-022 true with no Characters), fixed in the fix round; 3,000 random and 120 AI games clean. Follow-up done: the owner orders deck-bottom cards from hand or trash, and a hand-to-deck reveal leak fixed (ENGINE_VERSION 0.5.8). Random-Standard-deck property games built (10,000 nightly; first run clean) and the replacement-offer leak they found fixed (ENGINE_VERSION 0.5.9). **Block 5 starter batch: done 2026-11-24** (40 cards: ST-30 to ST-36 and the block X / block 1 exceptions; review `docs/reviews/m6b-ST-block5.md` FAIL on STB5-R1, `giveDon` each capped targets, fixed in the fix round, ENGINE_VERSION 0.5.10). **Block 5 is complete** except cards waiting for waves 3+ (OP16-024, 041, 074, 079, 080, 100, 109; ST32-003, ST33-004, ST36-005) and EB05-031 (official list). Block 4 verified (25 defects fixed; 7 conflicts B4-V1 to B4-V7 in OPEN-QUESTIONS). **M6b-2 wave 3: done 2026-11-24** (G20 to G29, ENGINE_VERSION 0.5.11, `docs/research/m6b-wave3.md`; 44 cards unblocked). **OP-15 batch: done 2026-11-24** (68 cards; review `docs/reviews/m6b-OP-15.md` PASS, 0 sev 3/4; 3,000 random and 110 AI games clean; 64 of 64 mutations caught). Fix round: hand-zone cost conditions read fully derived power (OP15-R1, ENGINE_VERSION 0.5.12), OP15-024 Leader eligible, and a hand-prompt leak in OP15-002 fixed. **Wave 3 cards: done 2026-11-24** (14: OP15-002, 003, 010, 012, 017, 023, 026, 028, 059, OP16-024, 041, 074, 100, ST32-003); review `docs/reviews/m6b-wave3-cards.md` FAIL on two hand-gated prompts (OP16-041, ST32-003, severity 4 leaks), fixed in the fix round. **Hidden-gate static check** (`cards/src/hidden-gate.ts`, every script): a prompt may not be gated on a hidden-zone condition; empty allowlist. Block 5 now waits only on OP16-079 (D9), OP16-080 and ST36-005 (D3), OP16-109 and ST33-004 (waves 4+), and EB05-031 (official list). **OP-14 batch: done 2026-11-24** (89 cards; review `docs/reviews/m6b-OP-14.md` FAIL on OP14-R1, the opponent's-next-End-Phase duration created on the opponent's turn, fixed in the engine; fix round also made "set up to N DON!! active" ask a count, counted costs as "trashed from hand by an effect" (lead decision, M6b-Q31), and evaluates [Trigger] conditions; ENGINE_VERSION 0.5.13; 3,000 random and 48 AI games clean). **OP-13 batch: done 2026-11-24** (86 cards; review `docs/reviews/m6b-OP-13.md` FAIL on two "Then after a failed If" scripts, OP13-102 and 108, fixed; `cannotPlay` gained a hand scope for OP13-028 (M6b-Q33); ENGINE_VERSION 0.5.14; 5,000 random and 30 AI games clean, 13,202 hidden-information probes clean). A card being played is now public mid-play (OP15-R7 fixed; nightly skeleton check). Waiting in block 4: OP14-051 (`[DON!! xN] [On K.O.]` last-known DON!!, BACKLOG), OP13-046 (G14b), OP14-094, 103, OP13-084 (unverified B4-V2/3/7), and the wave 4+ cards. **Rest of block 4: done 2026-11-24** (116 cards: EB-04, EB-03, ST-29 and 11 older; review `docs/reviews/m6b-block4-tail.md` FAIL on B4T-R1, "set the power to 0" as a base-power set, fixed with a `targetPower` Num, ENGINE_VERSION 0.5.16; test kits no longer swallow the next empty pick). **M6b-2 wave 4: done 2026-11-24** (G30 to G38, D6, `[DON!! xN] [On K.O.]`, G14b, `play from self` zone check; `docs/research/m6b-wave4.md`, ENGINE_VERSION 0.5.15) and the **21 cards it unblocked** (review `docs/reviews/m6b-wave4.md` FAIL on W4-R1, the AI lethal gate refuting wins by effect, fixed in ai/). **Standard coverage 48.1%** (821 scripted, 201 vanilla of 2,124; block 5 98.5%, block 4 93.5%). Block 4 waits on waves 5+ and on the official list (B4-V1 to V7). **Next: block 3** (OP-09 to OP-12, EB-02, ST-17 to ST-28, PRB-02; 533 cards unscripted; verify against Limitless first, as block 4), and engine waves 5+. E-Q11 revisited 2026-11-24: "add up to N DON!!" asks a count (ENGINE_VERSION 0.5.7); OP17-R5 tests tightened. Next (D4 damage replacement and the rest, §4), and the next batch by the audit's order (block 5: OP-17, OP-16, then the starter decks). OP-18 joins when upstream has it.

**M6b-0: done 2026-11-23.** Next: **M6b-1**, the runtime audit of the Standard pool (`docs/research/m6b-runtime-audit.md`, the method of `m4b-runtime-audit.md`), driven by the gap list in `cards/data/coverage-report.json`. M6b-5 (update pipeline) is built first among M6b-5 to M6b-7, in parallel with the scripting batches.
- Also: Deploy workflow split into build and deploy jobs (the Pages artifact race failed three deploys on 2026-11-23).

### M6 Deck builder: done 2026-11-23

PLAN done criteria: all 36 meta lists round-trip without loss; validator tests match the rules and `standard.json`; any Standard-legal card can be added and saved; a non-meta-leader deck can be played against the AI. Decisions: DECISIONS 2026-11-23 "M6 deck builder".

- **Built:** `engine/src/deck.ts` `deckIssues` (CR 5-1-2 + Standard/Extra legality, typed issues; `validateDeck` shares it); `cards/src/decklist.ts` parse/export (`4xID`, `4 ID`, `4 Name ID`, `4 ID Name`, JSON; suggestions for unknown IDs); `/decks` list and `/decks/<id>` builder (browser filtered to the Leader's colours and the format, live check rows with rule references, coverage by copies and names, cost-grouped list, alt art per card, import with a line report and fixes, export in four formats, autosave in `localStorage`); Setup lists saved decks and blocks Start with the reasons; "Decks" in the nav.
- **Tests:** `engine/test/rules/deck-format.test.ts` (50: each of the 36 lists legal, every CR rule, banned, rotated, unknown legality as a warning, banned pair, restricted, Leader legality), `cards/test/decklist.test.ts` (48: 36 lists round-trip in every format and JSON), `app/test/decks.test.ts` (7), `ai/test/non-meta.test.ts` (5: Pirate and Warlord games against and with a non-meta Leader), `app/e2e/decks.spec.ts` (5 per resolution). `npm test` 4,263 passed; Playwright 219 passed before the 320 px header fix, which then passed.
- **Review (`docs/reviews/m6-review.md`): FAIL** on M6-1 (cross-tab deck loss) and M6-2 (focus dropped to the page), plus 12 severity 2 items. **Fix round 1** (245c300; DECISIONS "M6 fix round 1") fixed both and M6-4 to 10, 12, 13, 16. **Re-review 1: PASS**, no severity 3 or 4; its N-1 (a trailing count read as 1 copy) and N-3 (delete confirmation and Esc) fixed after. Carried to M10 with BACKLOG #2: M6-3, M6-14, N-2, N-4 and severity 1 items.
- **Done criteria:** all 36 meta lists round-trip in every format (tests); validator tests match CR 5-1-2 and `standard.json`; any Standard-legal card can be added and is saved (autosave; e2e reload test); a non-meta-Leader deck plays against Pirate and Warlord both ways (`ai/test/non-meta.test.ts`). Screenshots of every builder screen at 1280×720 and 1920×1080 reviewed by the reviewer and by me.

### M5b AI breadth: done 2026-11-23 (time-box; strength target not met)

**Closed 2026-11-23 (DECISIONS "M5b closed under the time-box").** Five nightlies on the final code: Warlord vs Pirate 123/200 every night. A local runner replaying the gate's 200 games in 13 processes tested leaf horizon 1, rollout and defence variants, budget, selection, determinizations and bias-in-value: none beat noise on fresh seeds (docs/benchmarks.md "Closing measurements"). Shipped Warlord unchanged. Nightly asserts a 55% floor and reports the 65% target. Kalgara seed 1: Warlord threshold 0.55 (`warlordThreshold`, reason in the guide). Emperor report 16 games. Nightly e2e iteration-mode pacing bounds fixed (a591fb8). Re-review 2 not run: the closing change is a gate and docs change, no AI code changed.

#### History: parked 2026-11-17

**State on `main` (116542c):** 12 playbooks, Warlord and Emperor, two fix rounds, all merged. Per push green locally: typecheck, lint, `npm test` 4,153 passed / 25 expected-fail (about 2 min 45 s), e2e 211 passed. Review: `docs/reviews/m5b-review.md` (first review FAIL on M5b-1; re-review 1 PASS). Decisions: DECISIONS "M5b fix round" and "M5b fix round 2".

**First nightly on the fixed code** (run 44074243109, on 5a058bc, before fix round 2; logs were in the session scratchpad, rerun to regenerate):
| Series (200 games, iteration budgets) | Result | Gate |
| --- | --- | --- |
| Pirate vs Rookie | pass | ≥75% |
| Warlord vs Rookie | 200/200 | ≥95% (job then hit its old timeout; fixed in round 2) |
| **Warlord vs Pirate** | **123/200, 61.5% (Wilson 54.6–68.0%)** | **≥65%: FAILS** |
| Full vs one-iteration Warlord | 172/200, 86% | ≥70% (timeout, fixed) |
| One-iteration Warlord vs Pirate | 41/200, 20.5% | must fail 65%: correct |
| Emperor vs Warlord | still running when parked; read it from the run | report only |
| Warlord self-play: Kalgara seed 1 | 0.58 (64 games) | 0.9: fails (see 2) |
| Warlord self-play: Kaido seed 2 | 0.64 (40 games) | 0.8: fixed in round 2 to 0.80 locally |

Warlord vs Pirate by ordered pair (Warlord's deck first): Rocks 14/17, Kaido 3/17, Robin 15/17, Sabo 4/17, Luffy & Ace 13/17, Enel OP15 12/17, Luffy OP17 11/17, Hancock 9/17, Rosinante 5/16, Enel OP05 15/16, Kalgara 16/16, Luffy OP13 6/16. Seats: p1 65/100, p2 58/100. The weak rows are the weaker deck of a lopsided matchup, so the gap is where Warlord should out-play Pirate from behind.

**To finish M5b, in order:**
1. **Warlord vs Pirate ≥65% (exit gate, the main work).** Do not lower the gate without a DECISIONS entry. Leads: the M5b agent found strength flat from 1,500 to 8,000 iterations, so the limit is the leaf evaluation and rollout policy, not budget; start with the weak rows above (Kaido, Sabo, Rosinante, Luffy OP13 from behind). The app's ms budgets search about 8× more than the gate (M5b-2), so the gate is a lower bound. Measure a candidate change with `STRENGTH_GAMES=200 EXTRA=1 npx vitest run ai/test/strength-warlord.test.ts -t "Warlord beats Pirate"` (about 1 h locally, about 2 h on CI).
2. **Kalgara seed 1 (M5b-14): pick one of the two options in DECISIONS "M5b fix round 2"** (lower the Warlord threshold with the reason in `docs/content/archetypes/OP08-098.md`, or add a Life-and-slot condition to the seed). The diagnosis says the Warlord hard-casts to keep Life at 2 or less, which the guide itself warns about; an A/B did not show the bias helps.
3. **Re-dispatch the nightly** on the final code: `gh workflow run nightly.yml --ref main`. Check every job ends inside its cap (timeouts were reset to 2.5× CI times in round 2; the Emperor and plan-warlord caps are unmeasured), Kaido seed 2 still ≥0.8 at 40 games, and record the figures in `docs/benchmarks.md` "M5b".
4. Re-review 2 (`docs/reviews/m5b-review.md`), then mark M5b done here and start **M6 Deck builder** (PLAN §1 row 17), then **M6b** (row 17b).

- **Plan (DECISIONS 2026-11-17):** three playbook agents (Robin, Yellow Enel, Kalgara, Hancock; Luffy & Ace, R/G Luffy, Black Luffy; Sabo, Purple Enel, Rosinante), each playbook from its sourced guide with game-plan assertions; one search agent for Warlord and Emperor (ADR 0008), the tier gates and the nightly strength runs, plus M5a-10, L-03 and how many DON!! the AI gives. Then an adversarial review (`docs/reviews/m5b-review.md`): **FAIL on M5b-1** (sev 3: Warlord ignored the playbooks' pick biases inside macro moves; every assertion had only run for the Pirate) and 12 items of severity 1 to 2.
- **Merged (3f9d62f):** information-set MCTS over turn plans (`ai/src/search/mcts.ts`, `warlord.ts`), lethal check first, tree reuse, re-search only when the plan breaks, flat defence search; Setup offers Warlord (default) and Emperor. 200-game gates before the fix round (docs/benchmarks.md "M5b"): Pirate vs Rookie 200/200, Warlord vs Rookie 200/200, Warlord vs Pirate 133/200 (66.5%, interval 59.7 to 72.7%; **stale: a different game set and pre-fix code, superseded by the nightly run's figure, do not cite**), full vs one-iteration Warlord 165/200, one-iteration vs Pirate 55/200. Emperor vs Warlord 30/60: no measurable gain. **These figures predate the fix round (macro pick biases, the new game-to-pair mapping, the 25% re-search budget) and are re-measured by the nightly; they describe a lower bound of the shipped Warlord (CI iteration budgets, DECISIONS "M5b fix round" M5b-2).**
- **Fix round (this branch; DECISIONS 2026-11-17 "M5b fix round", item by item):** M5b-1 macro moves score their bundled answers with the playbook's pick biases and bundle up to three prompts; planted assertions for all 12 playbooks pass for the Warlord as well as the Pirate (a few assertions reworded to what the seed claims, listed in DECISIONS and in the `OP08-098` and `OP13-001` guides); the Warlord's self-play tallies run nightly (`npm run test:plan-warlord`). M5b-2/3/4/9/11 gates: 12-game per-push smoke (Pirate and Warlord vs Rookie, one game per ordered pair), the rest nightly in a job per series with timeouts from the measured cost per game, Wilson interval printed, `CannotDeterminize` counted and failing. M5b-5 `budget.test.ts` times plan, first Main decision, re-search, two deck pairs and Rookie. M5b-6/7/12/13 copy, pacing figures (11 Warlord turns, 3.5 to 10.8 s), docs, "Why?" wording. M5b-10 a test where giving fewer DON!! is right (carried item closed).
- **Local measurements (laptop):** `npm test` 2 min 42 s wall (was over 14 min on CI before the 12-game smoke); planted game-plan files 15 s for Pirate and Warlord together.
- **Carried, with targets:** (1) seven playbook seeds have no self-play cases and are judged by a planted position only: Robin 5, Kalgara 4 and 5, ST30-001 5 and 6, OP13-001 2 (never came up), ST30-001 4 (vacuous by construction) → M10. (2) Setup layout nits (the long Warlord line widens the Opponent column; 760 px empty at 1920) → M10. (3) The nightly has not run on this code: the owner dispatches it after merge (`gh workflow run nightly.yml`), then calibrates the job caps. (4) L-03: `summaryHash` is 63% of the lethal search (cheaper key not built; MCTS does not need one). (5) board.md §5.2's 1.8 s thinking target is not met in ms mode (wait 1.8 to 4.1 s; whole turns fit 8 s when typical). (6) Overlapping bias kinds (`playOnlyIf`/`playOnlyWhen`, `giveDon`/`leaderDon`/`giveDonLeader`) are three spellings each; merge when convenient (M10). (7) **Fix round 2 (DECISIONS "M5b fix round 2"):** Kaido seed 2 fixed (105/131 at 40 games, marginal); **Kalgara seed 1 (0.58 to 0.66 against 0.9) is diagnosed and left failing, documented**; Warlord vs Pirate was 123/200 (61.5%) in the first nightly and is below its 65% gate, **left as is by instruction**. Earlier note: **Open for the nightly:** an 8-game Warlord self-play tally read Kalgara seed 1 at 9/13 (threshold 0.9; the Warlord declines the free play late, with low Life) and Kaido seed 2 at 17/24 (0.8); see DECISIONS "M5b fix round" M5b-1. (8) A 15-move Warlord turn was not produced (the late scenario ends in one turn); Emperor's long-turn time is an estimate.

## Blockers

Owner decisions needed (not blocking progress):
- **Allow GitHub Actions to create pull requests** (Settings → Actions → General → Workflow permissions → "Allow GitHub Actions to create and approve pull requests"), so the weekly `update.yml` can open its card and meta PRs (M6b-5, ADR 0014). Until then each run pushes `update/cards` / `update/meta` and its run summary links to open the PR by hand.
- **M3 VoiceOver pass:** please run the VoiceOver passes in `docs/design/a11y-passes/README.md` when convenient. That's either a 30-minute listening pass by hand with the §11.3 script, or the scripted Guidepup run, whose setup step changes macOS settings, so it's your choice to run it.
- The first Track C attempt captured 62 DuelVoyager screenshots (`docs/research/teardown-shots/dv-*.png`, gitignored, local only) against DuelVoyager's robots.txt. They are unused. Deleting them was blocked by the permission system; please delete them: `rm docs/research/teardown-shots/dv-*.png`.
- Commit 80357a0 (already pushed) contains a partial teardown with DuelVoyager observations; HEAD no longer has them. Rewriting public history needs a force-push, so it is the owner's call.
- Requested before the Phase 4 gate: about 90 minutes of hands-on time with SeaKing (Learn, Hint, Rewind, Game Review) and the Bandai tutorial (open question C1). It does not block the run; if it has not happened by then, Phase 4 marks every design claim that rests on unobserved competitor behaviour.
- Card-face sign-off (`docs/design/card-face-study.md` §5) and the board disclaimer form: owner confirmation requested; neither blocks.
- Optional: contact optcgapi.com's maintainer about image hotlinking and the text errors found (open question B2).
- Card data comes from optcgapi.com, not the official list, because of the official site's terms (B1, ADR 0007). Overrule if you disagree.
