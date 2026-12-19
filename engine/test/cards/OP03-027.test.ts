/** OP03-027 Sham. */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../src/testing.ts';
import { dec, expectDecision, pick, play, V } from './helpers.ts';
import { canPick, EB_LEADER, mk, opp, RED_LEADER } from './helpers-op03g2.ts';

const ID = 'OP03-027';
const BUCHI = 'OP03-034';

/** Buchi's own [On Play] is removed so only Sham's script acts. */
const start = (p1: Parameters<typeof mk>[0], p2: Parameters<typeof mk>[1] = {}) => {
  const g = mk(p1, p2);
  g.state = withAbilities(g.state, BUCHI, []);
  return g;
};
const chars = (g: ReturnType<typeof mk>) => g.zone('p1', 'characters').map((c) => c.card);

describe('OP03-027 Sham', () => {
  it('[On Play] with an {East Blue} Leader: rests up to 1 opponent Character with a cost of 2 or less, then plays [Buchi] from the hand if you have none', () => {
    const g = start({ leader: EB_LEADER, hand: [ID, BUCHI, V.c1] }, { characters: [V.c2, V.c3] });
    play(g, ID);
    expect(canPick(g, opp(g, V.c3))).toBe(false); // cost 3
    pick(g, [opp(g, V.c2)]);
    expect(g.card(opp(g, V.c2)).rested).toBe(true);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p1', 'hand', V.c1))).toBe(false);
    pick(g, [g.find('p1', 'hand', BUCHI)]);
    expect(chars(g).sort()).toEqual([ID, BUCHI].sort());
  });

  it('with a [Buchi] already on your field no [Buchi] is played', () => {
    const g = start(
      { leader: EB_LEADER, hand: [ID, BUCHI], characters: [BUCHI] },
      { characters: [V.c2] },
    );
    play(g, ID);
    pick(g, [opp(g, V.c2)]);
    expect(dec(g)?.kind).toBe('main');
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([BUCHI]);
  });

  it('QA-OP03 Q11: with a Leader that is not {East Blue}, no [Buchi] is played even with none on the field', () => {
    const g = start({ leader: RED_LEADER, hand: [ID, BUCHI] }, { characters: [V.c2] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(opp(g, V.c2)).rested).toBe(false);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toEqual([BUCHI]);
  });

  it('the [Buchi] is played even when no Character was rested ("and", not "then"), and "up to 1" may play nothing', () => {
    const g = start({ leader: EB_LEADER, hand: [ID, BUCHI] }, { characters: [V.c5] });
    play(g, ID);
    // the rest is not asked: the only opponent Character has a cost of 5
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'hand', BUCHI)]);
    expect(chars(g)).toContain(BUCHI);
    const h = start({ leader: EB_LEADER, hand: [ID, BUCHI] });
    play(h, ID);
    h.act({ type: 'done' });
    expect(chars(h)).toEqual([ID]);
  });

  it('with no [Buchi] in hand the play has nothing to take', () => {
    const g = start(
      { leader: EB_LEADER, hand: [ID, V.c1], trash: [BUCHI] },
      { characters: [V.c2] },
    );
    play(g, ID);
    pick(g, [opp(g, V.c2)]);
    while (dec(g)?.kind === 'choose') g.act({ type: 'done' });
    expect(chars(g)).toEqual([ID]);
  });
});
