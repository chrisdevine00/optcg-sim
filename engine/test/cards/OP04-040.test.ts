/** OP04-040 Queen (Leader). */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, hand, option, V } from './helpers.ts';
import { attackLeader, finishBattle, mk } from './helpers-a09g1.ts';

const ID = 'OP04-040';
const BIG = 'OP04-014'; // cost 8 Character
const start = (p1: object = {}) => {
  const g = mk({
    leader: { card: ID, don: 1 } as never,
    hand: [V.c1],
    deck: [V.c2, V.c3, V.c4],
    costArea: { active: 9, rested: 0 },
    ...p1,
  });
  attackLeader(g, g.leader('p1'));
  return g;
};
const life = (g: ReturnType<typeof mk>) => g.zone('p1', 'life').length;

describe('OP04-040 Queen', () => {
  it('[DON!! x1] [When Attacking]: with 4 or less cards in Life and hand, draws 1', () => {
    const g = start(); // Life 3 + hand 1 = 4
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(life(g)).toBe(3);
  });

  it('with 5 or more cards in Life and hand, nothing happens', () => {
    const g = start({ hand: [V.c1, V.c1] });
    expect(hand(g, 'p1')).toEqual([V.c1, V.c1]);
    expect(life(g)).toBe(3);
  });

  it('with a Character of cost 8 or more the player chooses: add the deck top to Life instead of drawing', () => {
    const g = start({ characters: [BIG] });
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options).toHaveLength(2);
    option(g, d.options![1]!.id);
    accept(g);
    expect(life(g)).toBe(4);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
  });

  it('R3: choosing the Life option and then declining it adds nothing and draws nothing', () => {
    const g = start({ characters: [BIG] });
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options![1]!.id);
    decline(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
    expect(life(g)).toBe(3);
  });

  it('QA-OP04 Q30: with a cost 8 Character the draw can be chosen instead of adding to Life', () => {
    const g = start({ characters: [BIG] });
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options![0]!.id);
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
    expect(life(g)).toBe(3);
  });

  it('a Character of cost 7 does not allow the Life option: it just draws', () => {
    const g = start({ characters: [V.c7] });
    expect(dec(g)?.kind).not.toBe('choose');
    expect(hand(g, 'p1')).toEqual([V.c1, V.c2]);
  });

  it('without a DON!! given to the Leader it does not trigger', () => {
    const g = mk({ leader: ID, hand: [V.c1], deck: [V.c2] });
    attackLeader(g, g.leader('p1'));
    finishBattle(g);
    expect(hand(g, 'p1')).toEqual([V.c1]);
  });
});
