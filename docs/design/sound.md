# Sound effects

Added at the owner's request, 2026-12-27 (DECISIONS). Sounds confirm what the player did and point at what matters. They are quiet and short, and the game is complete without them.

## The switch

- Settings, Playing, **Sound effects**: On or Off. The same switch is in every game's three-dot menu, on both boards.
- Off until the player turns it on. The default is one line: `SOUND_DEFAULT` in `app/src/sound/index.ts`.
- Remembered on this device (`optcg.sound.v1`: `on` or `off`) and followed by other open tabs.
- Turning it on plays a sample, the "your turn" sound. Turning it off closes the audio, so whatever was playing stops at once.
- No volume control: the device's own does that.

## Which moments have a sound

| Sound | Moment | Length | Peak (of full scale) |
| --- | --- | --- | --- |
| `draw` | a card drawn, by either player | 0.17 s | 0.16 |
| `play` | a card played, or an Event used in the Main Phase | 0.24 s | 0.26 |
| `don` | DON!! given, or placed by an effect | 0.20 s | 0.15 |
| `rest` | a card rested by an effect | 0.15 s | 0.15 |
| `attack` | an attack declared | 0.36 s | 0.24 |
| `block` | [Blocker] used | 0.34 s | 0.28 |
| `counter` | a Counter from the hand, or a [Counter] Event | 0.34 s | 0.21 |
| `hitThem` | a hit on the opponent's Life | 0.42 s | 0.30 |
| `hitMe` | a hit on yours, lower and darker | 0.46 s | 0.30 |
| `ko` | a Character K.O.'d | 0.56 s | 0.29 |
| `trigger` | a [Trigger] used | 0.72 s | 0.20 |
| `myTurn` | your turn starts | 0.62 s | 0.24 |
| `theirTurn` | the opponent's turn starts | 0.42 s | 0.20 |
| `win`, `loss` | the game ends | 1.7 s, 1.35 s | 0.30, 0.24 |
| `step` | a lesson step done, a drill or puzzle right | 0.50 s | 0.22 |
| `notYet` | a step missed, a drill or puzzle wrong | 0.40 s | 0.19 |

No sound of its own: resting to attack, to block or to pay (the attack, block or card is heard), a failed attack, passing, the opening deal, DON!! placed at the start of a turn, an ability that only takes effect, and opening packs. A lost lesson or puzzle plays `notYet`, not `loss`.

At a shared screen (hotseat) every turn is `myTurn` and every hit `hitThem`: nobody there is the opponent. A watched game ends with `win`.

## Rules

1. **From the same events as the effects.** `GameController.listen` passes on what the engine said happened after a real move, as the screen's player may see it. `cues.ts` reads only the kind of event, its zones, its reason and whose it is; never which card. A sound can tell nothing that is not on the table. `sound.test.ts` plays whole games and checks that both seats hear the same moments.
2. **Never a burst.** One moment makes two sounds at most, the two that matter most. In `player.ts`: starts are at least 0.11 s apart, the same sound is not repeated within 0.3 s, a small sound waits for 0.2 s of quiet, three are heard together at most, and one that would come too late is dropped, not saved up.
3. **Silent when nothing was played.** Undo, Rewind, going forward again, opening a saved or finished game, and a friend game catching up make no sound. Skipping ahead is silent up to the start of the player's own turn, or the end.
4. **Nothing gets louder.** The three loudest together peak under full scale, so there is no compressor to pump. Small sounds are quieter than large ones; the hits, the K.O. and the end are the loudest.
5. **Nothing is only heard.** Every moment is also shown and announced ([accessibility.md §7](accessibility.md)). Sound does not depend on the Effects setting or on reduced motion.

## The browser

- Audio starts only in a press, and only while the switch is on. Any press starts it again after Safari has suspended it.
- On iPhone and iPad the audio session is `ambient`: the player's own music goes on, and the silent switch silences the game. Older versions without that API use Safari's default.
- A page in the background makes no sound, and none is owed when it comes back.
- No audio, or audio refused: the cue is not heard and nothing else happens.

## How they are made

`synth.ts` computes every sound from sine tones and filtered noise. There are no sound files and no recordings, and nothing is taken from or modeled on One Piece, Bandai or another game. Tones are in D major pentatonic, so sounds that overlap agree. The sounds and the player are fetched only while sound is on (about 3 KB); the Play route carries only the switch and the hook.

To change one, edit its recipe in `RECIPES` and run `npx vitest run app/test/sound.test.ts`. It measures length, peak, loudness, silence at both ends, and that a phone's small speaker can play it.
