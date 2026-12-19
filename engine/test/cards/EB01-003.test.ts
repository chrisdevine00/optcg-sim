/** EB01-003 Kid & Killer. */
import { describe, expect, it } from 'vitest';
import { dec, V } from './helpers.ts';
import { attackLeader, finishBattle, mk } from './helpers-eb01g1.ts';

const ID = 'EB01-003';

describe('EB01-003 Kid & Killer', () => {
  const base = (oppLife: number) => {
    const g = mk({ characters: [ID] }, { life: Array.from({ length: oppLife }, () => V.c1) });
    return { g, id: g.find('p1', 'characters', ID), p0: g.power(g.find('p1', 'characters', ID))! };
  };

  it('[When Attacking]: with 2 Life cards for the opponent, gains +2000 power', () => {
    const { g, id, p0 } = base(2);
    attackLeader(g, id);
    expect(g.power(id)).toBe(p0 + 2000);
  });

  it('boundary: 3 Life cards gives no bonus', () => {
    const { g, id, p0 } = base(3);
    attackLeader(g, id);
    expect(g.power(id)).toBe(p0);
    expect(dec(g)?.kind).toBe('block');
  });

  it('0 Life cards still counts as 2 or less', () => {
    const { g, id, p0 } = base(0);
    attackLeader(g, id);
    expect(g.power(id)).toBe(p0 + 2000);
  });

  it('[Rush]: can attack the turn it is played', () => {
    const g = mk({ hand: [ID] });
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ID) });
    expect(
      g.isLegal({
        type: 'attack',
        attacker: g.find('p1', 'characters', ID),
        target: g.leader('p2'),
        player: 'p1',
      }),
    ).toBe(true);
  });

  it('QA-EB01 Kid & Killer: the +2000 is a modifier of the turn, so it stays when the Life count changes after it was given', () => {
    const { g, id, p0 } = base(2);
    attackLeader(g, id);
    finishBattle(g);
    // the battle took a Life card: the count changed, the bonus did not
    expect(g.life('p2')).toBe(1);
    expect(g.power(id)).toBe(p0 + 2000);
  });
});
