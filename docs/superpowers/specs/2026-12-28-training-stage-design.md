# Training, on the home screen's stage

Owner, 2026-12-28: "give teh training the same interactive and design touch that the homepage just went
through. give me a summary of your changes afterward. don't ask for approvals." So the calls below are
made here, marked **(call)**, and listed for the owner at the end. Built the same day on
`claude/training-stage`; what differs from this text is under "As built" at the end.

Still in force: the playmat does not change; saved progress keeps working; nothing covers what a step
asks the player to read; card details never go over the board; rules stay in `engine/`; no art in
commits; Play stays under 227 KB; reduced motion and Calm.

## Where today's training falls short of the new home

Measured on the build of `claude/starter-decks-1fbd05` (4a978380). Pictures: `today-desktop.png`,
`today-ipad-phone.png`.

| | New home | Training today |
|---|---|---|
| Hierarchy | One picture fills the screen, one yellow plate in the middle | Learn: a small card in the corner, then 27 thumbnails of one size. The right third of a desktop is empty |
| Things to press | 6 in the page | Learn 37, a lesson 21, Progress 38 |
| Words | About 30 | Learn 373 (with those for screen readers), a lesson 65, Progress 465 |
| Length | One screen | Learn 2285 px on a desktop, 3590 px on a phone |
| Choosing | The list opens beside the picture, and the picture changes as you pick | Every pick is another page, with a second yellow button on it: two presses and a page to reach the mat |
| Motion | The side grows, the list slides in, Play turns to VS with a slam | None outside the mat |
| A right move | (the game: big, brief words) | One green line of 14 px text in the side column; the praise word passes by over the mat |
| A wrong move | | A brown box with a sentence. The numbers that explain it are small or gone |
| Finishing | (the game: a full screen, "You win") | Nothing: the button says "Next: ..." instead of "Next" |
| Drills | | Bordered boxes of text; five system dropdowns before Start |
| Progress | | A 27-row table that mostly says "not started" |
| Keyboard | 3 Tabs to Play | 1 Tab to Start, but 28 to pass the lessons. The page title shows a white focus box on arrival (Drills, a drill) |
| Outlines | Two buttons | Guide: three outlined pills side by side; boxes on Drills, Progress |

What is good and stays: playing on the real mat, the pips, the guide beside or above the mat, tapping a
card to read it, picking up where you left off.

## The idea

Every lesson is already a face-off: 5000 into 5000, a Blocker against 6000, this hand against a new one.
So a lesson gets the home's own stage: **two cards, a question, and Play between them. You answer the
question on the mat.** When it is done, the same stage shows the finished lesson against the next one.

One screen replaces two: `/learn` is the stage with the next lesson on it, and `/learn/<lesson>` is the
same stage with that lesson. The separate lesson page goes; everything on it is one press away.

## 1. The Learn stage (`/learn`, `/learn/<lesson>`)

    +---------------------------------/--------------------------------+
    |        [ the lesson's ]        /        [ what it is up  ]       |
    |        [ card         ]    [ PLAY ]     [ against        ]       |
    |                              /                                   |
    |            Lesson 4         /                                    |
    |        BATTLE BASICS       /     5000 into 5000. Who wins?       |
    |            - -            /                                      |
    |       ( All lessons )    /            ( Read about it )          |
    | 6 of 27 done                              Other ways to train ^  |
    +------------------------------------------------------------------+

- Colors, slant, rays, card sizes, plate and the upright layout are the home's. The left half is the
  player's cyan; the right half is **neutral navy, not the opponent's orange (call)**: it is a question,
  not an opponent.
- The name is in the display voice. The question is a sentence, so it is plain Inter, large (28 px
  desktop, 22 px phone). At most seven words. It replaces today's one-line description.
- Pips under the name: one per scene, filled when played. A finished lesson has a check and the word
  "Done".
- **The plate** goes straight to the mat: "Play". Only for the five lessons that are just words it says
  "Read" and opens them. For a drill lesson whose scenes are done it opens the drill.
- Which lesson `/learn` shows does not change: the one left open, then what your games say, then the
  next in the course.
- "6 of 27 done" opens All lessons. "Other ways to train" opens upward, as on the home: Play the
  tutorial, Drills, Rules, Your progress.
- One page `h1`, for screen readers: "Lesson 4, Battle basics. 5000 into 5000. Who wins?"

## 2. All lessons

The home's list, on the right; the chosen lesson grows on the left.

- Stage names as headings with "3 of 11". A row: the card as a thumbnail, the name, its pips or "Done".
- One radio group: arrows or a press change the big card, its name and its question at once.
- **The yellow button beside the big card is "Play", not "Done" (call).** Choosing a lesson is choosing
  to play it; on the home, a deck still needs an opponent. Close: a "Back" link over the list, Escape,
  or the browser's Back.
- The list opens scrolled to the current lesson. No search field: 27 rows in four groups.

## 3. Read about it

The same panel on the right with the lesson's words; the card stays on the left. In order: "On the mat"
(its scenes, each to play again), "Show me" (its examples), then the lesson's text, 68 characters wide.
For a lesson that is only words, the button at the end is "Got it" (yellow, and the plate is gone while
the panel is open): it marks the lesson read and goes to the finish screen. A read lesson shows "Read"
with "Undo".

## 4. Into the mat

Pressed, the plate slams once as on the home (it says "GO"), for 0.6 s or until the board is ready. No
matchup screen follows. In Calm and reduced motion: at once.

## 5. The playmat inside a lesson

**The mat is not touched.** Everything here is the guide's own room beside or above it.

- **The aim leads.** Today the facts come first in gray and the aim is a bold line of 15 px. Now the aim
  is the biggest thing in the guide: 26 px beside the mat, 17 px in the strip on a phone.
- **Fewer words.** The scene's title and its facts go behind "Look closer", closed, unless the fact
  cannot be read off the board (what the opponent is about to do, what an ability says). Those stay as
  one line of at most ten words. All 36 scenes are rewritten to this.
- One outlined button, "Hint". "Start over" and "Leave" are words, not buttons.
- A card being read keeps its place under the aim, as now.

## 6. Right and wrong

The guide's room becomes the verdict. The board stays in full view.

    WRONG                          RIGHT
    NOT YET                        NICE!
    5000 > 7000                    5000 = 5000
    2000 short.                    Ties go to the attacker.
    [ TRY AGAIN ]                  [ NEXT ]

- The word in the display voice, 56 px beside the mat, 26 px in the strip.
- **The numbers**: when the move that decided it was an attack, the attacker's and the target's power at
  that moment, 44 px tabular, yours in cyan, theirs in orange, with the sign between them. They come from
  the engine's battle, never from the lesson's text. Other moves show no numbers.
- One line of at most ten words. The longer explanation is behind "Look closer".
- Right is green with a check, wrong is the warning yellow with a cross; the word always says it too. Wrong
  never uses the attack red: a miss is part of learning.
- Motion: the word lands with the home's slam (420 ms); the numbers come in from their two sides (240 ms);
  a wrong move gives one short shake of the numbers, not of the board. The burst over the mat goes: the
  verdict replaces it. **(call)**
- Said to a screen reader as one sentence: "Not yet. 5000 against 7000: 2000 short."

## 7. Finishing a lesson

The stage again: **the lesson you finished on the left, the next one on the right.** It is what "You win"
is to a game.

- Left: the card tips up, the foil passes over it once, "Done" is stamped across it (a tilted outline
  plate, not yellow). Under it the name and one takeaway line.
- Middle: the yellow plate, "Next". It starts the next lesson on the mat: one press from lesson to lesson.
- Right: "Next up", the next lesson's card and name; or its drill, when the lesson ends in one.
- Bottom left: "7 of 27 done", counted up from 6. "Back to Learn" at the right.
- **The last lesson of a stage** shows that stage's cards fanned out on the left: "FIRST GAME" and
  "Stage done". The last lesson of all: "COURSE DONE", and the plate says "Play" and goes to the home.
- The tutorial and a drill end on the same screen. A drill's left side is its result, "8 of 10", with
  "Passed" or "Not passed yet", and the plate says "Next" or "Again".
- A finished lesson keeps the foil on its card everywhere **(call)**: a small reward, and a sign that is
  never alone (the word "Done" or a check is with it).

## 8. Progress

- The course table becomes four rows, one per stage: the name, "3 of 11", and its cards small, in order.
  Finished ones have the check and foil; the next one has the ring; the others are dimmed. Each is a link
  to its lesson. The page's other parts (win rate, matchups, flags, drills, export) stay as they are.
- "Work on" loses its box and gets the lesson's card.

## 9. Drills

- `/drills` and a drill's start are the stage with the drill's cards. The four drills are the list on the
  right, with your best result. "Play" starts with the last options used, or today's defaults.
- The five dropdowns move behind "Options", in the home's game-options style: segmented choices.
- The answer page keeps its content and gets the verdict's word and numbers.

## Not in this work **(call)**

Matchup plans (`/train`) are under Decks now and keep their pages; a deck's lines there do get the new
guide and verdict, since they use the same parts. My games, reviews and Study do not change.

## The question for each lesson

Left is the lesson's own card; right is what it is up against. Both come from the two starter decks, or
are one of the three shipped pictures ("back", "DON!!").

| Lesson | Left | Right | Question |
|---|---|---|---|
| Zones and setup | ST21-001 | back | Where does every card go? |
| Turn structure | ST21-005 | DON!! | What comes first in a turn? |
| DON!! basics | ST21-015 | DON!! | Pay with it, or hit harder? |
| Battle basics | ST21-006 (new) | ST22-004 | 5000 into 5000. Who wins? |
| Block and counter | ST21-007 | ST22-014 | How do you stop 6000? |
| Life and triggers | ST21-016 | back | What is hiding in your Life? |
| Keywords | ST22-003 | ST21-015 | What do the bold words do? |
| Base and current values | ST22-006 | ST21-017 | Is it still 8000? |
| Leader or character | ST21-010 | ST22-008 | Who can this effect touch? |
| Opponent turn timing | ST21-011 (new) | ST22-008 | Can it help on their turn? |
| First full game | ST22-001 | ST21-001 | Ready for a real game? |
| Hand management | ST21-008 | ST22-010 | Play it, or keep it? |
| Counter or take | ST21-002 | ST22-004 | Is this hit worth a card? |
| DON!! efficiency | ST21-003 | DON!! | Is any DON!! doing nothing? |
| Life as resource | ST22-009 | back | How low can you go? |
| Mulligan | ST21-004 | back | Keep five, or draw five? |
| Turn order | ST21-013 | ST22-011 | First, or second? |
| Board vs face | ST22-013 | ST22-001 | Leader, or Character? |
| Lethal math | ST21-017 | ST22-001 | How many hits to win? |
| Reading counters | ST22-008 | back | What are they holding? |
| Tempo and rush | ST21-012 | ST22-013 | Can you win first? |
| L19, your Leader | ST21-009 | ST21-001 | What does your Leader want? |
| Card advantage | ST22-004 | ST22-008 | Can one card beat two? |
| Removal and denial | ST22-014 | ST22-009 | What is in the way? |
| L22, a deck's guide | ST22-002 | ST22-001 | What is this deck after? |
| L23, matchups | ST22-005 | ST21-001 | What is the plan here? |
| L24, reviewing | ST22-007 | back | What would you do over? |

## Speed

The stage asks for two pictures, not 27; the list's thumbnails load when it opens. Learn is at 98 today and
must stay at 90 or more. The stage's code is Learn's own part, sharing the home's stylesheet; the verdict is in the
guide's part. Neither goes into Play.

## Done means

- From `/learn` to playing on the mat: one press. From one lesson to the next: one press.
- One yellow button on every training screen outside the mat.
- Learn is one screen at 1440 x 900, 1280 x 720 and both iPad ways up; on a phone the stage and the plate
  are in sight without scrolling.
- The reference pictures and tests of the playmat pass unchanged. Saved progress from before still counts.
- By mouse, finger and keyboard; accessibility checks pass on every state; Calm and reduced motion hold still.
- Every address that works today still works.

---

# As built

Drawn in Figma the same day; where the drawing and the text above differ, the drawing was built.

- The guide keeps the explanation in sight only beside the mat. Above it (iPad upright, phones) it is
  behind "Look closer": with it open, the words ran onto the mat.
- The playmat's bar is not dimmed during a verdict: that would change the mat.
- The corners of the stage use the home's cut tabs, not underlined text.
- The numbers in a verdict are shown only when the last battle explains the result.
- A drill's answer page has the big word but no power numbers: its boards are judged as a whole.
- "Again" deals a new set at once.
