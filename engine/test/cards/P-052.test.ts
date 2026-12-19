/** P-052 Dracule Mihawk. */
import { describe, expect, it } from 'vitest';
import { endCounter, game, PLAIN_BLUE, PLAIN_PURPLE, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';

const ID = 'P-052';

describe('P-052 Dracule Mihawk: [DON!! x1] cannot be K.O.\'d in battle by "Slash" attribute cards', () => {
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
  const SLASH = { card: V.c3, don: 3 }; // 5000 + 3000 = 8000 against 7000
  const SLASH_LEADER = 'OP03-021';

  it('a <Slash> Character that wins the battle does not K.O. it (with a DON!! given)', () => {
    const g = battle(SLASH);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(8000);
    expect(koed(g)).toBe(false);
  });

  it('a <Slash> Leader does not K.O. it either', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true, don: 1 }] },
      { leader: { card: SLASH_LEADER, don: 3 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.leader('p2'), target: g.find('p1', 'characters', ID) });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    expect(koed(g)).toBe(false);
  });

  it('a <Strike> Character K.O.s it', () => {
    const g = battle(V.c7); // 9000
    expect(koed(g)).toBe(true);
  });

  it('without a DON!! given, a <Slash> Character K.O.s it', () => {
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
