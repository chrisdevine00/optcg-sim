/** OP05-011 Bartholomew Kuma. */
import { describe, expect, it } from 'vitest';
import { KAIDO, none, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-011';
const MULTI = 'OP05-002'; // Red/Yellow Leader
const P2000 = 'OP08-104';

describe('OP05-011 Bartholomew Kuma', () => {
  it('[On Play]: K.O.s up to 1 opposing Character with 2000 power or less', () => {
    const g = mk({ hand: [ID] }, { characters: [P2000, V.c1] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(false);
    pick(g, [g.find('p2', 'characters', P2000)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c1]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = mk({ hand: [ID] }, { characters: [P2000] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: with a multicolored Leader, plays this card (its [On Play] follows)', () => {
    const g = damageWith(ID, { leader: MULTI });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
  });

  it('[Trigger]: with a Leader of one color, the card is not played', () => {
    const g = damageWith(ID, { leader: KAIDO });
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('[Trigger]: may be declined, the card goes to the hand', () => {
    const g = damageWith(ID, { leader: MULTI });
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(ID);
  });
});
