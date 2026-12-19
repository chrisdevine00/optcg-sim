/**
 * OP08-018 Cloven Rose (Event, Red, cost 2, {Animal}/{Straw Hat Crew}/{Drum Kingdom}).
 *
 * Card text: "[Main] Up to 3 of your Characters gain +1000 power during this turn. Then, give up to 1 of
 * your opponent's Characters -2000 power during this turn.
 * [Trigger] Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn."
 *
 * Rules: "Characters" excludes Leaders (CR 2-6-2); "up to" may pick any number from 0 (CR 8-4-4-1);
 * "Then" continues whatever the first half chose; "during this turn" ends in the End Phase.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  F,
  choiceCards,
  choose,
  decision,
  endTurn,
  finishEmpty,
  hitAndTrigger,
  mainEvent,
  mine,
  theirs,
  kind,
  trash,
} from './helpers-op08-ind-g2.ts';

const ROSE = 'OP08-018';
const OWN = [CH.sunny, CH.sai, CH.marco, CH.hajrudin]; // 3000, 4000, 5000, 6000

function game() {
  return mine(LD.luffy, { hand: [ROSE], characters: OWN }, { characters: [CH.kingdew, CH.thatch] });
}
const pw = (g: ReturnType<typeof game>, p: 'p1' | 'p2', c: string) =>
  g.power(g.find(p, 'characters', c));

describe('OP08-018 Cloven Rose: [Main] up to 3 own Characters +1000, then an opposing Character -2000; [Trigger] opposing Leader/Character -3000', () => {
  it('happy path: 3 chosen Characters get +1000 and the chosen opposing Character gets -2000', () => {
    const g = game();
    const mine3 = [CH.sunny, CH.sai, CH.marco].map((c) => g.find('p1', 'characters', c));
    mainEvent(g, g.find('p1', 'hand', ROSE), {
      picks: [mine3, [g.find('p2', 'characters', CH.kingdew)]],
    });
    expect(pw(g, 'p1', CH.sunny)).toBe(4000);
    expect(pw(g, 'p1', CH.sai)).toBe(5000);
    expect(pw(g, 'p1', CH.marco)).toBe(6000);
    expect(pw(g, 'p1', CH.hajrudin)).toBe(6000);
    expect(pw(g, 'p2', CH.kingdew)).toBe(5000);
    expect(pw(g, 'p2', CH.thatch)).toBe(8000);
    expect(kind(g)).toBe('main');
  });

  it('"up to 3": never more than 3 of our Characters can be chosen, though there are 4', () => {
    const g = game();
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ROSE) });
    choose(
      g,
      [CH.sunny, CH.sai, CH.marco].map((c) => g.find('p1', 'characters', c)),
    );
    // after the third pick the first step is over: the next choice is about the opponent's Characters
    expect(choiceCards(g)).toEqual([CH.kingdew, CH.thatch].sort());
  });

  it('the first step offers our Characters only (not our Leader)', () => {
    const g = game();
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ROSE) });
    expect(choiceCards(g)).toEqual([...OWN].sort());
  });

  it('the second step offers opposing Characters only (not their Leader)', () => {
    const g = game();
    g.act({ type: 'playCard', card: g.find('p1', 'hand', ROSE) });
    choose(g, [g.find('p1', 'characters', CH.sunny)]);
    expect(choiceCards(g)).toEqual([CH.kingdew, CH.thatch].sort());
  });

  it('"Then": choosing none of ours still lets the -2000 resolve', () => {
    const g = game();
    mainEvent(g, g.find('p1', 'hand', ROSE), {
      picks: [[], [g.find('p2', 'characters', CH.thatch)]],
    });
    expect(pw(g, 'p1', CH.sunny)).toBe(3000);
    expect(pw(g, 'p2', CH.thatch)).toBe(6000);
  });

  it('with only one Character of ours, +1000 goes to it; choosing nobody on their side changes nothing', () => {
    const g = mine(
      LD.luffy,
      { hand: [ROSE], characters: [CH.marco] },
      { characters: [CH.kingdew] },
    );
    mainEvent(g, g.find('p1', 'hand', ROSE), {
      picks: [[g.find('p1', 'characters', CH.marco)], []],
    });
    expect(pw(g, 'p1', CH.marco)).toBe(6000);
    expect(pw(g, 'p2', CH.kingdew)).toBe(7000);
  });

  it('"during this turn": all changes are gone on the opponent\'s turn; the Event goes to the trash', () => {
    const g = game();
    mainEvent(g, g.find('p1', 'hand', ROSE), {
      picks: [[g.find('p1', 'characters', CH.sunny)], [g.find('p2', 'characters', CH.kingdew)]],
    });
    expect(trash(g)).toEqual([ROSE]);
    endTurn(g);
    expect(pw(g, 'p1', CH.sunny)).toBe(3000);
    expect(pw(g, 'p2', CH.kingdew)).toBe(7000);
  });

  it('works with no Character of ours on the field: only the -2000 is asked', () => {
    const g = mine(LD.luffy, { hand: [ROSE] }, { characters: [CH.kingdew] });
    mainEvent(g, g.find('p1', 'hand', ROSE), { picks: [[g.find('p2', 'characters', CH.kingdew)]] });
    expect(pw(g, 'p2', CH.kingdew)).toBe(5000);
  });

  it('[Trigger]: the opposing Leader or a Character gets -3000 this turn (Leader is allowed)', () => {
    const g = theirs(LD.luffy, { life: [ROSE, F.red, F.red, F.red] }, { characters: [CH.thatch] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(choiceCards(g)).toEqual(['ST01-001', CH.thatch].sort());
    choose(g, [g.leader('p2')]);
    finishEmpty(g, 'p1');
    expect(g.power(g.leader('p2'))).toBe(2000);
    expect(decision(g)?.kind).toBe('main');
  });

  it('[Trigger] "up to 1": may choose nobody; declining the Trigger does nothing', () => {
    const g = theirs(LD.luffy, { life: [ROSE, F.red, F.red, F.red] }, { characters: [CH.thatch] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(g.power(g.find('p2', 'characters', CH.thatch))).toBe(8000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});
