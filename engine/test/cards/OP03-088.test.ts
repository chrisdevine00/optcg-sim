/** OP03-088 Fukurou. */
import { describe, expect, it } from 'vitest';
import { V } from './helpers.ts';
import { battleOn, effectKo, mk } from './helpers-op03g4.ts';

const ID = 'OP03-088';
const alive = (g: ReturnType<typeof battleOn>) =>
  g.zone('p1', 'characters').some((c) => c.card === ID);

describe("OP03-088 Fukurou: cannot be K.O.'d by effects; [Blocker]", () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('an effect of the opponent cannot K.O. it', () => {
    expect(alive(effectKo({ card: ID }))).toBe(true);
  });

  it('the guard is specific to Fukurou: the same effect K.O.s another Character', () => {
    expect(effectKo({ card: V.c3 }).zone('p1', 'characters')).toHaveLength(0);
  });

  it('it is still K.O.\'d in battle', () => {
    expect(alive(battleOn({ card: ID }))).toBe(false);
  });
});
