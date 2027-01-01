# Sound effects

Added at the owner's request, 2026-12-27; since 2026-12-31 they are recordings, chosen by the owner from options (DECISIONS). What is real in life (cards, dice) sounds like the real thing, and the rest like a fighting game. The game is complete without them.

## The switch

- Settings, Playing, **Sound effects**: On or Off. The same switch is in every game's three-dot menu, on both boards.
- Off until the player turns it on. The default is one line: `SOUND_DEFAULT` in `app/src/sound/index.ts`.
- Remembered on this device (`optcg.sound.v1`: `on` or `off`) and followed by other open tabs.
- Turning it on plays a sample, the sound of a turn. Turning it off closes the audio, so whatever was playing stops at once.
- No volume control: the device's own does that.

## Which moments have a sound

| Sound | Moment | What it is | Takes | Longest |
| --- | --- | --- | --- | --- |
| `shuffle` | the decks before the first hands, a new first hand, an effect that shuffles | riffled and squared cards | 1 | 2.6 s |
| `deal` | the first hands, and the Life cards laid down | cards slid across a table | 1 | 1.0 s |
| `draw` | a card drawn, by either player | a card slid | 4 | 0.4 s |
| `play` | a card played, or an Event used in the Main Phase | a card snapped down | 4 | 0.4 s |
| `flip` | a card revealed, or a Life card turned over | a card turned | 3 | 0.7 s |
| `don` | DON!! given, or placed by an effect | cards slid | 2 | 0.5 s |
| `rest` | a card rested by an effect | a card turned on the table | 3 | 0.4 s |
| `dicePick` | a die picked up | a die in the hand | 2 | 0.6 s |
| `diceThrow` | a die thrown | dice thrown | 3 | 0.6 s |
| `diceHit` | a die’s bounce, as loud as it is hard | a die on a table | 3 | 0.3 s |
| `diceSettle` | a die lies still | a die on a table | 2 | 0.4 s |
| `attack` | an attack declared | a swish | 3 | 0.4 s |
| `block` | [Blocker] used | drums | 3 | 0.5 s |
| `counter` | a Counter from the hand, or a [Counter] Event | a fighting-game mix | 2 | 0.7 s |
| `hit` | a hit on either player’s Life | a punch that lands | 3 | 0.5 s |
| `ko` | a Character K.O.’d | a fighting-game mix | 2 | 1.3 s |
| `effect` | a card’s effect starts | a fighting-game mix | 1 | 0.7 s |
| `trigger` | a [Trigger] used | a fighting-game mix | 1 | 1.1 s |
| `turn` | a turn starts, either player’s | a swish in, a lighter one out | 1 | 1.3 s |
| `win` | the game is won | a big crowd cheers | 1 | 3.2 s |
| `loss` | the game is lost | a stadium crowd jeers | 1 | 2.6 s |
| `step` | a lesson step done, a drill or puzzle right | a door bell that stays bright | 1 | 0.9 s |
| `notYet` | a step missed, a drill or puzzle wrong | a buzzer | 1 | 0.6 s |

No sound of its own: resting to attack, to block or to pay (the attack, block or card is heard), a failed attack, passing, DON!! placed at the start of a turn, the effect of a Counter or a [Trigger] (already heard), who won the dice roll, and opening packs. A lost lesson or puzzle plays `notYet`, not `loss`.

A hit and a turn sound the same for either player (owner). A watched game ends with `win`.

## Rules

1. **From the same events as the effects.** `GameController.listen` passes on what the engine said happened after a real move, as the screen's player may see it. `cues.ts` reads only the kind of event, its zones, its reason and whose it is; never which card. A sound can tell nothing that is not on the table. `sound.test.ts` plays whole games and checks that both seats hear the same moments.
2. **Never a burst.** One moment makes two sounds at most, the two that matter most. In `player.ts`: starts are at least 0.11 s apart, the same sound is not repeated within 0.3 s (the dice may: two bounce at once), a small sound waits for 0.2 s of quiet, three are heard together at most, and one that would come too late is dropped, not saved up.
3. **Silent when nothing was played.** Undo, Rewind, going forward again, opening a saved or finished game, and a friend game catching up make no sound. Skipping ahead is silent up to the start of the player's own turn, or the end.
4. **Nothing gets louder.** Each kind of sound is made to one loudness (`LOUD` in `scripts/sound/recipes.mjs`): small ones quieter than large ones. The player halves everything and has a soft ceiling, so sounds that fall together never clip.
5. **Nothing is only heard.** Every moment is also shown and announced ([accessibility.md §7](accessibility.md)). Sound does not depend on the Effects setting or on reduced motion.

## The browser

- Audio starts only in a press, and only while the switch is on. Any press starts it again after Safari has suspended it.
- On iPhone and iPad the audio session is `ambient`: the player's own music goes on, and the silent switch silences the game. Older versions without that API use Safari's default.
- A page in the background makes no sound, and none is owed when it comes back.
- No audio, audio refused, or a recording that did not come: the cue is not heard and nothing else happens. A recording that failed is asked for again the next time.
- The recordings (about 0.4 MB) are fetched only once sound is on. The service worker keeps them from then on, so they play offline; it does not fetch them ahead.

## The turn's name plate

On the mat a turn starts with its name across the middle, blue for you and orange for the opponent, for 1.35 s, with the `turn` sound (owner: "full sweep in and out"). It lies over the bar and lets presses through. With Effects "Calm" or reduced motion there is no plate, and the bar says whose turn it is. (`MatBar.tsx`; the side panel's board has its own banner.)

## How they are made

From free recordings, listed with their licenses in [sound-sources.md](../research/sound-sources.md). One, the crowd of `loss`, is CC BY-SA 3.0: `loss.1.m4a` is under that license, and it is credited on the About page. The rest are public domain.

1. `scripts/sound/recipes.mjs` says how each sound is cut and mixed. It holds the options that were not chosen too.
2. `node scripts/sound/build.mjs <folder>` makes them all as WAV, from the decoded recordings in that folder.
3. `node scripts/sound/ship.mjs <folder>` puts the chosen ones (`CHOSEN`) into `app/src/sound/files/` as mono AAC in M4A, which Safari and Chrome both play. It needs a Mac.

To change one, name another set in `CHOSEN` and run steps 2 and 3. `sound.test.ts` checks length and size; how it sounds is for the owner's ears.
