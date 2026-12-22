# Readings walk-through (every-card project)

A reading is a card text with no official ruling, where we picked the meaning best supported by the rules, the Q&A and similar cards. Each item below asks one question. The **Default** is what the game does now; answer "keep", or give the other answer (or your own). A different answer becomes a script change with a test, recorded against the row in `docs/OPEN-QUESTIONS.md`.

**Walked through with the owner on 2026-12-21:** every item with no "Owner" line was kept as the default (the owner answered the open ones and confirmed the principles; the rest were checked against them). There are 377 items: all 376 rows of "Readings taken (every-card project)" in `docs/OPEN-QUESTIONS.md`, plus open question Q-T1 (OP-13). Sets run from most played to least, by total play weight in `cards/data/play-frequency.json` (the weights `cards/scripts/coverage-report.ts` uses); sets with no weight come last, newest first. In each set, items that change ordinary play come first; those under "Less likely to matter" are nearly settled by an official ruling or only matter in rare board states (89 items in all). One row covers both EB-05 and OP-11 cards and sits under EB-05.

## OP-15 (1 reading)

**OP-15.1 OP15-022 Brook.** Your deck hits 0 cards during a turn, and later that same turn your Brook Leader's effect is negated. Do you lose right away, or only at the end of the turn?

- **Default (what the game does now):** Only at the end of the turn, after End Phase effects, based on what the deck holds then. Negating Brook after the deck reached 0 does not bring the loss forward.
- **Other answer:** You lose at once when Brook is negated later that turn.
- **Owner (2026-12-21):** You lose at once when Brook is negated while your deck is at 0 (0 cards is a defeat condition checked at every rule processing, CR 1-2-1-1-2, 9-2-1-2). If cards were put back first, negating Brook brings no loss at once, but the loss due at the end of the turn still happens (OP15/EB04 FAQ, as the owner reports it).

<small>Sources: QA-OP10 (OP10-098) covers only a Leader already negated when the deck empties. Tests: `engine/test/cards/held-wave/g3-deck-out-at-end-of-turn.test.ts`, `engine/test/cards/OP15-022.test.ts`</small>

## EB-04 (1 reading)

**EB-04.1 EB04-048 Rob Lucci.** Lucci's ability asks you to trash 1 of your Characters. Can you trash Lucci himself to pay it?

- **Default (what the game does now):** Yes, Lucci can pay with himself. (His power and cost bonus counts each full 5 cards in your trash, live, only while he is on the field with a "CP" Leader.)
- **Other answer:** It must be another Character.

<small>Sources: QA-OP07 Q20 (OP07-085, same cost). Test: `engine/test/cards/EB04-048.test.ts`</small>

## OP-14 (1 reading)

**OP-14.1 OP14-020 Dracule Mihawk.** Your opponent's Leader does not print \<Slash> but has gained it from an effect. Does Mihawk's "if your opponent's Leader has the \<Slash> attribute" count it?

- **Default (what the game does now):** Yes. It reads the Leader's current attributes, checked continuously on both turns.
- **Other answer:** Only printed attributes count.

<small>Test: `engine/test/cards/OP14-020.test.ts`</small>

## OP-09 (1 reading)

**OP-09.1 OP09-081 Marshall.D.Teach.** Teach says "your [On Play] effects are negated." Does that stop the [On Play] of a Stage or a Leader, or only of Characters?

- **Default (what the game does now):** Every [On Play] of a card that player plays (Characters, Stages, a Leader), plus effects that say "activate this card's [On Play]." The version aimed at the opponent lasts until the end of their next turn, so it also covers the rest of Teach's own turn.
- **Other answer:** Only Characters' [On Play] effects.

<small>Sources: QA-OP09 Q19. Tests: `engine/test/cards/held-wave/g4-on-play-negated.test.ts`, `engine/test/cards/OP09-081.test.ts`</small>

## EB-05 (2 readings)

**EB-05.1 EB05-048 Hedgehog Stinger, OP11-013 Prince Grus.** These stop the opponent's small Characters from using [Blocker] this turn. If a Character only becomes small enough later in the turn (played afterward, or its power or cost lowered), can it still block?

- **Default (what the game does now):** Yes. Only the Characters that match when the effect resolves are locked.
- **Other answer:** The lock is checked all turn, so later matches are locked too.

<small>This row covers an OP-11 card as well; it is listed here because EB-05 is played more. Tests: `engine/test/cards/EB05-048.test.ts`, `engine/test/cards/OP11-013.test.ts`</small>

**EB-05.2 EB05-031 Vinsmoke Reiju.** Your Leader is not {The Vinsmoke Family}. Can you still activate Reiju and pay the DON!! −1, getting nothing?

- **Default (what the game does now):** Yes. The DON!! −1 can be paid with any Leader, and the Leader check happens afterward. The trash takes as many cards as the deck holds (an emptied deck loses by the normal deck-out rule), and "8000 base power or more" reads base power.
- **Other answer:** The ability is only offered with a {The Vinsmoke Family} Leader.

<small>Sources: precedent OP17-069. Test: `engine/test/cards/EB05-031.test.ts`</small>

## OP-13 (5 readings)

**OP-13.1 OP13-079 Imu.** At the start of the game Imu searches your deck for a {Mary Geoise} Stage. If you choose not to play one, is your deck still shuffled?

- **Default (what the game does now):** Yes, the deck is shuffled either way. A Stage played this way resolves its own [On Play] before you draw your opening hand.
- **Other answer:** Shuffle only when a Stage was played.
- **Owner (2026-12-21):** It depends on whether you searched. Per the OP-13 official FAQ, after turn order is decided you choose whether to search your deck. If you choose not to, nothing is searched and the deck is not shuffled. If you search, you may play none ("up to 1"), and the deck is shuffled whether or not a Stage was played. The game now asks first whether to search.

<small>Sources: QA-OP13 Q25; precedent OP18-117. Test: `engine/test/cards/OP13-079.test.ts`</small>

**OP-13.2 OP13-084 St. Shepherd Ju Peter.** Ju Peter sets the base power of all your {Five Elders} Characters to 7000. Does that include Ju Peter himself?

- **Default (what the game does now):** Yes, his 5000 becomes 7000. It reads current types, live, on your turn only. His "cannot be removed by your opponent's effects" with 7 or more cards in trash is also checked continuously.
- **Other answer:** Only the other Five Elders.

<small>Sources: precedent OP15-118. Test: `engine/test/cards/OP13-084.test.ts`</small>

**OP-13.3 OP13-003 Gol.D.Roger.** Roger's rule gives 1 DON!! placed in your DON!! Phase to your Leader. Does that give set off your other "when DON!! is given" effects?

- **Default (what the game does now):** Yes, it triggers them like any other give. The give is mandatory; "any DON!! cards on your field" counts given DON!! too and is read before the new DON!! are placed. A negated Roger gives nothing.
- **Other answer:** The give made by this rule does not trigger "when DON!! is given" effects.

<small>Sources: QA-OP13 Q4. Tests: `engine/test/cards/held-wave/g2-don-phase-to-leader.test.ts`, `engine/test/cards/OP13-003.test.ts`</small>

### Less likely to matter

**OP-13.4 OP13-079 Imu.** Imu bans Events with a cost of 2 or more from your deck. Is that the printed cost?

- **Default (what the game does now):** Yes, the printed cost of the Event.
- **Other answer:** None offered; this is listed for completeness.

<small>Test: `engine/test/cards/OP13-079.test.ts`</small>

**OP-13.5 OP13-079 Imu (open question Q-T1).** Both players have a start-of-game effect, and the player who chose turn order chose to go second. Whose start-of-game effect resolves first?

- **Default (what the game does now):** The player who chose turn order goes first, as the Comprehensive Rules say.
- **Other answer:** The player who takes the first turn goes first, as the OP-13 Q&A entry for Imu says.
- **Owner (2026-12-21):** The CR: the player who chose turn order resolves first, also when going second. The English OP-13 PDF was a translation slip; the Asia-English Q&A matches the CR. The test is no longer tagged `@ruling-conflict`, and Q-T1 is closed.

<small>Sources: CR 5-2-1-5-1; QA-OP13 (OP13-079); the rules and the Q&A disagree here, so the test is tagged `@ruling-conflict`. Tests: `engine/test/rules/setup.test.ts`, `engine/test/independent/rulings/RL-30.test.ts`</small>

## OP-08 (23 readings)

**OP-08.1 OP08-043 Edward.Newgate.** After Newgate, the opponent's Characters cannot attack unless the opponent trashes 2 cards each time. Is that trash paid before the attack is declared (so a player with 1 card in hand cannot attack at all), or after, like a [When Attacking] effect?

- **Default (what the game does now):** It is a cost paid as each attack is declared, before [When Attacking]. With fewer than 2 cards in hand the Character cannot attack.
- **Other answer:** The attack is declared first, then the 2 cards are trashed like a [When Attacking] effect.

<small>Test: `engine/test/cards/OP08-043.test.ts`</small>

**OP-08.2 OP08-069 Charlotte Linlin.** Linlin asks for DON!! −1 and "you may trash 1 card from your hand." Can you pay just the DON!! −1 and skip the trash, and who picks the top or bottom of the opponent's Life?

- **Default (what the game does now):** Both are one optional cost, paid in full or not at all. You (Linlin's player) choose top or bottom.
- **Other answer:** The DON!! −1 alone pays for the effect, and the owner of the Life chooses the end.

<small>Test: `engine/test/cards/OP08-069.test.ts`</small>

**OP-08.3 OP08-118 Silvers Rayleigh.** Rayleigh gives one Character −3000 and another −2000. If you select only one Character, does it have to take the −3000?

- **Default (what the game does now):** No. These are two separate picks (the −3000 target first, then a different card for −2000), so with one Character you choose which amount it gets.
- **Other answer:** A single selected Character always gets −3000.
- **Owner (2026-12-21):** A single selected Character always gets −3000; the −2000 is skipped, since there is no "other". You may still select none and go on to the K.O., whose target is independent of the reduced Characters. With two selected you choose which gets −3000.

<small>Test: `engine/test/cards/OP08-118.test.ts`</small>

**OP-08.4 OP08-062 Charlotte Katakuri.** Katakuri counts "DON!! cards on your opponent's field." Do DON!! attached to the opponent's Leader and Characters count, or only their cost area?

- **Default (what the game does now):** Every DON!! on their field, cost area and attached.
- **Other answer:** The cost area only.

<small>Test: `engine/test/cards/OP08-062.test.ts`</small>

**OP-08.5 OP08-119 Kaido & Linlin.** "K.O. all Characters other than this Character." Does that wipe your own Characters too?

- **Default (what the game does now):** Yes, both players' Characters.
- **Other answer:** Only the opponent's Characters.

<small>Test: `engine/test/cards/OP08-119.test.ts`</small>

**OP-08.6 OP08-005 Chess.** Chess plays [Kuromarimo] "if you don't have [Kuromarimo]." Does a Kuromarimo in your hand stop it?

- **Default (what the game does now):** No. Only a Kuromarimo on your field stops it.
- **Other answer:** A Kuromarimo in hand or on the field stops it.

<small>Test: `engine/test/cards/OP08-005.test.ts`</small>

**OP-08.7 OP08-016 Dr.Hiriluk.** Hiriluk gives "all of your [Tony Tony.Chopper] Characters" +2000. Does your Chopper Leader get it too?

- **Default (what the game does now):** No, Characters only.
- **Other answer:** The Chopper Leader gets +2000 too.

<small>Test: `engine/test/cards/OP08-016.test.ts`</small>

**OP-08.8 OP08-028 Nekomamushi, OP08-033 Roddy.** These check whether the opponent has 7 or more rested cards. Do DON!! attached to their cards count as rested cards?

- **Default (what the game does now):** No. Their rested Leader, Characters, Stage and rested cost-area DON!! count; attached DON!! do not.
- **Other answer:** Attached DON!! count as rested cards.

<small>Tests: `engine/test/cards/OP08-028.test.ts`, `OP08-033.test.ts`</small>

**OP-08.9 OP08-045 Thatch.** When Thatch would be K.O.'d or removed by the opponent's effect, he is trashed and you draw 1 instead. Is that automatic, or can you choose to let the K.O. happen?

- **Default (what the game does now):** Automatic. It covers any K.O. (battle, either player's effect, a cost) and removal by the opponent's effect; your own bounce is not covered.
- **Other answer:** Optional, like most "instead" effects.

<small>Test: `engine/test/cards/OP08-045.test.ts`</small>

**OP-08.10 OP08-046 Shakuyaku.** Shakuyaku triggers "when a Character is removed from the field by your effect." Does removing your own Character count, and does she rest herself even when the opponent has fewer than 5 cards?

- **Default (what the game does now):** Either player's Character counts, and paying a cost counts as an effect. The "rest this Character" only happens when the opponent has 5 or more cards.
- **Other answer:** Only the opponent's Characters count, and she rests whatever the hand size.
- **Owner (2026-12-21):** Either player's Character still counts, but removal paid as a cost does not trigger her (a cost is not an effect; a K.O. paid as a cost is a K.O. by effects). With the opponent at 4 or fewer cards nothing happens: she does not rest and her Once Per Turn is not used. With 5 or more it is mandatory: the opponent bottom-decks 1, then she rests (also when already rested).

<small>Test: `engine/test/cards/OP08-046.test.ts`</small>

**OP-08.11 OP08-029 Pekoms.** Pekoms "cannot be K.O.'d by effects." Does that also protect him from your own effects?

- **Default (what the game does now):** Yes, either player's effects, while Pekoms is active.
- **Other answer:** Only the opponent's effects.

<small>Sources: precedent OP11-005. Test: `engine/test/cards/OP08-029.test.ts`</small>

**OP-08.12 OP08-049 Speed Jil (also OP08-052, OP08-054).** These reveal the top card and then place it at the top or bottom. Do you pick top or bottom after seeing the card, and is anything placed if the card was played?

- **Default (what the game does now):** The card is shown to both players and you choose the end after seeing it. For OP08-052 and OP08-054, if the card was played there is nothing left to place.
- **Other answer:** The end is chosen before the reveal, or a played card still leaves something to place.

<small>Tests: `engine/test/cards/OP08-049.test.ts`, `OP08-052.test.ts`, `OP08-054.test.ts`</small>

**OP-08.13 OP08-082 Sasaki.** The cost is "rest 1 of your DON!! cards and you may rest this Character." Can you rest only the DON!! and still give −2 cost?

- **Default (what the game does now):** No. Both the DON!! and Sasaki must be rested together.
- **Other answer:** Resting Sasaki is optional; the DON!! alone pays and the −2 cost still happens.

<small>Sources: QA-OP08 Q20 names the DON!! rest a cost. Test: `engine/test/cards/OP08-082.test.ts`</small>

**OP-08.14 OP08-056 Moby Dick.** Moby Dick reacts when it is "removed from the field by an effect." Does your own effect count, such as playing a new Stage over it?

- **Default (what the game does now):** Yes, any effect of either player, a cost included; a Stage played over it by a [Trigger] counts.
- **Other answer:** Only the opponent's effects.
- **Owner (2026-12-21):** An effect of either player counts, but a cost is not an effect: removal paid as a cost does not trigger it. A K.O. paid as a cost is a K.O. by effects, so it does.

<small>Test: `engine/test/cards/OP08-056.test.ts`</small>

**OP-08.15 OP08-075 Candy Maiden.** "Then, turn all of your Life cards face-down." If no Character was rested by the first part, do your Life cards still turn face-down?

- **Default (what the game does now):** Yes, it happens either way.
- **Other answer:** Only if a Character was rested.

<small>Sources: precedent EB03-051. Test: `engine/test/cards/OP08-075.test.ts`</small>

**OP-08.16 OP08-097 Heliceratops.** "If your Leader has the {Animal Kingdom Pirates} type, give −2 cost. Then, K.O. a cost-0 Character." With a different Leader, does the K.O. still happen?

- **Default (what the game does now):** No. The K.O. is inside the Leader condition.
- **Other answer:** The K.O. happens with any Leader.

<small>Sources: QA-OP08 Q19 (same pattern). Test: `engine/test/cards/OP08-097.test.ts`</small>

**OP-08.17 OP08-101 Charlotte Angel.** Angel adds a card to your Life at the end of the turn. If Angel has left the field by then, do you still get the Life card?

- **Default (what the game does now):** Yes, and it is mandatory.
- **Other answer:** Angel must still be on the field.

<small>Sources: QA-OP08 Q28 (same pattern). Test: `engine/test/cards/OP08-101.test.ts`</small>

**OP-08.18 OP08-107 Nitro.** "Up to 1 of your [Charlotte Pudding] cards." Can that be your Pudding Leader?

- **Default (what the game does now):** Yes, a Leader or a Character named Charlotte Pudding.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP08-107.test.ts`</small>

**OP-08.19 OP08-096 People's Dreams Don't Ever End!!.** "If the trashed card has a cost of 6 or more." Does an Event or Stage with cost 6+ count, or only a Character?

- **Default (what the game does now):** Any card's printed cost counts. With an empty deck nothing is trashed and nothing is gained.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP08-096.test.ts`</small>

**OP-08.20 OP08-106 Nami.** "Then, if you have 3 or less cards in your hand, draw 1 card." Do you draw even when nothing was K.O.'d?

- **Default (what the game does now):** Yes. The hand is counted after the trash cost, whatever happened with the K.O.
- **Other answer:** Draw only if the K.O. happened.

<small>Test: `engine/test/cards/OP08-106.test.ts`</small>

**OP-08.21 OP08-113 S-Bear.** The [Trigger] reads "If you have 2 or less Life cards, play this card and K.O. up to 1…" With 3 or more Life, does the K.O. still happen?

- **Default (what the game does now):** No. The K.O. is inside the Life condition.
- **Other answer:** The K.O. happens regardless of Life.

<small>Test: `engine/test/cards/OP08-113.test.ts`</small>

### Less likely to matter

**OP-08.22 OP08-043 Edward.Newgate.** Two Newgate effects are on the same opposing Characters. Does each attack then cost 4 cards?

- **Default (what the game does now):** Yes. Each copy adds its own 2-card cost.
- **Other answer:** The cost is paid once (2 cards).

<small>Test: `engine/test/cards/OP08-043.test.ts`</small>

**OP-08.23 OP08-111 S-Shark.** "Your opponent cannot activate [Blocker] during this battle." Is that a limit on blocking this attacker, or on the opponent as a player?

- **Default (what the game does now):** A limit on blocking this attacker for this battle.
- **Other answer:** A limit on the player. In a single battle the two play the same.

<small>Test: `engine/test/cards/OP08-111.test.ts`</small>

## OP-07 (28 readings)

**OP-07.1 OP07-001 Monkey.D.Dragon.** Dragon moves up to 2 attached DON!! to 1 of your Characters. Can those DON!! come off your Leader, and can the Leader receive them?

- **Default (what the game does now):** The DON!! may come from your Leader or your Characters (never from the receiver). The receiver must be a Character, never the Leader.
- **Other answer:** Only Characters can be the source.

<small>Test: `OP07-001.test.ts`</small>

**OP-07.2 OP07-038 Boa Hancock.** Hancock's Leader draws when a Character is removed by your effect, if you have 5 or fewer cards. With 6 or more cards in hand, does a removal use up her Once Per Turn?

- **Default (what the game does now):** No. The hand size decides whether the ability activates at all, so Once Per Turn is saved for later. Either player's Character counts, and paying a cost counts as an effect.
- **Other answer:** The hand check is inside the effect: Once Per Turn is spent and nothing is drawn.
- **Owner (2026-12-21):** Keep the hand-size gating (with 6 or more cards Once Per Turn is not spent). A cost is not an effect: removal paid as a cost does not trigger her; a K.O. paid as a cost is a K.O. by effects, so it does.

<small>Test: `OP07-038.test.ts`</small>

**OP-07.3 OP07-097 Vegapunk.** Vegapunk lets you play an {Egghead} card from hand or put it face-up on top of your Life. Can you pick an {Egghead} Event and send it to Life?

- **Default (what the game does now):** Yes. You choose play or Life first. An Event can go to Life; only playing an Event is barred. Playing takes a Character or Stage.
- **Other answer:** Events cannot be selected at all.

<small>Sources: QA Q28. Test: `OP07-097.test.ts`</small>

**OP-07.4 OP07-059 Foxy.** Foxy's Leader needs 3 or more {Foxy Pirates} Characters. Does the Foxy Leader itself count toward the 3?

- **Default (what the game does now):** No, Characters only, counted when the effect resolves after DON!! −3 is paid.
- **Other answer:** A {Foxy Pirates} Leader counts too.

<small>Test: `OP07-059.test.ts`</small>

**OP-07.5 OP07-065 Gina (also OP07-066, OP07-078).** These check "the number of DON!! cards on your field is equal to or less than" the opponent's. Do attached DON!! count?

- **Default (what the game does now):** Yes, cost area plus attached DON!!, counted when the effect resolves (after the card's own DON!! cost is rested).
- **Other answer:** The cost area only.

<small>Tests: `OP07-065.test.ts`, `OP07-066.test.ts`, `OP07-078.test.ts`</small>

**OP-07.6 OP07-078 Megaton Nine-Tails Rush.** "Set up to 1 of your [Foxy] cards as active." Can that be your Foxy Leader?

- **Default (what the game does now):** Yes, a Leader or Character named Foxy (OP07-059 the Leader, OP07-071 the Character).
- **Other answer:** Characters only.

<small>Test: `OP07-078.test.ts`</small>

**OP-07.7 OP07-035 Karmic Punishment.** "That card gains an additional +1000." If you chose no card for the +2000, can the extra +1000 go anywhere?

- **Default (what the game does now):** No. "That card" is the card chosen for the +2000; with none chosen, there is no extra +1000. The Character count does not include the Leader.
- **Other answer:** The extra +1000 may go to any card.

<small>Test: `OP07-035.test.ts`</small>

**OP-07.8 OP07-051 Boa Hancock.** "Then, place up to 1 Character with a cost of 1 or less at the bottom of the owner's deck." Does this work when the first sentence found no target, and can it take your own Character?

- **Default (what the game does now):** It works on its own, and it can take either player's Character.
- **Other answer:** Only after the first sentence found a target.

<small>Test: `OP07-051.test.ts`</small>

**OP-07.9 OP07-014 Moda.** "Up to 1 of your [Portgas.D.Ace] cards gains +2000." Can your Ace Leader get it?

- **Default (what the game does now):** Yes, the Ace Leader or an Ace Character.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP07-014.test.ts`</small>

**OP-07.10 OP07-023 Caribou.** "If you have 6 or more rested DON!! cards." Do DON!! attached to your cards count as rested?

- **Default (what the game does now):** No, only rested DON!! in the cost area.
- **Other answer:** Attached DON!! count as rested.

<small>Test: `engine/test/cards/OP07-023.test.ts`</small>

**OP-07.11 OP07-036 Demonic Aura Nine-Sword Style Asura Demon Nine Flash.** "You may rest 1 of your Characters with a cost of 3 or more. If you do, rest an opponent's Character." Can you "rest" a Character that is already rested to get the second rest?

- **Default (what the game does now):** No, the Character must be active (it may be the one that just got +3000). With none, the opponent's Character is not rested.
- **Other answer:** An already rested Character can be chosen to satisfy "if you do."

<small>Test: `engine/test/cards/OP07-036.test.ts`</small>

**OP-07.12 OP07-013 Masked Deuce.** Deuce looks for "[Portgas.D.Ace] or red Event." Does a red-and-other-color Event count, and does an Ace Event or Leader card count?

- **Default (what the game does now):** Any card named Portgas.D.Ace (any type of card), or any Event that includes red.
- **Other answer:** Only red-only Events, or only Characters named Ace.

<small>Test: `engine/test/cards/OP07-013.test.ts`</small>

**OP-07.13 OP07-020 Aladine.** "If your Leader has the {Fish-Man} type." Does a {Merfolk} Leader count?

- **Default (what the game does now):** No, only the exact type {Fish-Man}.
- **Other answer:** {Merfolk} counts too.

<small>Test: `engine/test/cards/OP07-020.test.ts`</small>

**OP-07.14 OP07-050 Boa Sandersonia, OP07-052 Boa Marigold.** These need "2 or more {Amazon Lily} or {Kuja Pirates} Characters on your field." Does your Leader count?

- **Default (what the game does now):** No. Characters only, and the card itself counts.
- **Other answer:** The Leader counts too.

<small>Tests: `engine/test/cards/OP07-050.test.ts`, `OP07-052.test.ts`</small>

**OP-07.15 OP07-052 Boa Marigold.** Marigold puts up to 1 Character with cost 2 or less on the bottom of its owner's deck. Can it be your own Character?

- **Default (what the game does now):** Yes, either player's Character.
- **Other answer:** Only the opponent's.

<small>Test: `engine/test/cards/OP07-052.test.ts`</small>

**OP-07.16 OP07-062 Vinsmoke Reiju (also OP07-068, OP07-069, OP07-070).** Same DON!! comparison as Gina: do attached DON!! count?

- **Default (what the game does now):** Yes, cost area plus attached DON!!.
- **Other answer:** The cost area only.

<small>Tests: `engine/test/cards/OP07-062.test.ts`, -068, -069, -070</small>

**OP-07.17 OP07-070 Big Bun.** "Play up to 1 {Foxy Pirates} type card with a cost of 4 or less from your hand." Can that be a Stage?

- **Default (what the game does now):** Yes, a Character or a Stage (Events are never played).
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP07-070.test.ts`</small>

**OP-07.18 OP07-109 Monkey.D.Luffy.** "If you have 2 or less Life cards, K.O. up to 1… Then, draw 1 card." With 3 or more Life, do you still draw?

- **Default (what the game does now):** No. The draw is inside the Life condition.
- **Other answer:** You draw whatever your Life.

<small>Sources: QA-OP08 Q19 (OP08-079). Test: `engine/test/cards/OP07-109.test.ts`</small>

**OP-07.19 OP07-112 Lucy.** Lucy's cost takes a Life card, then "if you have 1 or less Life cards, add 1." Is Life counted after the cost, and does the add need the rest to have happened?

- **Default (what the game does now):** Life is counted after the cost took its card, and the add does not depend on the rest.
- **Other answer:** The add needs the rest to have happened.

<small>Test: `engine/test/cards/OP07-112.test.ts`</small>

**OP-07.20 OP07-102 Jinbe, OP07-103 Tony Tony.Chopper.** Their [Trigger] ends with "add this card to your hand." If the first part did nothing, does the card still go to your hand?

- **Default (what the game does now):** Yes, it goes to your hand either way.
- **Other answer:** Only if the first part did something.

<small>Sources: precedent OP12-109. Tests: `engine/test/cards/OP07-102.test.ts`, `OP07-103.test.ts`</small>

**OP-07.21 OP07-029 Basil Hawkins.** Instead of being K.O.'d, Hawkins rests an opponent's Character. Does a Character with "cannot be rested by your opponent's effects" stop that, and can the opponent use their own "would be rested" replacement against it?

- **Default (what the game does now):** The rest is an effect of Hawkins's player: protection stops it and "rested by your opponent's effect" watchers see it. Because it is the price of the replacement, it is paid in full, so the opponent's own replacement is not offered.
- **Other answer:** It is a cost that "by effect" cards ignore, or a rest the opponent's replacement can stop.
- **Owner (2026-12-21):** PRB02-006's replacement is offered against Hawkins's rest of it; Hawkins stays saved either way.

<small>Sources: QA-OP07 Q33. Tests: `engine/test/cards/OP07-029.test.ts`, `engine/test/cards/op07-wave/g3-rest-opponent-instead.test.ts`</small>

**OP-07.22 OP07-031 Bartolomeo.** "If a Character is rested by your effect." Does resting the opponent's Character count, and does attacking or blocking count?

- **Default (what the game does now):** Either player's Character counts, from your effects and your costs. Attacking and blocking are not effects, so they do not count.
- **Other answer:** Only your own Characters count.

<small>Sources: QA-OP07 Q13. Test: `engine/test/cards/OP07-031.test.ts`</small>

### Less likely to matter

**OP-07.23 OP07-053 Portgas.D.Ace.** "Place 2 cards from your hand at the top or bottom of your deck in any order." Can one card go on top and the other on the bottom?

- **Default (what the game does now):** No. Both go to one end, and you order the pair.
- **Other answer:** Each card may go to its own end.

<small>Sources: DECISIONS 2026-12-18. Test: `engine/test/cards/OP07-053.test.ts`</small>

**OP-07.24 OP07-048 Donquixote Doflamingo.** "Then, place the rest at the bottom of your deck." If the revealed card was played, does anything move?

- **Default (what the game does now):** Nothing moves when it was played; otherwise it goes to the bottom.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP07-048.test.ts`</small>

**OP-07.25 OP07-118 Sabo.** Sabo K.O.s up to 1 Character with cost 5 or less and up to 1 with cost 3 or less. Can you pick the same Character for both?

- **Default (what the game does now):** No. Two different Characters, picked one after the other.
- **Other answer:** The same Character may be picked twice (the second pick does nothing).

<small>Test: `engine/test/cards/OP07-118.test.ts`</small>

**OP-07.26 OP07-090 Morgans.** The opponent trashes 1 card and reveals their hand. Do you keep seeing those cards afterward?

- **Default (what the game does now):** Yes. The trash comes first, then you know each remaining card while it stays in their hand (shown in card-number order, not hand order).
- **Other answer:** The cards are shown once and not remembered.

<small>Test: `engine/test/cards/OP07-090.test.ts`</small>

**OP-07.27 OP07-018 KEEP OUT, OP07-099 Usopp.** "Until the end of your next turn," when it is given on your own turn (a [Trigger] from damage on your turn). When does it end?

- **Default (what the game does now):** It lasts through the opponent's turn and ends at the End Phase of your following turn.
- **Other answer:** It ends at the end of the turn it was given.

<small>Sources: QA-OP07 Q5 covers only the opponent's turn. Test: `engine/test/cards/op07-wave/g1-until-end-of-your-next-turn.test.ts`</small>

**OP-07.28 OP07-091 Monkey.D.Luffy.** "Trash up to 1 of your opponent's Characters." Is that a K.O.?

- **Default (what the game does now):** No, it is a trash: [On K.O.] and "cannot be K.O.'d" do not apply, but "cannot be removed by your opponent's effects" stops it.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP07-091.test.ts`</small>

## OP-11 (1 reading)

**OP-11.1 OP11-031 Jinbe.** Jinbe lets 1 of your Characters attack Characters on the turn it is played. Can you pick a Character you play later that turn?

- **Default (what the game does now):** No. It goes to a Character on the field when Jinbe's effect resolves.
- **Other answer:** A Character played later the same turn may be the one.

<small>Sources: precedent ST04-003. Test: `engine/test/cards/OP11-031.test.ts`</small>

## OP-01 (38 readings)

**OP-01.1 OP01-063 Arlong.** Arlong puts a card from the opponent's Life on the bottom of their deck. Do you pick which Life card, or is it the top one?

- **Default (what the game does now):** The top Life card, kept face-down and not revealed. It is not damage, so no [Trigger], but "Life card removed" effects do fire.
- **Other answer:** You pick any Life card by position.

<small>Test: `engine/test/cards/OP01-063.test.ts`</small>

**OP-01.2 OP01-063 Arlong, OP01-105 Bao Huang.** You "choose" cards from the opponent's hand, face-down. Does the game pick at random, or do you pick hand positions?

- **Default (what the game does now):** A random pick stands in for choosing face-down. The cards are shown to both players (in card-number order), and you keep knowing them while they stay in that hand. With fewer cards, all of them.
- **Other answer:** You pick hand positions.

<small>Sources: QA Q50, Q85; precedent OP17-075. Test: `engine/test/cards/op01-wave/g2-reveal-from-opponent-hand.test.ts`</small>

**OP-01.3 OP01-002 Trafalgar Law.** Law returns a Character and plays one "of a different color." If you return a red/green Character, can you play a red/blue one?

- **Default (what the game does now):** No. "Different color" means sharing no color with the returned card. You need exactly 5 Characters when it resolves, and the return is mandatory.
- **Other answer:** "Different" just means not the identical set of colors.
- **Owner (2026-12-21):** "different color" compares the whole color set: only a Character with exactly the same colors is barred.

<small>Test: `engine/test/cards/OP01-002.test.ts`</small>

**OP-01.4 OP01-003 Monkey.D.Luffy.** "Set up to 1 Character as active. It gains +1000." Can you pick an already active Character and still give it +1000?

- **Default (what the game does now):** Yes, it gets +1000 even if it was already active.
- **Other answer:** Only a Character that actually became active gets +1000.

<small>Test: `engine/test/cards/OP01-003.test.ts`</small>

**OP-01.5 OP01-061 Kaido.** Kaido triggers "when your opponent's Character is K.O.'d." Does a battle K.O. count, or only K.O.s by your effects?

- **Default (what the game does now):** Any K.O. counts; the DON!! requirement is checked at the moment of the K.O.
- **Other answer:** Only K.O.s by your effects.

<small>Test: `engine/test/cards/OP01-061.test.ts`</small>

**OP-01.6 OP01-062 Crocodile.** Crocodile may draw after you use an Event, if you have 4 or fewer cards. Is the hand counted after the Event resolves, or when you start it?

- **Default (what the game does now):** After the Event resolves. Only an actual draw uses up Once Per Turn.
- **Other answer:** The hand is counted when the Event is activated.

<small>Test: `engine/test/cards/OP01-062.test.ts`</small>

**OP-01.7 OP01-008 Cavendish, OP01-013 Sanji.** "Add 1 card from your Life area to your hand." Do you pick which Life card?

- **Default (what the game does now):** No, it is the top Life card.
- **Other answer:** Any Life card.

<small>Tests: `engine/test/cards/OP01-008.test.ts`, `engine/test/cards/OP01-013.test.ts`</small>

**OP-01.8 OP01-020 Hyogoro.** "Up to 1 of your Leader or Character cards gains +2000." Can Hyogoro give it to himself?

- **Default (what the game does now):** Yes (he is already rested by his cost).
- **Other answer:** Not himself.

<small>Test: `engine/test/cards/OP01-020.test.ts`</small>

**OP-01.9 OP01-026 Gum-Gum Fire-Fist Pistol Red Hawk.** "+4000 during this battle. Then, K.O. up to 1…" If you skip the +4000, can you still K.O.?

- **Default (what the game does now):** Yes. The K.O. is a separate step.
- **Other answer:** The K.O. needs the +4000 to have been given.

<small>Test: `engine/test/cards/OP01-026.test.ts`</small>

**OP-01.10 OP01-024 Monkey.D.Luffy.** "Cannot be K.O.'d in battle by \<Strike> Characters." Can a \<Strike> Leader still K.O. him?

- **Default (what the game does now):** Yes. A Leader is not a Character.
- **Other answer:** Leaders count too.

<small>Test: `engine/test/cards/OP01-024.test.ts`</small>

**OP-01.11 OP01-032 Ashura Doji.** "If your opponent has 2 or more rested Characters." Does their rested Leader count?

- **Default (what the game does now):** No, Characters only.
- **Other answer:** The Leader counts.

<small>Test: `engine/test/cards/OP01-032.test.ts`</small>

**OP-01.12 OP01-042 Komurasaki.** "(3): If your Leader is [Kouzuki Oden], set up to 1 {Land of Wano} Character as active." With another Leader, can you still pay the 3? Can Komurasaki pick herself?

- **Default (what the game does now):** The Leader is checked after the 3 DON!! are rested (so you can pay for nothing), and Komurasaki can pick herself.
- **Other answer:** The Leader is checked before the cost is offered.

<small>Test: `engine/test/cards/OP01-042.test.ts`</small>

**OP-01.13 OP01-047 Trafalgar Law.** "You may return 1 Character to your hand." Can Law return himself?

- **Default (what the game does now):** Yes, any of your own Characters, Law included.
- **Other answer:** Law is excluded.

<small>Test: `engine/test/cards/OP01-047.test.ts`</small>

**OP-01.14 OP01-057 Paradise Waterfall.** "Then, set up to 1 of your Characters as active." If nobody got the +2000, does the set-active still happen?

- **Default (what the game does now):** Yes, it is separate.
- **Other answer:** Only after the +2000 was given.

<small>Test: `engine/test/cards/OP01-057.test.ts`</small>

**OP-01.15 OP01-058 Punk Gibson.** "Then, rest up to 1 opponent's Character with a cost of 4 or less." Does the rest need the +4000 to have been given?

- **Default (what the game does now):** No, it is separate.
- **Other answer:** Only after the +4000 was given.

<small>Test: `engine/test/cards/OP01-058.test.ts`</small>

**OP-01.16 OP01-059 BE-BENG!!.** "You may trash 1 {Land of Wano} type card from your hand." Can that be an Event or Stage?

- **Default (what the game does now):** Yes, any {Land of Wano} card.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP01-059.test.ts`</small>

**OP-01.17 OP01-067 Crocodile.** "Give blue Events in your hand −1 cost." Does that change the card's cost for other effects that check cost, or only what you pay?

- **Default (what the game does now):** Only what you pay: the Event costs 1 less to activate, never below 0.
- **Other answer:** The card's cost really changes while in hand.
- **Owner (2026-12-21):** a real cost change of the hand Events, floored at 0.

<small>Test: `engine/test/cards/OP01-067.test.ts`</small>

**OP-01.18 OP01-068 Gecko Moria.** Moria has [Double Attack] with 5 or more cards in hand. If your hand drops below 5 mid-attack, does he still deal 2?

- **Default (what the game does now):** No. It is checked continuously, so the hand size when damage is dealt counts.
- **Other answer:** It is fixed when the attack is declared.

<small>Test: `engine/test/cards/OP01-068.test.ts`</small>

**OP-01.19 OP01-079 Ms. All Sunday (also OP01-083, -084, -085, -087, -089, -090, -094).** These name types like "Baroque Works" in quotes. Does a {Former Baroque Works} card count?

- **Default (what the game does now):** No, only the exact type. The official card list prints these with braces, {Baroque Works}, and the rules make a braced type an exact match.
- **Other answer:** The quoted text means "type includes," as EB01-027 and OP14-091 are scripted.

<small>Sources: official list series 569101; CR 2-4-3 (and 2-4-3-1 for quoted types). Test: `engine/test/cards/OP01-090.test.ts`</small>

**OP-01.20 OP01-086 Overheat.** "+4000 during this battle. Then, return up to 1 active Character with cost 3 or less." Does the return need the +4000? Can you return the Character you just boosted?

- **Default (what the game does now):** The return is separate and checked at resolution, and the boosted Character can be returned.
- **Other answer:** The return needs the +4000 to have been given.

<small>Test: `engine/test/cards/OP01-086.test.ts`</small>

**OP-01.21 OP01-078 Boa Hancock.** "Draw 1 card if you have 5 or less cards in your hand." Is the hand counted when the effect resolves, or does the hand size decide whether the ability starts at all?

- **Default (what the game does now):** It is counted when the effect resolves.
- **Other answer:** The hand size decides whether the ability activates.

<small>Test: `engine/test/cards/OP01-078.test.ts`</small>

**OP-01.22 OP01-096 King.** King K.O.s up to 1 Character with cost 3 or less and up to 1 with cost 2 or less. Are they chosen one after the other, or together?

- **Default (what the game does now):** Two different Characters, chosen one after the other.
- **Other answer:** Chosen together.

<small>Test: `engine/test/cards/OP01-096.test.ts`</small>

**OP-01.23 OP01-099 Kurozumi Semimaru.** Semimaru protects {Kurozumi Clan} Characters "other than your [Kurozumi Semimaru]." Does your Semimaru also protect the opponent's Kurozumi Characters, including their own Semimaru?

- **Default (what the game does now):** Yes. Both players' {Kurozumi Clan} Characters are protected; only your own Semimaru is left out.
- **Other answer:** Only your own {Kurozumi Clan} Characters are protected.

<small>Test: `engine/test/cards/OP01-099.test.ts`</small>

**OP-01.24 OP01-111 Black Maria.** "Gains +1000 power." Does that last the turn or only the battle?

- **Default (what the game does now):** The whole turn.
- **Other answer:** The battle only.

<small>Test: `engine/test/cards/OP01-111.test.ts`</small>

### Less likely to matter

**OP-01.25 OP01-098 Kurozumi Orochi.** Orochi searches the deck for a SMILE card. Is the deck shuffled even if you take nothing?

- **Default (what the game does now):** Yes. The whole deck is searched, the card taken is shown to both, and the deck is shuffled either way.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-098.test.ts`</small>

**OP-01.26 OP01-013 Sanji.** "Give this Character up to 2 rested DON!! cards." Where do they come from?

- **Default (what the game does now):** 0 to 2 rested DON!! from your cost area, as many as you have rested.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-013.test.ts`</small>

**OP-01.27 OP01-029 Radical Beam!!.** "That card gains an additional +2000" with 2 or less Life. Which card, and when is Life checked?

- **Default (what the game does now):** Only the card chosen for the first +2000; Life is checked at resolution.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-029.test.ts`</small>

**OP-01.28 OP01-051 Eustass"Captain"Kid.** The opponent "cannot attack any card other than" Kid. Is this checked on every attack, and is your Leader safe?

- **Default (what the game does now):** Checked at each attack declaration; your Leader cannot be attacked while it holds.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-051.test.ts`</small>

**OP-01.29 OP01-095 Kyoshirou.** "Draw 1 card if you have 8 or more DON!! cards on your field." Do the DON!! rested for his cost still count?

- **Default (what the game does now):** Yes. It is checked when the effect resolves, after the cost, and rested DON!! still count.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-095.test.ts`</small>

**OP-01.30 OP01-085 Mr.3(Galdino).** "Select up to 1 opponent's Character… cannot attack." Is "select" any different from a normal pick?

- **Default (what the game does now):** No, it is a plain pick; the Leader check happens when the effect resolves.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-085.test.ts`</small>

**OP-01.31 OP01-112 Page One.** Page One's ability lets it attack active Characters. Can a Character played this turn use that to attack?

- **Default (what the game does now):** No. It applies to Page One for the turn, and a Character played this turn still cannot attack.
- **Other answer:** None offered.

<small>Sources: QA Q90. Test: `engine/test/cards/OP01-112.test.ts`</small>

**OP-01.32 OP01-004 Usopp.** Usopp draws "when your opponent activates an Event" on your turn. Does a [Trigger] count, and what if the Event removes Usopp?

- **Default (what the game does now):** Events from the opponent's hand count ([Counter] Events, or one activated by an effect); a [Trigger] does not. It fires after the Event resolves, so an Usopp removed by it draws nothing.
- **Other answer:** None offered.

<small>Sources: QA Q4, Q5, Q7. Test: `engine/test/cards/OP01-004.test.ts`</small>

**OP-01.33 OP01-038 Kanjuro.** "Your opponent chooses 1 card from your hand; trash that card." How does the opponent choose a hidden card?

- **Default (what the game does now):** Any K.O. triggers it; the opponent chooses face-down, so the game picks at random. It is mandatory.
- **Other answer:** None offered.

<small>Sources: QA Q24; precedent OP17-075. Test: `engine/test/cards/OP01-038.test.ts`</small>

**OP-01.34 OP01-044 Shachi, OP01-050 Penguin.** "If you don't have [Penguin]" / "[Shachi]." Does [Shachi & Penguin] count?

- **Default (what the game does now):** No. Only a Character with the exact name, checked at resolution.
- **Other answer:** None offered.

<small>Sources: QA Q99, Q100. Tests: `engine/test/cards/OP01-044.test.ts`, `engine/test/cards/OP01-050.test.ts`</small>

**OP-01.35 OP01-073 Donquixote Doflamingo, OP01-077 Perona, OP01-088 Desert Spada.** "Place them at the top or bottom of the deck in any order." Can they be split between top and bottom?

- **Default (what the game does now):** No. All go to one end, in an order you choose.
- **Other answer:** None; this is ruled.

<small>Sources: QA-OP01 Q58, Q70; precedent OP05-055, EB03-023. Test: `engine/test/cards/OP01-073.test.ts`</small>

**OP-01.36 OP01-087 Officer Agents.** "Play up to 1 {Baroque Works} type Character card with a cost of 3 or less." Can it play a Stage, and can the played Character block this battle?

- **Default (what the game does now):** A Character only (matching the official text), and it cannot block the battle it was played in.
- **Other answer:** None offered.

<small>Sources: QA Q69. Test: `engine/test/cards/OP01-087.test.ts`</small>

**OP-01.37 OP01-121 Yamato.** Yamato is also named [Kouzuki Oden]. Does that satisfy "If your Leader is [Kouzuki Oden]"?

- **Default (what the game does now):** No, since Yamato is a Character, but it counts for every other name check (such as OP02-031's "if you have [Kouzuki Oden]" and searches by name).
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP01-121.test.ts`</small>

**OP-01.38 OP01-060 Donquixote Doflamingo.** "[When Attacking] ①: Reveal the top card… you may play it rested." What happens to a card you do not play?

- **Default (what the game does now):** The ① is paid before the reveal. A card not played stays on top, face-down again, and both players know it.
- **Other answer:** None offered.

<small>Sources: QA Q43. Test: `engine/test/cards/OP01-060.test.ts`</small>

## OP-05 (27 readings)

**OP-05.1 OP05-018 Emporio Energy Hormone.** "Then, play up to 1 {Revolutionary Army} type Character card." If you chose no target for the power part, can you still play the Character?

- **Default (what the game does now):** Yes. The play is offered either way.
- **Other answer:** Only after a power target was chosen.

<small>Test: `engine/test/cards/OP05-018.test.ts`</small>

**OP-05.2 OP05-019 Fire Fist.** "Then, if you have 2 or less Life cards, K.O.…" Does the K.O. need a Character to have been given −4000?

- **Default (what the game does now):** No. Life is checked after the −4000 step whether or not anything was lowered.
- **Other answer:** Only when a Character was lowered.

<small>Test: `engine/test/cards/OP05-019.test.ts`</small>

**OP-05.3 OP05-020 Four Thousand-Brick Fist.** "Then, K.O. up to 1 opponent's Character with 2000 power or less." Does the K.O. need a power target to have been chosen?

- **Default (what the game does now):** No. The K.O. is offered either way.
- **Other answer:** Only after a power target was chosen.

<small>Test: `engine/test/cards/OP05-020.test.ts`</small>

**OP-05.4 OP05-022 Donquixote Rosinante.** "[End of Your Turn] If you have 6 or less cards in your hand." If another end-of-turn effect changes your hand first, which count is used?

- **Default (what the game does now):** The count when Rosinante's effect resolves, after any end-of-turn effects you ordered before it.
- **Other answer:** The count at the start of the End Phase.

<small>Test: `engine/test/cards/OP05-022.test.ts`</small>

**OP-05.5 OP05-026 Sarquiss.** "You may rest 1 of your Characters with a cost of 3 or more: set this Character as active." Can the attacking (rested) Sarquiss pay with himself?

- **Default (what the game does now):** No. You must rest exactly 1 other active Character.
- **Other answer:** The cost could be skipped or paid with a rested card.

<small>Test: `engine/test/cards/OP05-026.test.ts`</small>

**OP-05.6 OP05-030 Donquixote Rosinante.** "If your rested Character would be K.O.'d, you may trash this Character instead." Can a rested Rosinante save herself by being trashed?

- **Default (what the game does now):** Yes, she is one of your rested Characters. The replacement has no Once Per Turn.
- **Other answer:** Only other rested Characters.

<small>Test: `engine/test/cards/OP05-030.test.ts`</small>

**OP-05.7 OP05-032 Pica.** Instead of being K.O.'d, Pica may rest "up to 1" other Character with cost 3 or more. Can you choose 0 and still save Pica?

- **Default (what the game does now):** No. The option is only offered when such an active Character exists, and exactly 1 must be rested. A Character being K.O.'d at the same time can be the one rested.
- **Other answer:** You may rest 0, saving Pica for free.

<small>Sources: QA Q17. Test: `engine/test/cards/OP05-032.test.ts`</small>

**OP-05.8 OP05-059 Let Us Begin the World of Violence!!!.** "If your Leader is multicolored, draw 1 card. Then, return up to 1 Character." With a single-color Leader, does the return still happen?

- **Default (what the game does now):** Yes. The return does not depend on the draw's condition.
- **Other answer:** Return only with a multicolored Leader.
- **Owner (2026-12-21):** No. "If X, A. Then, B.": when X is false, B does not happen either (CR 4-10-2, 8-3-3). With a single-color Leader nothing happens; with a multicolored one the return happens even if the draw does not.

<small>Test: `engine/test/cards/OP05-059.test.ts`</small>

**OP-05.9 OP05-060 Monkey.D.Luffy.** Luffy's Leader pays a Life cost, then checks "0 or 3 or more DON!! on your field." With 1 or 2 DON!!, can you still pay and get nothing?

- **Default (what the game does now):** Yes. The DON!! count is checked after the Life cost, and the cost stays paid.
- **Other answer:** The DON!! count decides whether the ability can start.

<small>Test: `engine/test/cards/OP05-060.test.ts`</small>

**OP-05.10 OP05-061 Uso-Hachi (and others).** "DON!! cards on your field." Do attached DON!! count?

- **Default (what the game does now):** Yes, cost area plus attached DON!!.
- **Other answer:** The cost area only.

<small>Test: `engine/test/cards/OP05-069.test.ts`</small>

**OP-05.11 OP05-089 Saint Mjosgard.** "Rest this Character and 1 of your Characters." Can the second card be your Leader?

- **Default (what the game does now):** No, another active Character.
- **Other answer:** The Leader may be the second card.

<small>Test: `engine/test/cards/OP05-089.test.ts`</small>

**OP-05.12 OP05-094 Haute Couture Patch★Work.** "Up to 1 Character with a cost of 0 will not become active in the next Refresh Phase." Can you pick an active cost-0 Character, and whose Refresh Phase is it?

- **Default (what the game does now):** Yes, an active one can be picked. It is the opponent's next Refresh Phase. Cost is read after the −3, so the same card can get both.
- **Other answer:** Only a rested Character can be picked.

<small>Test: `engine/test/cards/OP05-094.test.ts`</small>

**OP-05.13 OP05-096 I Bid 500 Million!!.** "Then, if you have a {Celestial Dragons} Character, draw 1 card." Does the draw follow any mode you pick, or only the third?

- **Default (what the game does now):** Only the third mode, and there it happens even if nothing was placed. The [Trigger]'s "or return it" is one choice.
- **Other answer:** The draw follows any mode.

<small>Sources: QA-OP06 Q61 (OP06-116's last bullet). Test: `engine/test/cards/OP05-096.test.ts`</small>

**OP-05.14 OP05-100 Enel.** "If there is a [Monkey.D.Luffy] Character, this effect is negated." Does a Luffy on the opponent's side count?

- **Default (what the game does now):** Yes, a Luffy Character on either field, checked when the replacement would apply.
- **Other answer:** Your field only.

<small>Test: `engine/test/cards/OP05-100.test.ts`</small>

**OP-05.15 OP05-103 Kotori.** "If you have [Hotori]." Does a Hotori in your hand count?

- **Default (what the game does now):** No, only a Hotori Character on your field.
- **Other answer:** A Hotori in hand counts.

<small>Test: `engine/test/cards/OP05-103.test.ts`</small>

**OP-05.16 OP05-111 Hotori.** Hotori plays Kotori from your hand. Does Kotori's [On Play] resolve before or after the rest of Hotori's effect?

- **Default (what the game does now):** After Hotori's effect finishes.
- **Other answer:** Kotori's [On Play] first.

<small>Test: `engine/test/cards/OP05-111.test.ts`</small>

**OP-05.17 OP05-040 Birdcage.** With 10 DON!!, Birdcage K.O.s rested Characters with cost 5 or less, then trashes itself. If nothing was K.O.'d, is it still trashed?

- **Default (what the game does now):** Yes. "DON!! on your field" includes attached DON!!. Its ongoing effect covers both players' Characters, with cost checked at each Refresh Phase.
- **Other answer:** It is trashed only when a Character was K.O.'d.

<small>Test: `engine/test/cards/OP05-040.test.ts`</small>

**OP-05.18 OP05-053 Mozambia.** "When you draw a card outside of your Draw Phase." Does a draw caused by the opponent's effect count?

- **Default (what the game does now):** Yes, any draw on your turn outside your Draw Phase, from your effect or the opponent's; one trigger per draw instruction.
- **Other answer:** Only your own effects.

<small>Test: `engine/test/cards/OP05-053.test.ts`</small>

**OP-05.19 OP05-107 Lieutenant Spacey.** "When a card is added to your hand from your Life." Does damage count, or only your own effects?

- **Default (what the game does now):** Any cause on your turn: damage, your effect or cost, the opponent's effect. A [Trigger] card adding itself does not.
- **Other answer:** Only your own effects.

<small>Sources: QA Q45. Test: `engine/test/cards/OP05-107.test.ts`</small>

### Less likely to matter

**OP-05.20 OP05-002 Belo Betty.** "Characters with a [Trigger]." Does a negated card still count, and is a card counted twice for having both the type and a [Trigger]?

- **Default (what the game does now):** A printed [Trigger] counts even through negation, and each card counts once.
- **Other answer:** None found.

<small>Sources: QA Q48. Test: `engine/test/cards/OP05-002.test.ts`</small>

**OP-05.21 OP05-004 Emporio.Ivankov.** "[Once Per Turn] If this Character has 7000 power or more, play…" Under 7000, is Once Per Turn used up?

- **Default (what the game does now):** Yes. The power check is part of the effect, so the use is spent with nothing played.
- **Other answer:** The check decides whether it activates, and the use is kept.

<small>Sources: DECISIONS 2026-11-24. Test: `engine/test/cards/OP05-004.test.ts`</small>

**OP-05.22 OP05-058 It's a Waste of Human Life!!.** The [Trigger] puts all cost-2-or-less Characters on the bottom of their owners' decks. On the opponent's turn, who places theirs first?

- **Default (what the game does now):** The turn player (the opponent) places and orders theirs first, then you: two moves.
- **Other answer:** One simultaneous placement.

<small>Sources: QA Q24. Test: `engine/test/cards/OP05-058.test.ts`</small>

**OP-05.23 OP05-084 Saint Charlos.** "The only Characters on your field are {Celestial Dragons}." Does Charlos alone qualify?

- **Default (what the game does now):** Yes; the Leader does not matter.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP05-084.test.ts`</small>

**OP-05.24 OP05-092 Saint Rosward.** Same check: does Rosward alone qualify?

- **Default (what the game does now):** Yes. He counts himself; at least one Character is needed; the Leader does not matter.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP05-092.test.ts`</small>

**OP-05.25 OP05-099 Amazon.** "Your opponent may trash 1 card from the top of their Life. If they do not…" What if they have no Life?

- **Default (what the game does now):** They cannot trash, so the −2000 applies at once. The opponent picks the option; you pick the −2000 target.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP05-099.test.ts`</small>

**OP-05.26 OP05-109 Pagaya.** "When a [Trigger] activates." Whose [Trigger] counts, and what if it did nothing?

- **Default (what the game does now):** Either player's, on either turn. You draw and trash even when the [Trigger] did nothing, after it resolves.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP05-109.test.ts`</small>

**OP-05.27 OP05-119 Monkey.D.Luffy.** "Take an extra turn after this one." How do "your next turn" and "your opponent's next turn" durations treat it?

- **Default (what the game does now):** It is a normal turn of yours (Refresh, Draw, DON!! Phases), taken even if no Character was placed. It counts as "your next turn," and "your opponent's next turn" is the one after it.
- **Other answer:** Durations count turns, not whose turn it is.

<small>Sources: DECISIONS 2026-12-18. Test: `engine/test/cards/OP05-119.test.ts`</small>

## OP-06 (30 readings)

**OP-06.1 OP06-020 Hody Jones.** "Rest up to 1 opponent's DON!! or Character with a cost of 3 or less. Then, you cannot add Life cards…" If you rest nothing, are you still blocked from adding Life?

- **Default (what the game does now):** Yes. The restriction applies even when nothing was rested. The cost limit applies to Characters only.
- **Other answer:** The restriction only applies when something was rested.

<small>Test: `engine/test/cards/OP06-020.test.ts`</small>

**OP-06.2 OP06-022 Yamato.** "Give up to 2 rested DON!! cards to 1 of your Characters." Can your Leader receive them?

- **Default (what the game does now):** No, a Character only; 0, 1 or 2 DON!! to the same card.
- **Other answer:** The Leader can receive them.

<small>Test: `engine/test/cards/OP06-022.test.ts`</small>

**OP-06.3 OP06-006 Saga.** "Trash 1 of your {FILM} Characters at the end of this turn." Can Saga be the one trashed?

- **Default (what the game does now):** Yes, and it is mandatory while a {FILM} Character is there.
- **Other answer:** Another Character only.

<small>Test: `engine/test/cards/OP06-006.test.ts`</small>

**OP-06.4 OP06-009 Shuraiya.** "Base power becomes the same as your opponent's Leader." Is that the Leader's current power (with DON!! and boosts), or its printed power?

- **Default (what the game does now):** The Leader's current power at resolution becomes Shuraiya's base; Shuraiya's own DON!! and Counters add on top.
- **Other answer:** The Leader's base power.

<small>Sources: QA Q3 to Q5. Test: `engine/test/cards/OP06-009.test.ts`</small>

**OP-06.5 OP06-024 Ikaros Much (also OP06-028, -029, -030).** "If your Leader has the {New Fish-Man Pirates} type… Then, add 1 card from the top of your Life to your hand." With another Leader, do you still take the Life card?

- **Default (what the game does now):** No. The Life add is inside the Leader condition.
- **Other answer:** The add happens with any Leader.

<small>Tests: `engine/test/cards/OP06-024.test.ts`, OP06-028, OP06-029, OP06-030</small>

**OP-06.6 OP06-011 Tot Musica.** "Rest 1 of your [Uta] cards." Can you rest your Uta Leader?

- **Default (what the game does now):** Yes, an active Leader or Character named Uta.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP06-011.test.ts`</small>

**OP-06.7 OP06-033 Vander Decken IX.** Trash 1 "Fish-Man" type card or [The Ark Noah]. Does a {Fish-Man Island} card count as "Fish-Man"?

- **Default (what the game does now):** No, only the exact type {Fish-Man}. [The Ark Noah] is accepted by name, from hand or as your Stage on the field.
- **Other answer:** Any type containing "Fish-Man," so {Fish-Man Island} cards count.

<small>Test: `engine/test/cards/OP06-033.test.ts`</small>

**OP-06.8 OP06-034 Hyouzou.** "Rest up to 1 opponent's Character… and this Character gains +1000. Then, add 1 Life card to your hand." If nothing was rested, does Hyouzou still get +1000 and the Life card?

- **Default (what the game does now):** Yes, both happen either way.
- **Other answer:** The +1000 only when a Character was rested.

<small>Test: `engine/test/cards/OP06-034.test.ts`</small>

**OP-06.9 OP06-048 Zeff.** "When your opponent activates [Blocker] or an Event, if your Leader has the {East Blue} type, you may trash 4 cards." With another Leader, are you even asked?

- **Default (what the game does now):** No. The Leader type decides whether the ability triggers at all.
- **Other answer:** You are asked with any Leader, and it does nothing without {East Blue}.

<small>Test: `engine/test/cards/OP06-048.test.ts`</small>

**OP-06.10 OP06-057 But I Will Never Doubt a Woman's Tears!!!!.** Reveal the top card, play a cost-2 Character, "place the rest at the top or bottom." If the card was played, is anything placed? When do you pick the end?

- **Default (what the game does now):** The card is placed only if it was not played. You pick the end after seeing it.
- **Other answer:** The card is always "placed," even when played (so nothing happens).

<small>Test: `engine/test/cards/OP06-057.test.ts`</small>

**OP-06.11 OP06-060 Vinsmoke Ichiji.** "You may trash this Character: If your Leader has the {GERMA 66} type, play [Vinsmoke Ichiji]…" With another Leader, can you still activate and trash him for nothing?

- **Default (what the game does now):** Yes. The DON!! are returned, Ichiji is trashed, and nothing is played.
- **Other answer:** The ability is not offered without a {GERMA 66} Leader.

<small>Test: `engine/test/cards/OP06-060.test.ts`</small>

**OP-06.12 OP06-061 Vinsmoke Ichiji (also -063, -065, -067, -069, -072, -073, -077).** "The number of DON!! cards on your field." Do attached DON!! count?

- **Default (what the game does now):** Yes, cost area plus attached DON!!. For OP06-072, "at least 2 less" means yours plus 2 is no more than theirs.
- **Other answer:** The cost area only.

<small>Tests: `OP06-061.test.ts`, `OP06-072.test.ts`, `OP06-073.test.ts`</small>

**OP-06.13 OP06-064 Vinsmoke Niji (also -066, -068).** Same pattern as Ichiji: with another Leader, can you pay DON!! −1 and trash the Character for nothing?

- **Default (what the game does now):** Yes, both costs are paid and nothing is played.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Tests: `OP06-064.test.ts`, `OP06-066.test.ts`, `OP06-068.test.ts`</small>

**OP-06.14 OP06-062 Vinsmoke Judge.** "DON!! −1, you may trash 2 cards: play up to 4 with different names." Can you pay one cost and not the other?

- **Default (what the game does now):** No, both are paid together. The 4 are picked at once, all with different names.
- **Other answer:** Two separate optional costs.

<small>Test: `OP06-062.test.ts`</small>

**OP-06.15 OP06-074 Zephyr.** "Negate up to 1 opponent's Character… Then, if that Character has 5000 power or less, K.O. it." Is power checked before or after the negation removes its own boosts?

- **Default (what the game does now):** After. A negated Character loses its own power bonuses first.
- **Other answer:** Power is checked before the negation.

<small>Test: `OP06-074.test.ts`</small>

**OP-06.16 OP06-081 Absalom.** "K.O. up to 1 Character with a cost of 2 or less." Can you K.O. your own Character?

- **Default (what the game does now):** Yes, either player's Character.
- **Other answer:** The opponent's only.

<small>Test: `OP06-081.test.ts`</small>

**OP-06.17 OP06-083 Oars.** "You may K.O. 1 of your {Thriller Bark Pirates} Characters." Can Oars K.O. himself?

- **Default (what the game does now):** Yes.
- **Other answer:** Another Character only.

<small>Test: `OP06-083.test.ts`</small>

**OP-06.18 OP06-086 Gecko Moria.** "Play 1 card and play the other card rested." Who decides which comes in active?

- **Default (what the game does now):** You choose; they are played one after the other.
- **Other answer:** The cost-4 card is always the active one.

<small>Test: `OP06-086.test.ts`</small>

**OP-06.19 OP06-095 Shadows Asgard.** "+1000 for every Character K.O.'d." If one of the chosen Characters is saved by a replacement, does it still count?

- **Default (what the game does now):** Yes. It counts the Characters chosen to be K.O.'d.
- **Other answer:** Count only the Characters actually K.O.'d (this needs new engine support).
- **Owner (2026-12-21):** count only the Characters actually K.O.'d; one saved by protection or a replacement adds nothing.

<small>Test: `engine/test/cards/OP06-095.test.ts`</small>

**OP-06.20 OP06-097 Negative Hollow.** "Trash 1 card from your opponent's hand." Who picks the card?

- **Default (what the game does now):** You pick face-down, so the game picks at random.
- **Other answer:** The opponent picks.

<small>Sources: precedent OP17-075. Test: `engine/test/cards/OP06-097.test.ts`</small>

**OP-06.21 OP06-117 The Ark Maxim.** "Rest this card and 1 of your [Enel] cards." Can you rest your Enel Leader?

- **Default (what the game does now):** Yes, an active Leader or Character named Enel.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP06-117.test.ts`</small>

**OP-06.22 OP06-096 ...Nothing...at All!!!.** "Your Characters with a cost of 7 or less cannot be K.O.'d in battle during this turn." Is a Character you play afterward protected?

- **Default (what the game does now):** No. Only the Characters on the field when it resolves.
- **Other answer:** Every matching Character that turn, later ones included.

<small>Sources: precedent OP08-038, QA-OP08 Q6. Test: `engine/test/cards/OP06-096.test.ts`</small>

**OP-06.23 OP06-109 Denjiro.** "Cannot be K.O.'d by effects." Does that cover your own effects and costs?

- **Default (what the game does now):** Yes, either player's effects, a cost included. Battle K.O.s are not stopped.
- **Other answer:** Only the opponent's effects.

<small>Sources: precedent OP09-033. Test: `engine/test/cards/OP06-109.test.ts`</small>

**OP-06.24 OP06-043 Aramaki (also OP06-102, -111, -114).** The cost puts a Character (or Stage) on the bottom of its owner's deck. If you send the opponent's card, does their "cannot be removed by your opponent's effects" protect it, and do their "removed by your opponent's effect" cards react?

- **Default (what the game does now):** Yes to both. The cost counts as part of the effect, so a protected card cannot be chosen (with only such cards, the ability is not offered), and their watchers and replacements see it.
- **Other answer:** A cost is not an effect, so protection, watchers and replacements ignore it.
- **Owner (2026-12-21):** A cost is not an effect. The cost ignores the opponent's "cannot be removed by your opponent's effects" (a protected card may be chosen), does not trigger their "removed by your opponent's effect" watchers, and cannot be replaced by "if this would be removed by your opponent's effect". Unqualified "leaves the field" triggers still fire. The ability still needs a legal card to bottom-deck. The same applies to OP04-055 Plague Rounds and to the Life form of OP09-101 Kuzan.

<small>Sources: QA Q19, Q48, Q52, Q53; RL-16; OP09-101's Life version keeps M6b-Q78. Tests: `engine/test/cards/op06-wave/g1-move-cost-either-owner.test.ts`, `OP06-043.test.ts`</small>

**OP-06.25 OP06-026 Koushirou.** "Set up to 1 \<Slash> Character as active. Then, you cannot attack a Leader this turn." If nothing was set active, are you still barred from attacking Leaders?

- **Default (what the game does now):** Yes. The restriction is on you as a player, so Characters played later are covered too.
- **Other answer:** The restriction only applies when a Character was set active.

<small>Sources: QA Q12. Test: `engine/test/cards/OP06-026.test.ts`</small>

### Less likely to matter

**OP-06.26 OP06-024 Ikaros Much.** Q&A Q10 says Hyouzou cannot be played by this [On Play], but today's card text has no such restriction. Can Ikaros play Hyouzou?

- **Default (what the game does now):** No. The game follows the Q&A and excludes cards named Hyouzou.
- **Other answer:** Hyouzou is playable, following the current card text.
- **Owner (2026-12-21):** Hyouzou OP06-034 is {Merfolk} by the official erratum (override), so the name exclusion is removed.

<small>Sources: QA Q10. Test: `engine/test/cards/OP06-024.test.ts`</small>

**OP-06.27 OP06-116 Reject.** "Then, add 1 card from the top of your Life to your hand." Does this follow the K.O. mode, or only the damage mode?

- **Default (what the game does now):** Only the damage mode, inside its 1-Life condition. The K.O. mode adds nothing.
- **Other answer:** The add follows either mode (an earlier reading, since rejected).

<small>Sources: QA-OP06 Q61. Test: `engine/test/cards/OP06-116.test.ts`</small>

**OP-06.28 OP06-119 Sanji.** "Then, place the rest at the bottom of your deck." If the revealed card was played, does anything go to the bottom?

- **Default (what the game does now):** Only a card that was not played goes to the bottom.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP06-119.test.ts`</small>

**OP-06.29 OP06-112 Raizo.** "Rest up to 1 of your opponent's DON!! cards." Which DON!! can be picked, and is the cost paid if none can be?

- **Default (what the game does now):** Only active DON!! in the opponent's cost area. The cost is paid even when none can be rested.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP06-112.test.ts`</small>

**OP-06.30 OP06-047 Charlotte Pudding.** The opponent shuffles their hand into their deck and draws 5. What if their hand is empty?

- **Default (what the game does now):** They still shuffle and draw 5. The hand cards go in unrevealed.
- **Other answer:** None found.

<small>Test: `engine/test/cards/OP06-047.test.ts`</small>

## OP-04 (37 readings)

**OP-04.1 OP04-001 Nefeltari Vivi, OP04-039 Rebecca.** "This Leader cannot attack." If the Leader's effects are negated, can it attack?

- **Default (what the game does now):** Yes. "Cannot attack" is one of the Leader's effects, so a negated Leader may attack.
- **Other answer:** It is a rule that negation does not touch.

<small>Sources: precedent OP07-097. Test: `engine/test/cards/OP04-001.test.ts`</small>

**OP-04.2 OP04-020 Issho.** "[DON!! x1] [Your Turn] Give all … −1 cost. [End of Your Turn] (1): …" Does the end-of-turn ability need a DON!! attached?

- **Default (what the game does now):** No. [DON!! x1] and [Your Turn] cover only the first sentence.
- **Other answer:** [DON!! x1] covers both.

<small>Test: `engine/test/cards/OP04-020.test.ts`</small>

**OP-04.3 OP04-039 Rebecca.** "(1): If you have 6 or less cards in your hand, look at 2…" With 7 or more cards, can you still pay the 1 and get nothing?

- **Default (what the game does now):** Yes. The hand size is checked after the cost.
- **Other answer:** The hand size decides whether it can be activated.

<small>Test: `engine/test/cards/OP04-039.test.ts`</small>

**OP-04.4 OP04-040 Queen.** "You may add 1 card to your Life instead of drawing 1 card." If you pick the Life option and then decline to add, do you draw?

- **Default (what the game does now):** No. With a cost-8 Character you choose the draw or the Life card; picking Life and declining gives neither. Both parts are checked at resolution.
- **Other answer:** You draw when no card is added.

<small>Sources: QA Q30. Test: `engine/test/cards/OP04-040.test.ts`</small>

**OP-04.5 OP04-058 Crocodile.** "Returned to your DON!! deck by your effect." Do your own DON!! −N costs count, and does the opponent returning your DON!! count?

- **Default (what the game does now):** Your own DON!! −N costs count, on the opponent's turn. The opponent's effects returning your DON!! do not.
- **Other answer:** Only an effect's own text, not its cost.

<small>Sources: RL-16. Test: `engine/test/cards/OP04-058.test.ts`</small>

**OP-04.6 OP04-004 Karoo.** "Give up to 1 rested DON!! to each of your {Alabasta} Characters." Does your {Alabasta} Leader get one?

- **Default (what the game does now):** No, Characters only (Karoo included), up to 1 each.
- **Other answer:** The Leader gets one too.

<small>Test: `engine/test/cards/OP04-004.test.ts`</small>

**OP-04.7 OP04-008 Chaka.** "If your Leader is [Nefeltari Vivi], give −3000… Then, K.O. a Character with 0 power or less." With another Leader, does the K.O. happen?

- **Default (what the game does now):** No. The K.O. is inside the Leader condition.
- **Other answer:** The K.O. happens with any Leader.

<small>Test: `engine/test/cards/OP04-008.test.ts`</small>

**OP-04.8 OP04-026 Senor Pink.** "Then, set up to 1 of your DON!! as active at the end of this turn." With another Leader, does that still happen?

- **Default (what the game does now):** No, it is inside the Leader condition. The (1) cost is still paid with another Leader.
- **Other answer:** The DON!! is set active with any Leader.

<small>Sources: QA-OP04 Q23 (Machvise). Test: `engine/test/cards/OP04-026.test.ts`</small>

**OP-04.9 OP04-042 Ipponmatsu.** "Then, trash 1 card from the top of your deck." If no Character got the power, do you still trash?

- **Default (what the game does now):** Yes, it is mandatory either way.
- **Other answer:** Only after a Character got the power.

<small>Sources: QA Q47, Q48 (same "Then, trash"). Test: `engine/test/cards/OP04-042.test.ts`</small>

**OP-04.10 OP04-028 Diamante, OP04-034 Lao.G.** "If you have 2 / 3 or more active DON!! cards." Do DON!! attached to Characters count as active?

- **Default (what the game does now):** No, only active DON!! in the cost area. DON!! set active by another end-of-turn effect do count.
- **Other answer:** Attached DON!! count as active.

<small>Sources: QA Q19, Q25. Tests: `engine/test/cards/OP04-028.test.ts`, `engine/test/cards/OP04-034.test.ts`</small>

**OP-04.11 OP04-035 Spiderweb.** "Then, set up to 1 of your Characters as active." If you gave nobody the +4000, does the set-active still happen?

- **Default (what the game does now):** Yes.
- **Other answer:** Only after a +4000 target was chosen.

<small>Test: `engine/test/cards/OP04-035.test.ts`</small>

**OP-04.12 OP04-038 The Weak Do Not Have the Right to Choose How They Die!!!.** "Rest up to 1… Then, K.O. up to 1 opponent's rested Character." If you rested nothing, can you still K.O. a Character that was already rested?

- **Default (what the game does now):** Yes. The K.O. is offered either way, and any rested Character can be the target.
- **Other answer:** The K.O. only follows a rest.

<small>Test: `engine/test/cards/OP04-038.test.ts`</small>

**OP-04.13 OP04-037 Flapping Thread.** "If your Leader has the {Donquixote Pirates} type, up to 1 gains +2000." With another Leader, can you still play it as a Counter?

- **Default (what the game does now):** Yes, and it does nothing.
- **Other answer:** The Event cannot be used without that Leader type.

<small>Test: `engine/test/cards/OP04-037.test.ts`</small>

**OP-04.14 OP04-043 Ulti.** "Return up to 1 Character to the owner's hand or the bottom of their deck." Do you choose the Character first, or hand-or-deck first?

- **Default (what the game does now):** The Character first, then where it goes. If no Character is chosen, no choice of destination is asked.
- **Other answer:** The destination is chosen before the Character.

<small>Sources: QA Q32 (rules only who chooses). Test: `engine/test/cards/OP04-043.test.ts`</small>

**OP-04.15 OP04-044 Kaido.** "Up to 1 Character with a cost of 8 or less and up to 1 with a cost of 3 or less." Chosen together or one after the other?

- **Default (what the game does now):** Two different Characters chosen in order (the cost-8 one first), then returned together.
- **Other answer:** One simultaneous choice.

<small>Test: `engine/test/cards/OP04-044.test.ts`</small>

**OP-04.16 OP04-059 Iceburg.** "DON!! −1: If your Leader has the {Water Seven} type, this Character gains [Blocker]." With another Leader, can you still return the DON!! for nothing?

- **Default (what the game does now):** Yes. The Leader is checked after the cost.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP04-059.test.ts`</small>

**OP-04.17 OP04-053 Page One.** "When you activate an Event." Does a [Counter] Event on the opponent's turn count?

- **Default (what the game does now):** Yes, any Event of yours used as [Main] or [Counter] on either turn. A [Trigger] does not count.
- **Other answer:** Your own turn only.

<small>Sources: QA Q35. Test: `engine/test/cards/OP04-053.test.ts`</small>

**OP-04.18 OP04-066 Miss.Valentine(Mikita).** "A card with a type including 'Baroque Works'." Does {Former Baroque Works} count?

- **Default (what the game does now):** Yes, any type containing the words.
- **Other answer:** Exact type only.

<small>Test: `engine/test/cards/OP04-066.test.ts`</small>

**OP-04.19 OP04-073 Mr.13 & Ms.Friday.** "Trash this Character and 1 of your Characters with a type including 'Baroque Works'." Can the second card be Mr.13 himself?

- **Default (what the game does now):** No, another Character. Both are trashed as one cost, not K.O.'d.
- **Other answer:** The second card may be Mr.13 himself.

<small>Test: `engine/test/cards/OP04-073.test.ts`</small>

**OP-04.20 OP04-082 Kyros.** "You may rest your Leader or 1 [Corrida Coliseum] instead." Does that save Kyros from a battle K.O.?

- **Default (what the game does now):** Yes, any K.O. cause. No Once Per Turn; the card rested must be active.
- **Other answer:** Only K.O.s by effects.

<small>Test: `engine/test/cards/OP04-082.test.ts`</small>

**OP-04.21 OP04-082 Kyros (also OP04-085, OP04-091).** "If…, do X. Then, trash N cards from the top of your deck." When the condition fails, do you still trash from your deck?

- **Default (what the game does now):** No. The deck trash is inside the condition.
- **Other answer:** The deck trash happens with any Leader.

<small>Sources: QA-OP04 Q23 (Machvise). Tests: `engine/test/cards/OP04-085.test.ts`, `OP04-082.test.ts`, `OP04-091.test.ts`</small>

**OP-04.22 OP04-091 Leo.** "You may rest your Leader: If your Leader has the {Dressrosa} type, K.O.…" With another Leader, can you still rest it for nothing?

- **Default (what the game does now):** Yes, the Leader is rested whatever its type.
- **Other answer:** The cost is offered only with a {Dressrosa} Leader.

<small>Test: `engine/test/cards/OP04-091.test.ts`</small>

**OP-04.23 OP04-098 Toko.** "You may trash 2 {Land of Wano} cards: If you have 1 or less Life, add 1 card to Life." With 2 or more Life, can you still pay?

- **Default (what the game does now):** Yes. Life is checked after the cost, and the add is mandatory when it applies.
- **Other answer:** The cost is offered only at 1 or less Life.

<small>Test: `engine/test/cards/OP04-098.test.ts`</small>

**OP-04.24 OP04-105 Charlotte Amande.** "Trash 1 card with a [Trigger] from your hand." Does a card that gained a [Trigger] from an effect count?

- **Default (what the game does now):** No, only printed [Trigger]s.
- **Other answer:** Cards that gained a [Trigger] count too.

<small>Test: `engine/test/cards/OP04-105.test.ts`</small>

**OP-04.25 OP04-116 Diable Jambe Joue Shot.** "Then, if you and your opponent have 4 or less Life in total, K.O.…" If you skipped the boost, can you still K.O.?

- **Default (what the game does now):** Yes. The K.O. condition is separate from the boost.
- **Other answer:** The K.O. needs the boost to have been given.

<small>Test: `engine/test/cards/OP04-116.test.ts`</small>

**OP-04.26 OP04-047 Ice Oni.** "At the end of a battle in which this Character battles an opponent's Character with a cost of 5 or less." Is the cost checked at the attack or at the end of the battle?

- **Default (what the game does now):** At the end of the battle. Ice Oni may be the attacker or the target (or the blocker); nothing happens if that Character has left the field.
- **Other answer:** The cost is checked at the attack.

<small>Test: `engine/test/cards/OP04-047.test.ts`</small>

**OP-04.27 OP04-069 Mr.2.Bon.Kurei(Bentham).** "The same as the power of your opponent's attacking Leader or Character during this turn." If the attacker's power changes during the battle, does Bentham's change with it?

- **Default (what the game does now):** No. It copies the attacker's power when the effect resolves and keeps it for the turn. If the attacker is gone, nothing changes.
- **Other answer:** It tracks the attacker's power through the battle.

<small>Test: `engine/test/cards/OP04-069.test.ts`</small>

**OP-04.28 OP04-079 Orlumbus.** "K.O. 1 of your {Dressrosa} Characters." Can Orlumbus pick himself?

- **Default (what the game does now):** Yes (he is {Dressrosa}, and the K.O. is mandatory).
- **Other answer:** Another Character only.

<small>Sources: QA Q46. Test: `engine/test/cards/OP04-079.test.ts`</small>

### Less likely to matter

**OP-04.29 OP04-009 Super Spot-Billed Duck Troops.** "Return this Character to the owner's hand at the end of this turn." What if it already left and came back?

- **Default (what the game does now):** It returns only if that same Character is still on the field.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP04-009.test.ts`</small>

**OP-04.30 OP04-011 Nami.** "A Character card with 6000 power or more." Is that printed power?

- **Default (what the game does now):** Yes, the revealed card's printed power; the card goes to the bottom whatever it is.
- **Other answer:** None offered.
- **Owner (2026-12-21):** Printed power, as before; but a card that does not qualify stays on top (QA-EB01 Q12, CR 4-10-2): only a Character with 6000 power or more goes to the bottom.

<small>Test: `engine/test/cards/OP04-011.test.ts`</small>

**OP-04.31 OP04-024 Sugar.** "If your Leader has the {Donquixote Pirates} type, rest up to 1… Then, rest this Character." With another Leader, is Once Per Turn spent?

- **Default (what the game does now):** Yes, it triggers and does nothing. Sugar rests even when no Character was chosen. This one was already decided, not just read.
- **Other answer:** The Leader type decides whether it triggers, and Once Per Turn is kept.

<small>Sources: DECISIONS 2026-11-24 ("A colon-less 'If' is an effect condition, everywhere"). Test: `engine/test/cards/OP04-024.test.ts`</small>

**OP-04.32 OP04-119 Donquixote Rosinante.** "Your active Characters with a base cost of 5 cannot be K.O.'d by effects." Does a K.O. paid as a cost count, and is Rosinante protected?

- **Default (what the game does now):** It is checked continuously on the opponent's turn while Rosinante is rested. A K.O. paid as a cost counts as an effect. Rosinante (cost 8) is not protected.
- **Other answer:** None offered.

<small>Sources: RL-16. Test: `engine/test/cards/OP04-119.test.ts`</small>

**OP-04.33 OP04-065 Miss.Goldenweek(Marianne).** "Cannot attack until the start of your next turn." When does it end?

- **Default (what the game does now):** It lasts through the opponent's next turn and ends as your turn starts.
- **Other answer:** It ends at the opponent's End Phase. The two play the same.

<small>Test: `engine/test/cards/OP04-065.test.ts`</small>

**OP-04.34 OP04-071 Mr.4(Babe).** "Gains [Blocker] and +1000 during this battle." Can he block the attack that set it off?

- **Default (what the game does now):** Yes; both last to the end of the battle.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP04-071.test.ts`</small>

**OP-04.35 OP04-093 Gum-Gum King Kong Gun.** "That card gains [Double Attack]." Which card?

- **Default (what the game does now):** Only the Character chosen for the +6000; with none chosen, nobody gets it.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP04-093.test.ts`</small>

**OP-04.36 OP04-048 Sasaki.** "Draw cards equal to the number you returned to your deck." What if your hand is empty?

- **Default (what the game does now):** The deck is still shuffled, and you draw 0.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP04-048.test.ts`</small>

**OP-04.37 OP04-086 Chinjao.** "When this Character battles and K.O.'s your opponent's Character." Does it count when Chinjao is attacked?

- **Default (what the game does now):** No, only a battle K.O. with Chinjao attacking. [DON!! x1] is checked when the K.O. happens.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP04-086.test.ts`</small>

## P (promos) (48 readings)

**P.1 P-047 Monkey.D.Luffy.** "[When Attacking] Draw 1 card if you have 3 or less cards in your hand." Is the hand counted when the effect resolves or when you declare the attack?

- **Default (what the game does now):** When the effect resolves.
- **Other answer:** When the attack is declared.

<small>Test: `engine/test/cards/P-047.test.ts`</small>

**P.2 P-075 Monkey.D.Luffy.** "If you have a Character with a cost of 8 or more, draw 1 and trash 1." Does Luffy himself count?

- **Default (what the game does now):** Yes, if his current cost is 8 or more. The draw and the trash are both inside the condition.
- **Other answer:** Other Characters only.

<small>Test: `engine/test/cards/P-075.test.ts`</small>

**P.3 P-043 Monkey.D.Luffy, P-056 Roronoa Zoro.** "Return up to 1 Character with a cost of N or less to the owner's hand." Can you return your own Character?

- **Default (what the game does now):** Yes, either player's Character.
- **Other answer:** The opponent's only.

<small>Sources: precedent OP14-058. Tests: `engine/test/cards/P-043.test.ts`, `engine/test/cards/P-056.test.ts`</small>

**P.4 P-052 Dracule Mihawk, P-054 Monkey.D.Garp.** "Cannot be K.O.'d in battle by \<Slash> (\<Strike>) cards." Does a Leader count, and does a gained attribute count?

- **Default (what the game does now):** The card it battles, Leader or Character, with its attribute at the moment of the K.O. (gained ones count). [DON!! x1] is checked at that moment.
- **Other answer:** Printed attributes only.

<small>Tests: `engine/test/cards/P-052.test.ts`, `engine/test/cards/P-054.test.ts`</small>

**P.5 P-055 Monkey.D.Luffy.** "Your opponent places 1 of their Characters at the bottom of the owner's deck." Must they pick one that can actually be moved?

- **Default (what the game does now):** It is mandatory once the cost is paid, and they choose among their Characters.
- **Other answer:** They must pick one that can move.

<small>Test: `engine/test/cards/P-055.test.ts`</small>

**P.6 P-057 Fleeting Lullaby.** "Will not become active in your opponent's next Refresh Phase." If one of those cards is set active and then rested again before that Refresh Phase, does the lock still apply?

- **Default (what the game does now):** Yes, the mark stays. The cards must be rested and cost 4 or less when it resolves.
- **Other answer:** The mark ends when the card becomes active.

<small>Sources: QA Q27 (rules only on one left active). Test: `engine/test/cards/P-057.test.ts`</small>

**P.7 P-058 Where the Wind Blows.** "If your Leader is [Uta], set all … at the end of this turn." Is the Leader checked now or again at the end of the turn?

- **Default (what the game does now):** Only when the Event resolves. The [Trigger] has no Leader condition.
- **Other answer:** It is checked again at the end of the turn.

<small>Test: `engine/test/cards/P-058.test.ts`</small>

**P.8 P-059 The World's Continuation.** "Return any number of Characters… +2000 for every returned Character." If a returned card does not reach the hand (for example it is protected), does it still count?

- **Default (what the game does now):** Yes, it counts the Characters chosen. The bonus cannot go to a chosen Character, and returning the attacked Character ends that battle.
- **Other answer:** Only cards that reached the hand count.
- **Owner (2026-12-21):** count only the Characters actually returned; the bonus then goes to a card still on the field.

<small>Test: `engine/test/cards/P-059.test.ts`</small>

**P.9 P-060 Tot Musica.** "Rest up to 2 of your opponent's DON!! cards." Can you pick DON!! attached to their cards?

- **Default (what the game does now):** No, only active DON!! in their cost area.
- **Other answer:** Attached DON!! may be picked.

<small>Test: `engine/test/cards/P-060.test.ts`</small>

**P.10 P-067 Eustass"Captain"Kid.** "Cannot attack any card other than the Character [Eustass"Captain"Kid]." Does another Kid of yours count, and does it apply on both turns?

- **Default (what the game does now):** Any of your Characters with that name, this one included; your Leader cannot be attacked while it holds; checked on both turns.
- **Other answer:** Only this card.

<small>Sources: precedent OP01-051. Test: `engine/test/cards/P-067.test.ts`</small>

**P.11 P-010 Kaido.** "Add 1 DON!! card from your DON!! deck and set it as active." Can you decline?

- **Default (what the game does now):** No, exactly 1 with no prompt; nothing if the DON!! deck is empty.
- **Other answer:** "Up to 1," with a prompt.

<small>Test: `engine/test/cards/P-010.test.ts`</small>

**P.12 P-008 Yamato.** "Rest 1 of your opponent's Characters with a cost of 2 or less." If there is a target, can you choose to rest none?

- **Default (what the game does now):** No. With a target available, one must be rested.
- **Other answer:** Treat it as "up to 1," so you may rest none.

<small>Sources: QA-PROMO Q6. Test: `engine/test/cards/P-008.test.ts`</small>

**P.13 P-009 Trafalgar Law.** "Your opponent adds 1 card from their Life area to their hand." Which Life card?

- **Default (what the game does now):** The top one. It is not damage (no [Trigger]) and is mandatory when the condition holds.
- **Other answer:** The opponent picks which Life card.

<small>Sources: QA-PROMO Q8. Test: `engine/test/cards/P-009.test.ts`</small>

**P.14 P-025 Smoker.** "Cannot be K.O.'d in battle by Characters without the \<Special> attribute." Can a Leader without \<Special> K.O. him?

- **Default (what the game does now):** Yes. Only Characters are named, so a Leader of any attribute can. A gained \<Special> counts.
- **Other answer:** Any card without \<Special>, Leaders included.

<small>Test: `engine/test/cards/P-025.test.ts`</small>

**P.15 P-037 Monkey.D.Luffy.** "If you have 2 or more rested Characters." Does the attacking Character, rested by attacking, count?

- **Default (what the game does now):** Yes, checked when [When Attacking] resolves.
- **Other answer:** The attacker does not count.

<small>Sources: precedent OP07-034. Test: `engine/test/cards/P-037.test.ts`</small>

**P.16 P-024 I'm Gonna Be King of the Pirates!!.** "+1000 power for each of your Characters." Is that counted once, or updated as Characters come and go?

- **Default (what the game does now):** Counted once when it resolves, fixed for the turn.
- **Other answer:** Recounted live during the turn.

<small>Test: `engine/test/cards/P-024.test.ts`</small>

**P.17 P-039 Bellamy.** "[DON!! x2] If you have 0 Life cards, this Character gains +2000." Does that apply on the opponent's turn?

- **Default (what the game does now):** Yes, on both turns.
- **Other answer:** Your turn only.

<small>Test: `engine/test/cards/P-039.test.ts`</small>

**P.18 P-086 Trafalgar Law.** We have no English print of this card; the game uses the text from Limitless (patched to "1 of your Characters"). Does the English card say the same thing?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-086.test.ts`</small>

**P.19 P-114 Roronoa Zoro.** No English print read; the game uses Limitless and the official Japanese list. Does the English card say the same thing?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-114.test.ts`</small>

**P.20 P-136 Usopp.** No English print read; the game uses the official Japanese list (the usual data source had no cost and the wrong type). Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-136.test.ts`</small>

**P.21 P-138 Tony Tony.Chopper.** No English print read; the game uses the official Japanese list. Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-138.test.ts`</small>

**P.22 P-139 Nami.** No English print read; the game uses the official Japanese list. Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-139.test.ts`</small>

**P.23 P-140 Monkey.D.Luffy.** No English print read; the game uses the official Japanese list ([Blocker] added). Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-140.test.ts`</small>

**P.24 P-142 Merry Go.** No English print read; the game uses the official Japanese list, with the English rebuilt on the pattern of OP09-012 (the usual source was garbled). Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-142.test.ts`</small>

**P.25 P-147 Miss.Valentine(Mikita).** No English print read; the game uses the official Japanese list. Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-147.test.ts`</small>

**P.26 P-148 Mr.3(Galdino).** No English print read; the game uses the official Japanese list ([Blocker] added). Does the English card match?

- **Default (what the game does now):** Scripted on that text, marked unverified.
- **Other answer:** The English print reads differently: supply the text or decide.

<small>Sources: DECISIONS 2026-12-21; ADR 0007 exception. Test: `engine/test/cards/P-148.test.ts`</small>

**P.27 P-077 Ulti.** "When 2 or more DON!! cards on your field are returned to your DON!! deck…" The card has no [Your Turn]. Does it trigger on the opponent's turn?

- **Default (what the game does now):** Yes, on either turn and from any cause, once per instruction that returns 2 or more. The Stage part happens even if no DON!! was added.
- **Other answer:** Only on your turn, as EB02-035 and OP09-061 print.

<small>Test: `engine/test/cards/P-077.test.ts`</small>

**P.28 P-081 Dracule Mihawk.** "You may return this Character to your hand: If you have 3 or more blue {Cross Guild} Characters…" Does Mihawk count himself after returning?

- **Default (what the game does now):** No. The count is taken after the cost, so this Mihawk is gone.
- **Other answer:** Counted before the cost, Mihawk included.

<small>Test: `engine/test/cards/P-081.test.ts`</small>

**P.29 P-084 Buggy.** "If your Leader is [Buggy], all Characters with a cost of 3 or 4 cannot attack." Does that include your own Characters?

- **Default (what the game does now):** Yes, both players' Characters, at their current cost, checked continuously.
- **Other answer:** The opponent's Characters only.

<small>Test: `engine/test/cards/P-084.test.ts`</small>

**P.30 P-097 Shanks.** "Your opponent cannot activate [Blocker] during this turn." Can a [Blocker] they play later this turn block?

- **Default (what the game does now):** No. It is a limit on the player, so later [Blocker]s are covered too.
- **Other answer:** Only the Characters on the field when it resolves.

<small>Test: `engine/test/cards/P-097.test.ts`</small>

**P.31 P-100 Marshall.D.Teach.** "Negate the effects of your opponent's Leader and all of their Characters during this turn." Does a Character played afterward keep its effects?

- **Default (what the game does now):** Yes. Only the Leader and the Characters on the field when it resolves are negated.
- **Other answer:** Every Character of theirs this turn, later ones included.

<small>Test: `engine/test/cards/P-100.test.ts`</small>

**P.32 P-111 Nico Robin.** "You may rest 1 of your DON!! cards instead." Can you rest a DON!! attached to a card?

- **Default (what the game does now):** No, an active cost-area DON!!. It covers any removal by the opponent's effect (K.O., return, deck, trash), Robin included; Once Per Turn is spent when used.
- **Other answer:** An attached DON!! may be rested.

<small>Test: `engine/test/cards/P-111.test.ts`</small>

**P.33 P-112 Nami.** "If your Leader is [Nami], give… Then, play up to 1 Character with a cost of 2 or less." With another Leader, can you still play the Character?

- **Default (what the game does now):** No. The Leader condition covers both sentences.
- **Other answer:** The play happens with any Leader.

<small>Sources: precedent P-075. Test: `engine/test/cards/P-112.test.ts`</small>

**P.34 P-091 Shirahoshi.** "Up to 1 of your {Neptunian} Characters can attack Characters on the turn in which it is played." Must you pick a Character played this turn?

- **Default (what the game does now):** No. Any {Neptunian} you pick gets it for this turn.
- **Other answer:** Only a Character played this turn may be picked.

<small>Test: `engine/test/cards/P-091.test.ts`</small>

**P.35 P-147 Miss.Valentine(Mikita).** "If there is a Character with a cost of 0 or with a cost of 8 or more." Whose Characters count?

- **Default (what the game does now):** Any Character of either player, this one included.
- **Other answer:** Your own Characters only.

<small>Test: `engine/test/cards/P-147.test.ts`</small>

### Less likely to matter

**P.36 P-046 Yamato.** "You may place all cards in your hand at the bottom of your deck. If you do, draw that many." With an empty hand, does it count as done?

- **Default (what the game does now):** It is all or nothing; you order the cards, hidden from the opponent. With an empty hand you draw 0.
- **Other answer:** With an empty hand the choice still counts as done. It plays the same.

<small>Test: `engine/test/cards/P-046.test.ts`</small>

**P.37 P-051 Shanks.** "Trash any number of cards… +1000 for every card trashed." How is it counted?

- **Default (what the game does now):** Choosing none is +0; the bonus counts the cards actually trashed.
- **Other answer:** None offered.

<small>Sources: precedent OP15-002. Test: `engine/test/cards/P-051.test.ts`</small>

**P.38 P-065 Tony Tony.Chopper.** "If your opponent has a cost-0 Character… +2000 until the start of your next turn." If the cost-0 Character leaves, does the +2000 go away?

- **Default (what the game does now):** No. It is checked once when it resolves.
- **Other answer:** None offered.

<small>Sources: QA-EB01 Q17 (same wording on another card). Test: `engine/test/cards/P-065.test.ts`</small>

**P.39 P-076 Sakazuki.** "You may trash 1 {Navy} card: give up to 1 Character −1 cost this turn." What counts as {Navy}, and how low can cost go?

- **Default (what the game does now):** Only a card with the exact type {Navy}. The −1 lasts the turn; a cost below 0 reads as 0.
- **Other answer:** None offered.

<small>Sources: CR 2-4-3. Test: `engine/test/cards/P-076.test.ts`</small>

**P.40 P-048 Arlong.** The Q&A answer is worded for an [On Play] trash, but the card prints a [When Attacking] that puts a hand card on the bottom of the deck. Who picks the card?

- **Default (what the game does now):** The opponent picks from their own hand, as the Q&A says. It is mandatory when they have a card; "4 or more Life" is your Life, checked when the effect resolves.
- **Other answer:** None offered.

<small>Sources: QA-PROMO Q24. Test: `engine/test/cards/P-048.test.ts`</small>

**P.41 P-073 Sabo.** "You may add 1 card from the top or bottom of your Life to your hand." What happens with ST13-003's face-up Life rule?

- **Default (what the game does now):** Payable with 1 or more Life. A face-up card under ST13-003 goes to the deck bottom and the cost is not paid. Once Per Turn is spent on activation.
- **Other answer:** None offered.

<small>Sources: QA-ST13 Q4. Test: `engine/test/cards/P-073.test.ts`</small>

**P.42 P-038 Trafalgar Law.** "You may rest your 1 Leader." With a rested Leader, are you asked?

- **Default (what the game does now):** No; the cost needs an active Leader.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/P-038.test.ts`</small>

**P.43 P-038 Trafalgar Law.** Our data lists Law as {Heart Pirates} and {Dressrosa}; Limitless shows only {Heart Pirates}. Keep both types?

- **Default (what the game does now):** Both types are kept. No card checks {Dressrosa} against him today.
- **Other answer:** {Heart Pirates} only.
- **Owner (2026-12-21):** {Dressrosa} is printed on the English card; the types are pinned by override. Many cards read {Dressrosa}; none plays differently.

<small>Test: `engine/test/cards/P-038.test.ts`</small>

**P.44 P-086 Trafalgar Law.** "You may place 1 Character with 3000 power or more at the bottom of your deck." Whose Character?

- **Default (what the game does now):** One of your own (Limitless prints "1 of your Characters"), at current power, after DON!! −3 is paid.
- **Other answer:** None sensible.

<small>Test: `engine/test/cards/P-086.test.ts`</small>

**P.45 P-090 Charlotte Smoothie.** "A cost equal to or less than the number of DON!! cards on your opponent's field other than [Charlotte Smoothie]." What does the count include?

- **Default (what the game does now):** The opponent's whole field (cost area and attached), counted when you choose; the "other than" excludes the card played.
- **Other answer:** None sensible.

<small>Test: `engine/test/cards/P-090.test.ts`</small>

**P.46 P-142 Merry Go.** "If your {Straw Hat Crew} Character with 8000 base power or less would be K.O.'d, you may trash this Stage instead." Battle too?

- **Default (what the game does now):** Any cause (battle and effects), using printed base power. The text was rebuilt from the Japanese list.
- **Other answer:** None until the English print is read.

<small>Test: `engine/test/cards/P-142.test.ts`</small>

**P.47 P-117 Nami.** This Leader works like OP03-040 Nami (East Blue only deck, deck-out win, mill on damage). Does a card with {East Blue} among other types pass the deck rule?

- **Default (what the game does now):** Yes, read from printed types.
- **Other answer:** None offered.

<small>Sources: precedent OP03-040. Test: `engine/test/cards/P-117.test.ts`</small>

**P.48 P-147 Miss.Valentine(Mikita), P-148 Mr.3(Galdino).** Which names do these promos use?

- **Default (what the game does now):** "Miss.Valentine(Mikita)" and "Mr.3(Galdino)," as on the Japanese list and every other printing.
- **Other answer:** The short names the usual data source gives.

<small>Test: `engine/test/cards/P-147.test.ts`</small>

## ST-10 (5 readings)

**ST-10.1 ST10-003 Eustass"Captain"Kid.** "[Your Turn] If you have 4 or more Life cards, give this Leader −1000." If you drop to 3 Life during your turn, does the −1000 go away?

- **Default (what the game does now):** Yes, it is checked continuously.
- **Other answer:** It is checked once at the start of the turn.

<small>Test: `engine/test/cards/ST10-003.test.ts`</small>

**ST-10.2 ST10-006 Monkey.D.Luffy.** "When your opponent activates a [Blocker]." The blocker also has an [On Block]. Which resolves first?

- **Default (what the game does now):** Luffy's (the turn player's) first, so the blocker may be K.O.'d before its [On Block].
- **Other answer:** The [On Block] first.

<small>Test: `engine/test/cards/ST10-006.test.ts`</small>

**ST-10.3 ST10-007 Killer, ST10-011 Heat, ST10-014 Wire.** "When a DON!! card on your field is returned to your DON!! deck." If you return 3 DON!! at once, does it trigger once or three times?

- **Default (what the game does now):** Once per return instruction. Your own DON!! −N costs count, and so do the opponent's effects. Wire has no [Your Turn].
- **Other answer:** Once per DON!! card.

<small>Tests: `engine/test/cards/ST10-007.test.ts`, `ST10-011.test.ts`, `ST10-014.test.ts`</small>

**ST-10.4 ST10-008 Shachi & Penguin, ST10-012 Bepo.** "DON!! cards on your field." Do attached DON!! count?

- **Default (what the game does now):** Yes, cost area plus attached DON!!.
- **Other answer:** The cost area only.

<small>Tests: `engine/test/cards/ST10-008.test.ts`, `ST10-012.test.ts`</small>

### Less likely to matter

**ST-10.5 ST10-002 Monkey.D.Luffy.** "If you have 0 DON!! cards on your field or 8 or more…" With 1 to 7 DON!!, is the ability offered?

- **Default (what the game does now):** No. The engine does not offer an ability that would do nothing.
- **Other answer:** Treat it as an activation condition. The result is the same.

<small>Sources: DECISIONS 2026-11-24. Test: `engine/test/cards/ST10-002.test.ts`</small>

## ST-01 (1 reading)

**ST-01.1 ST01-002 Usopp.** "Cannot activate a [Blocker] Character that has 5000 or more power during this battle." If a blocker's power is raised to 5000 after Usopp's effect, can it still block?

- **Default (what the game does now):** Yes. Power is checked when [When Attacking] resolves, so a blocker pumped later stays free.
- **Other answer:** Power is checked at the block.
- **Owner (2026-12-21):** the lock is judged live at the block, by the Character's power then; a block already made stands.

<small>Sources: precedent OP01-120, M6b-Q12. Test: `engine/test/cards/ST01-002.test.ts`</small>

## EB-03 (1 reading)

### Less likely to matter

**EB-03.1 EB03-034 Charlotte Linlin.** "Draw 1 card and place 1 card from your hand at the top of your deck." Can you put back the card you just drew, and can you skip it?

- **Default (what the game does now):** It is mandatory, exactly 1, and the card just drawn is allowed; with an empty hand nothing is placed. "Add up to 1 DON!!" adds as many as the DON!! deck has, up to 1.
- **Other answer:** None offered.

<small>Sources: precedent ST17-001. Test: `engine/test/cards/EB03-034.test.ts`</small>

## EB-01 (19 readings)

**EB-01.1 EB01-001 Kouzuki Oden.** "{Land of Wano} Character cards without a Counter have a +1000 Counter." If a card got a Counter from another effect, does it still get +1000?

- **Default (what the game does now):** Yes. Only cards with no printed Counter get it; a card with a printed Counter keeps its own (the higher one applies).
- **Other answer:** A card with a Counter from another effect is left out.

<small>Sources: CR 2-10-4. Test: `engine/test/cards/EB01-001.test.ts`</small>

**EB-01.2 EB01-002 Izo.** "You may trash 1 card: If your Leader has the {Land of Wano} or {Whitebeard Pirates} type, give −2000." With another Leader, can you still trash for nothing?

- **Default (what the game does now):** Yes. The Leader is checked after the cost.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/EB01-002.test.ts`</small>

**EB-01.3 EB01-008 LittleOars Jr..** "If this Character would be K.O.'d by an effect." Does that cover your own effects and costs?

- **Default (what the game does now):** Yes, either player's effect, a cost included, but not a battle K.O. You choose the Event or Stage.
- **Other answer:** Only the opponent's effects.

<small>Test: `engine/test/cards/EB01-008.test.ts`</small>

**EB-01.4 EB01-014 Sanji.** "+1000 for every 3 of your rested DON!! cards." Do attached DON!! count as rested?

- **Default (what the game does now):** No, only rested DON!! in the cost area.
- **Other answer:** Attached DON!! count as rested.

<small>Test: `engine/test/cards/EB01-014.test.ts`</small>

**EB-01.5 EB01-029 Sorry. I'm a Goner..** "If the revealed card has a cost of 4 or more, return up to 1… Then, place the revealed card at the bottom." If you returned nothing, does the revealed card still go to the bottom?

- **Default (what the game does now):** Yes, with cost 4 or more it goes to the bottom either way. With 3 or less it stays on top.
- **Other answer:** It goes to the bottom only when a Character was returned.

<small>Sources: QA Q12. Test: `engine/test/cards/EB01-029.test.ts`</small>

**EB-01.6 EB01-013 Kouzuki Hiyori.** "Play up to 1 … from your hand. Then, draw 1 card." Do you draw if you played nothing?

- **Default (what the game does now):** Yes.
- **Other answer:** Only after a successful play.

<small>Test: `engine/test/cards/EB01-013.test.ts`</small>

**EB-01.7 EB01-042 Scarlet.** "Then, give up to 1 opponent's Character −2 cost." If no Character was played, is the −2 still given?

- **Default (what the game does now):** Yes.
- **Other answer:** Only when a Character was played.

<small>Test: `engine/test/cards/EB01-042.test.ts`</small>

**EB-01.8 EB01-046 Brook.** "−1 cost… Then, K.O. a Character with a cost of 0." Is cost read after the −1, and can the K.O. take a different cost-0 Character?

- **Default (what the game does now):** Yes to both.
- **Other answer:** The K.O. reads the cost before the −1.

<small>Test: `engine/test/cards/EB01-046.test.ts`</small>

**EB-01.9 EB01-050 ...I Want to Live!!.** "If you have 30 or more cards in your trash." Does the Event itself count?

- **Default (what the game does now):** Yes, it is in the trash when it resolves, so 29 beforehand is enough.
- **Other answer:** Count before the Event is played.

<small>Sources: CR 8-4-2. Test: `engine/test/cards/EB01-050.test.ts`</small>

**EB-01.10 EB01-060 Did Someone Say...Kami?.** "Then, trash Life cards until you have 1." If no Enel was played, does that still happen?

- **Default (what the game does now):** Yes. With 1 or 0 Life, nothing happens.
- **Other answer:** Only after a Character was played.

<small>Sources: QA Q24. Test: `engine/test/cards/EB01-060.test.ts`</small>

**EB-01.11 EB01-020 Chambres.** "Play a Character … a different color than the returned Character." Return a red/green card: can you play red/blue?

- **Default (what the game does now):** No. It must share no color with the returned card. The return is mandatory with a {Supernovas} Leader.
- **Other answer:** Any card whose set of colors is not identical.
- **Owner (2026-12-21):** "different color" compares the whole color set: only the exact same set is barred.

<small>Test: `engine/test/cards/EB01-020.test.ts`</small>

**EB-01.12 EB01-038 Oh Come My Way.** "Change the attack target to the selected Character." If a blocker was already declared, does the target still change?

- **Default (what the game does now):** No, the block stands. The Character may be chosen in any state.
- **Other answer:** The block is undone and the selected Character becomes the target.
- **Owner (2026-12-21):** after a block the target still changes; the blocker stays rested, the new target cannot block, and the chosen Character may be active or rested.

<small>Sources: QA Q13. Test: `engine/test/cards/EB01-038.test.ts`</small>

**EB-01.13 EB01-047 Laboon.** "[Once Per Turn] When a Character is K.O.'d." Does the opponent's Character count?

- **Default (what the game does now):** Yes, either player's, either turn, battle or effect. Several at once give one use. If Laboon is K.O.'d too, the copy now in the trash resolves once; a Laboon that comes back is a new card with a fresh use.
- **Other answer:** Your Characters only.

<small>Test: `engine/test/cards/EB01-047.test.ts`</small>

**EB-01.14 EB01-052 Viola.** "Choose one: look at all of your opponent's Life / turn all of your Life face-down." Can you pick an option that changes nothing?

- **Default (what the game does now):** Yes, either option may be picked. The opponent loses track of where their known face-down cards are.
- **Other answer:** Only an option that changes the game.

<small>Test: `engine/test/cards/EB01-052.test.ts`</small>

### Less likely to matter

**EB-01.15 EB01-027 Mr.1(Daz.Bonez).** "+1000 for every 2 Events in your trash." How is it counted?

- **Default (what the game does now):** Event cards in the trash, counted continuously, only with a Baroque Works Leader.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/EB01-027.test.ts`</small>

**EB-01.16 EB01-028 Gum-Gum Champion Rifle.** "Then, your opponent returns 1 of their active Characters." Is it mandatory, and does it need the +2000?

- **Default (what the game does now):** Mandatory when they have an active Character, and it happens even if the +2000 was declined.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/EB01-028.test.ts`</small>

**EB-01.17 EB01-004 Koza.** "You may give your active Leader −5000 this turn:" Is the cost paid if no target is chosen?

- **Default (what the game does now):** Yes. It needs an active Leader and is paid even when no target is then chosen.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/EB01-004.test.ts`</small>

**EB-01.18 EB01-030 Loguetown.** "Place this card and 1 card from your hand at the bottom of your deck in any order." Do you choose the order?

- **Default (what the game does now):** No. They go in the order written, this Stage first.
- **Other answer:** You choose which goes last.
- **Owner (2026-12-21):** the player chooses the order.

<small>Sources: M6b-Q73. Test: `engine/test/cards/EB01-030.test.ts`</small>

**EB-01.19 EB01-057 Shirahoshi.** "K.O.'d by your opponent's effect." Does a battle K.O. count?

- **Default (what the game does now):** No. Battle K.O.s and your own effects do not count.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/EB01-057.test.ts`</small>

## ST-14 (3 readings)

**ST-14.1 ST14-001 Monkey.D.Luffy.** "[DON!! x1] All your Characters gain +1 cost. If you have a Character with cost 8 or more, this Leader gains +1000." Does the +1000 also need the DON!!?

- **Default (what the game does now):** Yes, [DON!! x1] covers both sentences.
- **Other answer:** Only the first sentence.

<small>Test: `ST14-001.test.ts`</small>

**ST-14.2 ST14-008 Haredas.** "Then, if you have a Character with a cost of 8 or more, draw 1 and trash 1." Is the cost checked after Haredas's +2?

- **Default (what the game does now):** Yes, after the +2 is given.
- **Other answer:** Before the +2.

<small>Test: `ST14-008.test.ts`</small>

### Less likely to matter

**ST-14.3 ST14-004 Jinbe (also ST14-008, -011, -016).** "Gains +N cost until the end of your opponent's next turn." How long does it last, and does it stack?

- **Default (what the game does now):** Given on your turn, it lasts through the opponent's next turn and stacks.
- **Other answer:** None offered.

<small>Tests: `ST14-004.test.ts`, `ST14-016.test.ts`</small>

## PRB-02 (1 reading)

**PRB-02.1 PRB02-017 Boa Hancock.** "Your opponent's rested Leader or up to 1 of their Characters other than [Monkey.D.Luffy] cannot attack." Is the rested Leader always hit, or is it one pick among Leader and Characters?

- **Default (what the game does now):** One pick of up to 1 card among their rested Leader and their non-Luffy Characters, so you may also pick none. An active Leader cannot be picked.
- **Other answer:** The rested Leader is always affected, or else a Character is chosen.

<small>Test: `engine/test/cards/PRB02-017.test.ts`</small>

## ST-12 (3 readings)

**ST-12.1 ST12-016 Lion Strike.** "Rest up to 1 opponent's Leader or Character with a cost of 4 or less." Can the Leader (which has no cost) be picked?

- **Default (what the game does now):** Yes, the Leader is always eligible.
- **Other answer:** The Leader is never eligible, since it has no cost.

<small>Sources: M6b-Q48. Test: `ST12-016.test.ts`</small>

**ST-12.2 ST12-007 Rika.** "(2): If your opponent has 3 or more Life cards, set up…" With fewer, can you still pay the 2?

- **Default (what the game does now):** Yes. The optional cost is paid before the condition is checked.
- **Other answer:** The condition decides whether you can pay.

<small>Test: `ST12-007.test.ts`</small>

### Less likely to matter

**ST-12.3 ST12-012 Charlotte Pudding.** "[Activate: Main] Return this Character to the owner's hand." Any cost or limit, and what about attached DON!!?

- **Default (what the game does now):** No cost and no Once Per Turn. Attached DON!! go back to the cost area rested.
- **Other answer:** None offered.

<small>Test: `ST12-012.test.ts`</small>

## OP-02 (30 readings)

**OP-02.1 OP02-002 Monkey.D.Garp.** "When this Leader or any of your Characters is given a DON!! card." If an effect moves an attached DON!! from one of your cards to another, does that trigger Garp?

- **Default (what the game does now):** Yes. It triggers once per DON!! from any source: the normal Main Phase attach, an effect's or cost's give, and a DON!! moved between your cards. Your turn only.
- **Other answer:** Moving an already attached DON!! does not count.

<small>Sources: QA Q3. Test: `engine/test/cards/OP02-002.test.ts`</small>

**OP-02.2 OP02-064 Mr.2.Bon.Kurei(Bentham).** "You may trash 1 card: … Then, at the end of this battle, place this Character at the bottom of the deck." If you paid but placed no Character, does Bentham still go to the bottom?

- **Default (what the game does now):** Yes. If you decline the cost, nothing happens at all; if you pay, Bentham goes either way.
- **Other answer:** Bentham goes to the bottom only after a Character was placed.

<small>Test: `engine/test/cards/OP02-064.test.ts`</small>

**OP-02.3 OP02-071 Magellan.** "When a DON!! card on the field is returned to your DON!! deck" (errata wording). Does the opponent returning their own DON!! count?

- **Default (what the game does now):** Yes, either player's DON!! returned to its owner's DON!! deck.
- **Other answer:** Only your own DON!!, following "to your DON!! deck" literally.

<small>Sources: QA-OP02 Q57 (asked of the old text). Test: `engine/test/cards/OP02-071.test.ts`</small>

**OP-02.4 OP02-001 Edward.Newgate.** Newgate's Leader must add a Life card to your hand at the end of your turn. If you used OP02-004 that turn ("you cannot add Life cards using your own effects"), is the Leader's add stopped?

- **Default (what the game does now):** Yes. The Leader's add is one of your effects, so it is stopped.
- **Other answer:** A mandatory Leader effect is not "using your own effects."

<small>Test: `engine/test/cards/OP02-001.test.ts`</small>

**OP-02.5 OP02-004 Edward.Newgate.** "Then, you cannot add Life cards…" If you picked no Leader for the +2000, does the restriction still apply?

- **Default (what the game does now):** Yes.
- **Other answer:** Only after the +2000 was given.

<small>Test: `engine/test/cards/OP02-004.test.ts`</small>

**OP-02.6 OP02-026 Sanji.** "When you play a Character with no base effect from your hand." Does a play from hand by an effect count? Does a Character with only keywords count as "no base effect"?

- **Default (what the game does now):** Any play from hand counts, normal or by an effect. A Character with only keywords has no base effect.
- **Other answer:** Only a normal play counts.
- **Owner (2026-12-21):** a Character whose only text is keywords has a base effect (CR 2-8-5), so it does not count; this changes every "no base effect" card (EB02-022, EB03-003/007/009/039, P-011, OP02-045).

<small>Test: `engine/test/cards/OP02-026.test.ts`</small>

**OP-02.7 OP02-018 Marco.** "You may trash 1 card: If you have 2 or less Life cards, play this Character." With 3 or more Life, can you still pay for nothing?

- **Default (what the game does now):** Yes. Life is checked after the cost.
- **Other answer:** The cost is offered only with 2 or less Life.

<small>Test: `engine/test/cards/OP02-018.test.ts`</small>

**OP-02.8 OP02-093 Smoker.** "If there is a Character with a cost of 0." Does your own cost-0 Character count?

- **Default (what the game does now):** Yes, either player's, checked when the effect resolves.
- **Other answer:** The opponent's only.

<small>Test: `engine/test/cards/OP02-093.test.ts`</small>

**OP-02.9 OP02-072 Zephyr.** "K.O. up to 1…: Then, this Leader gains +1000." If nothing was K.O.'d, does Zephyr still get +1000?

- **Default (what the game does now):** Yes, once the DON!! −4 cost is paid.
- **Other answer:** Only if a Character was K.O.'d.

<small>Test: `engine/test/cards/OP02-072.test.ts`</small>

**OP-02.10 OP02-023 You May Be a Fool...but I Still Love You.** "You cannot add Life cards to your hand using your own effects." Does that stop your Leader's mandatory Life add, and does damage still go to hand?

- **Default (what the game does now):** It stops your own Life-to-hand effects and costs (the Leader's included). Damage still takes Life to the hand.
- **Other answer:** A mandatory Leader effect is not "using your own effects."

<small>Test: `engine/test/cards/OP02-023.test.ts`</small>

**OP-02.11 OP02-024 Moby Dick.** "Your [Edward.Newgate] and all your Characters with a type including 'Whitebeard Pirates'." Does a Newgate Character without that type get +2000?

- **Default (what the game does now):** Yes. A card that qualifies both ways gets +2000 once.
- **Other answer:** Only the Newgate Leader, by name.

<small>Sources: QA Q16, Q17. Test: `engine/test/cards/OP02-024.test.ts`</small>

**OP-02.12 OP02-027 Inuarashi.** "If all of your DON!! cards are rested." With no DON!! at all, is that true?

- **Default (what the game does now):** Yes. It means no active DON!! in the cost area and none attached; with none on the field it holds.
- **Other answer:** It needs at least 1 DON!!.

<small>Test: `engine/test/cards/OP02-027.test.ts`</small>

**OP-02.13 OP02-030 Kouzuki Oden.** "(3): Set this Character as active." Can you pay while Oden is already active?

- **Default (what the game does now):** Yes (nothing is set).
- **Other answer:** Only while he is rested.

<small>Test: `engine/test/cards/OP02-030.test.ts`</small>

**OP-02.14 OP02-056 Donquixote Doflamingo, OP02-057 Bartholomew Kuma.** "Place them at the top or bottom of the deck in any order." Can they be split?

- **Default (what the game does now):** No. You pick top or bottom once; all go there in an order you choose.
- **Other answer:** Each card to its own end.

<small>Sources: QA-OP17 (OP17-050) practice. Tests: `engine/test/cards/OP02-056.test.ts`, `engine/test/cards/OP02-057.test.ts`</small>

**OP-02.15 OP02-061 Morley.** "Cannot activate the [Blocker] of any Character with a cost of 5 or less this battle." If a blocker's cost rises after Morley's effect, can it block?

- **Default (what the game does now):** No change: cost is checked when [When Attacking] resolves.
- **Other answer:** Cost is checked at the block.
- **Owner (2026-12-21):** the lock is judged live at the block, by the Character's cost then; a block already made stands.

<small>Sources: M6b-Q12. Test: `engine/test/cards/OP02-061.test.ts`</small>

**OP-02.16 OP02-074 Saldeath.** "Your [Blugori] gains [Blocker]." All your Blugori, or one?

- **Default (what the game does now):** Every Blugori of yours, while Saldeath is on the field.
- **Other answer:** One chosen Blugori.

<small>Test: `engine/test/cards/OP02-074.test.ts`</small>

**OP-02.17 OP02-085 Magellan.** "[Opponent's Turn] When this Character is K.O.'d." Does a battle K.O. count?

- **Default (what the game does now):** Yes, any cause. The opponent returns as many DON!! as they have, up to 2.
- **Other answer:** Effect K.O.s only.

<small>Test: `engine/test/cards/OP02-085.test.ts`</small>

**OP-02.18 OP02-095 Onigumo.** "If there is a Character with a cost of 0." Does your own (or Onigumo himself) count?

- **Default (what the game does now):** Yes, either player's Character, this one included, checked live.
- **Other answer:** The opponent's Characters only.

<small>Test: `engine/test/cards/OP02-095.test.ts`</small>

**OP-02.19 OP02-094 Isuka.** "When this Character battles and K.O.'s your opponent's Character." Does it count when Isuka is the one attacked?

- **Default (what the game does now):** Yes, any K.O. in a battle Isuka was in. [DON!! x1] is checked at the K.O.
- **Other answer:** Any K.O. by this Character.

<small>Test: `engine/test/cards/OP02-094.test.ts`</small>

**OP-02.20 OP02-101 Strawberry, OP02-102 Smoker, OP02-113 Helmeppo.** "If there is a Character with a cost of 0." Does your own count?

- **Default (what the game does now):** Yes, either player's, checked when the effect resolves.
- **Other answer:** The opponent's Characters only.

<small>Tests: `engine/test/cards/OP02-101.test.ts`, `engine/test/cards/OP02-102.test.ts`, `engine/test/cards/OP02-113.test.ts`</small>

**OP-02.21 OP02-101 Strawberry.** Same [Blocker] lock as Morley: if a blocker's cost rises later in the battle, is it still barred?

- **Default (what the game does now):** Yes. Cost is checked when [When Attacking] resolves.
- **Other answer:** Cost is checked at the block.
- **Owner (2026-12-21):** the lock is judged live at the block, by the Character's cost then; a block already made stands.

<small>Sources: M6b-Q12. Test: `engine/test/cards/OP02-101.test.ts`</small>

**OP-02.22 OP02-114 Borsalino.** "[Opponent's Turn] This Character gains +1000 and cannot be K.O.'d by effects." Is the K.O. protection on your turn too?

- **Default (what the game does now):** No. [Opponent's Turn] covers both parts.
- **Other answer:** The K.O. protection is always on.

<small>Test: `engine/test/cards/OP02-114.test.ts`</small>

**OP-02.23 OP02-118 Yasakani Sacred Jewel.** "The selected Character cannot be K.O.'d during this battle." Does that stop effect K.O.s too?

- **Default (what the game does now):** Yes, battle and effect K.O.s, for this battle only.
- **Other answer:** Battle K.O.s only.

<small>Test: `engine/test/cards/OP02-118.test.ts`</small>

### Less likely to matter

**OP-02.24 OP02-025 Kin'emon.** "A {Land of Wano} Character card with a cost of 3 or more." Printed cost, and does an effect play use it?

- **Default (what the game does now):** Printed cost of the card in hand; a play by an effect neither uses nor spends it.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP02-025.test.ts`</small>

**OP-02.25 OP02-066 Impel Down All Stars.** "Draw up to 2 cards." Can you pick 0 or 1?

- **Default (what the game does now):** Yes, 0, 1 or 2.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP02-066.test.ts`</small>

**OP-02.26 OP02-051 Emporio.Ivankov.** "Draw cards so that you have 3." What if your deck is short?

- **Default (what the game does now):** You draw what is there, and the play still follows.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP02-051.test.ts`</small>

**OP-02.27 OP02-070 New Kama Land.** "If your Leader is [Emporio.Ivankov], draw 1 and trash 1. Then, trash up to 3." With another Leader, does the "trash up to 3" happen?

- **Default (what the game does now):** No, it is inside the Leader condition.
- **Other answer:** The trash happens with any Leader.

<small>Sources: QA Q56 (nothing happens with another Leader). Test: `engine/test/cards/OP02-070.test.ts`</small>

**OP-02.28 OP02-052 Cabaji, OP02-061 Morley.** "[On Play] If you have [Mohji]…" / "[When Attacking] If you have 1 or less cards…" Are these checked when the effect resolves?

- **Default (what the game does now):** Yes; they are part of the effect, not a condition to trigger.
- **Other answer:** Conditions to trigger. Neither has Once Per Turn, so this plays the same.

<small>Sources: DECISIONS 2026-11-24. Tests: `engine/test/cards/OP02-052.test.ts`, `engine/test/cards/OP02-061.test.ts`</small>

**OP-02.29 OP02-120 Uta.** "Your Leader and all your Characters gain +1000 until the start of your next turn." Do Characters played later get it?

- **Default (what the game does now):** No, only the Leader and the Characters on the field when it resolves.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP02-120.test.ts`</small>

**OP-02.30 OP02-045 Three Sword Style Oni Giri.** The [Trigger] targets "your opponent's Leader or Character cards with a cost of 5 or less." Can the Leader be picked?

- **Default (what the game does now):** Yes, the Leader is eligible.
- **Other answer:** None offered.

<small>Sources: M6b-Q48. Test: `engine/test/cards/OP02-045.test.ts`</small>

## OP-03 (37 readings)

**OP-03.1 OP03-001 Portgas.D.Ace.** Ace's Leader acts "when this Leader … is attacked." Does it act before or after you get the chance to block?

- **Default (what the game does now):** At the attack, before the [Blocker] step, as the newer OP-17 Q&A says. "Any number" of cards is your pick, limited by your public hand size.
- **Other answer:** A separate step after blocking, for this card only, as QA-OP03 Q4 says.

<small>Sources: QA-OP03 Q4; QA-OP17 (OP17-040) supersedes it. Test: `engine/test/cards/OP03-001.test.ts`</small>

**OP-03.2 OP03-002 Adio.** "Cannot activate a [Blocker] Character that has 2000 or less power during this battle." If a blocker's power changes after Adio's effect, which power counts?

- **Default (what the game does now):** The power when [When Attacking] resolves.
- **Other answer:** The power when the block is declared.
- **Owner (2026-12-21):** the lock is judged live at the block, by the Character's power then; a block already made stands.

<small>Sources: M6b-Q12. Test: `engine/test/cards/OP03-002.test.ts`</small>

**OP-03.3 OP03-012 Marshall.D.Teach.** "You may trash 1 of your red Characters with 4000 power or more." Can Teach trash himself?

- **Default (what the game does now):** Yes (the card does not say "other"). You still draw; the +1000 has no target.
- **Other answer:** Another Character only.

<small>Test: `engine/test/cards/OP03-012.test.ts`</small>

**OP-03.4 OP03-013 Marco.** "[On K.O.] You may trash 1 Event: You may play this Character from your trash rested." After paying the Event, can you still choose not to play Marco?

- **Default (what the game does now):** Yes, the play is still optional.
- **Other answer:** The play is mandatory once the cost is paid.

<small>Test: `engine/test/cards/OP03-013.test.ts`</small>

**OP-03.5 OP03-058 Iceburg.** "This Leader cannot attack. … You may rest this Leader:" If Iceburg is negated, can it attack? Can you still rest it as a cost?

- **Default (what the game does now):** "Cannot attack" is one of its effects, so a negated Iceburg can attack. Resting it as a cost is still possible.
- **Other answer:** It is a rule that negation does not touch.

<small>Test: `engine/test/cards/OP03-058.test.ts`</small>

**OP-03.6 OP03-076 Rob Lucci.** "You may trash 2 cards: When your opponent's Character is K.O.'d, set this Leader as active." Do you pay when the K.O. happens, or in advance?

- **Default (what the game does now):** When the K.O. happens (any cause), as its cost; once per turn.
- **Other answer:** The 2 cards are paid in advance.

<small>Sources: QA Q32. Test: `engine/test/cards/OP03-076.test.ts`</small>

**OP-03.7 OP03-077 Charlotte Linlin.** "You may trash 1 card: If you have 1 or less Life cards, add up to 1 card…" With 2 or more Life, can you still pay for nothing?

- **Default (what the game does now):** Yes. Life is checked after the cost.
- **Other answer:** Nothing is offered with 2 or more Life.

<small>Test: `engine/test/cards/OP03-077.test.ts`</small>

**OP-03.8 OP03-018 Fire Fist.** K.O. up to 1 with 5000 power or less and up to 1 with 4000 or less. Together or one after the other?

- **Default (what the game does now):** Two different Characters, chosen one after the other, the 5000 one first.
- **Other answer:** One simultaneous choice of both.

<small>Test: `engine/test/cards/OP03-018.test.ts`</small>

**OP-03.9 OP03-027 Sham.** "If you don't have [Buchi], play [Buchi] from your hand." Does the play need the rest to have happened, and is Buchi checked before or after it?

- **Default (what the game does now):** Checked after the rest, and independent of it: no Buchi Character on your field means you can play one.
- **Other answer:** The play depends on the rest, or Buchi is checked before it.

<small>Test: `engine/test/cards/OP03-027.test.ts`</small>

**OP-03.10 OP03-028 Jango.** "Set up to 1 of your {East Blue} Leader or Character cards with a cost of 6 or less as active." Can your {East Blue} Leader be picked?

- **Default (what the game does now):** Yes (a Leader has no cost). Either option may be picked even when it does nothing.
- **Other answer:** The cost limit leaves the Leader out.

<small>Sources: M6b-Q48. Test: `engine/test/cards/OP03-028.test.ts`</small>

**OP-03.11 OP03-020 Striker.** "You may rest this Stage: If your Leader is [Portgas.D.Ace], look at 5…" With another Leader, can you still rest it for nothing?

- **Default (what the game does now):** Yes; the 2 DON!! and the Stage are still rested.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP03-020.test.ts`</small>

**OP-03.12 OP03-039 One, Two, Jango.** "Rest up to 1 with cost 1 or less. Then, up to 1 of your Characters gains +1000." If nothing was rested, does the +1000 still happen?

- **Default (what the game does now):** Yes.
- **Other answer:** The +1000 needs the rest to have happened.

<small>Test: `engine/test/cards/OP03-039.test.ts`</small>

**OP-03.13 OP03-030 Nami.** "Reveal up to 1 green {East Blue} card other than [Nami]." Can that be an Event or Stage?

- **Default (what the game does now):** Yes, any green card with the exact type {East Blue}.
- **Other answer:** Characters only.

<small>Test: `engine/test/cards/OP03-030.test.ts`</small>

**OP-03.14 OP03-049 Patty.** "Return up to 1 Character with a cost of 3 or less to the owner's hand." Can you return your own, even Patty?

- **Default (what the game does now):** Yes, either player's Character, Patty included.
- **Other answer:** The opponent's only.

<small>Test: `engine/test/cards/OP03-049.test.ts`</small>

**OP-03.15 OP03-055 Gum-Gum Giant Gavel.** "You may trash 1 card: … Then, you may trash 2 cards from the top of your deck." If you decline the hand cost, can you still trash from the deck?

- **Default (what the game does now):** No. Declining the cost gives neither the +4000 nor the deck trash.
- **Other answer:** The deck trash is available without the cost.

<small>Test: `engine/test/cards/OP03-055.test.ts`</small>

**OP-03.16 OP03-070 Monkey.D.Luffy.** "DON!! −1, you may trash a cost-5 Character from your hand: gains [Rush]." Can you return the DON!! without trashing the card?

- **Default (what the game does now):** No. Both are one optional cost, paid together; declining pays neither.
- **Other answer:** DON!! −1 is a separate step before the optional trash.

<small>Test: `engine/test/cards/OP03-070.test.ts`</small>

**OP-03.17 OP03-073 Hull Dismantler Slash.** "DON!! −1: If your Leader has the {Water Seven} type, K.O.…" With another Leader, can you still play it and return the DON!!?

- **Default (what the game does now):** Yes, for nothing.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP03-073.test.ts`</small>

**OP-03.18 OP03-075 Galley-La Company.** "You may rest this Stage: If your Leader is [Iceburg], add up to 1 DON!!…" With another Leader, can you still rest it for nothing?

- **Default (what the game does now):** Yes.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP03-075.test.ts`</small>

**OP-03.19 OP03-078 Issho.** "If your opponent has 6 or more cards, trash 2 cards from their hand." How are the 2 cards picked?

- **Default (what the game does now):** Checked when it resolves; the game picks at random in place of your face-down choice.
- **Other answer:** The opponent reveals, or orders, which 2 are trashed.

<small>Sources: QA-OP03 Q33, Q34. Test: `engine/test/cards/OP03-078.test.ts`</small>

**OP-03.20 OP03-081 Kalifa.** "Draw 2 cards and trash 2 cards from your hand." Can you trash the cards you just drew?

- **Default (what the game does now):** Yes. The trash is mandatory and can take the drawn cards.
- **Other answer:** The trash must come from cards held before the draw.

<small>Test: `engine/test/cards/OP03-081.test.ts`</small>

**OP-03.21 OP03-093 Wanze.** "You may trash 1 card: If your Leader's type includes 'CP', K.O.…" With a non-CP Leader, can you still trash for nothing?

- **Default (what the game does now):** Yes.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP03-093.test.ts`</small>

**OP-03.22 OP03-096 Tempest Kick Sky Slicer.** "K.O. up to 1 opponent's Character with a cost of 0 or opponent's Stage with a cost of 3 or less." One card total, or one of each?

- **Default (what the game does now):** One card total, of either kind.
- **Other answer:** One Character and one Stage.

<small>Test: `engine/test/cards/OP03-096.test.ts`</small>

**OP-03.23 OP03-098 Enies Lobby.** "You may rest this Stage: If your Leader's type includes 'CP', give −2 cost." With a non-CP Leader, can you still rest it for nothing?

- **Default (what the game does now):** Yes.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/OP03-098.test.ts`</small>

**OP-03.24 OP03-095 Soap Sheep.** "[Trigger] Your opponent trashes 1 card from their hand." Who picks the card?

- **Default (what the game does now):** The opponent picks from their own hand.
- **Other answer:** The player who used the [Trigger] picks.

<small>Test: `engine/test/cards/OP03-095.test.ts`</small>

**OP-03.25 OP03-114 Charlotte Linlin.** "If your Leader has the {Big Mom Pirates} type, add… Then, trash up to 1 card from the top of the opponent's Life." With another Leader, does the Life trash happen?

- **Default (what the game does now):** No, it is inside the Leader condition. It is not damage, so no [Trigger].
- **Other answer:** The trash happens with any Leader.

<small>Test: `engine/test/cards/OP03-114.test.ts`</small>

**OP-03.26 OP03-123 Charlotte Katakuri.** "Add up to 1 Character with a cost of 8 or less to the top or bottom of the owner's Life face-up." Can Katakuri pick himself?

- **Default (what the game does now):** Yes (cost 8, and the card does not say "other").
- **Other answer:** Only another Character.

<small>Test: `engine/test/cards/OP03-123.test.ts`</small>

**OP-03.27 OP03-105 Charlotte Oven, OP03-115 Streusen.** "You may trash 1 card with a [Trigger] from your hand." Does a card whose [Trigger] is negated count? Are you asked if you have none?

- **Default (what the game does now):** Any printed [Trigger] counts, even through negation. You are asked even with none in hand (so the opponent cannot tell), and then cannot pay.
- **Other answer:** Only cards whose [Trigger] is currently active.

<small>Sources: QA-OP05 Q48 (OP05-002). Tests: `engine/test/cards/OP03-105.test.ts`, `OP03-115.test.ts`</small>

**OP-03.28 OP03-040 Nami, OP03-041 Usopp, OP03-047 Zeff, OP03-051 Bell-mère.** "When this card's attack deals damage to your opponent's Life." With [Double Attack], does it trigger once or twice?

- **Default (what the game does now):** Once per attack's damage, at the first Life card. Only battle damage from that card's attack counts ([Banish] included). [DON!! x1] is checked when it fires.
- **Other answer:** Once per Life card.

<small>Sources: QA-OP03 Q20 (Gaimon). Test: `engine/test/cards/op03-wave/g1-damage-dealt.test.ts`</small>

**OP-03.29 OP03-043 Gaimon.** "You may trash 3 cards from the top of your deck. If you do, trash this Character." With fewer than 3 cards, can you still do it?

- **Default (what the game does now):** Yes, it takes what is there; "if you do" holds with at least 1 card trashed. Trashing Gaimon is not a K.O.
- **Other answer:** Offered only with 3 or more cards.

<small>Test: `engine/test/cards/OP03-043.test.ts`</small>

**OP-03.30 OP03-047 Zeff.** "Return up to 1 Character with a cost of 3 or less to the owner's hand." Can you return your own?

- **Default (what the game does now):** Yes, either player's Character.
- **Other answer:** The opponent's only.

<small>Sources: precedent OP04-044. Test: `engine/test/cards/OP03-047.test.ts`</small>

**OP-03.31 OP03-091 Helmeppo.** "Set the cost of up to 1 opponent's Character with no base effect to 0 this turn." If a +2 cost is given afterward, what is its cost?

- **Default (what the game does now):** 2. The set works like a new base, and later changes apply on top.
- **Other answer:** It stays 0; nothing can change it.

<small>Sources: QA-OP03 Q37. Test: `engine/test/cards/OP03-091.test.ts`</small>

### Less likely to matter

**OP-03.32 OP03-083 Corgy.** "Trash up to 2 cards. Then, place the rest at the bottom in any order." Who sees what?

- **Default (what the game does now):** The trashed cards are public; the rest go to the bottom in an order you pick, unseen by the opponent.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP03-083.test.ts`</small>

**OP-03.33 OP03-040 Nami.** "When your deck is reduced to 0, you win instead of losing." If both players would lose at the same moment, who wins?

- **Default (what the game does now):** Nami's player wins. It is checked whenever the rules check for losses (her own mill, her Draw Phase). Damage at 0 Life still defeats her, even if her deck also hits 0 then. A negated Nami loses (that part is ruled).
- **Other answer:** Both lose.

<small>Sources: QA-OP09 Q28, Q33, Q37. Test: `engine/test/cards/OP03-040.test.ts`</small>

**OP-03.34 OP03-021 Kuro.** "You may rest 2 of your {East Blue} Characters: set this Leader as active, and rest…" Details?

- **Default (what the game does now):** Two active {East Blue} Characters are rested as the cost; the Leader is set active even if already active; the rest is "up to 1."
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP03-021.test.ts`</small>

**OP-03.35 OP03-004 Curiel.** "Cannot attack a Leader on the turn it is played. [DON!! x1] gains [Rush]." With a DON!! on its first turn, what can it attack?

- **Default (what the game does now):** Characters only, for as long as it stays on the field that turn.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP03-004.test.ts`</small>

**OP-03.36 OP03-005 Thatch.** "Then, trash this Character at the end of this turn." Is that a K.O.?

- **Default (what the game does now):** No, a trash: no [On K.O.], and "cannot be K.O.'d" does not stop it. It happens after [End of Your Turn] effects.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/OP03-005.test.ts`</small>

**OP-03.37 OP03-015 Lim.** "[Opponent's Turn] When this Character is K.O.'d." Does a battle K.O. count?

- **Default (what the game does now):** Yes, any cause; it resolves from the trash like an [On K.O.].
- **Other answer:** None offered.

<small>Sources: precedent ST15-003. Test: `engine/test/cards/OP03-015.test.ts`</small>

## ST-02 (1 reading)

**ST-02.1 ST02-010 Basil Hawkins.** "If this Character battles your opponent's Character, set this card as active." If Hawkins is K.O.'d in that battle, when is he set active?

- **Default (what the game does now):** Hawkins is handled two ways under one Once Per Turn: if he survives, at the end of the battle; if he is K.O.'d, at the moment of the K.O., not at the end of the battle.
- **Other answer:** A single end-of-battle check that also fires after a K.O.
- **Owner (2026-12-21):** the second timing is the opponent's Character K.O.'d in the battle; Hawkins is then set active at the end of the battle, not at the K.O. (QA-ST01-04 Q27).

<small>Test: `engine/test/cards/ST02-010.test.ts`</small>

## ST-13 (12 readings)

**ST-13.1 ST13-006 Curly.Dadan.** "Play up to 1 each of [Sabo], [Portgas.D.Ace], and [Monkey.D.Luffy] with a cost of 2." Are they played one by one, and when do their [On Play]s resolve?

- **Default (what the game does now):** Three plays in the order written; their [On Play]s resolve after the third. Cost is the printed cost.
- **Other answer:** One simultaneous play.

<small>Test: `engine/test/cards/ST13-006.test.ts`</small>

**ST-13.2 ST13-017 Flame Dragon King, ST13-018 Gum-Gum Jet Spear.** The [Trigger] costs "add 1 card from the top or bottom of your Life to your hand." If this card was your last Life card, can you still pay?

- **Default (what the game does now):** No. The cost counts the Life left after this card left it, so at 0 Life it cannot be activated. The card added to Life goes face-down.
- **Other answer:** Count this card as still in Life.

<small>Test: `engine/test/cards/ST13-017.test.ts`</small>

**ST-13.3 ST13-003 Monkey.D.Luffy.** "Your face-up Life cards go to the bottom of your deck instead of your hand." If Luffy is negated, do face-up Life cards go to hand?

- **Default (what the game does now):** Yes. It is one of the Leader's effects, so negation turns it off. Damage is still damage taken.
- **Other answer:** It is a rule that negation does not touch.

<small>Test: `st13-wave/g1-face-up-life-to-deck.test.ts`</small>

**ST-13.4 ST13-003 Monkey.D.Luffy.** "If you have 0 Life cards, add up to 2 cost-5 Characters to the top of your Life face-up." Is 0 Life checked after the hand trash cost? Who orders the cards?

- **Default (what the game does now):** Checked when the effect resolves, after the cost. Cards are placed in the order picked (the last one on top).
- **Other answer:** The condition decides whether it can be activated, and the cards are ordered separately.

<small>Test: `ST13-003.test.ts`</small>

**ST-13.5 ST13-004 Edward.Newgate, ST13-016 Yamato.** "Place 1 card at the top of your deck and the rest back in your Life in any order." Can you skip it?

- **Default (what the game does now):** No, it is mandatory when you have a Life card. With 1 Life, that card goes to the deck.
- **Other answer:** Optional.

<small>Tests: `ST13-004.test.ts`, `ST13-016.test.ts`</small>

**ST-13.6 ST13-001 Sabo.** Sabo's cost moves one of your big Characters to Life; then "up to 1 of your Characters gains +2000." Can the +2000 go to your Leader?

- **Default (what the game does now):** No, Characters only (so not the card just moved to Life). 7000 means current power; the moved card's DON!! return rested; the +2000 can be declined.
- **Other answer:** The +2000 may go to the Leader.

<small>Sources: QA-ST13 Q1. Test: `ST13-001.test.ts`</small>

**ST-13.7 ST13-007 Sabo, ST13-010 Portgas.D.Ace, ST13-014 Monkey.D.Luffy.** Reveal your top Life card; if it is the right cost-5 brother you may play it, and if you do, your Leader gets +2000. What happens to a card you do not play?

- **Default (what the game does now):** It stays on top face-down. The +2000 only comes when the card was played. With no Life, only the trash cost happens.
- **Other answer:** The card goes back face-up, or the +2000 comes regardless.

<small>Sources: precedent OP10-022. Tests: `ST13-007.test.ts`, `ST13-010.test.ts`, `ST13-014.test.ts`</small>

### Less likely to matter

**ST-13.8 ST13-011 Portgas.D.Ace.** "This Character gains [Rush]" with no duration given. For how long?

- **Default (what the game does now):** This turn.
- **Other answer:** Forever. It plays the same.

<small>Test: `engine/test/cards/ST13-011.test.ts`</small>

**ST-13.9 ST13-015 Monkey.D.Luffy.** "Draw 1 card and trash 1 card from the top of your Life." Are both inside the Life condition, and is the trash damage?

- **Default (what the game does now):** Both are inside the "1 or more Life" condition; the trash is not damage.
- **Other answer:** None offered.

<small>Test: `engine/test/cards/ST13-015.test.ts`</small>

**ST-13.10 ST13-003 Monkey.D.Luffy.** Where exactly does a face-up Life card go, and does the opponent know it?

- **Default (what the game does now):** Face-down at the deck bottom, known to both players (it was face-up); one at a time, in the order taken.
- **Other answer:** The opponent does not know it.

<small>Test: `ST13-003.test.ts`</small>

**ST-13.11 ST13-005 Emporio.Ivankov, ST13-008 Sabo.** "You may trash 1 card from the top or bottom of your Life:" When do you choose the end?

- **Default (what the game does now):** It is a cost; you choose the end before seeing the card. It is not damage, so no [Trigger]. ST13-005's hand card is revealed, then placed face-down.
- **Other answer:** None offered.

<small>Tests: `ST13-005.test.ts`, `ST13-008.test.ts`</small>

**ST-13.12 ST13-009 Shanks.** "Trash up to 1 card from the top of your opponent's Life." Is it damage?

- **Default (what the game does now):** No, a trash with no [Trigger]; you may decline; the hand count is checked at resolution.
- **Other answer:** None offered.

<small>Test: `ST13-009.test.ts`</small>

## ST-11 (2 readings)

**ST-11.1 ST11-001 Uta.** "Reveal the top card and add up to 1 {FILM} card to your hand. Then, place the rest at the bottom." If it is a {FILM} card, can you leave it?

- **Default (what the game does now):** Yes. The card is shown to both players; a {FILM} card left behind goes to the bottom.
- **Other answer:** A {FILM} card must be taken.

<small>Test: `engine/test/cards/ST11-001.test.ts`</small>

**ST-11.2 ST11-004 New Genesis.** "If your Leader is [Uta], look at… and set up to 1 of your DON!! as active." With another Leader, do you still get the DON!!?

- **Default (what the game does now):** No, it is inside the Leader condition.
- **Other answer:** The DON!! part applies with any Leader.

<small>Test: `engine/test/cards/ST11-004.test.ts`</small>

## ST-09 (3 readings)

**ST-09.1 ST09-014 Narikabura Arrow.** "[Counter] If you have 2 or less Life cards, give −3000." With 3 or more Life, can you still play it (for nothing)?

- **Default (what the game does now):** Yes. Life is checked when it resolves; the Event is used up when it fails.
- **Other answer:** The Counter cannot be used above 2 Life.

<small>Sources: DECISIONS 2026-11-24. Test: `engine/test/cards/ST09-014.test.ts`</small>

**ST-09.2 ST09-015 Thunder Bagua.** "Then, if you have 2 or less Life, add up to 1 opponent's Character…" If nobody got the +4000, does that still happen?

- **Default (what the game does now):** Yes, it is a separate check after the +4000.
- **Other answer:** Only if the +4000 was given.

<small>Test: `engine/test/cards/ST09-015.test.ts`</small>

**ST-09.3 ST09-010 Portgas.D.Ace.** "If this Character would be K.O.'d, you may trash a Life card instead." Battle K.O.s too?

- **Default (what the game does now):** Yes, any cause. You choose top or bottom before seeing the card; Once Per Turn limits it to one use a turn.
- **Other answer:** Effect K.O.s only.

<small>Test: `engine/test/cards/ST09-010.test.ts`</small>

## ST-08 (3 readings)

**ST-08.1 ST08-013 Mr.2.Bon.Kurei(Bentham).** "You may K.O. the opponent's Character you battled with. If you do, K.O. this Character." If their Character survives (protected, or saved by an "instead" effect), is Bentham still K.O.'d?

- **Default (what the game does now):** No. "If you do" only holds when a chosen card was actually K.O.'d. This reading applies to every "K.O. … If you do" in the game; for a group, at least one must be K.O.'d.
- **Other answer:** Choosing the target is enough, so Bentham is K.O.'d even when their Character survives.

<small>Sources: QA-OP05 (Hakuba); CR 8-3-1-7 for costs; QA-ST13 Q4; DECISIONS 2026-12-19. Tests: `engine/test/cards/review-st01-09/ko-if-you-do.test.ts`, `engine/test/cards/ST08-013.test.ts`</small>

**ST-08.2 ST08-001 Monkey.D.Luffy.** "When a Character is K.O.'d, give up to 1 rested DON!! to this Leader." Does your own Character being K.O.'d count?

- **Default (what the game does now):** Yes, either player's, battle or effect, one trigger per Character, no Once Per Turn, your turn only.
- **Other answer:** The opponent's Characters only.

<small>Sources: QA Q1. Test: `engine/test/cards/ST08-001.test.ts`</small>

**ST-08.3 ST08-009 Makino.** "If there is a Character with a cost of 0, draw 1." Whose Characters count?

- **Default (what the game does now):** Either player's, at current cost, checked when it resolves.
- **Other answer:** Only the opponent's, or only yours.

<small>Test: `engine/test/cards/ST08-009.test.ts`</small>

## ST-07 (3 readings)

**ST-07.1 ST07-003 Charlotte Katakuri.** "If you have less Life cards than your opponent." Compared when, and does it need the look?

- **Default (what the game does now):** Compared when the effect resolves, after the look (strictly fewer); given even if you skipped the look.
- **Other answer:** Compared at the start of the [On Play].

<small>Test: `engine/test/cards/ST07-003.test.ts`</small>

**ST-07.2 ST07-016 Power Mochi.** "Look at up to 1 card… Then, up to 1 of your Leader or Character cards gains +2000." If you look at nothing, do you still get +2000?

- **Default (what the game does now):** Yes.
- **Other answer:** Only after a card was looked at.

<small>Sources: precedent OP03-099, QA Q41. Test: `engine/test/cards/ST07-016.test.ts`</small>

### Less likely to matter

**ST-07.3 ST07-017 Queen Mama Chanter.** "Add up to 1 of your Characters with a cost of 3 to the top of your Life face-up." Current cost? What happens to its DON!!?

- **Default (what the game does now):** Current cost exactly 3. It counts as leaving the field by your effect; its DON!! go back to the cost area rested.
- **Other answer:** None offered.

<small>Sources: QA-ST07 Q14. Test: `engine/test/cards/ST07-017.test.ts`</small>

## ST-06 (1 reading)

**ST-06.1 ST06-004 Smoker.** "If there is a Character with a cost of 0." Does your own cost-0 Character count?

- **Default (what the game does now):** Yes, either player's, at current cost, checked continuously.
- **Other answer:** The opponent's Characters only.

<small>Sources: QA-ST06 Q2 (settles the continuous check). Test: `engine/test/cards/ST06-004.test.ts`</small>

## ST-05 (3 readings)

**ST-05.1 ST05-010 Zephyr.** "When this Character battles \<Strike> Characters, it gains +3000 this turn." When exactly does the +3000 arrive?

- **Default (what the game does now):** Once per battle, at the end of the Block Step, when both battling cards are final and before Counters. Zephyr may be attacking or attacked (a blocker counts). Only Characters count (not a \<Strike> Leader), by current attributes.
- **Other answer:** At the attack, using the declared target; or only in the Damage Step after power is compared, as the Basil Hawkins rulings and QA-OP12 Q25 read "battles."
- **Owner (2026-12-21):** attacker side: +3000 at [When Attacking] from the declared target (kept if a non-Strike blocker blocks; none if Zephyr attacked something else and a Strike blocker blocks). Attacked side: after the Block Step, before Counters, only if still the target (also when Zephyr blocks). It lasts the turn and stacks.

<small>Sources: QA-ST05 Q4 (settles only the count); QA-ST01-04 (ST02-010) rulings; QA-OP12 Q25. Test: `engine/test/cards/ST05-010.test.ts`</small>

**ST-05.2 ST05-001 Shanks.** "All of your {FILM} Characters gain +2000 this turn." Do Characters played later get it?

- **Default (what the game does now):** No, only those on the field when it resolves.
- **Other answer:** It covers every {FILM} Character all turn.

<small>Test: `engine/test/cards/ST05-001.test.ts`</small>

### Less likely to matter

**ST-05.3 ST05-005 Carina.** "Add 2 DON!! cards from your DON!! deck and rest them." With only 1 left?

- **Default (what the game does now):** As many as the DON!! deck holds, up to 2.
- **Other answer:** None offered.

<small>Sources: QA Q2. Test: `engine/test/cards/ST05-005.test.ts`</small>

## ST-04 (4 readings)

**ST-04.1 ST04-003 Kaido.** "[On Play] DON!! −5: K.O. up to 1… This Character gains [Rush] this turn." Do you get [Rush] if you decline the DON!! −5?

- **Default (what the game does now):** No. [Rush] is part of the paid effect; with the cost paid it comes even with no K.O.
- **Other answer:** [Rush] comes even when DON!! −5 is declined.

<small>Sources: QA Q57. Test: `engine/test/cards/ST04-003.test.ts`</small>

**ST-04.2 ST04-017 Onigashima Island.** "You may rest this Stage: If your Leader has the {Animal Kingdom Pirates} type, add…" With another Leader, can you still rest it for nothing?

- **Default (what the game does now):** Yes.
- **Other answer:** The Leader check decides whether it can be activated.

<small>Test: `engine/test/cards/ST04-017.test.ts`</small>

**ST-04.3 ST04-016 Blast Breath.** "[Counter] DON!! −1 (You may return…)." Can you play it without returning a DON!!?

- **Default (what the game does now):** Yes, but it does nothing and the Event is used up.
- **Other answer:** The DON!! −1 is required to play it.

<small>Sources: QA Q64. Test: `engine/test/cards/ST04-016.test.ts`</small>

### Less likely to matter

**ST-04.4 ST04-001 Kaido.** "Trash up to 1 of your opponent's Life cards." Which one?

- **Default (what the game does now):** The top Life card, trashed face-down (not damage, no [Trigger]).
- **Other answer:** You pick any Life card. All are face-down, so you learn nothing either way.

<small>Sources: precedent ST20-005, ST13-009. Test: `engine/test/cards/ST04-001.test.ts`</small>

## ST-03 (2 readings)

**ST-03.1 ST03-016 Thrust Pad Cannon.** This [Counter] can return the attacker (or the attacked Character) to hand. Does the battle end that instant, or can more Counters still be played?

- **Default (what the game does now):** The Counter Step stays open, so more Counters may be used; when it closes, the battle ends with nothing happening.
- **Other answer:** The battle ends the moment the card leaves.

<small>Sources: CR 7-1-3-1-3; QA Q51. Test: `engine/test/independent/cards/ST03-016.test.ts`</small>

**ST-03.2 ST03-017 Love-Love Mellow.** "Then, draw 1 card if you have 3 or less cards in your hand." If nobody got the +4000, do you still draw?

- **Default (what the game does now):** Yes. The hand is checked when it resolves, whatever happened with the +4000.
- **Other answer:** The draw needs the +4000 to have been given.

<small>Sources: precedent OP12-057. Test: `engine/test/cards/ST03-017.test.ts`</small>
