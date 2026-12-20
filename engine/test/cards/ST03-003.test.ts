/** ST03-003 Crocodile. */
import { describe, expect, it } from 'vitest';
import { blockStep, canPick, dec, none, pick, V, withDon, zoneIds } from './helpers-st0109g2.ts';

const ID = 'ST03-003';
const block = (g: ReturnType<typeof blockStep>) =>
  g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });

describe('ST03-003 Crocodile', () => {
  it('[Blocker]: can block (printed keyword)', () => {
    const g = blockStep({ characters: [ID] }, [V.c5], V.c5);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[DON!! x1][On Block]: places up to 1 Character with a cost of 2 or less at the bottom of the owner's deck", () => {
    const g = blockStep({ characters: [withDon(ID, 1)] }, [V.c5, V.c2, V.c3], V.c5);
    block(g);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(zoneIds(g, 'p2', 'deck').at(-1)).toBe(V.c2);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('Q41: the attacker placed in the deck ends the battle with nothing happening', () => {
    const g = blockStep({ characters: [withDon(ID, 1)] }, [V.c2], V.c2);
    block(g);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expect(dec(g)?.kind).not.toBe('counter');
  });

  it('Q42: may place your own Character; "up to 1" may be left empty', () => {
    const g = blockStep({ characters: [withDon(ID, 1), V.c1] }, [V.c5], V.c5);
    block(g);
    expect(canPick(g, g.find('p1', 'characters', V.c1))).toBe(true);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(zoneIds(g, 'p1', 'deck').at(-1)).toBe(V.c1);
    const h = blockStep({ characters: [withDon(ID, 1), V.c1] }, [V.c5], V.c5);
    block(h);
    none(h);
    expect(h.zone('p1', 'characters')).toHaveLength(2);
  });

  it('without a DON!! given there is no [On Block] effect', () => {
    const g = blockStep({ characters: [ID] }, [V.c5, V.c2], V.c5);
    block(g);
    expect(dec(g)?.kind).not.toBe('choose');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
