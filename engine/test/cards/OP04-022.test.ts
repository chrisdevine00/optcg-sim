/** OP04-022 Eric. */
import { describe, expect, it } from 'vitest';
import {
  activate,
  at,
  canPick,
  dec,
  mk,
  none,
  offeredAb,
  pick,
  rested,
  V,
  type Chars,
} from './helpers-op04g2.ts';

const ID = 'OP04-022';

describe('OP04-022 Eric', () => {
  const start = (p2chars: Chars = [V.c1, V.c2]) =>
    mk({ characters: [ID, V.c1] }, { characters: p2chars });

  it('[Activate: Main] rests this Character and rests an opposing Character with a cost of 1 or less (1 yes, 2 no)', () => {
    const g = start();
    const eric = at(g, 'p1', 'characters', ID);
    expect(offeredAb(g, eric, 'activate')).toBe(true);
    activate(g, eric, 'activate');
    expect(g.card(eric).rested).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, at(g, 'p2', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, at(g, 'p1', 'characters', V.c1))).toBe(false);
    pick(g, [at(g, 'p2', 'characters', V.c1)]);
    expect(g.card(at(g, 'p2', 'characters', V.c1)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('"up to 1": may rest nothing, and the cost (resting Eric) is still paid', () => {
    const g = start();
    const eric = at(g, 'p1', 'characters', ID);
    activate(g, eric, 'activate');
    none(g);
    expect(g.card(eric).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('must not be activatable while Eric is rested (the cost cannot be paid)', () => {
    const g = mk({ characters: [rested(ID)] }, { characters: [V.c1] });
    expect(offeredAb(g, at(g, 'p1', 'characters', ID), 'activate')).toBe(false);
    expect(dec(g)?.kind).toBe('main');
  });

  it('an already rested Character with a cost of 1 or less may still be picked (no state is required)', () => {
    const g = start([rested(V.c1)]);
    activate(g, at(g, 'p1', 'characters', ID), 'activate');
    expect(canPick(g, at(g, 'p2', 'characters', V.c1))).toBe(true);
  });
});
