# Training on the playmat: design

**Asked for by the owner, 2026-12-27:** less text and more play; lessons shown on the playmat with scenarios; the side panel, the scrolling and the stuck card detail fixed; progress tracked. The playmat itself must not change. The owner approved the design, plan and build in advance ("Don't wait for approvals").

## What was wrong (seen at phone, iPad and desktop sizes)

| Seen | Cause |
|---|---|
| The side panel works only sideways. Upright, an iPad shows it as a block under the board, half of it an empty event log. A phone shows "The board needs a bigger screen". | `Game` gave the mat to games and Watch only. Training always got the side panel. |
| Scrolling is hard. | The step lives in `.dec-body`, a scroller inside the panel: 632 px of content in 613 at the start, 576 in 465 once a card is shown. |
| Card detail sticks on the last card. | A tap focuses the card. That opens a "passing" preview with no ✕, and only another card or Escape clears it. |
| Lessons are essays. 14 of 27 end in "Lesson only: no drill yet". | There was nothing to play. |
| Keyboard steps shown on touch screens; two sets of words for one step; list numbers doubled. | Words written for one layout. |
| Finished deck lines were kept only in this browser and left out of the progress export. | A key of their own, outside `progress.v1`. |

## The frame

`Game` gets one prop, `guide`. With it the board is always the mat. The guide's place is taken out of the window through the insets the mat already has for a status bar, so no mat code, style or size rule changes: a lesson's mat is the mat of a slightly smaller window.

- **Sideways, desktop:** a column on the right, 264 to 340 px. It is as wide as it can be without making the cards smaller, and never under 264.
- **Upright tablet:** a strip across the top, 156 px.
- **Phone:** a strip of up to 112 px, less where cards would fall under the mat's smallest size. "More" opens the whole text and closes again. On its side a phone is asked to turn, as in games.

Nothing in the guide scrolls in normal use. It holds: where you are, one instruction, what just happened, and one gold button to go on.

## Card detail

It opens in the guide, never over the board or the instruction. Tapping a card shows it; tapping another changes it. It closes on a second tap, a tap anywhere else on the mat, ✕, Escape, any move, and the next step. A mouse also previews on hover. Press and hold works as in games, inside the mat's own area. A phone has no room for a detail place: there it is press and hold only.

## Scenes

A lesson is two or three short scenes: one position on the real engine, one goal, a scripted opponent that chooses only from its own legal actions.

- **Guided:** only the taught move is accepted; anything else says what comes first.
- **Your call:** every legal move is accepted. The scene ends by what happened. A miss says what it cost and offers "Try again".

Rules stay in the engine. A scene narrows the engine's legal actions and reads the player's own view. A unit test plays every scene's answer, and every miss it describes, on the engine.

Playable: L01 to L07, L25 to L27, L09 to L11, L14 to L18, L20, L21. Not scenes: L08 (games), L12 (its drill deals hands), L13, L19, L22 to L24 (whole games and deck study).

## Learn page

One large "continue" with the card art of what is next; then the four stages as paths of tiles, each with art loaded at runtime, its state in words and shape, and how many scenes are done; then drills and deck lines with their progress. A lesson's page starts with Play; the reading is below it, folded.

## Progress

`progress.v1` gets one optional field, `scenes: { [id]: { at } }`. Old documents are valid as they are; the version stays 1.

- `L10/<scene>` for lessons, `line:<archetype>/<lesson>` for deck lines.
- Finished lines in `optcg.lines.v1` are copied in on first read, keeping the old key.
- Import, export and merge carry it; the earliest date wins.
- A lesson with scenes and no drill is passed when all its scenes are done. L01 to L07 are passed by the tutorial, as before, or by their scenes. Lessons with a drill are still passed by the drill.
- What comes next: the tutorial if it was left part way, then a lesson that was started, then the recommendation.
