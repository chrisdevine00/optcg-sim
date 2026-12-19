/** OP05-016 Morley. */
import { describe, expect, it } from 'vitest';
import { dec, hand, KAIDO, pick, V } from './helpers.ts';
import { attackLeader, canBlockWith, mk } from './helpers-a09g1.ts';
import { damageWith } from './triggers.ts';

const ID = 'OP05-016';
const MULTI = 'OP05-002';
const BLOCKER = 'OP04-077'; // [Blocker], cost 2, 2000

const attack = (don: number) => {
  const g = mk(
    { characters: [{ card: ID, don }], costArea: { active: 3, rested: 0 } },
    { characters: [BLOCKER] },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP05-016 Morley', () => {
  it('[When Attacking]: with 7000 power or more, the opponent cannot activate [Blocker] during this battle', () => {
    const g = attack(2); // 5000 + 2000
    expect(dec(g)?.kind).toBe('block');
    expect(canBlockWith(g, g.find('p2', 'characters', BLOCKER))).toBe(false);
  });

  it('boundary: under 7000 power (1 DON!! = 6000) the [Blocker] may block', () => {
    const g = attack(1);
    expect(canBlockWith(g, g.find('p2', 'characters', BLOCKER))).toBe(true);
  });

  it('[Trigger]: pay by trashing a card; with a multicolored Leader this card is played', () => {
    const g = damageWith(ID, { leader: MULTI, hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(V.c1);
  });

  it('[Trigger]: may be declined: nothing is trashed or played, the card goes to the hand', () => {
    const g = damageWith(ID, { leader: MULTI, hand: [V.c1] });
    g.act({ type: 'trigger', activate: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(hand(g, 'p1')).toEqual([V.c1, ID]);
  });

  it('[Trigger]: with a Leader of one color the trashed card is lost and this card is not played', () => {
    const g = damageWith(ID, { leader: KAIDO, hand: [V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toContain(V.c1);
  });

  it('[Trigger] cannot be paid with an empty hand: it is not offered', () => {
    const g = damageWith(ID, { leader: MULTI, hand: [] });
    expect(g.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
