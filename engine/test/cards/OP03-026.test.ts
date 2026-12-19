/** OP03-026 Kuroobi. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, damageGame, EB_LEADER, mk, opp, RED_LEADER } from './helpers-op03g2.ts';

const ID = 'OP03-026';

describe('OP03-026 Kuroobi', () => {
  it('[On Play] with an {East Blue} Leader: rests up to 1 opponent Character (any cost)', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c7, V.c1] });
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [opp(g, V.c7)]);
    expect(g.card(opp(g, V.c7)).rested).toBe(true);
    expect(g.card(opp(g, V.c1)).rested).toBe(false);
  });

  it('"up to 1": may rest nobody', () => {
    const g = mk({ leader: EB_LEADER, hand: [ID] }, { characters: [V.c7] });
    play(g, ID);
    none(g);
    expect(g.card(opp(g, V.c7)).rested).toBe(false);
  });

  it('with another Leader nothing happens', () => {
    const g = mk({ leader: RED_LEADER, hand: [ID] }, { characters: [V.c7] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('main');
    expect(g.card(opp(g, V.c7)).rested).toBe(false);
  });

  it('[Trigger]: plays this card (its [On Play] then runs for an {East Blue} Leader)', () => {
    const g = damageGame(ID, { leader: EB_LEADER }, { characters: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(dec(g)?.kind).toBe('choose');
    pick(g, [opp(g, V.c1)]);
    expect(g.card(opp(g, V.c1)).rested).toBe(true);
  });
});
