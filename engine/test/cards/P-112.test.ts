/** P-112 Nami. */
import { describe, expect, it } from 'vitest';
import { dec, none, pick, play, V } from './helpers.ts';
import { canPick, mk, NAMI_LEADER, SHC_LEADER } from './helpers-prestg2.ts';

const ID = 'P-112';
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('P-112 Nami', () => {
  it('[On Play] with a [Nami] Leader: gives 1 rested DON!! to the Leader, then plays a Character with a cost of 2 or less from hand', () => {
    const g = mk({
      leader: NAMI_LEADER,
      hand: [ID, V.c2, V.c3],
      costArea: { active: 5, rested: 0 },
    });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(true);
    expect(canPick(g, g.find('p1', 'hand', V.c3))).toBe(false); // cost 3
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(chars(g)).toEqual([ID, V.c2]);
  });

  it('the DON!! goes to the Leader only (no pick of a Character)', () => {
    const g = mk({
      leader: NAMI_LEADER,
      hand: [ID],
      characters: [V.c1],
      costArea: { active: 5, rested: 0 },
    });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(false);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(false);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(0);
  });

  it('"up to 1": may play nothing', () => {
    const g = mk({ leader: NAMI_LEADER, hand: [ID, V.c1], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    pick(g, [g.leader('p1')]);
    none(g);
    expect(chars(g)).toEqual([ID]);
  });

  it('with a Leader that is not [Nami] nothing happens: no DON!! given and no Character played', () => {
    const g = mk({ leader: SHC_LEADER, hand: [ID, V.c1], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(chars(g)).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('"up to 1": the DON!! may be left ungiven; the play still happens', () => {
    const g = mk({ leader: NAMI_LEADER, hand: [ID, V.c1], costArea: { active: 5, rested: 0 } });
    play(g, ID);
    none(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(chars(g)).toEqual([ID, V.c1]);
  });
});
