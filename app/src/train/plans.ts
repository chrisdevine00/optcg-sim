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
    'OP18-079':
      'Their Life is the weapon. Jabra OP18-103, Kaku OP18-099 and Rob Lucci OP18-113 have Triggers that send one of your Characters of cost 8 or less to the bottom of your deck, and Kalifa OP18-100 and Kaku put those cards on top of their Life face-up. Monkey.D.Luffy OP18-118 costs 9 and is out of their reach. Attack early, while your board is cheap and their Leader needs 2 DON!! and a card for every Life it adds. Once Franky OP18-034 is down, make the hit on their Leader the last attack of your turn, so a Trigger can only take a Character that has already attacked. Rest Jabra with Franky instead of K.O.ing him: his [On K.O.] adds a Life for them and trashes one of yours. At their 10 DON!! expect Buster Call OP18-117: every Character is trashed, they go to 0 Life, and only Momonga OP18-111 can attack that turn. Keep a Stage out, and hold Monkey.D.Luffy OP18-118 (he stops Yamakaji OP18-112 blocking) and Zambai OP18-066 for the turn after, when one hit wins.',
    'OP18-021':
      'The mirror. Both sides hold Stages as +3000 Counters, so an attack 2000 over its target fails: give DON!! to one attacker until it is 4000 or more over, or make them spend two Stages. Franky OP18-034 rests their The Franky Family OP18-072 (cost 5, their Blocker) or their Franky (cost 6) when you have a Stage of cost 5 or more. Resting is not removal, so their Nico Robin OP18-031 cannot stop it. The side with a Stage in play and Stages in hand at the end wins the Counter count: Iceburg OP18-061 reveals what they added, so count them.',
  },
};

/** deck id → opposing Leader id → what this list does where the guide's plan names a card it lacks. */
export const LIST_NOTES: Record<string, Record<string, string>> = {
  'training:franky-trigger': {
    'OP18-079':
      'Nola OP15-069 is why this list exists. When a Trigger would remove one of your Characters with 7000 base power or less, you may return 1 DON!! instead: choose a rested one. It works on your turn, with no limit per turn, and one DON!! covers every such Character that one effect removes at once (official Q&A for Nola), Buster Call included. It does not stop a Trigger that rests a Character: Thousand Sunny OP18-075 sets that one active again. The 4th Monkey.D.Luffy OP18-118 is the body no Trigger reaches.',
    'OP17-039':
      'Nola OP15-069 answers Gloriosa and the bounce on Franky OP18-034: return 1 DON!! and the Character stays. With 1 Nico Robin instead of 2, Nola is the main protection on their turn.',
  },
  'training:franky-base': {
    'OP18-079':
      'Nico Robin OP18-031 protects on their turn only, so she does not stop a Trigger on yours. Your one body out of reach is Monkey.D.Luffy OP18-118, 3 copies. The Trigger-proof tech list adds Nola OP15-069 for this.',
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
    'OP18-079':
      'No Zambai here: after Buster Call your Rush attacker is Monkey.D.Luffy EB02-061, who has Rush once they have 5 or more DON!!. Sanji OP07-064 costs 6, so a Trigger can still take him.',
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

/**
 * The matchups to learn first, by the trained deck's archetype (owner, 2026-12-05: Rocks, Saint
 * Gunko and Spandam are Franky's hardest). The owner's research, with no result behind it: the
 * page says so. Listed first on `/train/<deck>` and preferred by "Play next".
 */
export const HARD_MATCHUPS: Record<string, readonly string[]> = {
  'OP18-021-franky': ['OP17-039', 'OP18-079', 'OP18-060'],
};
export const isHard = (archetypeId: string, opponentLeader: string): boolean =>
  !!HARD_MATCHUPS[archetypeId]?.includes(opponentLeader);

export const extraPlan = (archetypeId: string, opponentLeader: string): string | undefined =>
  EXTRA_PLANS[archetypeId]?.[opponentLeader];
export const listNote = (deckId: string, opponentLeader: string): string | undefined =>
  LIST_NOTES[deckId]?.[opponentLeader];
