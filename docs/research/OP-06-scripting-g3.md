# OP-06 scripting, group 3 of 4: readings

Started 2026-12-18 19:55 EST, finished 2026-12-18 20:12 EST.

Cards: OP06-061 to -069, -071 to -086 (25 cards, all `verified: true`, none left unscripted). Overrides: OP06-074, -080 and -086 had none; they were written from the Limitless card pages read on 2026-12-18 (text and keywords match the data; none has a [Trigger]). The other 22 kept their verified overrides (the audit compared them with Limitless; the [Trigger] of OP06-077 "cost of 4 or less" and OP06-078 "Draw 1 card" were re-read and match). No gap card is in this group. No engine primitive was missing and no `DECK_RULES` entry is needed. Tests share `engine/test/cards/helpers-op06g3.ts`: the {GERMA 66} Leader is OP06-042 with its own text removed (`mkGerma`), the {FILM} Leader ST05-001, the {Thriller Bark Pirates} Leader OP06-021.

One line per reading, with the card text.

- **OP06-061 Vinsmoke Ichiji** "[On Play] If the number of DON!! cards on your field is equal to or less than the number on your opponent's field, give up to 1 of your opponent's Characters -2000 power during this turn and this Character gains [Rush]." `donOnField` (cost area and given DON!!, audit R14); equal counts qualify; the count is read once (QA-OP06 Q29); "up to 1" may be empty and [Rush] is still gained.
- **OP06-062 Vinsmoke Judge** "[On Play] DON!! -1 ... You may trash 2 cards from your hand: Play up to 4 "GERMA 66" type Character cards with different card names and 4000 power or less from your trash." Both costs are paid together (unpayable with fewer than 2 other cards in hand); one pick of up to 4 with `distinctNames`; the power is the printed power in the trash. "[Activate: Main] [Once Per Turn] DON!! -1: Rest up to 1 of your opponent's DON!! cards": a cost-area DON!! pick (as EB03-061).
- **OP06-063 Vinsmoke Sora** "[On Play] You may trash 1 card from your hand: If the number of DON!! ... add up to 1 [The Vinsmoke Family] type Character card with 4000 power or less from your trash to your hand." The If is after the colon: the hand card is trashed even when the DON!! condition fails.
- **OP06-064, -066, -068 Vinsmoke Niji / Yonji / Reiju (cost 3, 2, 2)** "[Activate: Main] DON!! -1 ... You may trash this Character: If your Leader has the [GERMA 66] type, play up to 1 [name] with a cost of 5 (4) from your hand or trash." One pick over hand and trash together; name and cost are exact (a cost-3 copy is not a candidate); the Leader check is an effect condition (B3A-R1): DON!! -1 and the trash are paid with another Leader and nothing is played. OP06-068: QA-OP06 Q60 (the played cost-4 Reiju's [On Play] draws 2 first, then a Leader watcher of returned DON!! draws 1 to bring the hand to 8; the two are ordered by the player).
- **OP06-065 Vinsmoke Niji** "[On Play] If ... choose one: K.O. up to 1 ... cost of 2 or less / Return up to 1 ... cost of 4 or less to the owner's hand." A `chooseOne` inside the DON!! condition; each mode's pick is "up to 1" (QA-OP06 Q30: the return may take a cost-2 Character).
- **OP06-067 Vinsmoke Yonji** "If the number of DON!! cards on your field is equal to or less than ..., this Character gains +1000 power. [Blocker]" A permanent with a `cmp` condition, read live; [Blocker] is printed.
- **OP06-069 Vinsmoke Reiju** "[On Play] If ... equal to or less than ... and you have 5 or less cards in your hand, draw 2 cards." The hand size is read when the effect resolves, after Reiju left the hand (a public fact, no hidden gate).
- **OP06-071 Gild Tesoro** "[On Play] DON!! -1: If your Leader has the [FILM] type, add up to 2 [FILM] type Character cards with a cost of 4 or less from your trash to your hand." The Leader check is after the colon: DON!! -1 is paid with another Leader and nothing is added.
- **OP06-072 Cosette** "If your Leader has the [GERMA 66] type and the number of DON!! cards on your field is at least 2 less than the number on your opponent's field, this Character gains [Blocker]." Yours + 2 <= theirs, read live (QA-OP06 Q31: when the opponent's DON!! drop during the attack so the gap is under 2 she cannot block).
- **OP06-073 Shiki** "[On Play] If you have 8 or more DON!! cards on your field, draw 1 card and trash 1 card from your hand." Given DON!! count; the trash is exactly 1 and may be the drawn card.
- **OP06-074 Zephyr** "[On Play] DON!! -1: Negate the effect of up to 1 of your opponent's Characters during this turn. Then, if that Character has 5000 power or less, K.O. it." The chosen Character is bound; no Character chosen means no K.O.; the current power is read after the negation, so a negated Character that loses a static bonus of its own power (an own +1000) can fall into range; QA-OP06 Q32 to Q38 in the table below. The K.O. is a real effect K.O.: "cannot be K.O.'d by effects" stops it.
- **OP06-075 Count Battler** "[On Play] DON!! -1: Rest up to 2 of your opponent's Characters with a cost of 2 or less." Characters only.
- **OP06-076 Hitokiri Kamazo** "[Your Turn][Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, K.O. up to 1 of your opponent's Characters with a cost of 2 or less." `donReturned` for you, any cause (a DON!! -N cost included, as OP17-062 and EB02-035: the watcher fires after the [On Play] that paid the cost has resolved); your turn only; one K.O. a turn.
- **OP06-077 Black Bug** "[Main] If ... place up to 1 ... cost of 5 or less at the bottom of the owner's deck. [Trigger] ... cost of 4 or less." The [Main] has the DON!! condition and a limit of 5; the [Trigger] has no condition and a limit of 4 (as printed on Limitless). Opposing Characters only.
- **OP06-078 GERMA 66 (Event)** "[Main] Look at 5 cards ...; reveal up to 1 card with a type including "GERMA" other than [GERMA 66] and add it to your hand. Then, place the rest at the bottom of your deck in any order." `typeIncludes` (a substring of a type: {GERMA 66}, {Kingdom of GERMA}), any card category, not the card named [GERMA 66]; the search may take nothing. [Trigger] draw 1.
- **OP06-079 Kingdom of GERMA (Stage)** "[Activate: Main] You may trash 1 card from your hand and rest this Stage: Look at 3 ..." Costs `trash` + `restSelf`; the hand-card trash is a choice even with one card; no Once Per Turn (resting is the limit).
- **OP06-080 Gecko Moria (Leader)** "[DON!! x1] [When Attacking] 2 ... You may trash 1 card from your hand: Trash 2 cards from the top of your deck and play up to 1 "Thriller Bark Pirates" type Character card with a cost of 4 or less from your trash." Costs `restDon: 2` and a hand trash; the cost card and the two milled cards are all candidates (QA-OP06 Q39); needs a DON!! given to the Leader (`donGiven: 1`). The data prints the rest cost as a bare "2" (cosmetic, audit section 5).
- **OP06-081 Absalom** "[On Play] You may return 2 cards from your trash to the bottom of your deck in any order: K.O. up to 1 Character with a cost of 2 or less." Cost `move` of exactly 2 trash cards (the player orders them); "Character" without an owner: either player's, Absalom included (cost 4, so never a candidate).
- **OP06-082 Inuppe** "[On Play] / [On K.O.] If your Leader has the [Thriller Bark Pirates] type, draw 2 cards and trash 2 cards from your hand." One ability on two timings; the trash is exactly 2 and may be drawn cards.
- **OP06-083 Oars** "This Character cannot attack. [Activate: Main] You may K.O. 1 of your [Thriller Bark Pirates] type Characters: This Character's effect is negated during this turn." Audit R10: Oars may K.O. himself. A negated Oars can attack (but not the turn he is played, Q56); power and a granted [Banish] stay (Q40, Q41).
- **OP06-084 Jigoro of the Wind** "[On K.O.] Up to 1 of your Leader or Character cards gains +1000 power during this turn." Own Leader or Characters; Jigoro himself is gone by then.
- **OP06-085 Kumacy** "[DON!! x2][Your Turn] This Character gains +1000 power for every 5 cards in your trash." `donGiven: 2` and your turn; a floor division of your own trash (as OP18-045); given DON!! add their own +1000 on your turn only.
- **OP06-086 Gecko Moria** "[On Play] Choose up to 1 Character card with a cost of 4 or less and up to 1 Character card with a cost of 2 or less from your trash. Play 1 card and play the other card rested." Two `select`s (the second excludes the first), then a mode choice of which is played active when both exist (R11), else the one chosen is played active (Q44); the [On Play]s of the two are ordered by their player (Q57) and a card trashed by the 5-Character rule before its [On Play] resolves does not resolve it (Q58).

Test notes: 137 author tests in 25 files. A hand-trash cost is asked as a pick even with one card in hand; `accept` on an unpayable optional cost is illegal (the prompt says "You can't pay its cost"); an `exactly 1` cost with a single candidate is taken without a prompt; a DON!! -N cost is paid with no prompt when all DON!! are active. `npx vitest run cards/test` fails only `measure.test.ts` (the coverage report is regenerated by the lead after merging, as the brief says).

No engine bugs found.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| Q29 | OP06-061 | engine/test/cards/OP06-061.test.ts | QA-OP06 Q29: the power loss and [Rush] stay when the DON!! count passes the opponent later |
| Q30 | OP06-065 | engine/test/cards/OP06-065.test.ts | QA-OP06 Q30: the cost-2 Character may be returned to the hand |
| Q31 | OP06-072 | engine/test/cards/OP06-072.test.ts | QA-OP06 Q31: if the opponent's [When Attacking] returns their DON!! so the gap is under 2, [Blocker] cannot be activated |
| Q32 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q32: negating does not reset the power: a Character with a +1000 buff (6000) is not K.O.d |
| Q33 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q33: the K.O.d Character's [On K.O.] is negated and does not activate |
| Q34 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q34: the power is the current power: a 7000 Character lowered to 5000 is K.O.d, no power is reset |
| Q35 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q35: a Character that cannot be K.O.'d by effects this turn stays on the field (negated) |
| Q36 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q36: effects the negated Character already gave stay (a +2000 on the Leader is kept) |
| Q37 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q37: a negated Character can still be targeted by another effect this turn |
| Q38 | OP06-074 | engine/test/cards/OP06-074.test.ts | QA-OP06 Q38: a negated Character is not "a Character with no base effect" (that reads the printed text) |
| Q39 | OP06-080 | engine/test/cards/OP06-080.test.ts | QA-OP06 Q39: the card trashed as the cost may be the one played |
| Q40 | OP06-083 | engine/test/cards/OP06-083.test.ts | QA-OP06 Q40: negating does not reset the power (a +1000 buff stays) |
| Q41 | OP06-083 | engine/test/cards/OP06-083.test.ts | QA-OP06 Q41: a [Banish] Oars was given stays after the negation: no [Trigger] is activated, the Life card is trashed |
| Q42 | OP06-083 | engine/test/cards/OP06-083.test.ts | QA-OP06 Q42, Q43 (as worded for a negated Character): it can still be targeted, and it is not "no base effect" (also OP06-074 Q37) |
| Q43 | OP06-083 | engine/test/cards/OP06-083.test.ts | QA-OP06 Q42, Q43 (as worded for a negated Character): it can still be targeted, and it is not "no base effect" (also OP06-074 Q38) |
| Q44 | OP06-086 | engine/test/cards/OP06-086.test.ts | QA-OP06 Q44: with only one card chosen it is played active |
| Q56 | OP06-083 | engine/test/cards/OP06-083.test.ts | QA-OP06 Q56: played this turn, Oars still cannot attack after the negation |
| Q57 | OP06-086 | engine/test/cards/OP06-086.test.ts | QA-OP06 Q57: both played Characters' [On Play] effects are ordered by their player |
| Q58 | OP06-086 | engine/test/cards/OP06-086.test.ts | QA-OP06 Q58: a Character trashed by the 5-Character rule before its [On Play] resolves does not resolve it |
| Q60 | OP06-068 | engine/test/cards/OP06-068.test.ts | QA-OP06 Q60: the [On Play] of the Reiju played draws 2, and the DON!! returned as the cost is a return a Leader watcher sees |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-06 | OP06-061, -063, -065, -067, -069, -072, -073, -077 | "the number of DON!! cards on your field" | Cost area plus given DON!! (`donOnField`); for -072 "at least 2 less" is yours + 2 <= theirs | The cost area only | OP06-061.test.ts, OP06-072.test.ts, OP06-073.test.ts |
| OP-06 | OP06-064, -066, -068 | "DON!! -1 ... You may trash this Character: If your Leader has the [GERMA 66] type, play ..." | The Leader check is an effect condition after the colon: both costs are paid with another Leader and nothing is played | The check gates the activation | OP06-064.test.ts, OP06-066.test.ts, OP06-068.test.ts |
| OP-06 | OP06-062 | "DON!! -1 ... You may trash 2 cards from your hand: Play up to 4 ... with different card names" | Both costs are paid together; the 4 are one pick with all names different | Two separate optional costs | OP06-062.test.ts |
| OP-06 | OP06-074 | "Negate ... up to 1 of your opponent's Characters ... Then, if that Character has 5000 power or less, K.O. it" | "that Character" is the one chosen; its current power is read after the negation (a negated Character loses its own static power bonuses) | Power read before the negation | OP06-074.test.ts |
| OP-06 | OP06-081 | "K.O. up to 1 Character with a cost of 2 or less" | Either player's Character (no "your opponent's") | Opponent's only | OP06-081.test.ts |
| OP-06 | OP06-083 | "You may K.O. 1 of your [Thriller Bark Pirates] type Characters" | Oars may K.O. himself (audit R10) | Another Character only | OP06-083.test.ts |
| OP-06 | OP06-086 | "Play 1 card and play the other card rested" | The player chooses which is played active (audit R11); both are played one after the other | The cost-4 card is always the active one | OP06-086.test.ts |
