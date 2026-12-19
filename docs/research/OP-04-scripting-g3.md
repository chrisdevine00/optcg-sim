# OP-04 scripting, group 3 of 4: readings

Started 2026-12-19 10:53 EST; finished 2026-12-19 11:04 EST (`date`).

Cards: OP04-044, 045, 046, 049, 050, 051, 052, 053, 055, 056, 057, 059, 060, 061, 063, 064, 065, 066, 067, 068, 070 (21 cards, all `verified: true` against their Limitless pages on 2026-12-18, none left unscripted). No engine gap was needed. Data fixes confirmed: OP04-046 reads "a total of up to 2" and OP04-070 is named "Mr.3(Galdino)" on Limitless, as the audit's overrides say. Printed keywords: [Blocker] on OP04-067 and OP04-068 only (Iceburg's [Blocker] is gained by his effect). One line per reading, with the card text.

- **OP04-044 Kaido** "[On Play] Return up to 1 Character with a cost of 8 or less and up to 1 Character with a cost of 3 or less to the owner's hand." Two different Characters (either player's), chosen one after the other (cost-8 part first, then the cost-3 part with the first excluded) and returned together (audit R13).
- **OP04-045 King** "[On Play] Draw 1 card." Plain draw.
- **OP04-046 Queen** "[On Play] If your Leader has the {Animal Kingdom Pirates} type, look at 7 cards ...; reveal a total of up to 2 [Plague Rounds] or [Ice Oni] cards and add them to your hand. Then, place the rest at the bottom of your deck in any order." The Leader check is a public fact; one pick of up to 2 over both names, so two of one name is allowed (Q33); the 8th card is not looked at.
- **OP04-049 Jack** "[On K.O.] Draw 1 card." Any K.O. (battle or effect), not a bounce.
- **OP04-050 Hanger** "[Activate: Main] You may trash 1 card from your hand and rest this Character: Draw 1 card." Costs: a hand trash of exactly 1 and resting Hanger; not offered with an empty hand or while rested.
- **OP04-051 Who's.Who** "[On Play] Look at 5 cards ...; reveal up to 1 {Animal Kingdom Pirates} type card other than [Who's.Who] and add it to your hand." Exact type and a name exclusion (another Who's.Who is not a candidate).
- **OP04-052 Black Maria** "[Activate: Main] (2) You may rest this Character: Draw 1 card. [Trigger] Play this card." Costs `restDon: 2` and rest self; needs 2 active DON!!.
- **OP04-053 Page One** "[DON!! x1] [Once Per Turn] When you activate an Event, draw 1 card. Then, place 1 card from your hand at the bottom of your deck." `eventActivated` by you (either turn: a [Counter] counts); the placed card is exactly 1 and may be the one just drawn; a [Trigger] is not an activation (Q35).
- **OP04-055 Plague Rounds** "[Main] You may trash 1 [Ice Oni] from your hand and place 1 Character with a cost of 4 or less at the bottom of the owner's deck: Play 1 [Ice Oni] from your trash." `costOptional` with both costs; the Character may be your own (Q37); both costs or nothing (Q38); the play is mandatory once paid (Q36). Any [Ice Oni] in the trash may be played (the one just trashed is the usual one). [Trigger] activates the [Main].
- **OP04-056 Gum-Gum Red Roc** "[Main] Place up to 1 Character at the bottom of the owner's deck." [Trigger] the same with a cost of 4 or less (the official text of the two differs; read from Limitless). Either player's Character; "up to 1".
- **OP04-057 Dragon Twister Demolition Breath** "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then, place up to 1 Character with a cost of 1 or less at the bottom of the owner's deck." Both parts are "up to"; the second takes either player's Character. [Trigger] return up to 1 Character with a cost of 6 or less to its owner's hand.
- **OP04-059 Iceburg** "[On Your Opponent's Attack] DON!! −1: If your Leader has the {Water Seven} type, this Character gains [Blocker] during this turn." The Leader check follows the colon: the DON!! is returned (optional cost) even with another Leader and nothing is granted; the grant lasts the turn; no Once Per Turn.
- **OP04-060 Crocodile** "[On Play] DON!! −2: If your Leader's type includes "Baroque Works", add up to 1 card from the top of your deck to the top of your Life cards. [On Your Opponent's Attack] [Once Per Turn] DON!! −1: Draw 1 card and trash 1 card from your hand." Optional DON!! costs; the Leader check after the colon (cost still paid with another Leader); the Life add is "up to 1" (asked as a yes/no, as EB03-054); draw then trash exactly 1, which may be the drawn card.
- **OP04-061 Tom** "[Activate: Main] You may trash this Character: If your Leader has the {Water Seven} type, add up to 1 DON!! card from your DON!! deck and rest it." As OP07-074: the Leader check follows the cost colon, so Tom stays trashed with another Leader.
- **OP04-063 Franky** "[On Your Opponent's Attack] [Once Per Turn] DON!! −1: If your Leader has the {Water Seven} type, up to 1 of your Leader or Character cards gains +1000 power during this battle." As OP12-069.
- **OP04-064 Ms. All Sunday** "[On Play] Add up to 1 DON!! card from your DON!! deck and rest it. Then, if you have 6 or more DON!! cards on your field, draw 1 card. [Trigger] DON!! −2: Play this card." The count is read after the add (Q40); the [Trigger] play is not optional once paid (Q41).
- **OP04-065 Miss.Goldenweek(Marianne)** "[On Play] If your Leader's type includes "Baroque Works", up to 1 of your opponent's Characters with a cost of 5 or less cannot attack until the start of your next turn." `untilStartOfYourNextTurn`: through the opponent's next turn, ending as your turn starts. [Trigger] DON!! −1: play this card.
- **OP04-066 Miss.Valentine(Mikita)** "[On Play] Look at 5 cards ...; reveal up to 1 card with a type including "Baroque Works" and add it to your hand." `typeIncludes`: {Former Baroque Works} counts; another Mikita may be taken (Q42). [Trigger] DON!! −1: play this card (Q43).
- **OP04-067 Miss.MerryChristmas(Drophy)** "[Blocker] ... [Trigger] DON!! −1: Play this card." Printed [Blocker]; [Trigger] as above.
- **OP04-068 Yokozuna** "[Blocker] [On Your Opponent's Attack] DON!! −1: Return up to 1 of your opponent's Characters with a cost of 2 or less to the owner's hand." Opponent Characters only; the cost is current cost; not Once Per Turn.
- **OP04-070 Mr.3(Galdino)** "[On Your Opponent's Attack] [Once Per Turn] DON!! −1: Give up to 1 of your opponent's Characters −1000 power during this turn." Opponent Characters only (not the Leader); lasts the turn.

Test notes: shared fixtures are in `engine/test/cards/helpers-op04g3.ts` ({Water Seven} Leader OP03-058, {Baroque Works} Leader ST03-001, {Animal Kingdom Pirates} Leader ST04-001, [Ice Oni] OP04-047 as an inert body). The Q40 test stands in for the Leader OP04-058's watcher with a planted ability (`withAbilities`), since that Leader is scripted in another group.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 33 | OP04-046 | engine/test/cards/OP04-046.test.ts | Q33: both cards may have the same name (2 [Plague Rounds]) |
| 35 | OP04-053 | engine/test/cards/OP04-053.test.ts | Q35: an Event's [Trigger] is not an Event activation: Page One does not fire |
| 36 | OP04-055 | engine/test/cards/OP04-055.test.ts | Q36: once both costs are paid the [Ice Oni] play is not optional |
| 37 | OP04-055 | engine/test/cards/OP04-055.test.ts | Q37: your own Character may be the one placed |
| 38 | OP04-055 | engine/test/cards/OP04-055.test.ts | Q38: with no [Ice Oni] in hand the effect cannot be activated (and the cost-4 variant) |
| 40 | OP04-064 | engine/test/cards/OP04-064.test.ts | Q40: a DON!! a Leader effect adds after the cost is counted for the draw (4 left, +1 Leader, +1 [On Play] = 6) |
| 41 | OP04-064 | engine/test/cards/OP04-064.test.ts | Q41: once the DON!! −2 is paid the card is played (not optional) |
| 42 | OP04-066 | engine/test/cards/OP04-066.test.ts | Q42: another [Miss.Valentine(Mikita)] may be taken; a non-Baroque Works card and the 6th card may not |
| 43 | OP04-066 | engine/test/cards/OP04-066.test.ts | Q43: [Trigger] DON!! −1 plays the card (not optional once paid) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-04 | OP04-044 | "up to 1 Character with a cost of 8 or less and up to 1 Character with a cost of 3 or less" | Two different Characters chosen in order (cost-8 first), returned together | One simultaneous choice | engine/test/cards/OP04-044.test.ts |
| OP-04 | OP04-059 | "DON!! −1: If your Leader has the {Water Seven} type, this Character gains [Blocker]" | The Leader check is an effect condition after the cost: the DON!! is returned with any Leader | The check gates the activation | engine/test/cards/OP04-059.test.ts |
| OP-04 | OP04-053 | "When you activate an Event" | Any Event of yours activated as [Main] or [Counter] on either turn; a [Trigger] does not count (Q35) | Own turn only | engine/test/cards/OP04-053.test.ts |
| OP-04 | OP04-066 | "reveal up to 1 card with a type including "Baroque Works"" | Substring of a type element, so {Former Baroque Works} counts | Exact type only | engine/test/cards/OP04-066.test.ts |
| OP-04 | OP04-065 | "cannot attack until the start of your next turn" | Lasts through the opponent's next turn, ends as your turn starts | Ends at the opponent's End Phase (identical in play) | engine/test/cards/OP04-065.test.ts |
