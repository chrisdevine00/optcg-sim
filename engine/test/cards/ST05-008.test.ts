/** ST05-008 Shiki. QA-ST05 Q3. */
import { describe, expect, it } from 'vitest';
import { NEUTRAL_LEADER, toLife, V } from './helpers-st0109g3.ts';
import { game, PLAIN_BLUE } from './helpers.ts';

const ID = 'ST05-008';
// p2's 9000-power Character attacks the rested Shiki (7000).
const fight = (active: number, don = 0) => {
  const g = game(
    {
      leader: NEUTRAL_LEADER,
      characters: [{ card: ID, rested: true, don }],
      costArea: { active, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c7] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({
    type: 'attack',
    attacker: g.find('p2', 'characters', V.c7),
    target: g.find('p1', 'characters', ID),
  });
  toLife(g);
  return g;
};
const alive = (g: ReturnType<typeof fight>) => g.zone('p1', 'characters').map((c) => c.card);

describe('ST05-008 Shiki', () => {
  it("with 8 or more DON!! on your field it is not K.O.'d in battle", () => {
    expect(alive(fight(8))).toEqual([ID]);
  });

  it("with 7 DON!! it is K.O.'d", () => {
    expect(alive(fight(7))).toEqual([]);
  });

  it('Q3: DON!! given to Characters count toward the 8', () => {
    expect(alive(fight(6, 2))).toEqual([ID]);
  });
});
