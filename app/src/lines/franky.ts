/**
 * The Franky (OP18-021) lines as board lessons. Every position uses cards of the Standard list
 * (decks/training.ts); the opponent is Ace & Newgate with plain Characters and one plain Blocker,
 * so nothing but the line being taught happens. The lines are our reasoning from card text
 * (docs/content/archetypes/OP18-021.md has no written source), checked here on the engine:
 * `app/test/lines.test.ts` plays each one through.
 */
import type { Action, ProjectedView, ScenarioSpec } from '@optcg/engine';
import type { LineLesson } from './types.ts';

type Spec = Omit<ScenarioSpec, 'cards'>;
const many = (id: string, n: number): string[] => Array.from({ length: n }, () => id);

export const F = {
  LEADER: 'OP18-021',
  NAMI: 'EB02-017',
  LAW: 'OP09-069',
  ICEBURG: 'OP18-061',
  ZORO: 'ST18-004',
  ROBIN: 'OP18-031',
  FRANKY: 'OP18-034',
  ZAMBAI: 'OP18-066',
  FAMILY: 'OP18-072',
  LUFFY: 'OP18-118',
  GIANT: 'OP09-078',
  SUNNY: 'OP18-075',
  SHARK: 'OP18-076',
  HORSE: 'OP18-077',
  MERRY: 'OP18-078',
} as const;
export const STAGES: readonly string[] = [F.SUNNY, F.SHARK, F.HORSE, F.MERRY];

/** The opponent: Starter Deck ST-22 with plain Characters, and Wanda as a plain 7000 Blocker. */
export const O = {
  LEADER: 'ST22-001',
  NEWGATE: 'ST22-003',
  ELMY: 'ST22-004', // 3 cost, 5000, no effect
  ACE: 'ST22-010',
  WANDA: 'EB03-019', // 6 cost, 7000, [Blocker] and nothing else
} as const;

// -----------------------------------------------------------------------------------------------
// Reading the player's own view
// -----------------------------------------------------------------------------------------------

type Zone = keyof ProjectedView['zones']['p1'];
const foe = (v: ProjectedView): 'p1' | 'p2' => (v.player === 'p1' ? 'p2' : 'p1');
const mine = (v: ProjectedView, z: Zone) => v.zones[v.player][z];
const theirs = (v: ProjectedView, z: Zone) => v.zones[foe(v)][z];

/** The card id behind a handle in this view (a card being looked at included). */
export function idOf(v: ProjectedView, handle: string): string | null {
  for (const p of ['p1', 'p2'] as const)
    for (const list of Object.values(v.zones[p]))
      for (const c of list) if (c.handle === handle) return c.card;
  for (const c of [...v.looking, ...v.resolving]) if (c.handle === handle) return c.card;
  return null;
}

const mainNow = (v: ProjectedView): boolean =>
  v.decision?.kind === 'main' && v.decision.player === v.player && v.battle === null;
const have = (v: ProjectedView, z: Zone, id: string) => mine(v, z).find((c) => c.card === id);
const leader = (v: ProjectedView, side: 'me' | 'opp') =>
  (side === 'me' ? mine(v, 'leader') : theirs(v, 'leader'))[0];

const plays = (a: Action, v: ProjectedView, id: string): boolean =>
  a.type === 'playCard' && idOf(v, a.card) === id;
const activates = (a: Action, v: ProjectedView, id: string): boolean =>
  a.type === 'activate' && idOf(v, a.card) === id;
const picksCard = (a: Action, v: ProjectedView, ids: readonly string[]): boolean =>
  a.type === 'pick' && typeof a.choice === 'string' && ids.includes(idOf(v, a.choice) ?? '');
const picksOption = (a: Action, option: string): boolean =>
  a.type === 'pick' &&
  typeof a.choice === 'object' &&
  'option' in a.choice &&
  a.choice.option === option;
const returnsRested = (a: Action): boolean =>
  a.type === 'pick' &&
  typeof a.choice === 'object' &&
  'from' in a.choice &&
  a.choice.from === 'costRested';
/** Where the cards a search did not take go: any order is fine. */
const orders = (a: Action): boolean => a.type === 'order';
const givesTo = (a: Action, v: ProjectedView, ids: readonly string[]): boolean =>
  a.type === 'giveDon' && ids.includes(idOf(v, a.target) ?? '');
const attacks = (a: Action, v: ProjectedView, from: readonly string[], to: string): boolean =>
  a.type === 'attack' && from.includes(idOf(v, a.attacker) ?? '') && idOf(v, a.target) === to;

const won = (v: ProjectedView): boolean =>
  v.result !== null && 'winner' in v.result && v.result.winner === v.player;
const lostOrPassed = (v: ProjectedView): boolean =>
  (v.result !== null && !won(v)) || (v.result === null && v.turn.activePlayer !== v.player);

// -----------------------------------------------------------------------------------------------
// The positions. The player is `p1` and went second, so its turns are the even ones.
// -----------------------------------------------------------------------------------------------

const base = { firstPlayer: 'p2' as const };
const them = (over: Partial<Spec['p2']> = {}): Spec['p2'] => ({
  leader: O.LEADER,
  life: many(O.NEWGATE, 5),
  hand: [O.ELMY, O.ACE],
  deck: many(O.ELMY, 12),
  costArea: { active: 0, rested: 2 },
  ...over,
});
const filler = many(F.GIANT, 12);

const SCENARIOS = {
  // Your first turn, going second: 2 DON!!. Nami finds a Stage; the Leader plays one for free.
  'free-stage': {
    ...base,
    seed: 181,
    turn: 2,
    activePlayer: 'p1',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 4),
      hand: [F.NAMI, F.SHARK, F.LAW, F.FRANKY, F.ZORO],
      deck: [F.SUNNY, F.ZAMBAI, F.ICEBURG, F.MERRY, F.FAMILY, F.HORSE, F.ROBIN, F.LUFFY, ...filler],
      costArea: { active: 2, rested: 0 },
    },
    p2: them({ costArea: { active: 0, rested: 1 } }),
  },
  // Their turn 3: their Leader attacks at 8000 (3 DON!!). Shark Submerge 3 and one Stage stop it.
  'stage-counter': {
    ...base,
    seed: 182,
    turn: 3,
    activePlayer: 'p2',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 4),
      hand: [F.MERRY, F.HORSE, F.NAMI, F.FRANKY],
      stage: F.SHARK,
      characters: [F.NAMI],
      deck: filler,
      costArea: { active: 0, rested: 2 },
    },
    p2: them({ leader: { card: O.LEADER, don: 3 }, costArea: { active: 0, rested: 0 } }),
  },
  // Your turn 3: 6 DON!!, Shark Submerge 3 out, Zambai and a second Stage in hand.
  'zambai-swap': {
    ...base,
    seed: 183,
    turn: 6,
    activePlayer: 'p1',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 3),
      hand: [F.ZAMBAI, F.HORSE, F.FRANKY, F.GIANT],
      stage: F.SHARK,
      characters: [F.NAMI, F.ICEBURG],
      deck: [F.SUNNY, ...filler],
      costArea: { active: 6, rested: 0 },
    },
    p2: them({ life: many(O.NEWGATE, 4), costArea: { active: 0, rested: 5 } }),
  },
  // Your turn 4: 8 DON!!, White Hobby Horse 1 out, Franky in hand, their Blocker in the way.
  'franky-rest': {
    ...base,
    seed: 184,
    turn: 8,
    activePlayer: 'p1',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 3),
      hand: [F.FRANKY, F.FAMILY, F.SUNNY, F.GIANT],
      stage: F.HORSE,
      characters: [F.ZORO],
      deck: [F.MERRY, ...filler],
      costArea: { active: 8, rested: 0 },
    },
    p2: them({
      life: many(O.NEWGATE, 3),
      characters: [O.WANDA, O.ELMY],
      costArea: { active: 0, rested: 7 },
    }),
  },
  // Your turn 5: they are at 2 Life with no Blocker. Franky attacks twice with Thousand Sunny.
  'sunny-double': {
    ...base,
    seed: 185,
    turn: 10,
    activePlayer: 'p1',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 2),
      hand: [F.GIANT, F.MERRY],
      stage: F.SUNNY,
      characters: [F.FRANKY, F.NAMI],
      deck: filler,
      costArea: { active: 4, rested: 6 },
    },
    p2: them({ life: many(O.NEWGATE, 2), costArea: { active: 0, rested: 9 } }),
  },
  // Your turn 5: they are at 1 Life behind a Blocker. Luffy stops it blocking.
  'luffy-lock': {
    ...base,
    seed: 186,
    turn: 10,
    activePlayer: 'p1',
    p1: {
      leader: F.LEADER,
      life: many(F.NAMI, 2),
      hand: [F.LUFFY, F.MERRY, F.GIANT],
      stage: F.SHARK,
      characters: [F.FRANKY, F.ZORO],
      deck: filler,
      costArea: { active: 10, rested: 0 },
    },
    p2: them({
      life: many(O.NEWGATE, 1),
      characters: [O.WANDA],
      costArea: { active: 0, rested: 9 },
    }),
  },
} satisfies Record<string, Spec>;

export const FRANKY_LESSONS: readonly LineLesson[] = [
  {
    id: 'free-stage',
    title: 'A free Stage every turn',
    when: 'Your turn 1, going second (2 DON!!)',
    intro:
      'Your Leader plays a Stage from your hand for DON!! −1, and the Stage gives a DON!! back and draws a card. The order decides whether that is free.',
    outro:
      'Two DON!! bought Nami, a Stage, Trafalgar Law and three extra cards. Returning the rested DON!! is what kept the second one free to spend.',
    cards: [F.NAMI, F.LAW, F.SHARK],
    combo: 'free-stage',
    scenario: SCENARIOS['free-stage'],
    stages: [
      {
        prompt:
          'Play Nami, take a card from the five she shows you, and keep the order it offers for the rest.',
        why: 'Spend DON!! before you use the Leader: the DON!! Nami rests is the one the Leader will send back.',
        blocked:
          'Not yet: play Nami first. If the Leader goes first it returns an active DON!!, and you have one less to spend.',
        allowed: (a, v) =>
          plays(a, v, F.NAMI) ||
          (a.type === 'pick' && typeof a.choice === 'string') ||
          a.type === 'done' ||
          orders(a),
        done: (v) => !!have(v, 'characters', F.NAMI) && mainNow(v),
        lit: [{ card: F.NAMI, side: 'me' }],
      },
      {
        prompt:
          'Use your Leader: return the rested DON!!, play a Stage from your hand, and add the DON!! it offers.',
        why: 'The rested DON!! has already paid for Nami. Sending that one back costs you nothing, and the Stage brings one back.',
        blocked:
          'Not that: use the Leader, return the rested DON!! (not the active one), pick a Stage and take the DON!! it adds.',
        allowed: (a, v) =>
          activates(a, v, F.LEADER) ||
          returnsRested(a) ||
          picksCard(a, v, STAGES) ||
          picksOption(a, '1'),
        done: (v) => mine(v, 'stage').length > 0 && mainNow(v),
        lit: [{ card: F.LEADER, side: 'me' }],
      },
      {
        prompt: 'You still have 1 active DON!!. Play Trafalgar Law with it.',
        why: 'This is the DON!! you kept by returning the rested one.',
        blocked: 'Not yet: play Trafalgar Law with the active DON!! you kept.',
        allowed: (a, v) =>
          plays(a, v, F.LAW) ||
          (a.type === 'pick' && typeof a.choice === 'string') ||
          a.type === 'done' ||
          orders(a),
        done: (v) => !!have(v, 'characters', F.LAW) && mainNow(v),
        lit: [{ card: F.LAW, side: 'me' }],
      },
    ],
  },
  {
    id: 'stage-counter',
    title: 'Stages are your Counters',
    when: 'Their turn, an 8000 attack on your Leader',
    intro:
      'Their Leader attacks yours at 8000. Your Leader makes every Stage in your hand a +3000 Counter, and Shark Submerge 3 on the field adds +1000 when you are attacked.',
    outro:
      'Shark Submerge 3 (+1000) and one Stage (+3000) made your Leader 9000 against 8000. A Stage alone would have tied at 8000, and a tie goes to the attacker.',
    cards: [F.SHARK, F.MERRY, F.HORSE],
    combo: 'stage-counter',
    scenario: SCENARIOS['stage-counter'],
    attacks: true,
    // The hit landed: the damage is being dealt (the Life card's own decision) or has been.
    failed: (v) =>
      mine(v, 'life').length < 4 || v.result !== null || v.decision?.kind === 'trigger',
    stages: [
      {
        prompt: 'Shark Submerge 3 asks first: rest it. (Nami may take +1000 too, or not.)',
        why: 'It is free, and +1000 turns a tie into a stop. Your Leader goes from 5000 to 6000.',
        blocked: 'Not that: rest Shark Submerge 3 when it asks.',
        allowed: (a) =>
          (a.type === 'optional' && a.accept) ||
          (a.type === 'pick' && typeof a.choice === 'string') ||
          a.type === 'done' ||
          (a.type === 'block' && a.blocker === null),
        done: (v) => !!mine(v, 'stage')[0]?.rested && v.decision?.kind === 'counter',
        lit: [{ zone: 'stage', side: 'me' }],
      },
      {
        prompt: 'Play one Stage from your hand as a Counter on your Leader, then confirm.',
        why: 'It needs to beat 8000. Your Leader is 6000, so +3000 makes 9000. Nami’s +1000 would only make 7000, and a second Stage would be wasted.',
        blocked:
          'Not that: play exactly one Stage from your hand on your Leader. Nami’s +1000 makes 7000, still under 8000; a second Stage is more than you need.',
        // Judged from the view, action by action (the defence is sent as one sequence): a Stage
        // while none has been played, then the end of the Counter Step.
        allowed: (a, v) => {
          const played = mine(v, 'trash').some((c) => STAGES.includes(c.card ?? ''));
          if (a.type === 'endCounter') return played;
          return (
            !played &&
            a.type === 'counter' &&
            STAGES.includes(idOf(v, a.card) ?? '') &&
            a.target === leader(v, 'me')?.handle
          );
        },
        done: (v) =>
          v.battle === null &&
          mine(v, 'life').length === 4 &&
          mine(v, 'trash').some((c) => STAGES.includes(c.card ?? '')),
        lit: [
          { card: F.MERRY, side: 'me' },
          { card: F.HORSE, side: 'me' },
        ],
      },
    ],
  },
  {
    id: 'zambai-swap',
    title: 'Trade your Stage for Rush, then replace it',
    when: 'Your turn 3 (6 DON!!), a Stage out and another in hand',
    intro:
      'Zambai can K.O. your own Stage to gain Rush. That looks like a cost, but your Leader puts the next Stage down for free, so the trade costs nothing.',
    outro:
      'Zambai attacked the turn he was played, and you finished with a Stage on the field and a new card in hand. Only the order mattered: K.O. the old Stage before the Leader plays the new one.',
    cards: [F.ZAMBAI, F.SHARK, F.HORSE],
    combo: 'zambai-swap',
    scenario: SCENARIOS['zambai-swap'],
    failed: lostOrPassed,
    stages: [
      {
        prompt: 'Play Zambai (5 DON!!).',
        why: 'He goes down before the Leader is used, while Shark Submerge 3 is still there to trade.',
        blocked:
          'Not yet: play Zambai first. A new Stage now would trash Shark Submerge 3 for nothing.',
        allowed: (a, v) => plays(a, v, F.ZAMBAI),
        done: (v) => !!have(v, 'characters', F.ZAMBAI) && mainNow(v),
        lit: [{ card: F.ZAMBAI, side: 'me' }],
      },
      {
        prompt: 'Use Zambai’s ability: K.O. Shark Submerge 3 to give him Rush.',
        why: 'The Stage has done its work (it drew a card when it was played). Now it buys an attack.',
        blocked: 'Not yet: use Zambai’s ability first, while the old Stage is still on the field.',
        allowed: (a, v) =>
          activates(a, v, F.ZAMBAI) ||
          picksCard(a, v, STAGES) ||
          (a.type === 'optional' && a.accept),
        done: (v) => !!have(v, 'characters', F.ZAMBAI)?.keywords.includes('Rush') && mainNow(v),
        lit: [
          { card: F.ZAMBAI, side: 'me' },
          { zone: 'stage', side: 'me' },
        ],
      },
      {
        prompt: 'Give Zambai your last active DON!! and attack their Leader.',
        why: '7000 against a 5000 Leader, on the turn he was played.',
        blocked: 'Not yet: attack their Leader with Zambai (give him the DON!! first if you like).',
        allowed: (a, v) => givesTo(a, v, [F.ZAMBAI]) || attacks(a, v, [F.ZAMBAI], O.LEADER),
        done: (v) => theirs(v, 'life').length < 4 && mainNow(v),
        lit: [
          { card: F.ZAMBAI, side: 'me' },
          { card: O.LEADER, side: 'opp' },
        ],
      },
      {
        prompt:
          'Now the Leader: return a rested DON!!, play White Hobby Horse 1 and add the DON!! it offers.',
        why: 'The Stage area is empty, so the new Stage replaces nothing. You draw a card and are back to one Stage.',
        blocked:
          'Not that: use the Leader, return a rested DON!! (not the one on Zambai), and play the Stage.',
        allowed: (a, v) =>
          activates(a, v, F.LEADER) ||
          returnsRested(a) ||
          picksCard(a, v, STAGES) ||
          picksOption(a, '1'),
        done: (v) => mine(v, 'stage').length > 0 && mainNow(v),
        lit: [{ card: F.LEADER, side: 'me' }],
      },
    ],
  },
  {
    id: 'franky-rest',
    title: 'Franky rests their Blocker, then attacks it',
    when: 'Your turn 4 (8 DON!!), a Stage out',
    intro:
      'Franky (6 cost) plays a cost-5-or-less card from your hand for free, then rests one of their Characters of cost 6 or less if you have a Stage. White Hobby Horse 1 lets him attack that Character the same turn.',
    outro:
      'For 6 DON!! you put 13000 power on the board, one of them a Blocker, and removed their Blocker. Rested Characters can be attacked; Franky made one rested, and the Stage let him attack it.',
    cards: [F.FRANKY, F.FAMILY, F.HORSE],
    combo: 'franky-horse',
    scenario: SCENARIOS['franky-rest'],
    failed: lostOrPassed,
    stages: [
      {
        prompt: 'Play Franky, and choose The Franky Family as his free card.',
        why: 'The free card should be a body. Thousand Sunny would trash White Hobby Horse 1, which you need this turn.',
        blocked:
          'Not that: play Franky and choose The Franky Family. A second Stage would trash White Hobby Horse 1.',
        allowed: (a, v) => plays(a, v, F.FRANKY) || picksCard(a, v, [F.FAMILY]),
        done: (v) => !!have(v, 'characters', F.FAMILY),
        lit: [
          { card: F.FRANKY, side: 'me' },
          { card: F.FAMILY, side: 'me' },
        ],
      },
      {
        prompt: 'Franky now rests a Character: choose Wanda, their Blocker.',
        why: 'A rested Blocker cannot block, and a rested Character can be attacked. Wanda costs 6, the most Franky can rest.',
        blocked: 'Not that: rest Wanda. It is their Blocker; Elmy is not.',
        allowed: (a, v) => picksCard(a, v, [O.WANDA]),
        done: (v) =>
          !!theirs(v, 'characters').find((c) => c.card === O.WANDA)?.rested && mainNow(v),
        lit: [{ card: O.WANDA, side: 'opp' }],
      },
      {
        prompt: 'Use White Hobby Horse 1 and choose Franky.',
        why: 'A Character cannot attack on the turn it is played. Rush: Character lets Franky attack Characters now.',
        blocked: 'Not yet: use White Hobby Horse 1 (the Stage) and choose Franky.',
        allowed: (a, v) =>
          activates(a, v, F.HORSE) ||
          picksCard(a, v, [F.FRANKY]) ||
          (a.type === 'optional' && a.accept),
        done: (v) =>
          !!have(v, 'characters', F.FRANKY)?.keywords.some((k) => k.startsWith('Rush')) &&
          mainNow(v),
        lit: [
          { zone: 'stage', side: 'me' },
          { card: F.FRANKY, side: 'me' },
        ],
      },
      {
        prompt: 'Attack Wanda with Franky.',
        why: 'Franky is 7000 and so is Wanda. The attacker wins when its power is equal or higher, so a tie is enough.',
        blocked: 'Not that: attack Wanda with Franky (you may give him DON!! first).',
        allowed: (a, v) => givesTo(a, v, [F.FRANKY]) || attacks(a, v, [F.FRANKY], O.WANDA),
        done: (v) => !theirs(v, 'characters').some((c) => c.card === O.WANDA) && mainNow(v),
        lit: [
          { card: F.FRANKY, side: 'me' },
          { card: O.WANDA, side: 'opp' },
        ],
      },
    ],
  },
  {
    id: 'sunny-double',
    title: 'Thousand Sunny: one Character attacks twice',
    when: 'Your turn 5, closing the game',
    intro:
      'They have 2 Life and no Blocker. You have Franky and your Leader: two attackers, and you need three hits. Thousand Sunny (DON!! −2) sets a Straw Hat Crew Character of 7000 power or less active again.',
    outro:
      'Three hits from two attackers. The first attack had to be made with no DON!! on Franky: Thousand Sunny only takes a Character at 7000 power or less.',
    cards: [F.SUNNY, F.FRANKY],
    combo: 'sunny-double',
    scenario: SCENARIOS['sunny-double'],
    failed: lostOrPassed,
    stages: [
      {
        prompt: 'Attack their Leader with Franky, with no DON!! on him.',
        why: 'Franky is exactly 7000. One DON!! would make him 8000 this turn, and Thousand Sunny could not choose him.',
        blocked:
          'Not yet: attack with Franky first, and give him no DON!!. At 8000 Thousand Sunny cannot set him active.',
        allowed: (a, v) => attacks(a, v, [F.FRANKY], O.LEADER),
        done: (v) => !!have(v, 'characters', F.FRANKY)?.rested && mainNow(v),
        lit: [
          { card: F.FRANKY, side: 'me' },
          { card: O.LEADER, side: 'opp' },
        ],
      },
      {
        prompt: 'Use Thousand Sunny: return 2 rested DON!! and set Franky active.',
        why: 'Rested DON!! are already spent, so they are the ones to return. You keep your 4 active DON!! for the attacks.',
        blocked:
          'Not that: use Thousand Sunny, return rested DON!! (keep the active ones), and choose Franky.',
        allowed: (a, v) =>
          activates(a, v, F.SUNNY) ||
          returnsRested(a) ||
          picksCard(a, v, [F.FRANKY]) ||
          (a.type === 'optional' && a.accept),
        done: (v) =>
          !!mine(v, 'stage')[0]?.rested &&
          have(v, 'characters', F.FRANKY)?.rested === false &&
          mainNow(v),
        lit: [{ zone: 'stage', side: 'me' }],
      },
      {
        prompt: 'Now give DON!! and finish: Franky again, then your Leader.',
        why: 'Franky is active, so DON!! on him is safe now. Two more hits win the game.',
        blocked: 'Not that: attack their Leader with Franky and with your Leader.',
        allowed: (a, v) =>
          givesTo(a, v, [F.FRANKY, F.LEADER]) || attacks(a, v, [F.FRANKY, F.LEADER], O.LEADER),
        done: won,
        lit: [
          { card: F.FRANKY, side: 'me' },
          { card: F.LEADER, side: 'me' },
        ],
      },
    ],
  },
  {
    id: 'luffy-lock',
    title: 'Monkey.D.Luffy takes their Blocker out of the turn',
    when: 'Your turn 5 (10 DON!!), one Life from winning',
    intro:
      'They have 1 Life and Wanda, a Blocker. You need two hits on the Leader, and a Blocker takes one of them. Monkey.D.Luffy (9 cost) sets 3 DON!! active and stops one of their Characters being rested, and a card that cannot be rested cannot block.',
    outro:
      'Luffy cost 9, gave 3 DON!! back, and their Blocker could not block or attack. Use him on the Blocker when you can win, and on their best attacker when you cannot.',
    cards: [F.LUFFY],
    combo: 'luffy-lock',
    scenario: SCENARIOS['luffy-lock'],
    failed: lostOrPassed,
    stages: [
      {
        prompt: 'Play Monkey.D.Luffy, set 3 DON!! active, and choose Wanda.',
        why: 'Blocking means resting the Blocker. Wanda cannot be rested until the end of their next turn.',
        blocked: 'Not that: play Monkey.D.Luffy, take all 3 DON!!, and choose Wanda.',
        allowed: (a, v) =>
          plays(a, v, F.LUFFY) || picksOption(a, '3') || picksCard(a, v, [O.WANDA]),
        done: (v) => !!have(v, 'characters', F.LUFFY) && mainNow(v),
        lit: [
          { card: F.LUFFY, side: 'me' },
          { card: O.WANDA, side: 'opp' },
        ],
      },
      {
        prompt: 'Attack their Leader twice: Franky, Zoro-Juurou or your Leader.',
        why: 'The first hit takes the last Life and the second wins. Wanda cannot step in front of either.',
        blocked: 'Not that: attack their Leader (you may give DON!! first).',
        allowed: (a, v) =>
          givesTo(a, v, [F.FRANKY, F.ZORO, F.LEADER]) ||
          attacks(a, v, [F.FRANKY, F.ZORO, F.LEADER], O.LEADER),
        done: won,
        lit: [
          { card: F.FRANKY, side: 'me' },
          { card: F.LEADER, side: 'me' },
          { card: O.LEADER, side: 'opp' },
        ],
      },
    ],
  },
];
