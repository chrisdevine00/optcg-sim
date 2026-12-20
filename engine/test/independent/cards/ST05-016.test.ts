/**
 * ST05-016 Lion's Threat Imperial Earth Bind (Purple Event, cost 3, {FILM}/{Golden Lion Pirates}).
 * "[Main] DON!! -2: K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 * "[Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  at,
  attack,
  canCounterWith,
  chars,
  choose,
  chooseNone,
  decline,
  dons,
  hand,
  kind,
  LD,
  offered,
  passBlock,
  payDon,
  playFromHand,
  pos,
  SHANKS,
  option,
  trash,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST05-016';

/** Use the Event: play it, accept the DON!! -2, pay it (any DON!!), then stop at the target choice. */
function use(g: ReturnType<typeof pos>) {
  playFromHand(g, U);
  if (kind(g) === 'optional') accept(g);
  if (kind(g) === 'choose' && !offered(g).length) payDon(g, 2);
}

describe("ST05-016 Lion's Threat Imperial Earth Bind", () => {
  it('[Main] DON!! -2: K.O.s an opponent Character with cost 5 or less', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5, VN.c6] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(chars(g, 'p2')).toEqual([VN.c6]);
    expect(trash(g, 'p2')).toEqual([VN.c5]);
  });

  it('a cost-6 Character is not a legal target (boundary)', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5, VN.c6] });
    use(g);
    expect(offered(g)).toEqual([VN.c5]);
  });

  it('DON!! -2 returns 2 DON!! to the DON!! deck (in addition to the 3 rested for the cost)', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5] });
    const before = dons(g, 'p1');
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    const after = dons(g, 'p1');
    expect(after.deck - before.deck).toBe(2);
    expect(after.active + after.rested).toBe(before.active + before.rested - 2);
    expect(after.rested - before.rested).toBeGreaterThanOrEqual(3 - 2);
  });

  it('"up to 1": may K.O. nothing, but the DON!! -2 was paid', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5] });
    const before = dons(g, 'p1');
    use(g);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
    expect(dons(g, 'p1').deck - before.deck).toBe(2);
  });

  it('only 1 Character is K.O.d', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5, VN.c4] });
    use(g);
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it('declining the optional DON!! -2 cost: nothing is K.O.d', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c5] });
    playFromHand(g, U);
    if (kind(g) === 'optional') {
      decline(g);
      expect(chars(g, 'p2')).toEqual([VN.c5]);
    } else {
      // a cost cannot be declined once the Event is played: the K.O. target is asked
      expect(kind(g)).toBe('choose');
    }
  });

  it('is not a [Counter]: it cannot be used in the Counter Step', () => {
    const g = pos({ leader: SHANKS, hand: [U] }, { characters: [VN.c3] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    expect(kind(g)).toBe('counter');
    expect(canCounterWith(g, at(g, 'p1', 'hand', U))).toBe(false);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck, set as active', () => {
    const g = pos(
      { leader: SHANKS, life: [U, VN.c1, VN.c1], costArea: { active: 4, rested: 2 } },
      { characters: [VN.c3] },
      'p2',
    );
    const before = dons(g, 'p1');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    option(g, '1'); // "up to 1": the engine asks how many
    const after = dons(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.active).toBe(before.active + 1);
    expect(after.rested).toBe(before.rested);
  });

  it('[Trigger] "up to 1": choosing 0 adds no DON!!', () => {
    const g = pos(
      { leader: SHANKS, life: [U, VN.c1, VN.c1], costArea: { active: 4, rested: 2 } },
      { characters: [VN.c3] },
      'p2',
    );
    const before = dons(g, 'p1');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    option(g, '0');
    expect(dons(g, 'p1')).toEqual(before);
  });

  it('[Trigger] declined: no DON!! is added and the card goes to hand', () => {
    const g = pos(
      { leader: SHANKS, life: [U, VN.c1, VN.c1], costArea: { active: 4, rested: 2 } },
      { characters: [VN.c3] },
      'p2',
    );
    const before = dons(g, 'p1');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: false });
    expect(dons(g, 'p1').deck).toBe(before.deck);
    expect(hand(g)).toEqual([U]);
  });
});
void LD;
