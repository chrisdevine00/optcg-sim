/** OP07-116 Blaze Slice. */
import { describe, expect, it } from 'vitest';
import { expectDecision, none, pick, play, V } from './helpers.ts';
import { activate, canPick, mk, times, triggerWith, underAttack } from './helpers-op07g4.ts';

const ID = 'OP07-116';
const oppChars = [V.c4, V.c5];
const isRested = (g: ReturnType<typeof mk>, card: string) =>
  g.card(g.find('p2', 'characters', card)).rested;

const main = (p2: object = {}) => {
  const g = mk({ hand: [ID] }, { life: times(2, V.c1), characters: oppChars, ...p2 });
  play(g, ID);
  return g;
};

describe('OP07-116 Blaze Slice', () => {
  it('[Main]: +1000 power during this turn, then with the opponent at 2 or less Life, rests up to 1 of their Characters with cost 4 or less', () => {
    const g = main();
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false); // cost 5
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, V.c4)).toBe(true);
  });

  it('boundary: with the opponent at 3 Life cards only the +1000 happens', () => {
    const g = main({ life: times(3, V.c1) });
    pick(g, [g.leader('p1')]);
    expectDecision(g, 'main', 'p1');
    expect(isRested(g, V.c4)).toBe(false);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('"up to 1": the power may be given to nobody and the rest still happens', () => {
    const g = main();
    none(g);
    expect(g.power(g.leader('p1'))).toBe(5000);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, V.c4)).toBe(true);
  });

  it('[Counter]: the same effect during a battle (+1000 this turn, then the rest)', () => {
    const g = underAttack({ hand: [ID] }, { life: times(2, V.c1), characters: [V.c7, V.c3] });
    activate(g, g.find('p1', 'hand', ID), 'main');
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false); // cost 7
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(isRested(g, V.c3)).toBe(true);
    expectDecision(g, 'counter', 'p1');
  });

  it("[Trigger]: rests up to 1 of the opponent's Characters with cost 4 or less (no Life condition)", () => {
    const g = triggerWith(ID, {}, { characters: oppChars, life: times(5, V.c1) });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(isRested(g, V.c4)).toBe(true);
  });
});
