/** OP06-057 But I Will Never Doubt a Woman's Tears!!!! */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, play, V } from './helpers.ts';
import { damageGame, mk, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-057';
const start = (top: string) => mk({ hand: [ID], characters: [V.c3], deck: [top, V.c4, V.c5] });

describe("OP06-057 But I Will Never Doubt a Woman's Tears!!!!", () => {
  it('[Main] +1000 to a Leader or Character, then plays a revealed cost-2 Character from the top of the deck', () => {
    const g = start(V.c2);
    play(g, ID);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(6000);
    expect(g.eventsOfType('CardRevealed').at(-1)!.card).toBe(V.c2);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.zone('p1', 'deck')[0]!.instance]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3, V.c2]);
    expect(g.zone('p1', 'deck').map((c) => c.card)[0]).toBe(V.c4);
  });

  it('a revealed card that is not a cost-2 Character cannot be played: it is placed at the top or bottom', () => {
    const g = start(V.c3);
    play(g, ID);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expectDecision(g, 'choose', 'p1');
    option(g, 'bottom');
    expect(g.zone('p1', 'deck').at(-1)!.card).toBe(V.c3);
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });

  it('"up to 1": declining the play places the revealed card instead', () => {
    const g = start(V.c2);
    play(g, ID);
    none(g);
    none(g);
    option(g, 'top');
    expect(g.zone('p1', 'deck')[0]!.card).toBe(V.c2);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });

  it('the +1000 lasts until the end of the turn and may be declined', () => {
    const g = start(V.c3);
    play(g, ID);
    none(g);
    option(g, 'top');
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(5000);
  });

  it('[Trigger] plays up to 1 Character with a cost of 2 from your hand', () => {
    const g = damageGame(ID, { leader: RED_LEADER, hand: [V.c2, V.c3] });
    g.act({ type: 'trigger', activate: true });
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(1);
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([V.c2]);
    expect(dec(g)?.kind).not.toBe('choose');
  });
});
