/** OP06-095 Shadows Asgard. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, none, pick, play, PLAIN_BLUE, V } from './helpers.ts';
import { CERBERUS, LOLA, damageWith, mk, names, TBP_L } from './helpers-op06g4.ts';
import { counterStep, useCounter } from './helpers-luffyace.ts';

const ID = 'OP06-095';
const KO_ABLE = 'OP06-089'; // Taralan: {Thriller Bark Pirates}, cost 2

describe('OP06-095 Shadows Asgard', () => {
  it('[Main]: Leader +1000, then each K.O.d {Thriller Bark Pirates} Character with cost 2 or less adds another +1000', () => {
    const g = mk({ leader: TBP_L, hand: [ID], characters: [CERBERUS, KO_ABLE, LOLA, V.c1] });
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    // Lola (cost 4) and the non-TBP vanilla are not candidates.
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    pick(g, [g.find('p1', 'characters', CERBERUS), g.find('p1', 'characters', KO_ABLE)]);
    expect(names(g, 'p1', 'characters')).toEqual([LOLA, V.c1]);
    expect(names(g, 'p1', 'trash')).toContain(CERBERUS);
    expect(g.power(leader)).toBe(base + 1000 + 2000);
  });

  it('"any number": choosing none still gives the first +1000', () => {
    const g = mk({ leader: TBP_L, hand: [ID], characters: [CERBERUS] });
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    play(g, ID);
    none(g);
    expect(names(g, 'p1', 'characters')).toEqual([CERBERUS]);
    expect(g.power(leader)).toBe(base + 1000);
  });

  it('K.O.s only one Character: +2000 in total', () => {
    const g = mk({ leader: TBP_L, hand: [ID], characters: [CERBERUS, KO_ABLE] });
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    play(g, ID);
    pick(g, [g.find('p1', 'characters', KO_ABLE)]);
    expect(g.power(leader)).toBe(base + 2000);
  });

  it('with no eligible Character no choice is asked and the Leader gets +1000', () => {
    const g = mk({ leader: TBP_L, hand: [ID], characters: [LOLA] });
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    play(g, ID);
    expectDecision(g, 'main');
    expect(g.power(leader)).toBe(base + 1000);
  });

  it('[Counter]: the same effect during the opponent attack (Leader +1000 and +1000 per K.O.)', () => {
    const g = counterStep({
      leader: TBP_L,
      hand: [ID],
      characters: [KO_ABLE],
      costArea: { active: 3, rested: 0 },
    });
    const leader = g.leader('p1');
    const base = g.power(leader)!;
    useCounter(g, ID, 'main');
    pick(g, [g.find('p1', 'characters', KO_ABLE)]);
    expect(g.power(leader)).toBe(base + 2000);
    endCounter(g);
    expect(names(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Trigger]: draws 2 cards then trashes 1 card from your hand', () => {
    const g = damageWith(ID, { leader: PLAIN_BLUE, deck: [V.c1, V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(2); // the Event and the discarded card
  });
});
