/** OP07-119 Portgas.D.Ace. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, play, V } from './helpers.ts';
import { mk, times } from './helpers-op07g4.ts';

const ID = 'OP07-119';
const deck = [V.c6, V.c5, V.c4];

const start = (p1: object = {}) => {
  const g = mk({
    hand: [ID],
    life: times(1, V.c1),
    deck,
    costArea: { active: 10, rested: 0 },
    ...p1,
  });
  play(g, ID);
  return g;
};
const ace = (g: ReturnType<typeof mk>) => g.find('p1', 'characters', ID);
const canAttack = (g: ReturnType<typeof mk>) =>
  g.isLegal({ type: 'attack', attacker: ace(g), target: g.leader('p2'), player: 'p1' });

describe('OP07-119 Portgas.D.Ace', () => {
  it('[On Play]: adds the top card of your deck to the top of your Life; with 2 or less Life cards then, gains [Rush] during this turn', () => {
    const g = start();
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'life')[0]!.card).toBe(V.c6);
    expect(g.zone('p1', 'deck')).toHaveLength(2);
    expect(g.card(ace(g)).keywords).toContain('Rush');
    expect(canAttack(g)).toBe(true);
  });

  it('boundary: with 2 Life cards the add makes 3 and Ace gets no [Rush]', () => {
    const g = start({ life: times(2, V.c1) });
    accept(g);
    expect(g.life('p1')).toBe(3);
    expect(g.card(ace(g)).keywords).not.toContain('Rush');
    expect(canAttack(g)).toBe(false);
  });

  it('"up to 1": declining the add still counts the Life: with 2 or less Ace gains [Rush] (QA-OP07 Q31)', () => {
    const g = start({ life: times(2, V.c1) });
    decline(g);
    expect(g.life('p1')).toBe(2);
    expect(g.card(ace(g)).keywords).toContain('Rush');
  });

  it('with 3 Life cards and the add declined there is no [Rush]', () => {
    const g = start({ life: times(3, V.c1) });
    decline(g);
    expect(g.card(ace(g)).keywords).not.toContain('Rush');
  });

  it('with an empty deck nothing is added and the [Rush] check still happens', () => {
    const g = start({ life: [], deck: [] });
    expect(dec(g)?.kind).toBe('main');
    expect(g.life('p1')).toBe(0);
    expect(g.card(ace(g)).keywords).toContain('Rush');
  });
});
