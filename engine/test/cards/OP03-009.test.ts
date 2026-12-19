/** OP03-009 Haruta. */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, pick, V } from './helpers.ts';
import { activate, mk, offeredAb } from './helpers-op03g1.ts';

const ID = 'OP03-009';
const AB = 'give-don';
const pos = (p1: object = {}) =>
  mk({ characters: [ID, V.c1], costArea: { active: 5, rested: 3 }, ...p1 });

describe('OP03-009 Haruta', () => {
  it('[Activate: Main][Once Per Turn]: give up to 1 rested DON!! to your Leader or 1 of your Characters', () => {
    const g = pos();
    activate(g, g.find('p1', 'characters', ID), AB);
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 2 });
  });

  it('the Leader is a valid target, and so is Haruta himself', () => {
    const g = pos();
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('the DON!! given is the rested one: active DON!! stay active', () => {
    const g = pos({ costArea: { active: 5, rested: 1 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    pick(g, [g.find('p1', 'characters', V.c1)]);
    expect(don(g, 'p1')).toMatchObject({ active: 5, rested: 0 });
  });

  it('once per turn: not offered a second time', () => {
    const g = pos();
    const me = g.find('p1', 'characters', ID);
    activate(g, me, AB);
    pick(g, [g.leader('p1')]);
    expect(offeredAb(g, me, AB)).toBe(false);
  });

  it('with no rested DON!! nothing is given (the activation does nothing)', () => {
    const g = pos({ costArea: { active: 8, rested: 0 } });
    activate(g, g.find('p1', 'characters', ID), AB);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 0 });
  });
});
