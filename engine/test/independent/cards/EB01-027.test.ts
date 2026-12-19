/**
 * EB01-027 Mr.1(Daz.Bonez) (Character, Blue, cost 5, 6000, Counter +1000, {Baroque Works}).
 *
 * Card text (cards/data):
 *   "If your Leader's type includes "Baroque Works", this Character gains +1000 power for every 2
 *    Events in your trash. [On Play] Draw 2 cards and trash 1 card from your hand."
 *
 * Scenery: ST03-001 Crocodile ({Baroque Works}/{Seven Warlords}), ST01-001 Luffy (no Baroque Works).
 */
import { describe, expect, it } from 'vitest';
import {
  C,
  choose,
  choiceCards,
  inst,
  kind,
  LD,
  myTurn,
  playFromHand,
  side,
  times,
  X,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-027';

function field(leader: string, trash: string[]) {
  return myTurn(side(leader, C.gordon, { characters: [ME], trash }), side(LD.kaido, C.mohji));
}
const power = (g: ReturnType<typeof field>) => g.power(inst(g, 'p1', 'characters', ME));

describe('EB01-027 Mr.1: +1000 per 2 Events in the trash', () => {
  it('Baroque Works Leader, 0 Events: 6000', () => {
    expect(power(field(LD.croc, []))).toBe(6000);
  });

  it('1 Event is not a full pair: 6000', () => {
    expect(power(field(LD.croc, [X.event]))).toBe(6000);
  });

  it('2 Events: +1000', () => {
    expect(power(field(LD.croc, times(2, X.event)))).toBe(7000);
  });

  it('3 Events: still +1000', () => {
    expect(power(field(LD.croc, times(3, X.event)))).toBe(7000);
  });

  it('5 Events: +2000', () => {
    expect(power(field(LD.croc, times(5, X.event)))).toBe(8000);
  });

  it('only Events count: Characters and Stages in the trash do not', () => {
    expect(power(field(LD.croc, [C.c3, C.c4, X.stage, X.stage, X.event]))).toBe(6000);
  });

  it('a Leader without "Baroque Works" in its type gets no bonus, whatever the trash holds', () => {
    expect(power(field(LD.luffy, times(4, X.event)))).toBe(6000);
  });

  it('a different {Baroque Works} Leader (OP18-041 Ms. All Sunday) counts', () => {
    expect(power(field('OP18-041', times(2, X.event)))).toBe(7000);
  });

  it("the opponent's trash is not counted", () => {
    const g = myTurn(
      side(LD.croc, C.gordon, { characters: [ME] }),
      side(LD.kaido, C.mohji, { trash: times(4, X.event) }),
    );
    expect(power(g)).toBe(6000);
  });
});

describe('EB01-027 Mr.1 [On Play]: draw 2, trash 1 from hand', () => {
  const TOP = [C.sunny, C.mohji];
  function play() {
    const g = myTurn(
      side(LD.croc, C.gordon, {
        hand: [ME, C.c3],
        deck: [...TOP, ...times(10, C.gordon)],
        costArea: { active: 6, rested: 0 },
      }),
      side(LD.kaido, C.mohji),
    );
    playFromHand(g, ME);
    return g;
  }

  it('draws 2 then asks which card of the hand to trash (the new cards are candidates too)', () => {
    const g = play();
    expect(kind(g)).toBe('choose');
    expect(choiceCards(g)).toEqual([C.c3, C.sunny, C.mohji].sort());
  });

  it('net effect: hand +1 card, trash +1, deck -2', () => {
    const g = play();
    choose(g, [g.find('p1', 'hand', C.c3)]);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.mohji, C.sunny].sort());
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.c3]);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
  });

  it('a card just drawn may be trashed', () => {
    const g = play();
    choose(g, [g.find('p1', 'hand', C.sunny)]);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.sunny]);
    expect(g.zone('p1', 'hand')).toHaveLength(2);
  });

  it('a trashed Event raises the bonus at once (an Event drawn and trashed)', () => {
    const g = myTurn(
      side(LD.croc, C.gordon, {
        hand: [ME],
        deck: [X.event, C.mohji, ...times(10, C.gordon)],
        trash: [X.event],
        costArea: { active: 6, rested: 0 },
      }),
      side(LD.kaido, C.mohji),
    );
    playFromHand(g, ME);
    choose(g, [g.find('p1', 'hand', X.event)]);
    expect(g.power(g.find('p1', 'characters', ME))).toBe(7000);
  });
});
