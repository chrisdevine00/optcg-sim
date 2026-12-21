# P-rest scripting, group 2 of 2 (Task 15): readings

Start: Mon Dec 21 13:37:40 EST 2026. End: Mon Dec 21 14:10:02 EST 2026.

Cards (19, all scripted; `verified: true` except the eight with no English official source, P-114, P-136, P-138, P-139, P-140, P-142, P-147, P-148, which are `verified: false` under the ADR 0007 exception of DECISIONS 2026-12-21): P-090, P-091, P-092, P-098, P-099, P-102, P-104, P-106, P-112, P-113, P-114, P-115, P-136, P-138, P-139, P-140, P-142, P-147, P-148. P-097 is not in this group (gap card). One line per reading, with the card text.

## Sources of the unverified cards

The audit found no readable source beyond optcgapi for the 7 Live Action promos and only Limitless for P-114. The **official Japanese card list** (`https://www.onepiece-cardgame.com/cardlist/?freewords=<ID>`, read by hand with a web reader on 2026-12-21; unlike the English list it carries all of them) gives each card's full text, stats and traits. It was read for P-114, P-136, P-138, P-139, P-140, P-142, P-147, P-148 and each override cites it. Findings (English wording is rebuilt from the Japanese; Bandai's English print has not been read):

- **P-136 Usopp** (optcgapi: "[Activate:Main] Give up to 1 rested DON!! card to 1 of your {Land of Wano} type Leader or Character cards.") The Japanese text has the cost "rest this Character" and the type {Straw Hat Crew} (checked twice): override text "[Activate: Main] You may rest this Character: Give up to 1 rested DON!! card to your {Straw Hat Crew} type Leader or 1 of your {Straw Hat Crew} type Characters." No Once Per Turn.
- **P-142 Merry Go** (optcgapi text garbled, audit R10): the Japanese text reads "If your {Straw Hat Crew} type Character with an original power of 8000 or less would be K.O.'d, you may place this Stage in the trash instead." Override text: "If your {Straw Hat Crew} type Character with 8000 base power or less would be K.O.'d, you may trash this Stage instead." (The coordinator asked for no reconstruction unless another source gave the full text; this source does.)
- **P-147** is "Miss.Valentine(Mikita)" and **P-148** "Mr.3(Galdino)" (the Japanese names carry the parenthesis): `fields.name` overrides. P-147's stray hyphen is patched. P-140 and P-148 get `keywords: ["Blocker"]`. P-139's "[DON!!×1]" is patched to "[DON!! x1]" (the optional-cost test needs the spelling every other card has).
- **P-114**: Japanese text and block icon 4 match Limitless (block 4); `keywords: ["Blocker"]`.
- The Japanese list shows block icon 5 for the seven Live Action promos. That is the Japanese block numbering, not read as an English block: they stay in the `gaps` of `cards/format/standard.json` (lead's file).
- P-090, P-092, P-102, P-104, P-106, P-112: read by hand against the official English list (series 569901, cache of 2026-10-28), no change in text; overrides added with `verified: true` and no keyword.

## Readings

- **P-090 Charlotte Smoothie** "[Opponent's Turn] [On K.O.] DON!! −1: Play up to 1 "Big Mom Pirates" type Character card with a cost equal to or less than the number of DON!! cards on your opponent's field other than [Charlotte Smoothie] from your hand." (R5) "Other than [Charlotte Smoothie]" names the card played; the DON!! count is the opponent's whole field (cost area and given); the pick is on public facts and asked at max 0 with nothing to play.
- **P-091 Shirahoshi** "[On Play] Play up to 1 "Neptunian" or "Fish-Man Island" type Character card with a cost of 5 or less from your hand. [Activate: Main] You may rest this Character: Up to 1 of your "Neptunian" type Characters can attack Characters on the turn in which it is played." `Rush: Character` granted for the turn to up to 1 Neptunian Character; any Neptunian may be picked, only one played this turn gains anything; Shirahoshi is not {Neptunian}.
- **P-092 Koby** "[Opponent's Turn] Give this Character −3000 power. [When Attacking] If your Leader has the "Navy" type, your Leader's base power becomes 7000 until the end of your opponent's next turn." Effect `if` (no colon); base power set, buffs stay on top.
- **P-098 Buggy** "[On Play] If you do not have 5 Characters with a cost of 5 or more, place this Character at the bottom of the owner's deck." Buggy (cost 10) counts himself; current cost; own Characters only.
- **P-104 Shanks** "If either you or your opponent has 10 DON!! cards on the field, this Character cannot be removed from the field by your opponent's effects." Read continuously (QA-PROMO Q30).
- **P-106 Monkey.D.Luffy** "[End of Your Turn] You may turn 1 card from the top of your Life cards face-up: Set up to 1 of your {Egghead} type Characters as active." `turnLifeFaceUp` needs a face-down top card (QA-PROMO Q31); Luffy is {Egghead} and may set himself.
- **P-112 Nami** "[On Play] If your Leader is [Nami], give up to 1 rested DON!! card to your Leader. Then, play up to 1 Character card with a cost of 2 or less from your hand." (R9) The condition covers both sentences; the give is "up to 1" (the engine asks the pick at min 0), the play does not depend on it.
- **P-114 Roronoa Zoro** "[End of Your Turn] If you have any active DON!! cards, set this Character as active." No colon: effect `if`; given DON!! are not active DON!!.
- **P-142 Merry Go** (R10) as above: any cause (battle and effects), printed base power, optional, no Once Per Turn.
- **P-147 Miss.Valentine(Mikita)** "If there is a Character with a cost of 0 or with a cost of 8 or more, this Character gains +2000 power." "A Character" is either player's, current cost, continuous. "[On K.O.] Add up to 1 Character card with a type including "Baroque Works" from your trash to your hand." No cost limit.
- **P-148 Mr.3(Galdino)** "[Activate: Main] [Once Per Turn] If there is a Character with a cost of 0 or with a cost of 8 or more, give up to 1 rested DON!! card to your Leader or 1 of your Characters." Colon-less "If" (DECISIONS 2026-11-24): offered and spends its Once Per Turn when the check fails.
- P-099, P-102, P-113, P-115, P-138, P-139, P-140: no reading beyond the audit's shapes (P-113's [Blocker] is gained, not printed: `keywords` empty; P-136's cost: see above).

Stand-ins changed (listed for the lead): `engine/test/cards/EB03-041.test.ts` (P-092 as `SWORD7`: its abilities stripped with `withAbilities`, the test checks Kujyaku's +2000), `engine/test/independent/cards/op14/OP14-087.test.ts` and `kit-op14d.ts` (P-147 now prints the same name as the excluded [Miss.Valentine(Mikita)], so the "similar name" stand-in is OP14-088 [Miss.MerryChristmas(Drophy)]). `engine/test/cards/EB02-033.test.ts` (P-142 as a [Merry Go] name candidate) passes unchanged. No card needs a `DECK_RULES` entry.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-PROMO Q30 | P-104 | engine/test/cards/P-104.test.ts | QA-PROMO Q30: the opponent's DON!! −1 that brings the count from 10 to 9 lets the same effect K.O. it |
| QA-PROMO Q31 | P-106 | engine/test/cards/P-106.test.ts | QA-PROMO Q31: not usable when the top Life card is already face-up |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| P | P-090 | "number of DON!! cards on your opponent's field other than [Charlotte Smoothie]" | the exclusion names the card played; the count is the opponent's whole field (cost area and given) | none sensible | engine/test/cards/P-090.test.ts |
| P | P-112 | "If your Leader is [Nami], give ... Then, play up to 1 Character card ..." | the condition covers both sentences | the play happens with any Leader | engine/test/cards/P-112.test.ts |
| P | P-142 | whole text (garbled on optcgapi) | rebuilt from the official Japanese list: original (base) power 8000 or less, any cause, may trash the Stage instead; Bandai's English print not read | the English print words it differently | engine/test/cards/P-142.test.ts |
| P | P-136 | "[Activate: Main] You may rest this Character: Give up to 1 rested DON!! card to your {Straw Hat Crew} type Leader or 1 of your {Straw Hat Crew} type Characters." | the Japanese list's cost and type, not optcgapi's {Land of Wano} with no cost | optcgapi's text (no cost, {Land of Wano}) | engine/test/cards/P-136.test.ts |
| P | P-091 | "Up to 1 of your "Neptunian" type Characters can attack Characters on the turn in which it is played" | `Rush: Character` granted this turn to any picked Neptunian | only a Character played this turn may be picked | engine/test/cards/P-091.test.ts |
| P | P-147 | "If there is a Character with a cost of 0 or with a cost of 8 or more" | any Character of either player, this one included | your own Characters only | engine/test/cards/P-147.test.ts |
| P | P-147, P-148 | card names | "Miss.Valentine(Mikita)" and "Mr.3(Galdino)" as on the Japanese list and every other printing | the short names optcgapi gives | engine/test/cards/P-147.test.ts |
