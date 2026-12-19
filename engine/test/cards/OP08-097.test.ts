/** OP08-097 Heliceratops. */
import { describe, expect, it } from 'vitest';
import { none, pick, play } from './helpers.ts';
import {
  canPick,
  costOf,
  ids,
  mk,
  shiftCost,
  triggerGame,
  AKP_LEADER,
  V,
} from './helpers-op08g4.ts';

const ID = 'OP08-097';
const start = (leader: string, p2: string[]) => mk({ leader, hand: [ID] }, { characters: p2 });

describe('OP08-097 Heliceratops', () => {
  it('[Main]: with an {Animal Kingdom Pirates} Leader, -2 cost to an opponent Character, then K.O. one with cost 0', () => {
    const g = start(AKP_LEADER, [V.c2, V.c4]);
    const t = g.find('p2', 'characters', V.c2);
    play(g, ID);
    pick(g, [t]);
    expect(costOf(g, t)).toBe(0);
    pick(g, [t]); // now cost 0
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('the K.O. only reaches cost 0: a Character at cost 2 after the reduction is not offered', () => {
    const g = start(AKP_LEADER, [V.c4]);
    play(g, ID);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(costOf(g, g.find('p2', 'characters', V.c4))).toBe(2);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
  });

  it('a Character already at cost 0 may be K.O.\'d although none is lowered ("up to 1")', () => {
    const g = start(AKP_LEADER, [V.c1, V.c4]);
    shiftCost(g, g.find('p2', 'characters', V.c1), -1);
    play(g, ID);
    none(g);
    pick(g, [g.find('p2', 'characters', V.c1)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c4]);
  });

  it('without an {Animal Kingdom Pirates} Leader nothing happens, the K.O. included', () => {
    const g = start('ST01-001', [V.c1]);
    shiftCost(g, g.find('p2', 'characters', V.c1), -1);
    play(g, ID);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c1]);
    expect(costOf(g, g.find('p2', 'characters', V.c1))).toBe(0);
  });

  it('[Trigger]: K.O. up to 1 opponent Character with cost 3 or less', () => {
    const g = triggerGame(ID, {}, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(ids(g, 'p2', 'characters')).toEqual([V.c7, V.c4]);
  });
});
