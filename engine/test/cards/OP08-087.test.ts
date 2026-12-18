/** OP08-087 Scratchmen Apoo. */
import { describe, expect, it } from 'vitest';
import { none, pick } from './helpers.ts';
import { activate, canPick, costOf, mk, offeredAb, V } from './helpers-op08g4.ts';

const ID = 'OP08-087';
const AB = 'activate';
const start = () => mk({ characters: [ID, V.c2] }, { characters: [V.c3, V.c4] });

describe('OP08-087 Scratchmen Apoo', () => {
  it('[Activate: Main]: gives up to 1 opponent Character -1 cost during this turn', () => {
    const g = start();
    const t = g.find('p2', 'characters', V.c3);
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [t]);
    expect(costOf(g, t)).toBe(2);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(4);
    g.act({ type: 'endTurn' });
    expect(costOf(g, t)).toBe(3); // gone at the end of the turn
  });

  it('[Once Per Turn]: not offered again after use', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(offeredAb(g, g.find('p1', 'characters', ID), AB)).toBe(false);
  });

  it('"up to 1": may choose nobody; only opponent Characters are candidates', () => {
    const g = start();
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c2))).toBe(false);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    none(g);
    expect(costOf(g, g.find('p2', 'characters', V.c3))).toBe(3);
  });

  it('[Blocker]: can block an attack on the Leader', () => {
    const g = mk({ characters: [ID] }, { characters: [V.c4] });
    g.act({ type: 'endTurn' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(
      g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID)),
    ).toBe(true);
  });
});
