/** ST14-016 I Have My Crew!! */
import { describe, expect, it } from 'vitest';
import { BLUE, dec, expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { damageGame, LEADER, mk, zoneIds } from './helpers-st1214g2.ts';

const ID = 'ST14-016';

describe('ST14-016 I Have My Crew!!', () => {
  it('[Main]: draws 1, then up to 1 of your Characters gains +3 cost', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(6);
  });

  it('"up to 1": may give the cost to nothing; the card is still drawn', () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
  });

  it('with no Character the draw happens and no target is asked', () => {
    const g = mk({ hand: [ID] });
    play(g, ID);
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(dec(g)?.kind).toBe('main');
  });

  it("the +3 cost lasts through the opponent's next turn and ends after it (R20)", () => {
    const g = mk({ hand: [ID], characters: [V.c3] });
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    const c = g.find('p1', 'characters', V.c3);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p2');
    expect(g.card(c).cost).toBe(6);
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p1');
    expect(g.card(c).cost).toBe(3);
  });

  it("[Trigger]: K.O. up to 1 of the opponent's Characters with a cost of 3 or less", () => {
    const g = damageGame(ID, { leader: LEADER }, { characters: [V.c3, V.c4] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(zoneIds(g, 'p2', 'trash')).toEqual([V.c3]);
    expect(zoneIds(g, 'p2', 'characters')).toContain(V.c4);
  });
});
