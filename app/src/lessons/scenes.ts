/**
 * The lessons' scenes: short positions on the real engine, two to a lesson. The player has one aim and
 * every legal move; what comes of it is read from their own view, never worked out here. A scene ends
 * with the aim met, or with a sentence on what the choice cost and another try.
 *
 * `app/test/lesson-scenes.test.ts` plays each one through, right and wrong.
 *
 * The player has the tutorial's Luffy deck (ST21) and the even turns, the opponent Ace & Newgate (ST22).
 * Life cards on both sides are ones with no Counter and no [Trigger], unless the scene is about them.
 */
import type { ProjectedView, ScenarioSpec } from '@optcg/engine';
import type { FoeScript } from '../lines/types.ts';
import type { Scene } from './types.ts';

export const C = {
  LEADER: 'ST21-001', // 5000
  USOPP: 'ST21-002', // 2 cost, 3000, +2000; [DON!! x2] [Opponent's Turn] +2000 power
  BONNEY: 'ST21-004', // no Counter
  JINBE: 'ST21-005', // 2 cost, 4000, +1000
  STUSSY: 'ST21-006', // 3 cost, 5000, +1000
  SENTOMARU: 'ST21-007', // 2 cost, 2000, [Blocker]
  CHOPPER: 'ST21-008', // 4 cost, 6000, +1000
  ROBIN: 'ST21-010', // 3 cost, 4000; [DON!! x2] [When Attacking] K.O. 4000 or less
  VEGAPUNK: 'ST21-013', // 1 cost, 3000, +1000
  LUFFY: 'ST21-014', // 5 cost, 6000, [Rush]
  ZORO: 'ST21-015', // 4 cost, 5000, +1000; [DON!! x2] [Rush]
  WHIP: 'ST21-016', // 2 cost: +1000, and a 4000 or less cannot block; Trigger K.O. 4000 or less
  PISTOL: 'ST21-017', // 4 cost: -5000, then K.O. 2000 or less
  GUARD: 'ST01-014', // 1 cost, [Counter] +3000
} as const;
export const T = {
  LEADER: 'ST22-001', // 5000
  NEWGATE: 'ST22-003', // 10000, [Double Attack]
  ELMY: 'ST22-004', // 5000
  JOZU: 'ST22-006', // 8000
  DECALVAN: 'ST22-008', // 4000
  VISTA: 'ST22-009', // 1000, [Blocker], no Counter
  ACE: 'ST22-010', // 6000, +2000
  OARS: 'ST22-013', // 7000
  AO: 'ST22-014', // 6000
  STRAWBERRY: 'OP18-104', // 7000, [Banish]
} as const;

type Side = ScenarioSpec['p1'];
type Zone = keyof ProjectedView['zones']['p1'];
const many = (id: string, n: number): string[] => Array.from({ length: n }, () => id);
const rested = (card: string, don = 0) => ({ card, rested: true, don });

const MY_TURN = 8;
/** The player's own turn. */
const mine = (me: Partial<Side>, them: Partial<Side>): Scene['scenario'] => ({
  seed: 21,
  turn: MY_TURN,
  activePlayer: 'p1',
  firstPlayer: 'p2',
  p1: { leader: C.LEADER, life: many(C.BONNEY, 4), hand: [], deck: many(C.BONNEY, 12), ...me },
  p2: { leader: T.LEADER, life: many(T.VISTA, 4), hand: [], deck: many(T.NEWGATE, 12), ...them },
});
/** The opponent's, up to the player's next. */
const theirs = (me: Partial<Side>, them: Partial<Side>): Scene['scenario'] => ({
  ...mine(me, them),
  turn: MY_TURN - 1,
  activePlayer: 'p2',
});
const don = (active: number) => ({ costArea: { active, rested: 0 } });

// ---- Reading the player's view -------------------------------------------------------------------

const you = (v: ProjectedView) => v.zones[v.player];
const them = (v: ProjectedView) => v.zones[v.player === 'p1' ? 'p2' : 'p1'];
const n = (v: ProjectedView, z: Zone, id: string) => you(v)[z].filter((c) => c.card === id).length;
const has = (v: ProjectedView, id: string) => n(v, 'characters', id) > 0;
const theyHave = (v: ProjectedView, id: string) => them(v).characters.some((c) => c.card === id);
const life = (v: ProjectedView) => you(v).life.length;
const theirLife = (v: ProjectedView) => them(v).life.length;
const won = (v: ProjectedView) =>
  v.result !== null && 'winner' in v.result && v.result.winner === v.player;
const lost = (v: ProjectedView) => v.result !== null && !won(v);
/** Back at the player's main phase, nothing pending. */
const settled = (v: ProjectedView) =>
  v.decision?.kind === 'main' && v.decision.player === v.player && v.battle === null;
/** The opponent's turn has been played out. */
const after = (turn: number) => (v: ProjectedView) =>
  v.result === null && v.turn.number >= turn && settled(v);
const theyPlayed = after(MY_TURN);
const roundPlayed = after(MY_TURN + 2);
/** The player's turn has nothing more in it: it was ended, or there is nothing left to do. */
const spent = (v: ProjectedView) =>
  lost(v) ||
  (v.result === null && v.turn.activePlayer !== v.player) ||
  (settled(v) && !v.actions.some((a) => ['attack', 'playCard', 'activate'].includes(a.type)));
const leaderSpent = (v: ProjectedView) => settled(v) && !!you(v).leader[0]?.rested;

// ---- The scenes ----------------------------------------------------------------------------------

interface Parts {
  id: string;
  title: string;
  /** The position, in a sentence. */
  intro: string;
  /** The aim. */
  aim: string;
  /** Asked for, or after a miss. */
  tip: string;
  /** What to remember. */
  outro: string;
  /** What the board does not show, as what is coming, in ten words at most. */
  fact?: string;
  /** What did it, in ten words at most. */
  won: string;
  scenario: Scene['scenario'];
  foe?: FoeScript;
  done: (v: ProjectedView) => boolean;
  /** Out of reach, and what it cost. */
  missed: (v: ProjectedView) => string | null | false;
}

const scene = (p: Parts): Scene => ({
  id: p.id,
  title: p.title,
  intro: p.intro,
  outro: p.outro,
  fact: p.fact,
  won: p.won,
  scenario: p.scenario,
  foe: p.foe ?? {},
  // Every window is the player's to see and to decide.
  alwaysAsk: true,
  missed: (v) => p.missed(v) || null,
  stages: [
    {
      prompt: p.aim,
      why: p.tip,
      // Every legal move is open, and a card may be tapped just to read it: nothing to say.
      blocked: '',
      allowed: (a) => a.type !== 'concede',
      done: p.done,
    },
  ],
});

/** By lesson code, in the order they are played. */
export const SCENES: Readonly<Record<string, readonly Scene[]>> = {
  L03: [
    scene({
      id: 'pay-and-power',
      title: 'Two jobs',
      intro: 'You have 3 DON!!. Their A.O. is rested, with 6000 power.',
      aim: 'K.O. A.O. and play a Character this turn.',
      tip: 'Usopp costs 2. That leaves 1 DON!! to give to your Leader: 6000.',
      outro: 'A DON!! pays for a card or adds 1000 power. It does one of them each turn.',
      won: 'One DON!!, one job each turn.',
      scenario: mine(
        { hand: [C.USOPP, C.STUSSY], ...don(3) },
        { characters: [rested(T.AO)], ...don(0) },
      ),
      done: (v) => !theyHave(v, T.AO) && you(v).characters.length > 0,
      missed: (v) =>
        (spent(v) || (leaderSpent(v) && theyHave(v, T.AO))) &&
        (theyHave(v, T.AO)
          ? 'A.O. is still there. Your Leader needed 1 DON!! that had not paid for a card.'
          : 'A.O. is gone, but the DON!! on your Leader can no longer pay for a card.'),
    }),
    scene({
      id: 'where-it-counts',
      title: 'Where it counts',
      intro: 'You have 2 DON!!. Little Oars Jr. is rested, with 7000 power.',
      aim: 'K.O. Little Oars Jr.',
      tip: 'Each DON!! adds 1000. Which of your cards gets to 7000 with two?',
      outro: 'Before you give a DON!!, count what it reaches. 1000 short is the same as nothing.',
      won: 'Both on the right card.',
      scenario: mine(
        { characters: [C.JINBE], ...don(2) },
        { characters: [rested(T.OARS)], life: many(T.VISTA, 3) },
      ),
      done: (v) => !theyHave(v, T.OARS),
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        'He is still standing. Only your Leader, with both DON!!, gets to 7000.',
    }),
  ],
  L04: [
    scene({
      id: 'ties',
      title: 'Ties are yours',
      intro: 'Your Leader has 5000 power. Elmy has 5000, Little Oars Jr. 7000; both are rested.',
      aim: 'K.O. one of their Characters with your Leader.',
      tip: 'An attack hits when its power is the same or higher.',
      outro: 'The attacker wins a tie. And only rested Characters can be attacked.',
      won: 'Ties go to the attacker.',
      scenario: mine({}, { characters: [rested(T.ELMY), rested(T.OARS), T.DECALVAN] }),
      done: (v) => !theyHave(v, T.ELMY),
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        (theirLife(v) < 4
          ? 'That took a Life card, but no Character. Elmy was in reach.'
          : '5000 against 7000 does nothing. Elmy, at 5000, was in reach.'),
    }),
    scene({
      id: 'just-played',
      title: 'Ready to swing',
      intro: 'You have 2 DON!!, Jinbe on the field and Usopp in hand.',
      aim: 'Hit their Leader twice this turn.',
      tip: 'A Character cannot attack on the turn it is played. Who can already?',
      outro: 'A new Character waits a turn. The one that is ready is where DON!! turns into a hit.',
      won: 'The DON!! went to the one that was ready.',
      scenario: mine(
        { characters: [C.JINBE], hand: [C.USOPP], ...don(2) },
        { life: many(T.VISTA, 3) },
      ),
      done: (v) => theirLife(v) === 1,
      missed: (v) =>
        spent(v) &&
        (has(v, C.USOPP)
          ? 'Usopp cannot attack on the turn he is played, and Jinbe needed that DON!!.'
          : 'Jinbe has 4000: without a DON!! he cannot hit a 5000 Leader.'),
    }),
  ],
  L05: [
    scene({
      id: 'step-in',
      title: 'Step in',
      intro: 'It is their turn. A.O. attacks your Leader with 6000 power. Your hand is empty.',
      aim: 'Keep both of your Life cards.',
      tip: 'Sentomaru has [Blocker]. Tap him, then press Block.',
      outro: 'A [Blocker] takes the attack in place of its target, even if it does not survive.',
      fact: 'A.O. is attacking your Leader with 6000.',
      won: 'The [Blocker] took the attack.',
      scenario: theirs(
        { characters: [C.SENTOMARU], life: many(C.BONNEY, 2) },
        { characters: [T.AO] },
      ),
      foe: { attacks: [{ from: T.AO }] },
      done: (v) => theyPlayed(v) && life(v) === 2,
      missed: (v) => life(v) < 2 && 'The hit took a Life card. Sentomaru could have stepped in.',
    }),
    scene({
      id: 'one-card',
      title: 'One card is enough',
      intro: 'A.O. attacks your 5000 Leader with 6000 power.',
      aim: 'Stop the attack with one card.',
      tip: 'You must end higher than 6000. A tie still hits.',
      outro: 'Defending, you need to be higher: 1000 more than it takes to tie.',
      fact: 'A.O. is attacking your Leader with 6000.',
      won: 'Defending, you need to be higher.',
      scenario: theirs(
        { hand: [C.JINBE, C.VEGAPUNK, C.USOPP], life: many(C.BONNEY, 3) },
        { characters: [T.AO] },
      ),
      foe: { attacks: [{ from: T.AO }] },
      done: (v) => theyPlayed(v) && life(v) === 3 && you(v).trash.length === 1,
      missed: (v) =>
        life(v) < 3
          ? you(v).trash.length > 0
            ? '6000 against 6000 is a tie, and the attacker wins ties. The card was wasted.'
            : 'The hit landed. One card in your hand could have stopped it.'
          : theyPlayed(v) && 'You stopped it, but with two cards. One of them does it alone.',
    }),
  ],
  L06: [
    scene({
      id: 'pull-the-trigger',
      title: 'Pull the Trigger',
      intro: 'Their Leader attacks. Your top Life card has a [Trigger].',
      aim: 'Take the hit and K.O. Decalvan Brothers with it.',
      tip: 'When the Life card is turned up, press Use Trigger and pick them.',
      outro: 'A [Trigger] is free, but the card goes to the trash instead of to your hand.',
      fact: 'Their Leader attacks. Your top Life card has a [Trigger].',
      won: 'The [Trigger] was free.',
      scenario: theirs(
        { life: [C.WHIP, C.BONNEY, C.BONNEY] },
        { characters: [T.DECALVAN, rested(T.OARS)] },
      ),
      foe: { attacks: [{ from: T.LEADER }] },
      done: (v) => !theyHave(v, T.DECALVAN),
      missed: (v) =>
        theyPlayed(v) &&
        'The card is in your hand, or its effect hit nothing. They are still there.',
    }),
    scene({
      id: 'double-attack',
      title: 'Twice the damage',
      intro: 'You have 2 Life. Elmy attacks first, then Newgate, who has [Double Attack].',
      aim: 'End their turn with 1 Life left.',
      tip: 'One hit from Newgate costs 2 Life. Keep Sentomaru for that one.',
      outro: 'Look at every attack that is coming before you spend your Blocker on the first.',
      fact: 'Elmy attacks, then Newgate with [Double Attack].',
      won: 'You blocked the hit that counts double.',
      scenario: theirs(
        { characters: [C.SENTOMARU], life: many(C.BONNEY, 2) },
        { characters: [T.ELMY, T.NEWGATE] },
      ),
      foe: { attacks: [{ from: T.ELMY }, { from: T.NEWGATE }] },
      done: (v) => theyPlayed(v) && life(v) === 1,
      missed: (v) =>
        (lost(v) || life(v) === 0) &&
        'You are at 0 Life. Newgate’s [Double Attack] was the one to block.',
    }),
  ],
  L07: [
    scene({
      id: 'rush',
      title: 'Straight in',
      intro: 'They have 1 Life and nothing to defend with. You have 5 DON!!.',
      aim: 'Win this turn.',
      tip: 'You need two hits. Which card in your hand can attack at once?',
      outro: '[Rush] attacks on the turn it is played.',
      won: '[Rush] attacks at once.',
      scenario: mine({ hand: [C.CHOPPER, C.LUFFY], ...don(5) }, { life: [T.VISTA] }),
      done: won,
      missed: (v) =>
        spent(v) &&
        (has(v, C.CHOPPER)
          ? 'Chopper has to wait a turn, so you had one attack. You needed two.'
          : 'You needed two hits: one for the last Life card and one to win.'),
    }),
    scene({
      id: 'don-condition',
      title: 'Switch it on',
      intro: 'They have 1 Life. You have 6 DON!! and Zoro: “[DON!! x2] gains [Rush]”.',
      aim: 'Win this turn.',
      tip: 'Zoro costs 4. Give him the other 2, and he has [Rush].',
      outro: '[DON!! x2] means: while this card has 2 DON!! on it.',
      fact: 'Zoro: “[DON!! x2] gains [Rush]”.',
      won: 'Two DON!! switched [Rush] on.',
      scenario: mine({ hand: [C.ZORO], ...don(6) }, { life: [T.VISTA] }),
      done: won,
      missed: (v) =>
        spent(v) && 'One attack is not enough. With 2 DON!! on him Zoro could have attacked too.',
    }),
  ],
  L25: [
    scene({
      id: 'right-now',
      title: 'What it is now',
      intro:
        'Elmy hit you at 7000 last turn: 5000, and 2 DON!!. She is rested. So is A.O., at 6000.',
      aim: 'K.O. one of them with your Leader.',
      tip: 'Their DON!! adds power only on their own turn.',
      outro: 'Read the number on the card now, not the one you remember.',
      won: 'Read the number it has now.',
      scenario: mine({}, { characters: [rested(T.ELMY, 2), rested(T.AO)] }),
      done: (v) => !theyHave(v, T.ELMY),
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        'Nobody fell. On your turn Elmy is back to 5000, and a tie was enough.',
    }),
    scene({
      id: 'shrink',
      title: 'Cut down to size',
      intro: 'Mole Pistol takes 5000 power from a Character, then K.O.s one with 2000 or less.',
      aim: 'K.O. the strongest Character that Mole Pistol can reach.',
      tip: 'Take 5000 from each: who ends at 2000 or less?',
      outro: 'Effects read the power a card has now. 7000 less 5000 is 2000, and that is in reach.',
      fact: 'Mole Pistol: 5000 less, then K.O. at 2000 or less.',
      won: '7000 less 5000 is 2000: in reach.',
      scenario: mine(
        { leader: C.LEADER, characters: [rested(C.CHOPPER)], hand: [C.PISTOL], ...don(4) },
        { characters: [T.AO, T.OARS, T.JOZU] },
      ),
      done: (v) => !theyHave(v, T.OARS),
      missed: (v) =>
        (spent(v) || (settled(v) && n(v, 'trash', C.PISTOL) > 0)) &&
        (theyHave(v, T.AO)
          ? 'Nobody fell. Jozu, at 8000, still has 3000 after it.'
          : 'A.O. fell, but Little Oars Jr. was in reach too: 7000 less 5000 is 2000.'),
    }),
  ],
  L26: [
    scene({
      id: 'out-of-reach',
      title: 'Another way in',
      intro: 'Decalvan Brothers are active, so you cannot attack them. Read what Robin does.',
      aim: 'K.O. Decalvan Brothers.',
      tip: 'Give Robin 2 DON!! and attack their Leader. Her effect picks a Character.',
      outro:
        'Attacks reach the Leader and rested Characters. An effect reaches what its text says.',
      fact: 'Read what Robin does.',
      won: 'An effect reaches what its text says.',
      scenario: mine({ characters: [C.ROBIN], ...don(2) }, { characters: [T.DECALVAN] }),
      done: (v) => !theyHave(v, T.DECALVAN),
      missed: (v) =>
        (spent(v) || (settled(v) && !!you(v).characters[0]?.rested)) &&
        'They are still there. Robin’s effect needs 2 DON!! on her when she attacks.',
    }),
    scene({
      id: 'leader-or-character',
      title: 'Leader or Character',
      intro: 'Dawn Whip gives your Leader or a Character +1000, and stops a small Blocker.',
      aim: 'Hit their Leader twice this turn.',
      tip: 'Jinbe has 4000 and needs 1000 more. Your Leader does not.',
      outro: '“Leader or Character” leaves the choice to you. “Characters” never means a Leader.',
      fact: 'Dawn Whip: +1000, and a small Blocker cannot block.',
      won: 'The +1000 went where it was needed.',
      scenario: mine(
        { characters: [C.JINBE], hand: [C.WHIP], ...don(2) },
        { characters: [T.VISTA], life: many(T.VISTA, 2) },
      ),
      foe: { blocks: true },
      done: (v) => theirLife(v) === 0,
      missed: (v) =>
        spent(v) && 'Only one got through. Jinbe needed the +1000, and Vista had to be stopped.',
    }),
  ],
  L27: [
    scene({
      id: 'their-turn-power',
      title: 'Ready for their turn',
      intro: 'Usopp is rested, and Decalvan Brothers (4000) will attack him. You have 2 DON!!.',
      aim: 'Set up, end your turn, and keep Usopp alive.',
      tip: 'Read Usopp: with 2 DON!! on him he has 5000 on their turn.',
      outro: 'DON!! adds no power on their turn, but it still switches on [DON!! x2].',
      fact: 'Decalvan Brothers will attack Usopp with 4000.',
      won: '[DON!! x2] works on their turn too.',
      scenario: mine(
        { characters: [rested(C.USOPP)], ...don(2) },
        { characters: [T.DECALVAN], ...don(2) },
      ),
      foe: { attacks: [{ from: T.DECALVAN, to: C.USOPP }] },
      done: (v) => roundPlayed(v) && has(v, C.USOPP),
      missed: (v) =>
        !has(v, C.USOPP) && 'Usopp fell at 3000. With 2 DON!! on him he has 5000 on their turn.',
    }),
    scene({
      id: 'leave-one-up',
      title: 'Leave one up',
      intro: 'You have 3 DON!! and 1 Life. A.O. will attack with 6000. Guard Point costs 1.',
      aim: 'Play a Character, end your turn, and keep your last Life.',
      tip: 'Jinbe costs 2. The DON!! left over pays for Guard Point on their turn.',
      outro: 'A DON!! you leave active can pay for a [Counter] Event on their turn.',
      fact: 'A.O. will attack with 6000. Guard Point costs 1.',
      won: 'One active DON!! paid for the [Counter].',
      scenario: mine(
        { hand: [C.JINBE, C.ROBIN, C.GUARD], life: [C.BONNEY], ...don(3) },
        { characters: [T.AO], ...don(3) },
      ),
      foe: { attacks: [{ from: T.AO }] },
      done: (v) => roundPlayed(v) && life(v) === 1 && you(v).characters.length > 0,
      missed: (v) =>
        lost(v) || life(v) === 0
          ? 'The hit took your last Life card. One active DON!! would have paid for Guard Point.'
          : roundPlayed(v) && 'You kept your Life, but there was DON!! for a Character as well.',
    }),
  ],
  L18: [
    scene({
      id: 'keep-a-shield',
      title: 'Keep a shield',
      intro: 'You have 1 Life and 6 DON!!. Two attacks of 6000 are coming.',
      aim: 'Play at least one Character, end your turn, and survive.',
      tip: 'You can take one hit. Which card do you need in hand to stop the other?',
      outro:
        'Cards in hand are your shield. Before you play one, count what is left to defend with.',
      fact: 'Two attacks of 6000 are coming.',
      won: 'The card you kept saved you.',
      scenario: mine(
        { hand: [C.CHOPPER, C.USOPP, C.USOPP], life: [C.BONNEY], ...don(6) },
        { characters: [T.AO, T.AO], ...don(4) },
      ),
      foe: { attacks: [{ from: T.AO }, { from: T.AO }] },
      done: (v) => roundPlayed(v) && you(v).characters.length > 0,
      missed: (v) =>
        lost(v)
          ? 'You lost. A Usopp in hand (+2000) stops one of them; Chopper’s +1000 only ties.'
          : roundPlayed(v) && 'You survived, but played nothing. There was DON!! for more.',
    }),
    scene({
      id: 'right-size',
      title: 'The right size',
      intro: 'Elmy attacks with 5000, then Ace with 6000. You hold a +1000 and a +2000.',
      aim: 'Lose no Life this turn.',
      tip: '+1000 is enough against 5000. Save the +2000.',
      outro: 'Pay with the smallest Counter that works, and keep the big one.',
      fact: 'Elmy attacks with 5000, then Ace with 6000.',
      won: 'The smallest Counter that works.',
      scenario: theirs(
        { hand: [C.JINBE, C.USOPP], life: many(C.BONNEY, 3) },
        { characters: [T.ELMY, T.ACE] },
      ),
      foe: { attacks: [{ from: T.ELMY }, { from: T.ACE }] },
      done: (v) => theyPlayed(v) && life(v) === 3,
      missed: (v) =>
        life(v) < 3 && 'A hit landed. Jinbe’s +1000 stops Elmy, and Usopp’s +2000 stops Ace.',
    }),
  ],
  L10: [
    scene({
      id: 'plain-hit',
      title: 'Worth a card?',
      intro: 'You have 5 Life. Elmy attacks your Leader with 5000: nothing special.',
      aim: 'End their turn with as many cards in hand as you can.',
      tip: 'A Counter costs you a card. A hit gives you one.',
      outro:
        'With Life to spare, a plain hit is a card. Counter when the hit costs more than that.',
      fact: 'Elmy attacks your Leader with 5000.',
      won: 'A plain hit is a card for you.',
      scenario: theirs(
        { hand: [C.USOPP, C.ZORO], life: many(C.BONNEY, 5) },
        { characters: [T.ELMY] },
      ),
      foe: { attacks: [{ from: T.ELMY }] },
      done: (v) => theyPlayed(v) && life(v) === 4,
      missed: (v) =>
        theyPlayed(v) &&
        'You kept your Life, and spent a card for it. The hit would have given one.',
    }),
    scene({
      id: 'do-the-math',
      title: 'Do the math first',
      intro: 'You have 0 Life. Decalvan Brothers attack with 4000, then Ace with 6000.',
      aim: 'Survive.',
      tip: '4000 against your 5000 Leader fails on its own.',
      outro: 'Compare the numbers before you spend anything. Some attacks fail by themselves.',
      fact: 'Decalvan Brothers attack with 4000, then Ace with 6000.',
      won: 'You spent nothing on a failing attack.',
      scenario: theirs({ hand: [C.USOPP], life: [] }, { characters: [T.DECALVAN, T.ACE] }),
      foe: { attacks: [{ from: T.DECALVAN }, { from: T.ACE }] },
      done: theyPlayed,
      missed: (v) =>
        lost(v) &&
        (n(v, 'trash', C.USOPP) > 0
          ? 'Usopp went on an attack that was going to fail, and Ace got through.'
          : 'Ace’s 6000 landed at 0 Life. Usopp’s +2000 was there to stop it.'),
    }),
  ],
  L09: [
    scene({
      id: 'no-waste',
      title: 'Every DON!! a job',
      intro: 'You have 5 DON!!. Two Elmys are rested, at 5000 each. Chopper costs 4.',
      aim: 'K.O. both, and play Chopper.',
      tip: 'Your Leader ties 5000 without help. Jinbe is 1000 short.',
      outro: 'Give DON!! only where it changes what happens. The rest builds your board.',
      won: 'No DON!! did nothing.',
      scenario: mine(
        { characters: [C.JINBE], hand: [C.CHOPPER], ...don(5) },
        { characters: [rested(T.ELMY), rested(T.ELMY)] },
      ),
      done: (v) => !theyHave(v, T.ELMY) && has(v, C.CHOPPER),
      missed: (v) =>
        spent(v) &&
        'It did not all fit. Jinbe needs 1, Chopper 4, and your Leader none: that is all 5.',
    }),
    scene({
      id: 'twice',
      title: 'Use it twice',
      intro: 'You have 3 DON!!. Little Oars Jr. is rested, with 7000. Your Leader has an ability.',
      aim: 'Play Usopp and K.O. Little Oars Jr.',
      tip: 'Give your Leader 1. Pay for Usopp. Then move the 2 rested DON!! to Zoro.',
      outro: 'Rested DON!! has paid already. An effect that gives it out uses it a second time.',
      fact: 'Your Leader can give out rested DON!!.',
      won: 'Two DON!! did two jobs.',
      scenario: mine(
        { characters: [C.ZORO], hand: [C.USOPP], ...don(3) },
        { characters: [rested(T.OARS)] },
      ),
      done: (v) => has(v, C.USOPP) && !theyHave(v, T.OARS),
      missed: (v) =>
        spent(v) &&
        (theyHave(v, T.OARS)
          ? 'He is still there. Your Leader’s ability can put the 2 rested DON!! on Zoro.'
          : 'He is gone, but Usopp is still in your hand. Pay for him first.'),
    }),
  ],
  L11: [
    scene({
      id: 'banish',
      title: 'A hit that gives nothing',
      intro: 'Elmy attacks, then Strawberry, who has [Banish]. You have one Blocker.',
      aim: 'Block one attack so that the other gives you a card.',
      tip: '[Banish] trashes the Life card. You never get it.',
      outro: 'A normal hit hands you the Life card. A [Banish] hit does not, so block that one.',
      fact: 'Elmy attacks, then Strawberry with [Banish].',
      won: 'You blocked the hit that gives nothing.',
      scenario: theirs(
        { characters: [C.SENTOMARU], life: many(C.BONNEY, 4) },
        { characters: [T.ELMY, T.STRAWBERRY] },
      ),
      foe: { attacks: [{ from: T.ELMY }, { from: T.STRAWBERRY }] },
      done: (v) => theyPlayed(v) && life(v) === 3 && you(v).hand.length === 2,
      missed: (v) =>
        theyPlayed(v) &&
        (life(v) === 3
          ? 'You lost a Life card and got nothing for it: [Banish] put it in the trash.'
          : 'Both hits landed. Sentomaru could have taken the one with [Banish].'),
    }),
    scene({
      id: 'hold-the-win',
      title: 'Hold on to the win',
      intro: 'They have 1 Life left, and you will have 6 DON!!. First, two attacks of 5000 come.',
      aim: 'Get through their turn, then win on yours.',
      tip: 'You have 2 Life for two hits. Zoro wins the game, if he is still in your hand.',
      outro: 'Life is there to be spent. Spend it before you spend the card that wins.',
      fact: 'Two attacks of 5000 come first.',
      won: 'You spent Life, not the winning card.',
      scenario: theirs(
        { hand: [C.ZORO], life: many(C.BONNEY, 2), costArea: { active: 0, rested: 4 } },
        { characters: [T.ELMY, T.ELMY], life: [T.VISTA], ...don(3) },
      ),
      foe: { attacks: [{ from: T.ELMY }, { from: T.ELMY }] },
      done: won,
      missed: (v) =>
        n(v, 'trash', C.ZORO) > 0
          ? 'Zoro saved 1 Life, and with him went your win next turn.'
          : v.turn.number >= MY_TURN &&
            spent(v) &&
            'Not this turn. Zoro with 2 DON!! has [Rush]: he and your Leader are two hits.',
    }),
  ],
  L14: [
    scene({
      id: 'board-or-face',
      title: 'Leader or Character?',
      intro: 'They have 5 Life. Ace is rested, with 6000. You have one attack and 1 DON!!.',
      aim: 'Attack where it does the most.',
      tip: 'At 5 Life a hit hands them a card. Ace attacks you again next turn.',
      outro: 'Early on, removing an attacker does more than the first Life card.',
      won: 'One attacker less next turn.',
      scenario: mine({ ...don(1) }, { characters: [rested(T.ACE)], life: many(T.VISTA, 5) }),
      done: (v) => !theyHave(v, T.ACE),
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        (theirLife(v) < 5
          ? 'They have 4 Life and a new card in hand, and Ace attacks again next turn.'
          : 'Nothing happened. Ace has 6000: your Leader needed the DON!!.'),
    }),
    scene({
      id: 'two-threats',
      title: 'Two real threats',
      intro: 'They have 0 Life and one Blocker, Vista. You have 1 DON!!.',
      aim: 'Win this turn.',
      tip: 'Vista stops one attack. Make sure both of yours would hit.',
      outro: 'One Blocker stops one attack. Send more attacks that must be answered.',
      won: 'One Blocker stops only one attack.',
      scenario: mine({ characters: [C.JINBE], ...don(1) }, { characters: [T.VISTA], life: [] }),
      foe: { blocks: true },
      done: won,
      missed: (v) =>
        spent(v) && 'Vista blocked the only attack that could hit. Jinbe needed the DON!!.',
    }),
  ],
  L15: [
    scene({
      id: 'count-the-hits',
      title: 'Count the hits',
      intro: 'They have 2 Life and no defense. You have three attackers and 3 DON!!.',
      aim: 'Win this turn.',
      tip: '2 Life takes three hits. Bring each attacker to 5000, and no higher.',
      outro: 'To win you need one hit more than they have Life.',
      won: '2 Life takes three hits.',
      scenario: mine({ characters: [C.JINBE, C.USOPP], ...don(3) }, { life: many(T.VISTA, 2) }),
      done: won,
      missed: (v) =>
        spent(v) && 'One hit short. Jinbe needs 1 DON!!, Usopp 2, and your Leader none.',
    }),
    scene({
      id: 'clear-the-way',
      title: 'Clear the way',
      intro: 'They have 1 Life and one Blocker, Vista. You have Robin and 2 DON!!.',
      aim: 'Win this turn.',
      tip: 'Robin with 2 DON!! K.O.s Vista as she attacks. Send her first.',
      outro: 'Take out the Blocker with the attack that hits, then finish.',
      won: 'Blocker first, then the win.',
      scenario: mine(
        { characters: [C.ROBIN], ...don(2) },
        { characters: [T.VISTA], life: [T.VISTA] },
      ),
      foe: { blocks: true },
      done: won,
      missed: (v) =>
        spent(v) &&
        'Vista took one of the two hits you needed. Robin could have removed him first.',
    }),
  ],
  L16: [
    scene({
      id: 'one-card-left',
      title: 'One card left',
      intro: 'They have 0 Life and 1 card in hand. A Character’s Counter is 2000 at most.',
      aim: 'Win this turn.',
      tip: 'They can get to 7000. A tie is enough for you.',
      outro: 'Count their hand, add 2000 a card, and attack over the total.',
      fact: 'A Character’s Counter is 2000 at most.',
      won: 'Even their best card was not enough.',
      scenario: mine({ hand: [C.USOPP], ...don(2) }, { life: [], hand: [T.ACE] }),
      foe: { counters: true },
      done: won,
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        'They had the +2000. With both DON!! your Leader’s 7000 would have tied it.',
    }),
    scene({
      id: 'make-them-pay',
      title: 'Make them pay twice',
      intro: 'They have 1 Life and 1 card in hand. You have three attackers and 3 DON!!.',
      aim: 'Win this turn.',
      tip: 'Their card stops one attack. You need two more that hit.',
      outro: 'One card stops one attack. Three that must be answered beat it.',
      won: 'One card stops only one attack.',
      scenario: mine(
        { characters: [C.JINBE, C.USOPP], ...don(3) },
        { life: [T.VISTA], hand: [T.ACE] },
      ),
      foe: { counters: true },
      done: won,
      missed: (v) => spent(v) && 'Too few. Get all three to 5000: they can only stop one of them.',
    }),
  ],
  L17: [
    scene({
      id: 'win-the-race',
      title: 'Win the race',
      intro: 'You have 1 Life, and two attackers come next turn. They have 2 Life; you 6 DON!!.',
      aim: 'Win before they do.',
      tip: 'You need three hits. Luffy has [Rush]: 5 DON!!, and 1 for Jinbe.',
      outro: 'When both sides are low, whoever finds the extra attack first wins.',
      fact: 'Two attackers come next turn.',
      won: 'The extra attack won the race.',
      scenario: mine(
        { characters: [C.JINBE], hand: [C.CHOPPER, C.LUFFY], life: [C.BONNEY], ...don(6) },
        { characters: [rested(T.AO), rested(T.ACE)], life: many(T.VISTA, 2) },
      ),
      done: won,
      missed: (v) =>
        spent(v) && 'They are still in, and their two attacks beat your 1 Life next turn.',
    }),
    scene({
      id: 'keep-the-lead',
      title: 'Build and strike',
      intro: 'Little Oars Jr. is rested, with 7000. You have 6 DON!!, and Zoro in hand.',
      aim: 'K.O. Little Oars Jr. and hit their Leader too.',
      tip: 'Zoro with 2 DON!! has [Rush] and 7000 power.',
      outro: 'A [Rush] card adds to your board and answers theirs in one turn. That is tempo.',
      won: 'One turn, two jobs: that is tempo.',
      scenario: mine({ hand: [C.ZORO, C.CHOPPER], ...don(6) }, { characters: [rested(T.OARS)] }),
      done: (v) => !theyHave(v, T.OARS) && theirLife(v) < 4,
      missed: (v) =>
        spent(v) &&
        (theyHave(v, T.OARS)
          ? 'He is still there, and attacks you next turn.'
          : 'He is gone, but that was your only attack. Zoro could have been the second.'),
    }),
  ],
  L20: [
    scene({
      id: 'two-for-one',
      title: 'Two for one',
      intro:
        'Elmy is rested, with 5000. Decalvan Brothers are active, with 4000. Only Robin is ready.',
      aim: 'K.O. both with one attack.',
      tip: 'With 2 DON!! Robin has 6000, and her effect picks another Character.',
      outro: 'One card that deals with two puts you a card ahead.',
      won: 'One card for two: you are ahead.',
      scenario: mine(
        { characters: [C.ROBIN], ...don(2) },
        { characters: [rested(T.ELMY), T.DECALVAN] },
      ),
      done: (v) => !theyHave(v, T.ELMY) && !theyHave(v, T.DECALVAN),
      missed: (v) =>
        (spent(v) || (settled(v) && !!you(v).characters[0]?.rested)) &&
        'Not both. Attack Elmy with 2 DON!! on Robin, and pick the other with her effect.',
    }),
    scene({
      id: 'let-him-go',
      title: 'Let him go',
      intro: 'Jozu attacks Jinbe with 8000. Saving Jinbe would take everything in your hand.',
      aim: 'End their turn with as many cards as you can.',
      tip: 'Three cards to save one is a bad trade.',
      outro: 'Count the cards on both sides of a trade before you pay for it.',
      fact: 'Jozu is attacking Jinbe with 8000.',
      won: 'One card lost, not three.',
      scenario: theirs(
        { characters: [rested(C.JINBE)], hand: [C.USOPP, C.USOPP, C.VEGAPUNK] },
        { characters: [T.JOZU] },
      ),
      foe: { attacks: [{ from: T.JOZU, to: C.JINBE }] },
      done: (v) => theyPlayed(v) && you(v).trash.length === 1,
      missed: (v) =>
        theyPlayed(v) &&
        (has(v, C.JINBE)
          ? 'Jinbe is safe, and your hand is gone. That is three cards for one.'
          : 'Jinbe fell anyway, and the cards you spent went with him.'),
    }),
  ],
  L21: [
    scene({
      id: 'spend-it-right',
      title: 'Spend it where it counts',
      intro: 'Elmy is rested, with 5000. Ace is active, with 6000. You hold Mole Pistol.',
      aim: 'K.O. both.',
      tip: 'Your Leader can attack one of them. Which one can only an effect reach?',
      outro: 'Attack what is rested. Keep removal for what an attack cannot reach.',
      won: 'The attack and the card each did one.',
      scenario: mine(
        { characters: [rested(C.CHOPPER)], hand: [C.PISTOL], ...don(4) },
        { characters: [rested(T.ELMY), T.ACE] },
      ),
      done: (v) => !theyHave(v, T.ELMY) && !theyHave(v, T.ACE),
      missed: (v) =>
        (spent(v) || (leaderSpent(v) && theyHave(v, T.ELMY))) &&
        'Only one fell. Your Leader reaches Elmy; Ace is active, so he needs Mole Pistol.',
    }),
    scene({
      id: 'off-switch',
      title: 'Switch off the Blocker',
      intro: 'They have 0 Life and one Blocker, Vista. You have one attack and Dawn Whip.',
      aim: 'Win this turn.',
      tip: 'Play Dawn Whip before you attack, and pick Vista.',
      outro: 'Deal with the Blocker first, then attack.',
      won: 'No Blocker, no problem.',
      scenario: mine({ hand: [C.WHIP], ...don(2) }, { characters: [T.VISTA], life: [] }),
      foe: { blocks: true },
      done: won,
      missed: (v) =>
        (spent(v) || leaderSpent(v)) &&
        'Vista stepped in. Dawn Whip would have stopped him from blocking.',
    }),
  ],
};

export const scenesFor = (code: string): readonly Scene[] => SCENES[code] ?? [];
