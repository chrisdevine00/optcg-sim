/** OP06-100 Inuarashi. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, pick, PLAIN_BLUE, PURPLE, V } from './helpers.ts';
import { damageGame } from './helpers-hancock-rosi.ts';
import { attackLeader, canPick, fill, mk, names } from './helpers-op06g4.ts';

const ID = 'OP06-100';
const lifeOf = (n: number) => fill(n, PURPLE);

const start = (over: { don?: number; life?: number; hand?: string[]; chars?: string[] } = {}) => {
  const g = mk(
    {
      costArea: { active: 6, rested: 0 },
      characters: [{ card: ID, don: over.don ?? 2 }],
      hand: over.hand ?? [V.c1, V.c2],
    },
    { characters: over.chars ?? [V.c1, V.c3, V.c4], life: lifeOf(over.life ?? 3) },
  );
  attackLeader(g, g.find('p1', 'characters', ID));
  return g;
};

describe('OP06-100 Inuarashi', () => {
  it('[DON!! x2][When Attacking]: trashes 1 card from hand to K.O. an opponent Character with cost at most their Life count', () => {
    const g = start({ life: 3 });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(names(g, 'p2', 'characters')).toEqual([V.c1, V.c4]);
    expect(names(g, 'p1', 'trash')).toEqual([V.c1]);
  });
  it('the limit follows the opponent Life: 4 Life allows a cost-4 Character', () => {
    const g = start({ life: 4 });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
  });
  it('with 1 Life only cost 1 or less may be chosen', () => {
    const g = start({ life: 1 });
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
  });
  it('the cost is optional: declined, nothing is trashed or K.O.d', () => {
    const g = start();
    decline(g);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('block');
  });
  it('with only 1 DON!! given it does not fire', () => {
    const g = start({ don: 1 });
    expect(dec(g)?.kind).toBe('block');
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });
  it('with an empty hand the cost cannot be paid', () => {
    const g = start({ hand: [] });
    expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
    decline(g);
    expectDecision(g, 'block');
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });
  it('[Trigger]: plays this card when the opponent has 3 or less Life', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: lifeOf(3) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([ID]);
  });
  it('[Trigger]: does nothing with 4 Life on the opponent side', () => {
    const g = damageGame(ID, { leader: PLAIN_BLUE }, { life: lifeOf(4) });
    g.act({ type: 'trigger', activate: true });
    expect(names(g, 'p1', 'characters')).toEqual([]);
    expect(names(g, 'p1', 'trash')).toEqual([ID]);
  });
});
