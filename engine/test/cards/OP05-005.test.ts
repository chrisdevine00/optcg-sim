/** OP05-005 Karasu. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { attackLeader, canPick, mk, RED_LEADER } from './helpers-a09g1.ts';

const ID = 'OP05-005';
const RA_LEADER = 'OP05-002';

describe('OP05-005 Karasu', () => {
  it('[On Play]: with a {Revolutionary Army} Leader, gives up to 1 opposing Leader or Character -1000 power', () => {
    const g = mk({ leader: RA_LEADER, hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(4000);
  });

  it('the Leader may be the target', () => {
    const g = mk({ leader: RA_LEADER, hand: [ID] });
    play(g, ID);
    pick(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(4000);
  });

  it('[On Play] with a Leader that is not {Revolutionary Army}: nothing happens', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('"up to 1": may choose nothing', () => {
    const g = mk({ leader: RA_LEADER, hand: [ID] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });

  it('Q7 [When Attacking]: with 7000 power, -1000 power even with a Leader that is not {Revolutionary Army}', () => {
    const g = mk(
      {
        leader: RED_LEADER,
        characters: [{ card: ID, don: 2 }],
        costArea: { active: 3, rested: 0 },
      },
      { characters: [V.c3] },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(4000);
  });

  it('boundary: [When Attacking] under 7000 power (1 DON!! = 6000) does nothing', () => {
    const g = mk(
      { leader: RA_LEADER, characters: [{ card: ID, don: 1 }], costArea: { active: 3, rested: 0 } },
      { characters: [V.c3] },
    );
    attackLeader(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(5000);
  });
});
