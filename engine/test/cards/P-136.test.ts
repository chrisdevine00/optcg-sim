/** P-136 Usopp. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-prestg2.ts';

const ID = 'P-136';
const SHC3 = 'OP02-028'; // {Straw Hat Crew} vanilla cost 3

const start = (
  chars: string[] = [],
  rested = 3,
  usopp: { card: string; rested?: boolean } = { card: ID },
) => mk({ characters: [usopp, ...chars], costArea: { active: 2, rested } });

describe('P-136 Usopp', () => {
  it('[Activate: Main] You may rest this Character: gives 1 rested DON!! to a {Straw Hat Crew} Leader or Character', () => {
    const g = start([SHC3, V.c3]);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'give-don');
    expect(g.card(me).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p1'))).toBe(true); // ST01-001 is {Straw Hat Crew}
    expect(canPick(g, g.find('p1', 'characters', SHC3))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // other type
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p1', 'characters', SHC3)]);
    expect(g.card(g.find('p1', 'characters', SHC3)).don).toBe(1);
  });

  it('a Leader that is not {Straw Hat Crew} cannot receive it', () => {
    const g = mk({
      leader: 'ST04-001',
      characters: [ID, SHC3],
      costArea: { active: 2, rested: 3 },
    });
    activate(g, g.find('p1', 'characters', ID), 'give-don');
    expect(canPick(g, g.leader('p1'))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', SHC3))).toBe(true);
  });

  it('Usopp himself ({Straw Hat Crew}) can receive it, although he is rested by the cost', () => {
    const g = start();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'give-don');
    expect(canPick(g, me)).toBe(true);
  });

  it('"up to 1": the DON!! may be left ungiven, the cost is spent', () => {
    const g = start([SHC3]);
    const me = g.find('p1', 'characters', ID);
    activate(g, me, 'give-don');
    none(g);
    expect(g.card(me).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', SHC3)).don).toBe(0);
  });

  it('not offered when Usopp is already rested (the cost); no Once Per Turn on it', () => {
    const g = start([], 3, { card: ID, rested: true });
    expect(offeredAb(g, g.find('p1', 'characters', ID), 'give-don')).toBe(false);
  });
});
