/**
 * Training plans the archetype guides do not carry (owner, 2026-12-04: "dedicated training for that
 * deck and its matchups").
 *
 * The guides' Matchups tables are uniform (13 rows, guided Leaders only, never the deck itself), so
 * two kinds of plan live here instead:
 *  - `EXTRA_PLANS`: a plan against a Leader the guide has no row for (a deck with no guide yet, or
 *    the mirror), by the trained deck's archetype;
 *  - `LIST_NOTES`: what changes for one training list, where the guide's plan leans on a card that
 *    list does not run, by deck id.
 * Every line is our reasoning from card text, not a sourced result, and is shown marked as such.
 * Card numbers are written out so the page can open the card.
 */

/** archetype id → opposing Leader id → the plan. */
export const EXTRA_PLANS: Record<string, Record<string, string>> = {
  'OP18-021-franky': {
    'OP09-042':
      'Buggy OP09-051 (10 cost) bottoms one Character when played, and P-084 Buggy stops every cost 3 and 4 Character attacking: your Nico Robin and Zoro-Juurou. Neither touches a Stage, and Iceburg (2), The Franky Family and Zambai (5) and Franky OP18-034 (6) are outside that lock. Their Blockers are Dracule Mihawk OP09-048 (cost 6, which Franky OP18-034 can rest) and Cabaji ST25-002 and Mohji ST25-005 once they have two Characters of base cost 5 or more. Rest one before the attack that matters, and hold two Stages for the 12000 Buggy.',
    'OP18-060':
      'Their Characters come back: Saint Shamrock OP18-119, Saint Killingham OP18-083 and Saint Sommers OP18-088 replay themselves from the trash when K.O.’d, and each return draws their Leader 2 cards. So rest them with Franky OP18-034 instead of K.O.ing them (Killingham and Sommers cost 5 and 6; Shamrock costs 8 and is out of reach) and attack the Leader, who has 4 Life. Saint Killingham OP18-064 stops one 7000-base and one 5000-base Character attacking for a turn, and Sommers K.O.s a base cost of 4 or less: Nami, Iceburg, Nico Robin, Zoro-Juurou. Sleeptids OP18-093 is a 9-cost Blocker that Franky cannot rest.',
    'ST10-002':
      'They start at 3 Life and win with Monkey.D.Luffy OP05-119 (10 cost, DON!! −10: an extra turn). Attack the Leader from your second turn so the extra turn comes too late, and keep two Stages (+3000 each) for the attacks of that extra turn. Yamato OP17-074 is a cost-3 Blocker Franky OP18-034 can rest. Uso-Hachi ST18-001 rests a cost 5 or less Character of yours (The Franky Family, your Blocker) once they have 8 DON!!.',
    'OP18-021':
      'The mirror. Both sides hold Stages as +3000 Counters, so an attack 2000 over its target fails: give DON!! to one attacker until it is 4000 or more over, or make them spend two Stages. Franky OP18-034 rests their The Franky Family OP18-072 (cost 5, their Blocker) or their Franky (cost 6) when you have a Stage of cost 5 or more. Resting is not removal, so their Nico Robin OP18-031 cannot stop it. The side with a Stage in play and Stages in hand at the end wins the Counter count: Iceburg OP18-061 reveals what they added, so count them.',
  },
};

/** deck id → opposing Leader id → what this list does where the guide's plan names a card it lacks. */
export const LIST_NOTES: Record<string, Record<string, string>> = {
  'training:franky-base': {
    'OP13-004':
      'No Shanks here. Monkey.D.Luffy OP18-118 (9 cost) keeps one of their big Characters from being rested until the end of their next turn, so it can neither attack nor block; Zambai OP18-066 gives the Rush attack that turn.',
    'OP13-001':
      'No Shanks here. Franky OP18-034 rests one Blocker of cost 6 or less each time he is played, and Monkey.D.Luffy OP18-118 stops one more from blocking.',
    'OP17-079':
      'No Shanks here. Monkey.D.Luffy OP18-118 keeps one Giant from blocking for a turn; attack the Leader that turn with Zambai’s Rush as well.',
    'EB02-010':
      'No Shanks here. Rest Sanji OP07-064 or Nami OP14-031 with Franky OP18-034, and use Monkey.D.Luffy OP18-118 on the other Blocker.',
    'OP15-058':
      'This list has no Tom, Laboon or Charlotte Pudding. El Thor’s 3000-or-less K.O. reaches Nami, Trafalgar Law and Iceburg; Zoro-Juurou (6000) and Zambai (6000) are safe.',
    'OP08-098':
      'This list has no Tom, Laboon or Charlotte Pudding. Wyper’s sweep K.O.s Nami, Trafalgar Law (2000) and Iceburg (0): play them before it or hold them until after.',
  },
  'training:franky-gp-pudding': {
    'OP13-004':
      'No Shanks here. Monkey.D.Luffy OP18-118 (9 cost) keeps one of their big Characters from being rested until the end of their next turn, so it can neither attack nor block. Sanji OP07-064 is your second Blocker, and costs 3 when you are 2 or more DON!! behind.',
    'OP17-058':
      'No Zambai here, so no Rush from K.O.ing a Stage. Monkey.D.Luffy EB02-061 has Rush once they have 5 or more DON!! (your Leader is multicolored), and White Hobby Horse 1 OP18-077 can give a Straw Hat Crew Character Rush against Characters.',
    'OP13-001':
      'No Shanks here. Franky OP18-034 rests one Blocker of cost 6 or less each time he is played, and Monkey.D.Luffy OP18-118 stops one more from blocking.',
    'OP17-079': 'No Shanks here. Monkey.D.Luffy OP18-118 keeps one Giant from blocking for a turn.',
    'OP05-098':
      'No Zambai here. The two hits on the last Life come from Monkey.D.Luffy EB02-061: return 2 active DON!! when he attacks to set him active again. That return of 2 also sets off Sanji & Pudding EB02-035, which adds an active DON!!.',
    'EB02-010':
      'No Shanks here. Rest their Sanji OP07-064 or Nami OP14-031 with Franky OP18-034, and use Monkey.D.Luffy OP18-118 on the other Blocker. Your own two Sanji block their 6000 Leader.',
    'OP15-058':
      'This list has no Tom, Laboon or Charlotte Pudding. El Thor’s 3000-or-less K.O. reaches both Nami and Iceburg; Sanji (6000), Zoro-Juurou (6000) and Sanji & Pudding (7000) are safe.',
    'OP08-098':
      'This list has no Tom, Laboon or Charlotte Pudding. Wyper’s sweep K.O.s both Nami (2000) and Iceburg (0): play them before it or hold them until after.',
  },
};

export const extraPlan = (archetypeId: string, opponentLeader: string): string | undefined =>
  EXTRA_PLANS[archetypeId]?.[opponentLeader];
export const listNote = (deckId: string, opponentLeader: string): string | undefined =>
  LIST_NOTES[deckId]?.[opponentLeader];
