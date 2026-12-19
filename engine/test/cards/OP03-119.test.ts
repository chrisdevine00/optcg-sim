/** OP03-119 Buzz Cut Mochi. */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, V } from './helpers.ts';
import { ca, canPick, mk, TRIG_CARD, triggerGame, zoneIds } from './helpers-op03g5.ts';

const ID = 'OP03-119';
const life = (n: number) => Array.from({ length: n }, () => V.c1);
const start = (mine: number, theirs: number, opp: string[] = [V.c3, V.c4, V.c5]) => {
  const g = mk(
    { hand: [ID], costArea: ca(2), life: life(mine) },
    { characters: opp, life: life(theirs) },
  );
  play(g, ID);
  return g;
};

describe('OP03-119 Buzz Cut Mochi', () => {
  it('[Main] with less Life than your opponent: K.O. up to 1 opposing Character with cost 4 or less', () => {
    const g = start(2, 3);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c3, V.c5]);
    expect(zoneIds(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('"up to 1": nobody need be K.O.’d', () => {
    const g = start(2, 3);
    none(g);
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c3, V.c4, V.c5]);
  });

  it('QA-OP03 Q48: the Life counts are read when the effect resolves (1 vs 2 works, level does not)', () => {
    const g = start(1, 2);
    expectDecision(g, 'choose', 'p1');
    const h = start(2, 2);
    expectDecision(h, 'main', 'p1');
    expect(zoneIds(h, 'p2', 'characters')).toEqual([V.c3, V.c4, V.c5]);
  });

  it('with more Life than your opponent nothing is K.O.’d', () => {
    const g = start(3, 2);
    expectDecision(g, 'main', 'p1');
    expect(zoneIds(g, 'p2', 'characters')).toEqual([V.c3, V.c4, V.c5]);
  });

  it('[Trigger]: plays up to 1 Character with cost 4 or less and a [Trigger] from your hand', () => {
    const g = triggerGame(ID, { hand: [TRIG_CARD, V.c2, 'OP03-114'] });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p1', 'hand', V.c2))).toBe(false); // no [Trigger]
    expect(canPick(g, g.find('p1', 'hand', 'OP03-114'))).toBe(false); // cost 10, no [Trigger]
    pick(g, [g.find('p1', 'hand', TRIG_CARD)]);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([TRIG_CARD]);
    expect(hand(g, 'p1')).toEqual([V.c2, 'OP03-114']);
  });

  it('[Trigger] "up to 1": may play nothing', () => {
    const g = triggerGame(ID, { hand: [TRIG_CARD] });
    g.act({ type: 'trigger', activate: true });
    none(g);
    expect(zoneIds(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([TRIG_CARD]);
  });
});
