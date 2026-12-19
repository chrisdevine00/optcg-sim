# OP-03 scripting, group 3 of 5: readings

Started: Sat Dec 19 12:33 EST 2026. Ended: Sat Dec 19 13:08 EST 2026 (about 35 minutes, much of it waiting on a loaded machine).

Cards: OP03-042, 045, 049, 050, 053, 054, 055, 056, 057, 059, 060, 062, 063, 064, 065, 066, 067, 068, 069 (19 cards, all `verified: true`). OP03-065 is a [Blocker]-only card: a verified override with `keywords: ["Blocker"]`, no script. 18 scripts, none left unscripted, no gap used. Every card's data text, [Trigger] and types were compared by hand with the cached official card list (series 569103): all match; the OP03-042 bracket fix agrees with the official list. Printed keywords added to the overrides: [Blocker] on 045, 050, 063, 065; [Banish] on 068. One line per reading, with the card text.

- **OP03-042 Usopp's Pirate Crew** "[On Play] Add up to 1 blue [Usopp] from your trash to your hand." A trash pick on name `Usopp` and color Blue (such as EB02-022; a green or red [Usopp] does not qualify); "up to 1" may add nothing.
- **OP03-045 Carne** "[Opponent's Turn] If you have 20 or less cards in your deck, this Character gains +3000 power." A permanent with `opponentsTurn` and a deck count of 20 or less, read live (21 gives nothing).
- **OP03-049 Patty** "[On Play] If you have 20 or less cards in your deck, return up to 1 Character with a cost of 3 or less to the owner's hand." Audit R17: either player's Character, Patty herself included (cost 3). The deck size is public, so the "If" is an ordinary effect condition.
- **OP03-050 Boodle** "[On K.O.] You may trash 1 card from the top of your deck." An optional auto ability (`optional: true`), any cause of K.O.
- **OP03-053 Yosaku & Johnny** "[DON!! x1] If you have 20 or less cards in your deck, this Character gains +2000 power." A permanent with `donGiven: 1` (1 or more) and the deck count.
- **OP03-054 Usopp's Rubber Band of Doom!!!** "[Counter] ... +2000 ... Then, you may trash 1 card from the top of your deck." / "[Trigger] Draw 1 card and you may trash 1 card from the top of your deck." The deck trash is a `may` step after the power; QA-OP03 Q25 (decline it and keep the +2000) and Q26 (the [Trigger] draw is mandatory, only the trash is optional).
- **OP03-055 Gum-Gum Giant Gavel** "[Counter] You may trash 1 card from your hand: Up to 1 of your Leader gains +4000 power during this battle. Then, you may trash 2 cards from the top of your deck." Audit R18: the deck trash is part of the effect, so a declined hand cost gives neither the +4000 nor the deck trash; QA-OP03 Q27 (the +4000 without the deck trash). "[Trigger] Return up to 1 Character with a cost of 4 or less": either player's Character (OP04-044 practice).
- **OP03-056 Sanji's Pilaf** "[Main] Draw 2 cards. [Trigger] Activate this card's [Main] effect." `activate` of its own `main` (EB01-020's form). It is the stand-in "Event with no script" in many helpers (`EVENT`); playing it now draws 2, and every test that used it still passes.
- **OP03-057 Three Thousand Worlds** "[Main] Place up to 1 Character with a cost of 5 or less at the bottom of the owner's deck. [Trigger] ... 3 or less." Either player's Character (OP04-056's reading).
- **OP03-059 Kaku** "[When Attacking] DON!! -1: This Character gains [Banish] during this battle." `donMinus: 1` cost (optional by construction, payable from rested DON!!), a `grant` of Banish for `battle` (OP04-071's form); with Banish a hit trashes the Life card without its [Trigger].
- **OP03-060 Kalifa** "[When Attacking] DON!! -1: Draw 2 cards and trash 1 card from your hand." As OP10-045 with a DON!! -1 cost and no Once Per Turn on the text; the trash is exactly 1 and may be a drawn card.
- **OP03-062 Kokoro** "Look at 5 ...; reveal up to 1 [Water Seven] type card other than [Kokoro] ...; place the rest at the bottom in any order." OP06-050's shape: the quoted bracket type is the exact type {Water Seven}; the search may take nothing.
- **OP03-063 Zambai** "[On Play] DON!! -1: If your Leader has the [Water Seven] type, draw 1 card." The Leader check follows the cost colon, so it is an effect `if`: with another Leader the DON!! is still returned and nothing is drawn (OP04-061's reading).
- **OP03-064 Tilestone / OP03-068 Minozebra** "[On K.O.] If your Leader has the [Galley-La Company] / [Impel Down] type, add up to 1 DON!! card from your DON!! deck and rest it." EB01-036's shape; any cause of K.O.; "up to 1" may add none. OP03-068 has [Banish] (keyword in the script and the override).
- **OP03-066 Paulie** "[On Play] (2): Add up to 1 DON!! card from your DON!! deck and set it as active. Then, if you have 8 or more DON!! cards on your field, K.O. up to 1 of your opponent's Characters with a cost of 4 or less." Cost `restDon: 2`; the "Then, if" is inside the effect and counts DON!! on the field after the add (QA-OP03 Q28); adding none (the count "up to 1") leaves the count where it was. The K.O. is "up to 1" and its candidates are the opponent's Characters with a current cost of 4 or less.
- **OP03-067 Peepley Lulu** "[DON!! x1][When Attacking] If your Leader has the [Galley-La Company] type, add up to 1 DON!! card ... and rest it." `donGiven: 1` on the ability (read at the event); the Leader check is an effect `if`.
- **OP03-069 Minorhinoceros** "[On K.O.] If your Leader has the [Impel Down] type, draw 2 cards and trash 1 card from your hand." OP06-082's shape with a trash of exactly 1, which may be a drawn card.

Test notes: {Galley-La Company}/{Water Seven} Leader is OP03-058 Iceburg (its text is cleared with `inert` in `helpers-op03g3.ts` so a later script cannot change the tests); {Impel Down} Leader is OP16-041, a neutral Leader is ST01-001. Stand-ins checked: OP03-056 (many helpers as `EVENT`), OP03-054 (EB05-008), OP03-059 (EB02-032), OP03-060 (EB01-033), OP03-069 (`IMPEL3` in helpers-aeb2g2 and OP11-076): the suite still passes with the scripts in place.

No engine bugs found. No `DECK_RULES` entry needed (no card here has "any number of this card in your deck").

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| 25 | OP03-054 | engine/test/cards/OP03-054.test.ts | QA-OP03 Q25: you may give the +2000 and decline the deck trash |
| 26 | OP03-054 | engine/test/cards/OP03-054.test.ts | QA-OP03 Q26: the draw is mandatory once the [Trigger] is activated; only the trash is optional |
| 27 | OP03-055 | engine/test/cards/OP03-055.test.ts | QA-OP03 Q27: you may give the +4000 and decline the deck trash |
| 28 | OP03-066 | engine/test/cards/OP03-066.test.ts | QA-OP03 Q28: with 7 DON!! on the field the added DON!! makes 8, so the K.O. is available |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-03 | OP03-049 Patty | "return up to 1 Character with a cost of 3 or less to the owner's hand" (audit R17) | Either player's Character, Patty herself included | The opponent's only | engine/test/cards/OP03-049.test.ts |
| OP-03 | OP03-055 Gum-Gum Giant Gavel | "You may trash 1 card from your hand: ... Then, you may trash 2 cards from the top of your deck." (audit R18) | The deck trash belongs to the effect: a declined hand cost gives neither the +4000 nor the deck trash | The deck trash without the cost | engine/test/cards/OP03-055.test.ts |
