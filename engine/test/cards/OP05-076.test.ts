/** OP05-076 When You're at Sea You Fight against Pirates!! */
import { describe, expect, it } from 'vitest';
import { expectDecision, hand, none, pick, play, PURPLE } from './helpers.ts';
import { damageWith } from './triggers.ts';
import { ids, settle, start } from './helpers-op14g4.ts';

const ID = 'OP05-076';
const LEADER = 'EB02-010'; // Monkey.D.Luffy, Green/Purple
const STRAW = 'EB02-036'; // Nico Robin, {Straw Hat Crew}
const KID = 'OP05-064'; // Killer, {Kid Pirates}
const HEART = 'OP05-069'; // Trafalgar Law, {Heart Pirates}
const WANO = 'OP01-092'; // Urashima, {Land of Wano}: not a candidate

const run = (deck: string[]) => {
  const g = start({ leader: LEADER, hand: [ID], deck, costArea: { active: 1, rested: 0 } });
  play(g, ID);
  return g;
};
const picks = (g: ReturnType<typeof run>) => g.legal().filter((a) => a.type === 'pick');

describe("OP05-076 When You're at Sea You Fight against Pirates!!", () => {
  it('[Main] offers each of the three types among the top 3, and takes 1 to hand', () => {
    const g = run([STRAW, KID, HEART, PURPLE]);
    expectDecision(g, 'choose', 'p1');
    expect(picks(g)).toHaveLength(3);
    pick(g, [g.find('p1', 'deck', KID)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([KID]);
    // The other two go to the bottom; the 4th card was never looked at and is now on top.
    expect(ids(g, 'p1', 'deck')[0]).toBe(PURPLE);
    expect(ids(g, 'p1', 'deck').slice(1).sort()).toEqual([HEART, STRAW].sort());
    expect(ids(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('a card of another type, and a second copy of this Event, are not offered', () => {
    const g = run([WANO, ID, STRAW, PURPLE]);
    expectDecision(g, 'choose', 'p1');
    expect(picks(g)).toHaveLength(1);
    pick(g, [g.find('p1', 'deck', STRAW)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([STRAW]);
  });

  it('"up to 1": may take nothing; all 3 go to the bottom', () => {
    const g = run([STRAW, KID, WANO, PURPLE]);
    none(g);
    settle(g);
    expect(hand(g, 'p1')).toEqual([]);
    expect(ids(g, 'p1', 'deck')[0]).toBe(PURPLE);
    expect(ids(g, 'p1', 'deck')).toHaveLength(4);
  });

  it('only the top 3 are looked at', () => {
    const g = run([WANO, PURPLE, WANO, STRAW]);
    expectDecision(g, 'choose', 'p1');
    expect(picks(g)).toHaveLength(0);
  });

  it('[Trigger] activates the [Main] effect', () => {
    const g = damageWith(ID, { leader: LEADER, deck: [HEART, WANO, PURPLE, STRAW] });
    g.act({ type: 'trigger', activate: true });
    expectDecision(g, 'choose', 'p1');
    pick(g, [g.find('p1', 'deck', HEART)]);
    settle(g);
    expect(hand(g, 'p1')).toEqual([HEART]);
  });
});
