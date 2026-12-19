# EB-01 scripting, group 2: readings

Started: Fri Dec 18 21:41:41 EST 2026. Finished: Fri Dec 18 21:58:59 EST 2026.

Cards (24, all `verified: true`, none left unscripted): EB01-030, 031, 033, 034, 035, 036, 037, 039, 040, 042, 043, 044, 045, 046, 048, 049, 050, 051, 053, 054, 057, 058, 060, 061. Every card has an [On Play], [Activate], [Counter], [Trigger] or permanent text, so none is a printed-keyword-only card. No engine primitive was missing. Overrides verified at scripting (Limitless set page and card pages and the official list, read 2026-12-18): EB01-036 (Rush, types), -039 (typo), -051 ([Trigger]; Limitless prints the type CP9), -060 (stray word), -061 (name); the other 19 were already `verified: true`.

One line per reading, with the card text.

- **EB01-030 Loguetown** "[Activate: Main] You may place this card and 1 card from your hand at the bottom of your deck in any order: Draw 2 cards." Two move costs in the order written (this Stage first, then the hand card, M6b-Q73 as OP10-026), so the order is not asked; not offered with an empty hand. "[Trigger] Play this card." plays the Stage.
- **EB01-031 Kalifa** "[On Play] DON!! −1: If your Leader has the [Water Seven] type, add up to 2 Character cards with a cost of 4 or less from your trash to your hand." The If is after the colon, so an effect condition (B3A-R1): the DON!! is returned and nothing happens with another Leader. Current cost; Characters only.
- **EB01-033 Blueno** "[On Play] DON!! −1: If your Leader has the [Water Seven] type, play up to 1 [Water Seven] type Character card with a cost of 5 other than [Blueno] from your hand or trash." One pick over hand and trash together (as EB03-042); cost exactly 5; another [Blueno] is excluded by name.
- **EB01-034 Ms. Wednesday** "[Blocker] [On Your Opponent's Attack] [Once Per Turn] DON!! −1: If your Leader's type includes "Baroque Works", add up to 1 DON!! card ... set it as active." `typeIncludes`; the DON!! count is asked (1 or None); the OPT is spent only when the cost is paid.
- **EB01-035 Ms. Monday** "[On Play] If your Leader's type includes "Baroque Works", up to 1 of your Leader or Character cards gains +1000 power during this turn." Your own cards only, this Character included. "[Trigger] DON!! −1: Play this card." Needs a DON!! on the field.
- **EB01-036 Minochihuahua** "[Rush] [On K.O.] If your Leader has the [Impel Down] type, add up to 1 DON!! card from your DON!! deck and rest it." Rush keyword; the DON!! comes in rested; a K.O. of any cause. The types fix (no Baroque Works) is checked: a Baroque Works Leader does not qualify.
- **EB01-037 Mr. 9** "[On Your Opponent's Attack] [Once Per Turn] DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 2 or less." Current cost.
- **EB01-039 Conquerer of Three Worlds Ragnaraku** "[Main] DON!! −1: K.O. up to 1 of your opponent's Characters with a cost of 8 or less." (as OP05-077: the Event's cost is optional and asked); "[Trigger] Add up to 1 DON!! card ... set it as active."
- **EB01-040 Kyros (Leader)** "[Activate: Main] [Once Per Turn] You may turn 1 card from the top of your Life cards face-up: K.O. up to 1 of your opponent's Characters with a cost of 0." As EB03-056; QA-EB01 Q15: the top Life card must be face-down. Current cost 0 (a cost-1 Character lowered to 0 is a target).
- **EB01-042 Scarlet** "[Activate: Main] You may trash this Character: Play up to 1 [Dressrosa] type Character card with a cost of 3 or less other than [Scarlet] from your hand rested. Then, give up to 1 of your opponent's Characters −2 cost during this turn." The -2 is a plain "Then" sequence: given even when nothing was played. QA-EB01 Q16: the played card's [On Play] resolves after the whole effect and sees the -2.
- **EB01-043 Spandine** "[On Play] You may place 3 cards with a type including "CP" from your trash at the bottom of your deck in any order: Play up to 1 Character card with a type including "CP" and a cost of 4 or less other than [Spandine] from your trash rested." Cost: exactly 3 `typeIncludes: CP` cards from the trash, the player orders them (as OP05-093); the cards placed are in the deck, so they cannot be the one played.
- **EB01-044 Funkfreed** "[Activate: Main] You may rest this Character: Up to 1 of your [Spandam] Characters gains +3000 power during this turn." By name, your Characters only; not offered while rested.
- **EB01-045 Brook** "[On Play] If your opponent has a Character with a cost of 0, this Character gains [Rush] during this turn." The condition is read once when the effect resolves (QA-EB01 Q17: kept when it ends); current cost.
- **EB01-046 Brook** "[On Play]/[When Attacking] Give up to 1 of your opponent's Characters −1 cost during this turn. Then, K.O. up to 1 of your opponent's Characters with a cost of 0." One ability on two timings; the K.O. reads the cost after the -1; both "up to 1".
- **EB01-048 Laboon** "[Activate: Main] You may rest this Character: Give up to 1 of your opponent's Characters −4 cost during this turn." The shown cost stops at 0.
- **EB01-049 T-Bone** "[On Play] K.O. up to 1 of your opponent's Characters with a cost of 2 or less." Current cost.
- **EB01-050 ...I Want to Live!!** "[Counter] If you have 30 or more cards in your trash, add up to 1 card from the top of your deck to the top of your Life cards." The Event is in the trash when it resolves (R13, CR 8-4-2), so 29 before is enough; the card goes face-down; "up to 1" is asked as an optional.
- **EB01-051 Finger Pistol** "[Main] You may trash 2 cards from the top of your deck: K.O. up to 1 of your opponent's Characters with a cost of 5 or less." `costOptional` and `mill: 2`; QA-EB01 Q19: not payable with 1 or fewer cards in the deck. "[Trigger] Activate this card's [Main] effect."
- **EB01-053 Gastino** "[On Play] Place up to 1 of your opponent's Characters with a cost of 3 or less at the top or bottom of your opponent's Life cards face-up." As OP08-069 (top or bottom chosen). "[Trigger] Give up to a total of 2 of your opponent's Leader or Character cards −3000 power during this turn." One pick of up to 2 over Leader and Characters.
- **EB01-054 Gan.Fall** "[Blocker] [On Play] If your opponent has 1 or less Life cards, K.O. up to 1 of your opponent's Characters with a cost of 3 or less." Their Life only; 0 counts.
- **EB01-057 Shirahoshi** "When this Character is K.O.'d by your opponent's effect, add up to 1 card from the top of your deck to the top of your Life cards. [Blocker]" R11: `onKO` with `koCause: 'opponentEffect'` (OP11-024); not a battle K.O., not your own effect; the card goes face-down.
- **EB01-058 Mont Blanc Cricket** "[DON!! x1] [Your Turn] If you have 2 or less Life cards, this Character gains +2000 power." A permanent: `donGiven: 1` (1 or more), your turn, your Life <= 2, read continuously.
- **EB01-060 Did Someone Say...Kami?** "[Main] Play up to 1 [Enel] with a cost of 7 or less from your hand or trash. Then, trash cards from the top of your Life cards until you have 1 Life card." One pick over hand and trash; the Life trashing is a plain "Then" (it happens even if nothing was played); QA-EB01 Q24: with 1 or 0 Life it changes nothing. "[Trigger] Draw 2 cards and trash 1 card from your hand."
- **EB01-061 Mr.2.Bon.Kurei(Bentham)** "[On Play] Add up to 1 DON!! ... set it as active. [When Attacking] Select up to 1 of your opponent's Characters. This Character's base power becomes the same as the selected Character's power during this turn." As OP16-104 (`refStat`); QA-EB01 Q25: a 5000 Character selected with 1 DON!! given makes this one 6000.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 15 | EB01-040 | engine/test/cards/EB01-040.test.ts | EB01-040 Kyros > QA-EB01 Q15: with the top Life card already face-up the effect cannot be used |
| 16 | EB01-042 | engine/test/cards/EB01-042.test.ts | EB01-042 Scarlet > QA-EB01 Q16: the played Character's [On Play] sees the -2 cost (cost 3 becomes 1 and can be returned) |
| 17 | EB01-045 | engine/test/cards/EB01-045.test.ts | EB01-045 Brook > QA-EB01 Q17: [Rush] is kept when the opponent no longer has a cost-0 Character |
| 19 | EB01-051 | engine/test/cards/EB01-051.test.ts | EB01-051 Finger Pistol > QA-EB01 Q19: with 1 or fewer cards in the deck the cost cannot be paid |
| 24 | EB01-060 | engine/test/cards/EB01-060.test.ts | EB01-060 Did Someone Say...Kami? > QA-EB01 Q24: with 1 or 0 Life the Life is unchanged |
| 25 | EB01-061 | engine/test/cards/EB01-061.test.ts | EB01-061 Mr.2.Bon.Kurei(Bentham) > QA-EB01 Q25: a selected 5000 Character with 1 DON!! given makes this Character 6000 |

Q16 is tested with OP10-044 Cub (a scripted {Dressrosa} cost-1 Character whose [On Play] reads the cost) because OP04-082 Kyros has no script.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| EB-01 | EB01-030 | "place this card and 1 card from your hand at the bottom of your deck in any order" | Two costs in the order written, this Stage first, so the order is not asked (M6b-Q73) | The player chooses which goes last | engine/test/cards/EB01-030.test.ts |
| EB-01 | EB01-042 | "Then, give up to 1 of your opponent's Characters −2 cost" | A plain sequence: the -2 is given even when no Character was played | Only when a Character was played | engine/test/cards/EB01-042.test.ts |
| EB-01 | EB01-046 | "−1 cost ... Then, K.O. ... a cost of 0" | The K.O. reads the cost after the -1, and may take another cost-0 Character | The K.O. reads the cost before the -1 | engine/test/cards/EB01-046.test.ts |
| EB-01 | EB01-050 | "If you have 30 or more cards in your trash" | The Event is in the trash when it resolves, so 29 before is enough (CR 8-4-2) | The count before the Event is played | engine/test/cards/EB01-050.test.ts |
| EB-01 | EB01-057 | "K.O.'d by your opponent's effect" | `koCause: 'opponentEffect'`: a battle K.O. and your own effects do not count | none | engine/test/cards/EB01-057.test.ts |
| EB-01 | EB01-060 | "Then, trash cards from the top of your Life cards until you have 1 Life card" | A plain sequence: done even when no [Enel] was played; with 1 or 0 Life nothing (Q24) | Only after a Character was played | engine/test/cards/EB01-060.test.ts |

Notes for the lead: `cards/data` (EB-01.json, manifest.json) were regenerated by `npm run cards:update` (no --refresh) for the five verified overrides; expect a merge on those files. `cards/test/measure.test.ts` (coverage report is up to date) fails until `npm run cards:measure` is rerun after merging. No `DECK_RULES` entry is needed (no "any number" card in this group). No engine bugs found.
