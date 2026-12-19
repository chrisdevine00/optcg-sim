/** P-054 Monkey.D.Garp. */
import { describe, expect, it } from 'vitest';
import { endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';

const ID = 'P-054';

describe('P-054 Monkey.D.Garp: [DON!! x1] cannot be K.O.\'d in battle by "Strike" attribute cards', () => {
  /** The opponent's turn: their `attacker` attacks p1's rested Mihawk. */
  const battle = (
    attacker: string | { card: string; don: number },
    don = 1,
    leader = PLAIN_BLUE,
  ) => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true, don }] },
      { leader, characters: [attacker] },
      { turn: 4, activePlayer: 'p2' },
    );
    const card = typeof attacker === 'string' ? attacker : attacker.card;
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', card),
      target: g.find('p1', 'characters', ID),
    });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    return g;
  };
  const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;
  const STRIKE = V.c7; // 9000 against 7000
  const SLASH = { card: V.c3, don: 3 }; // 8000
  const STRIKE_LEADER = 'ST01-001'; // Strike, 5000

  it('a <Strike> Character that wins the battle does not K.O. it (with a DON!! given)', () => {
    const g = battle(STRIKE);
    expect(g.power(g.find('p2', 'characters', V.c7))).toBe(9000);
    expect(koed(g)).toBe(false);
  });

  it('a <Strike> Leader does not K.O. it either', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true, don: 1 }] },
      { leader: { card: STRIKE_LEADER, don: 3 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.find('p1', 'characters', ID) });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    expect(koed(g)).toBe(false);
  });

  it('a <Slash> Character K.O.s it', () => {
    const g = battle(SLASH);
    expect(koed(g)).toBe(true);
  });

  it('without a DON!! given, a <Strike> Character K.O.s it', () => {
    const g = battle(SLASH, 0);
    expect(koed(g)).toBe(true);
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
