/** P-100 Marshall.D.Teach. */
import { describe, expect, it } from 'vitest';
import { expectDecision, game, PLAIN_PURPLE, takeDamage, V } from './helpers.ts';

const ID = 'P-100';
const mk = () =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID, V.c2] },
    { leader: 'OP02-001', characters: [V.c4, V.c5] },
  );
const attack = (g: ReturnType<typeof mk>) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });

describe('P-100 Marshall.D.Teach', () => {
  it("[When Attacking] negates the effects of your opponent's Leader and all of their Characters during this turn", () => {
    const g = mk();
    attack(g);
    expect(g.card(g.leader('p2')).negated).toBeTruthy();
    expect(g.card(g.find('p2', 'characters', V.c4)).negated).toBeTruthy();
    expect(g.card(g.find('p2', 'characters', V.c5)).negated).toBeTruthy();
    expectDecision(g, 'block', 'p2');
  });

  it('your own Leader and Characters are not negated', () => {
    const g = mk();
    attack(g);
    expect(g.card(g.leader('p1')).negated).toBeFalsy();
    expect(g.card(g.find('p1', 'characters', V.c2)).negated).toBeFalsy();
    expect(g.card(g.find('p1', 'characters', ID)).negated).toBeFalsy();
  });

  it('the negation lasts this turn only', () => {
    const g = mk();
    attack(g);
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    takeDamage(g);
    expect(g.card(g.leader('p2')).negated).toBeTruthy();
    g.act({ type: 'endTurn' });
    expect(g.card(g.leader('p2')).negated).toBeFalsy();
    expect(g.card(g.find('p2', 'characters', V.c4)).negated).toBeFalsy();
  });

  it('nothing is negated before it attacks, and an attack by another Character does not trigger it', () => {
    const g = mk();
    expect(g.card(g.leader('p2')).negated).toBeFalsy();
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c2), target: g.leader('p2') });
    expect(g.card(g.leader('p2')).negated).toBeFalsy();
  });

  it('exactly the opposing Leader and Characters are negated, nothing moves', () => {
    const g = mk();
    attack(g);
    const all = (['p1', 'p2'] as const).flatMap((p) =>
      (['leader', 'characters'] as const).flatMap((z) => g.zone(p, z)),
    );
    expect(all.filter((c) => c.negated)).toHaveLength(3);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(false);
  });
});
