/** OP07-098 Atlas. */
import { describe, expect, it } from 'vitest';
import { hand, trash, V } from './helpers.ts';
import {
  damageWith,
  ids,
  koByEffect,
  koedInBattle,
  RED_LEADER,
  times,
  VEGAPUNK_LEADER,
} from './helpers-op07g4.ts';

const ID = 'OP07-098';
const lifeOf = (n: number) => times(n, V.c1);

describe('OP07-098 Atlas', () => {
  it("with less Life cards than your opponent, cannot be K.O.'d in battle", () => {
    const g = koedInBattle(ID, { leader: RED_LEADER, life: lifeOf(2) }, { life: lifeOf(3) });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it("boundary: with as many Life cards as your opponent it is K.O.'d in battle", () => {
    const g = koedInBattle(ID, { leader: RED_LEADER, life: lifeOf(3) }, { life: lifeOf(3) });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it("with more Life cards than your opponent it is K.O.'d in battle", () => {
    const g = koedInBattle(ID, { leader: RED_LEADER, life: lifeOf(3) }, { life: lifeOf(1) });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('the protection covers battle only: an effect still K.O.s it', () => {
    const g = koedInBattle(ID, { leader: RED_LEADER, life: lifeOf(1) }, { life: lifeOf(3) });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    koByEffect(g, 'p1', ID);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
  });

  it('[Trigger] with [Vegapunk] as Leader: plays this card', () => {
    const g = damageWith(ID, { leader: VEGAPUNK_LEADER });
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger] with another Leader: nothing is played and the card is trashed', () => {
    const g = damageWith(ID, {});
    g.act({ type: 'trigger', activate: true });
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([ID]);
    expect(hand(g, 'p1')).toEqual([]);
  });
});
