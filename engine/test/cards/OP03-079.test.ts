/** OP03-079 Vergo. */
import { describe, expect, it } from 'vitest';
import { battleOn, effectKo } from './helpers-op03g4.ts';

const ID = 'OP03-079';
const alive = (g: ReturnType<typeof battleOn>) =>
  g.zone('p1', 'characters').some((c) => c.card === ID);

describe("OP03-079 Vergo: [DON!! x1] This Character cannot be K.O.'d in battle", () => {
  it('with a DON!! given it survives a battle it loses', () => {
    expect(alive(battleOn({ card: ID, don: 1 }))).toBe(true);
  });

  it('without a DON!! given it is K.O.\'d in battle', () => {
    expect(alive(battleOn({ card: ID }))).toBe(false);
  });

  it('an effect K.O. is not stopped', () => {
    expect(alive(effectKo({ card: ID, don: 1 }))).toBe(false);
  });

  it('the battle stops the K.O. whatever attacks: a Leader attacker does not K.O. it either', () => {
    const g = battleOn({ card: ID, don: 1 }, 'ST01-001');
    expect(alive(g)).toBe(true);
  });
});
