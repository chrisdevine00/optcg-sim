/** P-004 Crocodile. */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { P_004 } from '../../../cards/effects/P/P-004.ts';
import { endCounter, expectDecision } from './helpers.ts';
import { dn, mk, V } from './helpers-st0109g4.ts';
import { settleDon } from './helpers-st1011g1.ts';

const ID = 'P-004';
const start = (don: number, costArea = dn(5)) =>
  mk(
    { characters: [{ card: ID, don }], costArea },
    { characters: [V.c4] },
    { turn: 4, activePlayer: 'p2' },
  );
const attackLeader = (g: ReturnType<typeof start>) =>
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
const canBlock = (g: ReturnType<typeof start>) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p1', 'characters', ID));

describe('P-004 Crocodile', () => {
  it('[DON!! x1]: with 1 DON!! given it has [Blocker] and can block', () => {
    const g = start(1);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
    attackLeader(g);
    expect(canBlock(g)).toBe(true);
  });

  it('2 DON!! given (more than 1) still has [Blocker]', () => {
    const g = start(2);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('must not block without a DON!! given', () => {
    const g = start(0);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
    attackLeader(g);
    expect(canBlock(g)).toBe(false);
  });

  it('blocking rests it and it becomes the target; it takes the attack', () => {
    const g = start(1);
    attackLeader(g);
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(true);
    expectDecision(g, 'counter', 'p1');
  });

  it('QA-PROMO Q3: after blocking, the target stays Crocodile when its DON!! leave', () => {
    const g = start(1, dn(0));
    g.state = withAbilities(g.state, ID, [
      ...(P_004.abilities as Ability[]),
      {
        id: 'planted',
        kind: 'auto',
        when: ['onBlock'],
        effect: [{ do: { returnDon: { n: 1 } } }],
      } as unknown as Ability,
    ]);
    attackLeader(g);
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    settleDon(g);
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
    expectDecision(g, 'counter', 'p1');
    endCounter(g);
    // The 6000 attacker K.O.s the 5000 Crocodile (the target did not revert to the Leader).
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.life('p1')).toBe(3);
  });
});
