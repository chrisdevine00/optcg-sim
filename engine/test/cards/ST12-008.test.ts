/** ST12-008 Roronoa Zoro. */
import { describe, expect, it } from 'vitest';
import { dec, pick, V } from './helpers.ts';
import { attack, canPick, mk } from './helpers-st1214g2.ts';

const ID = 'ST12-008';
const start = (don: number) =>
  mk({ characters: [{ card: ID, don }] }, { characters: [V.c6, V.c7] });

describe('ST12-008 Roronoa Zoro', () => {
  it('[DON!! x1][When Attacking]: rests up to 1 opponent Character with a cost of 6 or less', () => {
    const g = start(1);
    attack(g, g.find('p1', 'characters', ID));
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
  });

  it('"up to 1": may rest nothing', () => {
    const g = start(1);
    attack(g, g.find('p1', 'characters', ID));
    g.act({ type: 'done' });
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(false);
  });

  it('does not fire without a DON!! card given', () => {
    const g = start(0);
    attack(g, g.find('p1', 'characters', ID));
    expect(dec(g)?.kind).toBe('block');
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(false);
  });
});
