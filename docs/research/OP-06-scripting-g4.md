# OP-06 scripting, group 4 of 4: readings

Started 2026-12-18 19:55 EST, finished 2026-12-18 20:12 EST (about 17 minutes of wall time for 24 scripts and 24 test files).

Cards: OP06-087, 088, 089, 090, 091, 092, 093, 095, 096, 097, 098, 099, 100, 101, 103, 104, 107, 108, 109, 112, 113, 116, 117, 118, 119 (25 cards). 24 are scripted. **OP06-087 Cerberus is not scripted**: its only text is the printed [Blocker] keyword (override `verified: true`, `keywords: ["Blocker"]`), and a keyword-only card needs no script (as OP04-077 Ideo). No gap card is in this group. Overrides of OP06-092, -103 and -116 were `verified: false` (the lead's text fixes); I read each Limitless page on 2026-12-18 (effect, [Trigger], cost, types), found no difference from the fixed text, and set `verified: true` with the source. The data was regenerated with `npm run cards:update` (no --refresh).

Test notes: Leaders used are inert where a test puts them: OP06-080 ({Thriller Bark Pirates}), OP04-039 ({Dressrosa}), ST09-001 ({Land of Wano}), OP15-058 ([Enel]), OP08-098 ({Shandian Warrior}). Helpers: `engine/test/cards/helpers-op06g4.ts`.

## Readings (one line per card, with the card text)

- **OP06-088 Sai** "If your Leader has the [Dressrosa] type and is active, this Character gains +2000 power." A permanent on both turns; "active" is read live (a Leader that attacked is rested, so the bonus is gone during that battle).
- **OP06-089 Taralan** "[On Play] / [On K.O.] Trash 3 cards from the top of your deck." Your deck only; fewer than 3 cards: as many as there are.
- **OP06-090 Dr. Hogback** "You may return 2 cards from your trash to the bottom of your deck in any order: Add up to 1 [Thriller Bark Pirates] type card other than [Dr. Hogback] from your trash to your hand." Exactly 2 trash cards (any cards, TBP ones included) as the cost, in the owner's order (OP08-081); the add is "up to 1" and may be left empty; a card of the same name [Dr. Hogback] is excluded by name.
- **OP06-091 Victoria Cindry** "[On Play] If your Leader has the [Thriller Bark Pirates] type, trash 5 cards from the top of your deck." Same wording as OP15-084; Q59: never the opponent's deck.
- **OP06-092 Brook** "[On Play] Choose one: Trash up to 1 of your opponent's Characters with a cost of 4 or less. / Your opponent places 3 cards from their trash at the bottom of their deck in any order." Mode 1 is a move to the trash (no K.O.: Q45, Q46); mode 2 is chosen by the opponent, exactly 3, fewer: all (Q47), the opponent orders.
- **OP06-093 Perona** "[On Play] If your opponent has 5 or more cards in their hand, choose one: ..." The hand size is public, so the `if` gates the choice; the opponent picks their own discard.
- **OP06-095 Shadows Asgard** "[Main] / [Counter] Your Leader gains +1000 power during this turn. Then, you may K.O. any number of your [Thriller Bark Pirates] type Characters with a cost of 2 or less. Your Leader gains an additional +1000 power during this turn for every Character K.O.'d." One ability for both timings (ability id `main`); "any number" is the pick itself (none = decline); the extra +1000 is counted from the Characters chosen (see the Readings table, R12). Trigger: draw 2 then trash exactly 1.
- **OP06-096 ...Nothing...at All!!!** "[Counter] You may add 1 card from the top of your Life cards to your hand: Your Characters with a cost of 7 or less cannot be K.O.'d in battle during this turn." Optional cost (`lifeToHand` top, not damage, no [Trigger]); the protection marks the Characters on the field at resolution (OP08-038); the [Trigger] activates the [Counter] and asks its cost.
- **OP06-097 Negative Hollow** "[Main] Trash 1 card from your opponent's hand." Chosen by you face-down, so at random (R13); nothing happens with an empty hand. [Trigger]: activates the [Main].
- **OP06-098 Thriller Bark** "[Activate: Main] (1) You may rest this Stage: If your Leader has the [Thriller Bark Pirates] type, play up to 1 [Thriller Bark Pirates] type Character card with a cost of 2 or less from your trash rested." Costs 1 DON!! and resting the Stage; the Leader check follows the colon, so it is an effect `if` (the cost is paid with another Leader, nothing is played).
- **OP06-099 Aisa** "[On Play] Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top or bottom of the Life cards." As EB02-053.
- **OP06-100 Inuarashi** "[DON!! x2][When Attacking] You may trash 1 card from your hand: K.O. up to 1 of your opponent's Characters with a cost equal to or less than the number of your opponent's Life cards." The Life count is read when the effect resolves; the cost needs a hand card. [Trigger] with the Life check as an effect `if`.
- **OP06-101 O-Nami** "[On Play] Up to 1 of your Leader or Character cards gains [Banish] during this turn." O-Nami herself may be chosen. [Trigger]: K.O. up to 1 Character with cost 5 or less.
- **OP06-103 Kawamatsu** "[When Attacking] You may trash 2 cards from your hand: Add up to 1 of your Characters with 0 power to the top or bottom of the owner's Life cards face-up." Power exactly 0, current (a power below 0 does not qualify, Q49); the end is chosen by the player. The [Trigger] was restored by the lead's override (verified here).
- **OP06-104 Kikunojo** "[On K.O.] If your opponent has 3 or less Life cards, add up to 1 card from the top of your deck to the top of your Life cards." Not a Life-to-hand move; the card is added face-down as for any deck-to-Life move.
- **OP06-107 Kouzuki Momonosuke** "[On Play] Add up to 1 of your "Land of Wano" type Characters other than [Kouzuki Momonosuke] to the top or bottom of the owner's Life cards face-up." Excluded by name, so another card called [Kouzuki Momonosuke] (OP01-041) is excluded too (Q51).
- **OP06-108 Tenguyama Hitetsu** Trigger only: "Up to 1 of your [Land of Wano] type Leader or Character cards gains +2000 power during this turn."
- **OP06-109 Denjiro** "[DON!! x2] If your opponent has 3 or less Life cards, this Character cannot be K.O.'d by effects." Effects of either player (a cost included); a battle K.O. is not stopped.
- **OP06-112 Raizo** "[When Attacking] You may trash 1 card from your hand: Rest up to 1 of your opponent's DON!! cards." Only active DON!! in the cost area can be rested; with none, the cost is still paid.
- **OP06-113 Raki** "If you have a [Shandian Warrior] type Character other than [Raki], this Character gains [Blocker]." Characters only (not the Leader); a second [Raki] does not count; read live when the Blocker is declared.
- **OP06-116 Reject** "[Main] Choose one: K.O. ... / If your opponent has 1 Life card, deal 1 damage to your opponent. Then, add 1 card from the top of your Life cards to your hand." The "Then" is part of the damage mode only (Q61; m6b review R1 reversed R15).
- **OP06-117 The Ark Maxim** "[Activate: Main][Once Per Turn] You may rest this card and 1 of your [Enel] cards: K.O. all of your opponent's Characters with a cost of 2 or less." See R3.
- **OP06-118 Roronoa Zoro** "[When Attacking][Once Per Turn](1): Set this Character as active. [Activate:Main][Once Per Turn](2): Set this Character as active." Two separate Once Per Turn abilities; a declined [When Attacking] may be used on a later attack (Q55).
- **OP06-119 Sanji** "[On Play] Reveal 1 card from the top of your deck and play up to 1 Character with a cost of 9 or less other than [Sanji]. Then, place the rest at the bottom of your deck." See R16.

## Q&A coverage

| Q | Card | Test file | Test name |
| --- | --- | --- | --- |
| QA-OP06 Q45 | OP06-092 | engine/test/cards/OP06-092.test.ts | mode 1 does not fire the trashed Character [On K.O.] (Q&A OP06 Q45) |
| QA-OP06 Q46 | OP06-092 | engine/test/cards/OP06-092.test.ts | mode 1 is a trash, not a K.O.: it works on a Character that cannot be K.O.d (Q&A OP06 Q46) |
| QA-OP06 Q47 | OP06-092 | engine/test/cards/OP06-092.test.ts | mode 2 with fewer than 3 cards in the trash places all of them (Q&A OP06 Q47) |
| QA-OP06 Q49 | OP06-103 | engine/test/cards/OP06-103.test.ts | a power below 0 is not 0 (Q&A OP06 Q49) |
| QA-OP06 Q51 | OP06-107 | engine/test/cards/OP06-107.test.ts | cannot add itself or another card named [Kouzuki Momonosuke] (Q&A OP06 Q51) |
| QA-OP06 Q55 | OP06-118 | engine/test/cards/OP06-118.test.ts | declined [When Attacking] may still be used on a second attack (Q&A OP06 Q55) |
| QA-OP06 Q59 | OP06-091 | engine/test/cards/OP06-091.test.ts | never trashes the opponent's deck (Q&A OP06 Q59) |
| QA-OP06 Q61 | OP06-116 | engine/test/cards/OP06-116.test.ts | mode 2 with 2 opponent Life does nothing, and no Life card is added (Q&A OP06 Q61) |

Q56 (the PDF labels it OP06-083 Oars; the Zoro test also pins that a Character played this turn cannot attack after being set active) belongs to Oars in the ledger; it is not claimed here.

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
| --- | --- | --- | --- | --- | --- |
| OP-06 | OP06-095 Shadows Asgard | "for every Character K.O.'d" | The count is the Characters chosen to be K.O.'d (the selection is bound and counted before the K.O. resolves, since a card that moved zone is a new object); a K.O. that a replacement stops would still count. | Count only the Characters actually K.O.'d (audit R12). Needs a "K.O.'d count" primitive. | engine/test/cards/OP06-095.test.ts |
| OP-06 | OP06-097 Negative Hollow | "Trash 1 card from your opponent's hand" | You choose face-down, so the engine picks at random (OP17-075's reading, R13). | The opponent chooses. | engine/test/cards/OP06-097.test.ts |
| OP-06 | OP06-117 The Ark Maxim | "rest this card and 1 of your [Enel] cards" | A Leader or Character named Enel, active (R3). | Characters only. | engine/test/cards/OP06-117.test.ts |
| OP-06 | OP06-116 Reject | "Then, add 1 card from the top of your Life cards to your hand." | The add belongs to the second (damage) mode only, inside the 1-Life condition: QA-OP06 Q61 quotes that bullet with the "Then" in it; the K.O. mode adds nothing (m6b review R1, fixed). | The add follows either mode (the earlier reading, R15, rejected). | engine/test/cards/OP06-116.test.ts |
| OP-06 | OP06-119 Sanji | "Then, place the rest at the bottom of your deck." | The revealed card is placed at the bottom only when it was not played (R16). | None found. | engine/test/cards/OP06-119.test.ts |
| OP-06 | OP06-096 ...Nothing...at All!!! | "Your Characters with a cost of 7 or less cannot be K.O.'d in battle during this turn" | The protection marks the Characters on the field when it resolves (OP08-038, QA-OP08 Q6); a Character played later is not protected. | Every matching Character that turn, also later ones. | engine/test/cards/OP06-096.test.ts |
| OP-06 | OP06-109 Denjiro | "this Character cannot be K.O.'d by effects" | Effects of either player, a cost included (OP09-033 reading); battle K.O.s are not stopped. | Only the opponent's effects. | engine/test/cards/OP06-109.test.ts |
| OP-06 | OP06-112 Raizo | "Rest up to 1 of your opponent's DON!! cards" | Active DON!! in the opponent's cost area only; the cost is paid even when none can be rested. | None found. | engine/test/cards/OP06-112.test.ts |
