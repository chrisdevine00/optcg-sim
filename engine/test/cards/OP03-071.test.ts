/** OP03-071 Rob Lucci. */
import { describe, expect, it } from 'vitest';
import { accept, decline, don, none, payDon, pick } from './helpers.ts';
import { canPick, mk, V } from './helpers-op03g4.ts';

const ID = 'OP03-071';
const start = (active = 4) =>
  mk(
    { characters: [ID], costArea: { active, rested: 0 } },
    { characters: [V.c5, V.c6, { card: V.c2, rested: true }] },
  );
const attack = (g: ReturnType<typeof start>) =>
  g.act({
    type: 'attack',
    attacker: g.find('p1', 'characters', ID),
    target: g.leader('p2'),
  });

describe('OP03-071 Rob Lucci', () => {
  it('[When Attacking] DON!! -1: rests up to 1 opponent Character with a cost of 5 or less', () => {
    const g = start();
    const before = don(g, 'p1').deck;
    attack(g);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true); // cost 5: the boundary
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(false);
    expect(don(g, 'p1').deck).toBe(before + 1);
  });

  it('declining pays no DON!! and rests nothing', () => {
    const g = start();
    const before = don(g, 'p1').deck;
    attack(g);
    decline(g);
    expect(don(g, 'p1').deck).toBe(before);
    expect(g.zone('p2', 'characters').filter((c) => c.rested)).toHaveLength(1); // the one placed rested
  });

  it('"up to 1": the DON!! is returned even when no Character is rested', () => {
    const g = start();
    const before = don(g, 'p1').deck;
    attack(g);
    accept(g);
    payDon(g);
    none(g);
    expect(don(g, 'p1').deck).toBe(before + 1);
    expect(g.card(g.find('p2', 'characters', V.c5)).rested).toBe(false);
  });

  it('with no DON!! on the field the cost cannot be paid', () => {
    const g = start(0);
    attack(g);
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false);
  });

  it('does not trigger when it is not the attacker (the opponent attacks)', () => {
    const g = start();
    g.act({ type: 'endTurn' });
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
  });
});
