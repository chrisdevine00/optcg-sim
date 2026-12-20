/** ST09-015 Thunder Bagua. */
import { describe, expect, it } from 'vitest';
import {
  acceptTrigger,
  canPick,
  counterGame,
  finishCounter,
  hand,
  none,
  option,
  pick,
  trigGame,
  V,
} from './helpers-st0109g6.ts';

const ID = 'ST09-015';
const start = (life: string[], p2chars: string[] = [V.c2, V.c4]) =>
  counterGame(ID, { life }, p2chars);
const oppIds = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);
const oppLife = (g: ReturnType<typeof start>) => g.zone('p2', 'life');

describe('ST09-015 Thunder Bagua', () => {
  it('[Counter] +4000 to your Leader; then with 2 Life, an opposing cost 3 or less Character goes to the top of their Life face-up', () => {
    const g = start([V.c1, V.c2]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    option(g, 'top');
    expect(oppIds(g)).toEqual([V.c3, V.c4]);
    expect(oppLife(g)).toHaveLength(4);
    expect(oppLife(g)[0]!.card).toBe(V.c2);
    expect(oppLife(g)[0]!.faceUp).toBe(true);
    finishCounter(g);
  });

  it('the bottom of their Life may be chosen', () => {
    const g = start([V.c1]);
    pick(g, [g.leader('p1')]);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    option(g, 'bottom');
    expect(oppLife(g).at(-1)!.card).toBe(V.c2);
    expect(oppLife(g).at(-1)!.faceUp).toBe(true);
  });

  it('with 3 Life cards only the +4000 happens', () => {
    const g = start([V.c1, V.c2, V.c3]);
    pick(g, [g.leader('p1')]);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    expect(oppIds(g)).toEqual([V.c3, V.c2, V.c4]);
    expect(g.power(g.leader('p1'))).toBe(9000);
  });

  it('"then": with 2 Life the Character is still moved when the +4000 was given to nobody ("up to 1")', () => {
    const g = start([V.c1, V.c2]);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    option(g, 'top');
    expect(oppLife(g)).toHaveLength(4);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('"up to 1": the Character may be left alone', () => {
    const g = start([V.c1, V.c2]);
    pick(g, [g.leader('p1')]);
    none(g);
    expect(oppIds(g)).toEqual([V.c3, V.c2, V.c4]);
  });

  it('[Trigger] draw 1 card', () => {
    const g = trigGame(ID, { deck: [V.c4, V.c5] });
    acceptTrigger(g);
    expect(hand(g, 'p1')).toEqual([V.c4]);
  });
});
