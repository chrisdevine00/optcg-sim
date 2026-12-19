/** EB01-035 Ms. Monday. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, hand, none, payDon, pick, play, V } from './helpers.ts';
import { BW_LEADER, canPick, mk, RED_LEADER } from './helpers-eb01g2.ts';
import { damageWith } from './triggers.ts';

const ID = 'EB01-035';

describe('EB01-035 Ms. Monday', () => {
  it('[On Play] Baroque Works Leader: +1000 power on the Leader', () => {
    const g = mk({ leader: BW_LEADER, hand: [ID] });
    play(g, ID);
    expect(canPick(g, g.leader('p1'))).toBe(true);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it("may be given to one of your Characters, including this one; not to the opponent's cards", () => {
    const g = mk({ leader: BW_LEADER, hand: [ID], characters: [V.c3] }, { characters: [V.c3] });
    play(g, ID);
    expect(canPick(g, g.find('p1', 'characters', ID))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
  });

  it('"up to 1": may be left; no effect without the Baroque Works Leader', () => {
    const g = mk({ leader: BW_LEADER, hand: [ID] });
    play(g, ID);
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    const h = mk({ leader: RED_LEADER, hand: [ID] });
    play(h, ID);
    expectDecision(h, 'main', 'p1');
    expect(h.power(h.leader('p1'))).toBe(5000);
  });

  it('[Trigger] DON!! -1: plays this card from Life, returning 1 DON!!', () => {
    const g = damageWith(ID, { costArea: { active: 3, rested: 0 } });
    g.act({ type: 'trigger', activate: true });
    payDon(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(don(g, 'p1').active).toBe(2);
  });

  it('[Trigger] is not available with no DON!! on the field; declining adds the card to the hand', () => {
    const none0 = damageWith(ID);
    expect(none0.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
    none0.act({ type: 'trigger', activate: false });
    expect(hand(none0, 'p1')).toContain(ID);
    const g = damageWith(ID, { costArea: { active: 3, rested: 0 } });
    g.act({ type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toContain(ID);
    expect(g.zone('p1', 'characters')).toEqual([]);
  });
});
