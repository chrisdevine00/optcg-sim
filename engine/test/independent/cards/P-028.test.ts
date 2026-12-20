/**
 * P-028 Portgas.D.Ace (Red Character, cost 5, 6000, no Counter, {Whitebeard Pirates}).
 * "[Double Attack] (This card deals 2 damage.)"
 */
import { describe, expect, it } from 'vitest';
import { act, at, attackLeader, atMain, endBattle, pos, VN } from './helpers-st0109-ind-g7.ts';

const ACE = 'P-028';

describe('P-028 Portgas.D.Ace', () => {
  it('[Double Attack]: an unblocked hit on the Leader takes 2 Life', () => {
    const g = pos({ characters: [ACE] }, {});
    attackLeader(g, at(g, 'p1', 'characters', ACE));
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(1);
    expect(g.zone('p2', 'hand')).toHaveLength(2);
    expect(atMain(g, 'p1')).toBe(true);
  });

  it('control: a Character without [Double Attack] (6000 Hajrudin) takes only 1 Life', () => {
    const g = pos({ characters: [VN.c4] }, {});
    attackLeader(g, at(g, 'p1', 'characters', VN.c4));
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('when blocked by a [Blocker] (OP02-012 Blenheim, 3000), the Leader takes no damage', () => {
    const g = pos({ characters: [ACE] }, { characters: ['OP02-012'] });
    attackLeader(g, at(g, 'p1', 'characters', ACE));
    expect(g.decider).toBe('p2');
    act(g, { type: 'block', blocker: at(g, 'p2', 'characters', 'OP02-012') });
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
