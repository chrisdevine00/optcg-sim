# OP-05 scripting, group 3 of 4: readings

Start: 2026-12-18 21:30 EST. End: 2026-12-18 21:43 EST.

Cards: OP05-058, 059, 060, 061, 062, 063, 064, 066, 067, 068, 069, 070, 071, 072, 073, 074, 075, 078, 079, 081, 082, 084, 085, 086, 087 (25 cards, all `verified: true`, all scripted; none needs an engine wave). OP05-059 and OP05-075 were verified against their Limitless pages on 2026-12-18 (the names "Let Us Begin the World of Violence!!!" and "Mr.1(Daz.Bonez)" agree with the lead's fixes). No card here is keyword-only. The [Blocker] of OP05-066, -074 and -085 is a printed keyword, kept in `keywords`; their other text is scripted.

- **OP05-058 It's a Waste of Human Life!!** "[Main] Place all Characters with a cost of 3 or less at the bottom of the owner's deck. Then, you and your opponent trash cards from your hands until you each have 5 cards in your hands. [Trigger] Place all Characters with a cost of 2 or less ..." Two moves (yours, then the opponent's) so each owner orders their own (Q24); two `forEach` hand trashes, the turn player first (Q23). The [Trigger] resolves on the opponent's turn, so the opponent places first (R8).
- **OP05-059** "[Main] If your Leader is multicolored, draw 1 card. Then, return up to 1 Character with a cost of 5 or less to the owner's hand." The return is not inside the multicolor condition (as OP05-115, R15 style). Any Character, either side.
- **OP05-060 Monkey.D.Luffy** "You may add 1 card from the top of your Life cards to your hand: If you have 0 or 3 or more DON!! cards on your field, add up to 1 DON!! ..." The DON!! condition is read at resolution, after the Life cost (R7); "DON!! cards on your field" is cost area plus given (R6).
- **OP05-061, -063, -068, -072** "If you have 8 or more DON!! cards on your field ..." `donOnField` >= 8 (R6); an effect `if`, so [DON!! x1] on OP05-061 gates the timing only.
- **OP05-062 O-Nami, OP05-086 Nefeltari Vivi** "If you have 10 DON!! cards / 10 or more cards in your trash, this Character gains [Blocker]." Permanents, read when Blocker is declared (Q25, Q31). O-Nami is not named Nami (Q26): no name clause.
- **OP05-064 Killer** "reveal up to 1 [Kid Pirates] type card other than [Killer]": the exact type, `not name Killer`; the rest to the bottom in any order.
- **OP05-066 Jinbe** "[Opponent's Turn] If you have 10 DON!! cards on your field, this Character gains +1000 power." Permanent with `opponentsTurn`.
- **OP05-067 Zoro-Juurou** "If you have 3 or less Life cards, add up to 1 DON!! ... active." `life <= 3` (0 included); the DON!! count is asked (up to 1).
- **OP05-069 Trafalgar Law, OP05-071 Bepo** "If your opponent has more DON!! cards on their field than you": the two totals compared (R6).
- **OP05-070 Fra-Nosuke** "[DON!! x1] If you have 8 or more DON!! ..., gains [Rush]." Permanent with `donGiven: 1` and the count.
- **OP05-073 Miss Doublefinger(Zala)** "[On Play] You may trash 1 card from your hand: Add up to 1 DON!! ... rest it. [Trigger] DON!! -1: Play this card." As OP05-115 and OP12-075.
- **OP05-074 Eustass"Captain"Kid** "[Your Turn][Once Per Turn] When a DON!! card on your field is returned to your DON!! deck, add up to 1 DON!! ... active." As OP08-067 with an active DON!!.
- **OP05-075 Mr.1(Daz.Bonez)** "[On Your Opponent's Attack][Once Per Turn] DON!! -1: Play up to 1 [Baroque Works] type Character card with a cost of 3 or less from your hand." The "up to 1" is asked at max 0 (no hidden gate). Q27: the one played does not use its own ability on that attack.
- **OP05-078 Punk Rotten** "[Main] DON!! -1: Up to 1 of your [Kid Pirates] type Leader or Character cards gains +5000 power during this turn." Cost on the [Main]; the [Trigger] adds a DON!! active.
- **OP05-079 Viola** "Your opponent places 3 cards from their trash at the bottom of their deck in any order." The opponent chooses and orders (Q28); fewer than 3: all.
- **OP05-081 One-Legged Toy Soldier** "You may trash this Character: Give up to 1 of your opponent's Characters -3 cost during this turn." `trashSelf` cost.
- **OP05-082 Shirahoshi** "You may rest this Character and place 2 cards from your trash at the bottom of your deck: If your opponent has 6 or more cards in their hand, your opponent trashes 1." Condition after the colon: the cost is spent when it fails (Q29).
- **OP05-084 Saint Charlos** "[Your Turn] If the only Characters on your field are [Celestial Dragons] type Characters, give all of your opponent's Characters -4 cost." `none` non-Celestial Dragons Character; Charlotte counts herself (R17); lost at once when another Character is played (Q30).
- **OP05-085 Nefeltari Cobra** "[On Play] Trash 1 card from the top of your deck." `mill`.
- **OP05-087 Hakuba** "[DON!! x1][When Attacking] You may K.O. 1 of your Characters other than this Character: ..." A real K.O. cost; a K.O. that does not happen is no payment (Q32, Q33), and the cost reduction does not happen.

Test notes: tests use the shared `engine/test/cards/helpers-op05g3.ts`. OP03-088 Fukurou and OP04-082 Kyros (Q32, Q33) are not scripted, so the tests give a vanilla Character a stand-in "cannot be K.O.'d by effects" / "rest your Leader instead" ability with `withAbilities`. No engine bugs found.

## Q&A coverage

| Q | Card | Test file | Test name |
|---|------|-----------|-----------|
| Q23 | OP05-058 | engine/test/cards/OP05-058.test.ts | Q23: then each player trashes down to 5, the turn player first |
| Q24 | OP05-058 | engine/test/cards/OP05-058.test.ts | Q24: with 2 Characters to place, each owner orders their own, the turn player first |
| Q25 | OP05-062 | engine/test/cards/OP05-062.test.ts | boundary: with 9 DON!! it has no [Blocker] (Q25: read when the Blocker is declared) |
| Q26 | OP05-062 | engine/test/cards/OP05-062.test.ts | Q26: O-Nami is not treated as named [Nami] |
| Q27 | OP05-075 | engine/test/cards/OP05-075.test.ts | Q27: a second Mr.1 played by this effect cannot use its own ability against the same attack |
| Q28 | OP05-079 | engine/test/cards/OP05-079.test.ts | [On Play]: the opponent places 3 cards from their trash at the bottom of their deck (Q28: they choose); Q28: with fewer than 3 cards they place all of them |
| Q29 | OP05-082 | engine/test/cards/OP05-082.test.ts | Q29: with 5 or fewer cards in their hand the cost is still paid and nothing is trashed |
| Q30 | OP05-084 | engine/test/cards/OP05-084.test.ts | Q30: playing a non-{Celestial Dragons} Character removes it at once |
| Q31 | OP05-086 | engine/test/cards/OP05-086.test.ts | boundary (Q31): with 9 cards it has no [Blocker] |
| Q32 | OP05-087 | engine/test/cards/OP05-087.test.ts | Q32: a Character that cannot be K.O.'d by effects is not K.O.'d and the reduction does not happen |
| Q33 | OP05-087 | engine/test/cards/OP05-087.test.ts | Q33: a K.O. replaced (Leader rested instead) is no payment and the reduction does not happen |

## Readings taken (for OPEN-QUESTIONS)

| Set | Card | Text (the clause) | Reading taken | Alternative | Test file |
|-----|------|-------------------|---------------|-------------|-----------|
| OP-05 | OP05-058 | [Trigger] "Place all Characters with a cost of 2 or less at the bottom of the owner's deck" | On the opponent's turn the opponent (turn player) places and orders first (Q24 applied); two moves | One simultaneous placement | engine/test/cards/OP05-058.test.ts |
| OP-05 | OP05-059 | "If your Leader is multicolored, draw 1 card. Then, return up to 1 Character ..." | The return is independent of the draw's condition | Return only with a multicolor Leader | engine/test/cards/OP05-059.test.ts |
| OP-05 | OP05-060 | "If you have 0 or 3 or more DON!! cards on your field" | Read at resolution after the Life cost; with 1 or 2 DON!! the cost stays paid | The condition gates the activation | engine/test/cards/OP05-060.test.ts |
| OP-05 | OP05-061 etc. | "DON!! cards on your field" | Cost area plus given DON!! (`donOnField`) | Cost area only | engine/test/cards/OP05-069.test.ts |
| OP-05 | OP05-084 | "the only Characters on your field are [Celestial Dragons] type Characters" | Holds with Saint Charlos alone; the Leader is irrelevant | none | engine/test/cards/OP05-084.test.ts |
