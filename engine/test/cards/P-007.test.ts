/** P-007 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';

const ID = 'P-007';
const STRIKE_LEADER = 'ST01-001'; // Strike, 5000
const STRIKE_CHAR = V.c7; // a <Strike> Character, 9000 power
const SLASH = { card: V.c3, don: 3 };

/** The opponent attacks p1's rested Luffy with `attacker`. */
const battle = (attacker: string | { card: string; don: number }, don = 1) => {
  const g = game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true, don }] },
    { leader: PLAIN_BLUE, characters: [attacker] },
    { turn: 4, activePlayer: 'p2' },
  );
  const card = typeof attacker === 'string' ? attacker : attacker.card;
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', card),
    target: g.find('p1', 'characters', ID),
  });
  passBlock(g);
  endCounter(g);
  return g;
};
const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;

describe('P-007 Monkey.D.Luffy', () => {
  it('a <Strike> Character that wins the battle does not K.O. it (with a DON!! given)', () => {
    const g = battle(STRIKE_CHAR);
    expect(koed(g)).toBe(false);
  });

  it('a <Strike> Leader does not K.O. it either', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true, don: 1 }] },
      { leader: { card: STRIKE_LEADER, don: 3 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.find('p1', 'characters', ID) });
    passBlock(g);
    endCounter(g);
    expect(koed(g)).toBe(false);
  });

  it('QA-PROMO Q5: a Character without <Strike> can K.O. it in battle', () => {
    expect(koed(battle(SLASH))).toBe(true);
  });

  it('without a DON!! given, a <Strike> Character K.O.s it', () => {
    expect(koed(battle(STRIKE_CHAR, 0))).toBe(true);
  });

  it('an effect K.O. is not stopped', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, don: 1 }] },
      { leader: PLAIN_BLUE },
    );
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
