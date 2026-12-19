/**
 * OP01-061 Kaido (Leader, Blue/Purple, 5000, 4 Life, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[DON!! x1] [Your Turn] [Once Per Turn] When your opponent's Character is K.O.'d, add up to 1
 * DON!! card from your DON!! deck and set it as active."
 * Q&A (ledger Q43, the answer is about the Leader's [DON!! x1] when a K.O. effect that returns the
 * DON!! card given to the Leader K.O.s a Character): the condition must be met when the Character
 * is K.O.'d.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  blockers,
  count,
  don,
  myTurn,
  noDefence,
  payDon,
  play,
  settleYes,
  SG,
  side,
  theirTurn,
  accept,
  act,
  kind,
  choose,
} from './helpers-op01-ind-g1.ts';

const K = 'OP01-061';

function game(
  leaderDon: number,
  opp: (string | object)[],
  mine: (string | object)[],
  full = false,
) {
  return myTurn(
    side({ card: K, don: leaderDon } as never, SG.purple1, {
      characters: mine as never,
      costArea: full ? { active: 9 - leaderDon, rested: 1 } : { active: 2, rested: 1 },
    }),
    side(SG.redLeader, SG.red1, { characters: opp as never }),
  );
}
const rest = (c: string) => ({ card: c, rested: true });

describe('OP01-061 Kaido (Leader): [DON!! x1] [Your Turn] [Once Per Turn] opposing K.O. adds 1 active DON!!', () => {
  it('an opposing Character K.O.’d in battle on my turn: +1 DON!! card, set active', () => {
    const g = game(1, [rest(SG.red1)], [SG.red4]);
    const before = don(g, 'p1');
    attack(g, g.find('p1', 'characters', SG.red4), g.find('p2', 'characters', SG.red1));
    noDefence(g);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    const after = don(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
  });

  it('without a DON!! card on the Leader, nothing is added', () => {
    const g = game(0, [rest(SG.red1)], [SG.red4]);
    const before = don(g, 'p1');
    attack(g, g.find('p1', 'characters', SG.red4), g.find('p2', 'characters', SG.red1));
    noDefence(g);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1').active).toBe(before.active);
  });

  it('[Once Per Turn]: two opposing K.O.s in one turn add only 1 DON!!', () => {
    const g = game(1, [rest(SG.red1), rest(SG.red2)], [SG.red4, SG.red5]);
    const before = don(g, 'p1').active;
    attack(g, g.find('p1', 'characters', SG.red4), g.find('p2', 'characters', SG.red1));
    noDefence(g);
    settleYes(g, 'p1');
    attack(g, g.find('p1', 'characters', SG.red5), g.find('p2', 'characters', SG.red2));
    noDefence(g);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1').active).toBe(before + 1);
  });

  it('no K.O.: an attacker blocked by a stronger Blocker adds nothing', () => {
    const g = myTurn(
      side({ card: K, don: 1 } as never, SG.purple1, {
        characters: [SG.red1],
        costArea: { active: 2, rested: 1 },
      }),
      side(SG.redLeader, SG.red1, { characters: ['OP01-014'] }), // Jinbe: [Blocker], 5000
    );
    const before = don(g, 'p1').active;
    attack(g, g.find('p1', 'characters', SG.red1), g.leader('p2'));
    act(g, { type: 'block', blocker: blockers(g)[0]! });
    noDefence(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
    expect(don(g, 'p1').active).toBe(before);
  });

  it('the DON!! comes from the DON!! deck (one fewer there)', () => {
    const g = game(1, [rest(SG.red1)], [SG.red4]);
    const total = () => {
      const d = don(g, 'p1');
      return d.active + d.rested + d.given;
    };
    const before = total();
    attack(g, g.find('p1', 'characters', SG.red4), g.find('p2', 'characters', SG.red1));
    noDefence(g);
    settleYes(g, 'p1');
    expect(total()).toBe(before + 1);
  });

  it('with an empty DON!! deck nothing is added and nothing breaks', () => {
    const g = game(1, [rest(SG.red1)], [SG.red4], true);
    const before = don(g, 'p1').active;
    attack(g, g.find('p1', 'characters', SG.red4), g.find('p2', 'characters', SG.red1));
    noDefence(g);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1').active).toBe(before);
  });

  it('it is [Your Turn] only: an opposing Character K.O.’d on the opponent’s turn adds nothing', () => {
    const g = theirTurn(
      side({ card: K, don: 1 } as never, SG.purple1, {
        characters: [SG.red5],
        costArea: { active: 2, rested: 1 },
      }),
      side(SG.redLeader, SG.red1, { characters: [SG.red1] }),
    );
    const before = don(g, 'p1').active;
    attack(g, g.find('p2', 'characters', SG.red1), g.leader('p1'));
    const b = blockers(g);
    if (b.length) act(g, { type: 'block', blocker: b[0]! });
    noDefence(g);
    expect(don(g, 'p1').active).toBe(before);
  });
});

describe('OP01-061 Kaido: Q43, the [DON!! x1] must still hold when the Character is K.O.’d', () => {
  // OP02-076 Purple, cost 4: [On Play] DON!! -1: K.O. up to 1 opposing Character with a cost of 1 or less.
  const CH = 'OP02-076';
  const setup = () =>
    myTurn(
      side({ card: K, don: 1 } as never, SG.purple1, {
        hand: [CH],
        costArea: { active: 4, rested: 0 },
      }),
      side(SG.redLeader, SG.red1, { characters: [SG.red1] }),
    );

  it('DON!! -1 paid from the cost area keeps the Leader’s DON!!: a DON!! card is added and set active', () => {
    const g = setup();
    play(g, g.find('p1', 'hand', CH));
    accept(g);
    payDon(g, 1, 'costRested');
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', SG.red1)]);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1').given).toBe(1);
    // 4 rested paid the Character; one rested DON!! went back (-1) and one active DON!! was added.
    expect(don(g, 'p1').active).toBe(1);
    expect(don(g, 'p1').rested).toBe(3);
  });

  it('Q43: DON!! -1 paid with the DON!! given to the Leader: no DON!! card is added', () => {
    const g = setup();
    play(g, g.find('p1', 'hand', CH));
    accept(g);
    payDon(g, 1, 'given', g.leader('p1'));
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', SG.red1)]);
    settleYes(g, 'p1');
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1').given).toBe(0);
    expect(don(g, 'p1').active).toBe(0);
    expect(don(g, 'p1').rested).toBe(4);
  });
});
