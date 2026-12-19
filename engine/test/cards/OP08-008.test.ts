/** OP08-008 Dalton. */
import { describe, expect, it } from 'vitest';
import { hand, pick, play, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-op08g1.ts';

const ID = 'OP08-008';
const AB = 'rush';
const dalton = (don: number, life: string[] = [V.c2, V.c3]) =>
  mk({
    characters: [{ card: ID, don, playedThisTurn: true }],
    life,
    costArea: { active: 7, rested: 0 },
  });
const attackable = (g: ReturnType<typeof dalton>) =>
  g.isLegal({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
    player: 'p1',
  });

describe('OP08-008 Dalton', () => {
  it('[On Play]: gives up to 1 opposing Character -1000 power during this turn', () => {
    const g = mk({ hand: [ID] }, { characters: [V.c4] });
    play(g, ID);
    const t = g.find('p2', 'characters', V.c4);
    pick(g, [t]);
    expect(g.power(t)).toBe(5000);
    g.act({ type: 'endTurn' });
    expect(g.power(t)).toBe(6000);
  });

  it('[DON!! x1] [Activate: Main]: adds the top Life card to your hand, then gains [Rush] during this turn', () => {
    const g = dalton(1);
    expect(attackable(g)).toBe(false); // played this turn, no [Rush] yet
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(hand(g, 'p1')).toEqual([V.c2]);
    expect(g.zone('p1', 'life').map((c) => c.card)).toEqual([V.c3]);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Rush');
    expect(attackable(g)).toBe(true);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Rush');
  });

  it('is not offered without a DON!! card given', () => {
    const g = dalton(0);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('cannot be paid with no Life cards (the cost needs a Life card)', () => {
    const g = dalton(1, []);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('once per turn', () => {
    const g = dalton(1);
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });
});
