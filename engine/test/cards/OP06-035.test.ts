/** OP06-035 Hody Jones. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { don } from './helpers.ts';
import { canPick, mk } from './helpers-op06g2.ts';
import { donPick } from './helpers-st2627.ts';

const ID = 'OP06-035';
const start = (p2: Parameters<typeof mk>[1] = {}) =>
  mk(
    { hand: [ID], costArea: { active: 10, rested: 0 } },
    { characters: [V.c3, V.c7], costArea: { active: 3, rested: 0 }, ...p2 },
  );

describe('OP06-035 Hody Jones', () => {
  it('[Rush]', () => {
    const g = start();
    play(g, ID);
    pick(g, []);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
  });

  it('rests up to a total of 2 opponent Characters or DON!! cards, then adds the top Life card to your hand', () => {
    const g = start();
    play(g, ID);
    expectDecision(g, 'choose', 'p1');
    // One pick over Characters and DON!! alike, any cost.
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c7), g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('may rest opponent DON!! cards: one DON!! and one Character make the total of 2', () => {
    const g = start();
    play(g, ID);
    // Picks come in canonical order: the Character first, then the DON!! card.
    g.act({ type: 'pick', choice: g.find('p2', 'characters', V.c7) });
    g.act(donPick(g)!);
    expect(don(g, 'p2')).toMatchObject({ active: 2, rested: 1 });
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
    expect(g.life('p1')).toBe(2);
  });

  it('Q15: the Life card is added also when nothing was rested', () => {
    const g = start();
    play(g, ID);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c7)).rested).toBe(false);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('with no Life card nothing is added', () => {
    const g = mk({ hand: [ID], life: [] }, { characters: [V.c3] });
    play(g, ID);
    none(g);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });
});
