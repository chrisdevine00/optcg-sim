/** ST06-014 Shockwave. */
import { describe, expect, it } from 'vitest';
import {
  canPick,
  counterGame,
  finishCounter,
  triggerGame,
  costMod,
  V,
} from './helpers-st0109g4.ts';
import { acceptTrigger } from './helpers-st0109g4.ts';
import { none, pick } from './helpers.ts';

const ID = 'ST06-014';
// p2's attacker (V.c3) is rested by attacking; the other Characters are as listed.
const start = (p2chars: string[] = []) => counterGame(ID, {}, p2chars);
const oppChars = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

describe('ST06-014 Shockwave', () => {
  it('[Counter] +4000 to your Leader or a Character; then K.O. an opposing active Character with a cost of 3 or less', () => {
    const g = start([V.c2, V.c6]);
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false); // cost 6
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // rested by its attack
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(oppChars(g)).toEqual([V.c3, V.c6]);
    finishCounter(g);
  });

  it('a rested Character is not a target even with a low cost', () => {
    const g = start([]);
    pick(g, [g.leader('p1')]);
    expect(g.legal().some((a) => a.type === 'pick')).toBe(false);
    finishCounter(g);
  });

  it('reads the current cost: a cost 4 lowered to 3 is a target', () => {
    const g = start([V.c4]);
    costMod(g, g.find('p2', 'characters', V.c4), -1);
    pick(g, [g.leader('p1')]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(oppChars(g)).toEqual([V.c3]);
    finishCounter(g);
  });

  it('"up to 1": the K.O. may be skipped (the +4000 stays)', () => {
    const g = start([V.c2]);
    pick(g, [g.leader('p1')]);
    none(g);
    expect(oppChars(g)).toEqual([V.c3, V.c2]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    finishCounter(g);
  });

  it('[Trigger] K.O. up to 1 opposing Character with a cost of 4 or less (active or rested)', () => {
    const g = triggerGame(ID, {}, [V.c4, V.c5]);
    acceptTrigger(g);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c7, V.c5]);
  });
});
