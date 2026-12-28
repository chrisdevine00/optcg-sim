# The dice roll for first player

Owner's request, 2026-12-27: "introduces a 3d dice roll ... I want the roll to happen on the playmat before hands are drawn to start the game. Winner of the roll chooses to go first or second. Please research how this happens at live events and plan and build accordingly. Don't ask for approvals." Research: `docs/research/first-player-roll.md`.

**Goal:** a game starts as it does at a table: each player throws a die on the mat, the higher number chooses, hands are drawn. It should feel like throwing a real die, and take seconds.

**Not goals:** a match of three; sounds (the sound session's); a roll in the tutorial, lessons, drills, deck lines, Watch or AI-only games; any change to the mat once hands are drawn.

## Approaches

- **Recorded throws from Blender** (rejected): they cannot answer a flick, a small set looks canned, and the files are larger than the code that replaces them.
- **A physics library** (rejected): 100 KB and more for one cube on one plane.
- **Chosen:** the die is modeled in Blender, and a small rigid-body simulation of our own throws it. The game decides the number first. The app then searches throws from exactly where the die lies until physics lands one on that number. Nothing is swapped, relabeled or snapped.

## The rules (engine)

- `GameSetup.dice: true` opens the game with a new step before `chooseFirst`. With `chooser` as well it is refused. Without it a game plays exactly as before, so old records keep their hashes and `ENGINE_VERSION` stays.
- Decision `roll`, action `{ type: 'roll' }`: p1, then p2. The value comes from the game's own generator (the server's secret one in a friend game). Equal: both again. The higher becomes `chooser`.
- Events `DieRolled { player, value, round }` and `RollDecided { round, winner }` (null: a tie). `PlayerView.rolls` lists the rounds while the game is being set up; it is public.
- A roll is an action, so records, replay, Rewind and resends work as they do for any move. The same position always rolls the same number, so Rewind cannot be used to fish for a better one.

## The game around it

- Setup's default, "Roll for who chooses first", now rolls. "You choose" and "The AI chooses" stay for practice, with no roll. After a game the loser chooses, as before and as at events.
- Friend games always roll. The server decides, and only the seat whose turn it is can roll or choose. Someone who is away or idle is handled by what is there: their friend is told, and can end the game after 3 minutes.
- The controller holds the game while a die is in the air: no result in the log, no announcement, no choice before it lies still. If the AI wins, what it chose is said before the hands are drawn. Rookie chooses second, as the other tiers' default does, instead of at random.

## On the mat

- The bar asks ("Roll"), says what was rolled and offers "Go first" and "Go second"; the side panel does the same on the normal board.
- Your die lies on your side, theirs on theirs. Tap yours, press Roll, or pick it up and flick it. In hotseat both are thrown from the one screen, without turning it.
- A tap, or Skip, plays the rest of a throw at once, fast, on the same path.
- The picture is drawn as if the screen were the table and you sat at its lower edge, so the die touches the mat where it seems to. A pool of light shows its shadow on the black mat. Yours is black with gold pips, theirs gold with black pips.
- Reduced motion, Effects on Calm, no WebGL, or a file that does not load: flat dice that show the number, with the same bar.
- The 3D code and the model load only for a game that rolls, during the versus screen. The scene draws only while something moves, and is thrown away when the hands are drawn.

## For the sound session

`app/src/play/dice/moments.ts`: `onDice(fn)` hears `lift`, `throw`, `hit` (with how hard), `rest` (with the number) and `result` (who won, or a tie).

## Tests

Engine: fairness over many seeds, ties, both choices, refusals, old records, replay and Rewind. App: the simulated face is always the number asked for, inside its area, in time; the controller's holding, the AI's choice, hotseat. Server: only the right seat, the same result for both, a disconnect. Browser: the roll on phone, tablet both ways up, desktop and the side panel, by tap, flick and keys, skip and reduced motion.
