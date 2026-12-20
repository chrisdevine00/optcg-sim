/** ST03-016 Thrust Pad Cannon. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  counterG,
  dec,
  endCounter,
  hand,
  pick,
  takeDamage,
  trigG,
  useCounter,
  V,
  none,
} from './helpers-st0109g2.ts';

const ID = 'ST03-016';

describe('ST03-016 Thrust Pad Cannon', () => {
  it("[Counter]: returns up to 1 Character with a cost of 3 or less to the owner's hand", () => {
    const g = counterG({ hand: [ID] }, [V.c3, V.c4]);
    useCounter(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
  });

  it('Q51: returning the attacker ends the battle with nothing happening', () => {
    const g = counterG({ hand: [ID] }, [], V.c3);
    useCounter(g, ID);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(g.life('p1')).toBe(3);
    expect(dec(g)?.kind).not.toBe('trigger');
  });

  it('Q53: a Character returned to your hand can be used for its [Counter] in the same battle', () => {
    const g = counterG(
      { hand: [ID], characters: [V.c2], costArea: { active: 10, rested: 0 } },
      [],
      V.c5,
    );
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(
      g.isLegal({
        type: 'counter',
        card: g.find('p1', 'hand', V.c2),
        target: g.leader('p1'),
        player: 'p1',
      }),
    ).toBe(true);
  });

  it('Q52: may return your own Character', () => {
    const g = counterG({ hand: [ID], characters: [V.c2] });
    useCounter(g, ID);
    pick(g, [g.find('p1', 'characters', V.c2)]);
    expect(hand(g, 'p1')).toEqual([V.c2]);
  });

  it('"up to 1": may return nothing; the attack then lands', () => {
    const g = counterG({ hand: [ID] }, [V.c3]);
    useCounter(g, ID);
    none(g);
    endCounter(g);
    takeDamage(g);
    expect(g.life('p1')).toBe(2);
  });

  it("[Trigger]: activates this card's [Counter] effect", () => {
    const g = trigG(ID, {}, [V.c3]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(hand(g, 'p2')).toEqual([V.c3]);
    expect(dec(g)).not.toBe(null);
  });
});
