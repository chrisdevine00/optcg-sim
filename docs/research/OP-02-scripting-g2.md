# OP-02 scripting, group 2: readings

Started: Sat Dec 19 14:13:00 EST 2026. Finished: Sat Dec 19 14:30:25 EST 2026.

Cards: OP02-022, 023, 024, 027, 029, 030, 031, 032, 034, 035, 036, 037, 038, 040, 041, 042, 044, 045, 046 (19 cards, all `verified: true` against the Limitless OP-02 text page read by hand on 2026-12-18; 18 scripted, OP02-038 is [Blocker] only: a verified override with `keywords: ["Blocker"]`, no script). No engine gap used. The overrides of OP02-040 and OP02-041 (FILM type fix) were verified and kept; the official list and Limitless agree with the fix.

- **OP02-022 Whitebeard Pirates** "[Main] Look at 5 cards from the top of your deck; reveal up to 1 Character card with a type including "Whitebeard Pirates" and add it to your hand. Then, place the rest at the bottom of your deck in any order." As EB02-058 with a Character and type filter; "up to 1" may take nothing. "[Trigger] Activate this card's [Main] effect."
- **OP02-023 You May Be a Fool...but I Still Love You** "[Main] If you have 3 or less Life cards, you cannot add Life cards to your hand using your own effects during this turn." The Life is read at resolution (Q13); with 4 or more the effect resolves and does nothing (Q15); the bar covers a Life-to-hand cost (Q14). "[Trigger] Up to 1 of your Leader gains +1000 power during this turn."
- **OP02-024 Moby Dick** "[Your Turn] If you have 1 or less Life cards, your [Edward.Newgate] and all your Characters with a type including "Whitebeard Pirates" gain +2000 power." A Stage permanent with `yourTurn` and a Life check over the Leader and Characters; one filter, so one +2000 (Q16, Q17). "[Trigger] Play this card."
- **OP02-027 Inuarashi** "If all of your DON!! cards are rested, this Character cannot be removed from the field by your opponent's effects." A permanent: no active cost-area DON!! and none given (Q27); only the opponent's effects are stopped (Q26 lists K.O., hand, deck, trash).
- **OP02-029 Carrot** "[End of Your Turn] Set up to 1 of your DON!! cards as active." As OP04-029.
- **OP02-030 Kouzuki Oden** "[Activate: Main] [Once Per Turn] (3): Set this Character as active. [On K.O.] Play up to 1 green {Land of Wano} type Character card with a cost of 3 from your deck. Then, shuffle your deck." Cost exactly 3 (Q28); the deck is searched in secret, so the pick is asked even with no match, and the shuffle always happens (Q29). The set-active is payable while Oden is active.
- **OP02-031 Kouzuki Toki** "If you have a [Kouzuki Oden] Character, this Character gains [Blocker]." A permanent on the name; OP02-042 Yamato counts (Q30).
- **OP02-032 Shishilian** "[On Play] (2): Set up to 1 of your {Minks} type Characters with a cost of 5 or less as active." Optional DON!! cost; Shishilian may set herself. As OP08-031.
- **OP02-034 Tony Tony.Chopper** "[DON!! x1] [When Attacking] Rest up to 1 of your opponent's Characters with a cost of 2 or less." As ST12-008.
- **OP02-035 Trafalgar Law** "[Activate: Main] (1) You may return this Character to the owner's hand: Play up to 1 Character with a cost of 3 from your hand." Costs `restDon: 1` and the return together (as OP07-047); cost exactly 3 (Q31); the returned Law (cost 2) is never a candidate.
- **OP02-036 Nami** "[On Play]/[When Attacking] (1): Look at 3 cards from the top of your deck; reveal up to 1 "FILM" type card other than [Nami] and add it to your hand. Then, place the rest at the bottom of your deck in any order." One ability on both timings, optional DON!! cost; any category of FILM card.
- **OP02-037 Nico Robin, OP02-040 Brook, OP02-041 Monkey.D.Luffy** "[On Play] Play up to 1 [FILM] or [Straw Hat Crew] type Character card with a cost of 2 / 3 / 4 or less from your hand." An `any` of the two types, a Character, the printed cost in hand; the pick is on public facts only, so it is asked at max 0 when nothing matches (hidden-gate rule). OP02-041 also has [Blocker] (override keyword).
- **OP02-038 Nekomamushi** "[Blocker]" only: override keyword, no script.
- **OP02-042 Yamato** "Also treat this card's name as [Kouzuki Oden] according to the rules. [On Play] Rest up to 1 of your opponent's Characters with a cost of 6 or less." `rules.alsoNamed` as EB02-016.
- **OP02-044 Wanda** "[On Play] Play up to 1 [Minks] type Character card other than [Wanda] with a cost of 3 or less from your hand." Another copy of Wanda is excluded by name.
- **OP02-045 Three Sword Style Oni Giri** "[Counter] Up to 1 of your Leader or Character cards gains +6000 power during this battle. Then, play up to 1 Character card with a cost of 3 or less and no base effect from your hand. [Trigger] Rest up to 1 of your opponent's Leader or Character cards with a cost of 5 or less." "Then" is its own sentence, so the play happens when nobody was chosen for the power. The Trigger uses `any [category Leader, cost <= 5]` so the opposing Leader is eligible (M6b-Q48; OP03-028's shape).
- **OP02-046 Diable Jambe Venaison Shoot** "[Main] K.O. up to 1 of your opponent's rested Characters with a cost of 4 or less. [Trigger] Play up to 1 Character card with a cost of 4 or less and no base effect from your hand."

Test notes: OP02-001 (Newgate Leader) is the Leader in the Moby Dick tests (its only text is an [End of Your Turn] that never fires there). OP12-002 and OP17-040 are the [Edward.Newgate] Characters (with and without the type). OP07-103, -104, -107 are {Straw Hat Crew} vanillas without {FILM}. The OP02-023 tests plant an [Activate: Main] with a Life-to-hand cost on a vanilla (`withAbilities`).

No engine bugs found. No Any-number-in-deck card in this group.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 13 | OP02-023 | engine/test/cards/OP02-023.test.ts | with 1 Life the condition holds ("3 or less" counts the current Life, Q13) |
| 14 | OP02-023 | engine/test/cards/OP02-023.test.ts | [Main]: with 3 Life, your own Life-to-hand costs cannot be paid this turn (Q14) |
| 15 | OP02-023 | engine/test/cards/OP02-023.test.ts | with 4 or more Life the effect can be activated but nothing happens (Q15) |
| 16 | OP02-024 | engine/test/cards/OP02-024.test.ts | [Your Turn] with 1 Life: [Edward.Newgate] Leader and {Whitebeard Pirates} Characters gain +2000 (Q16) |
| 17 | OP02-024 | engine/test/cards/OP02-024.test.ts | a Character [Edward.Newgate] with the type gains +2000 once, not +4000 (Q17) |
| 26 | OP02-027 | engine/test/cards/OP02-027.test.ts | with all DON!! rested it is not K.O.'d by an opponent's effect (Q26) |
| 27 | OP02-027 | engine/test/cards/OP02-027.test.ts | a DON!! card given to a Character breaks the condition (Q27) |
| 28 | OP02-030 | engine/test/cards/OP02-030.test.ts | [On K.O.]: plays a green {Land of Wano} Character with a cost of exactly 3 from the deck, then shuffles (Q28) |
| 29 | OP02-030 | engine/test/cards/OP02-030.test.ts | the deck is shuffled even when no Character is played (Q29) |
| 30 | OP02-031 | engine/test/cards/OP02-031.test.ts | [Yamato], treated as [Kouzuki Oden], counts (Q30) |
| 31 | OP02-035 | engine/test/cards/OP02-035.test.ts | [Activate: Main] rest 1 DON!! and return this Character to the hand: plays a Character with a cost of 3 from the hand (Q31) |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-02 | OP02-023 You May Be a Fool...but I Still Love You | "you cannot add Life cards to your hand using your own effects" (audit R1) | Stops your own Life-to-hand effects and costs; damage still takes Life to the hand | The mandatory effect of the Leader is not "using your own effects" | engine/test/cards/OP02-023.test.ts |
| OP-02 | OP02-024 Moby Dick | "your [Edward.Newgate] and all your Characters with a type including "Whitebeard Pirates"" (audit R17) | A Character [Edward.Newgate] without the type also gains +2000; one +2000 for one that has both (Q16, Q17) | Only the Leader [Edward.Newgate] by name | engine/test/cards/OP02-024.test.ts |
| OP-02 | OP02-027 Inuarashi | "If all of your DON!! cards are rested" (audit R8) | No active DON!! in the cost area and none given; with no DON!! on the field the condition holds | It needs at least 1 DON!! | engine/test/cards/OP02-027.test.ts |
| OP-02 | OP02-030 Kouzuki Oden | "[Activate: Main] [Once Per Turn] (3): Set this Character as active." (audit R18) | The 3 DON!! can be rested while Oden is already active (nothing is set) | Only while rested | engine/test/cards/OP02-030.test.ts |
