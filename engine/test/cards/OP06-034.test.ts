/** OP06-034 Hyouzou. */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, pick, V } from './helpers.ts';
import { activate, canPick, mk, offeredAb } from './helpers-op06g2.ts';

const ID = 'OP06-034';
const start = (p2: Parameters<typeof mk>[1] = {}) =>
  mk({ characters: [ID] }, { characters: [V.c3, V.c4, V.c5], ...p2 });

describe('OP06-034 Hyouzou', () => {
  it('rests up to 1 opponent Character with a cost of 4 or less, gains +1000, then adds the top Life card to your hand', () => {
    const g = start();
    const hyo = g.find('p1', 'characters', ID);
    activate(g, hyo, 'activate');
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.power(hyo)).toBe(7000);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('the +1000 and the Life add happen even when no Character is rested ("up to 1")', () => {
    const g = start();
    const hyo = g.find('p1', 'characters', ID);
    activate(g, hyo, 'activate');
    none(g);
    expect(g.power(hyo)).toBe(7000);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('is Once Per Turn', () => {
    const g = start();
    const hyo = g.find('p1', 'characters', ID);
    activate(g, hyo, 'activate');
    none(g);
    expect(offeredAb(g, hyo, 'activate')).toBe(false);
  });

  it('with no Life card there is nothing to add; the rest and power still apply', () => {
    const g = start();
    g.state = { ...g.state };
    const h = mkNoLife();
    const hyo = h.find('p1', 'characters', ID);
    activate(h, hyo, 'activate');
    if (dec(h)?.kind === 'choose') pick(h, [h.find('p2', 'characters', V.c3)]);
    expect(h.power(hyo)).toBe(7000);
    expect(h.zone('p1', 'hand')).toHaveLength(0);
  });
});

function mkNoLife() {
  return mk({ characters: [ID], life: [] }, { characters: [V.c3] });
}
