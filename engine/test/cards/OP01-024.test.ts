/** OP01-024 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { don, endCounter, expectDecision, giveMostEach, game, PLAIN_BLUE, V } from './helpers.ts';
import { applyOp } from '../../src/testing.ts';
import { activate, mk, offeredAb, RED_LEADER } from './helpers-op01g2.ts';

const ID = 'OP01-024';
const STRIKE = V.c7; // 9000, <Strike>
const SLASH = { card: V.c3, don: 3 }; // <Slash>, 8000 with 3 DON!!

describe('OP01-024 Monkey.D.Luffy', () => {
  /** The opponent's turn: their `attacker` attacks p1's rested Luffy (with `don` DON!! given). */
  const battle = (
    attacker: string | { card: string; don: number },
    don = 2,
    oppLeader: string | { card: string; don: number } = PLAIN_BLUE,
    viaLeader = false,
  ) => {
    const g = game(
      { leader: RED_LEADER, characters: [{ card: ID, rested: true, don }] },
      { leader: oppLeader, characters: [attacker] },
      { turn: 4, activePlayer: 'p2' },
    );
    const card = typeof attacker === 'string' ? attacker : attacker.card;
    g.act({
      type: 'attack',
      attacker: viaLeader ? g.leader('p2') : g.find('p2', 'characters', card),
      target: g.find('p1', 'characters', ID),
    });
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    return g;
  };
  const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;

  it('[DON!! x2]: a <Strike> Character that wins the battle does not K.O. it', () => {
    const g = battle(STRIKE);
    expect(g.power(g.find('p2', 'characters', STRIKE))).toBe(9000);
    expect(koed(g)).toBe(false);
  });

  it('QA-OP01 Q18: a <Slash> Character K.O.s it', () => {
    expect(koed(battle(SLASH))).toBe(true);
  });

  it('with only 1 DON!! card given a <Strike> Character K.O.s it', () => {
    expect(koed(battle(STRIKE, 1))).toBe(true);
  });

  it('QA-OP01 Q18: battle only: an effect K.O. still works', () => {
    const g = mk({ characters: [{ card: ID, don: 2 }] });
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('reading R8: a <Strike> Leader is not a Character, so it K.O.s Luffy', () => {
    // ST01-001 is a <Strike> Leader (5000, +3000 from 3 DON!! on its own turn).
    const g = battle(V.c1, 2, { card: RED_LEADER, don: 3 }, true);
    expect(koed(g)).toBe(true);
  });

  describe('[Activate: Main] [Once Per Turn]: give this Character up to 2 rested DON!! cards', () => {
    const start = (rested: number) => mk({ characters: [ID], costArea: { active: 4, rested } });
    const me = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

    it('2 rested DON!! cards are given to Luffy (they come from the rested ones; the active ones stay)', () => {
      const g = start(3);
      activate(g, me(g), 'activate');
      giveMostEach(g);
      expect(g.card(me(g)).don).toBe(2);
      expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
    });

    it('with only 1 rested DON!! card, that one is given', () => {
      const g = start(1);
      activate(g, me(g), 'activate');
      giveMostEach(g);
      expect(g.card(me(g)).don).toBe(1);
      expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
    });

    it('"up to 2": may give none; the use is spent', () => {
      const g = start(3);
      activate(g, me(g), 'activate');
      const d = expectDecision(g, 'choose', 'p1');
      expect(d.options!.map((o) => o.id)).toEqual(['2', '1', '0']);
      g.act({ type: 'pick', choice: { option: '0' } });
      expect(g.card(me(g)).don).toBe(0);
      expect(offeredAb(g, me(g), 'activate')).toBe(false);
    });

    it('once per turn', () => {
      const g = start(4);
      activate(g, me(g), 'activate');
      giveMostEach(g);
      expect(offeredAb(g, me(g), 'activate')).toBe(false);
    });
  });
});
