/** ST09-004 Kaido. */
import { describe, expect, it } from 'vitest';
import { applyOp } from '../../src/testing.ts';
import { endCounter, game, passBlock, PLAIN_BLUE, PLAIN_PURPLE, times, V } from './helpers.ts';

const ID = 'ST09-004';

/** p2's V.c7 (9000) attacks p1's rested Kaido (5000, +1000 per DON!!); p1 has `life` Life cards. */
const battle = (life: number, don = 1) => {
  const g = game(
    {
      leader: PLAIN_PURPLE,
      characters: [{ card: ID, rested: true, don }],
      life: times(life, V.c1),
    },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', ID),
  });
  passBlock(g);
  endCounter(g);
  return g;
};
const koed = (g: ReturnType<typeof battle>) => g.zone('p1', 'characters').length === 0;

describe('ST09-004 Kaido', () => {
  it("[DON!! x1] with 2 Life cards it cannot be K.O.'d in battle", () => {
    expect(koed(battle(2))).toBe(false);
  });

  it('with fewer Life cards (0 or 1) it is still protected', () => {
    expect(koed(battle(1))).toBe(false);
    expect(koed(battle(0))).toBe(false);
  });

  it('with 3 Life cards it is K.O.\'d ("2 or less" is a boundary)', () => {
    expect(koed(battle(3))).toBe(true);
  });

  it("without a DON!! given it is K.O.'d even with 2 Life cards", () => {
    expect(koed(battle(2, 0))).toBe(true);
  });

  it('an effect K.O. is not stopped', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, don: 1 }], life: times(2, V.c1) },
      { leader: PLAIN_BLUE },
    );
    g.state = applyOp(g.state, { op: 'ko', card: g.find('p1', 'characters', ID), by: 'p2' }).state;
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
