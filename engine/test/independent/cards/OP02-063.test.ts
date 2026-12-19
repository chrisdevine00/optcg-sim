/**
 * OP02-063 Mr.1(Daz.Bonez) (Blue Character, cost 1, 1000, Counter 1000, types Impel Down / Former
 * Baroque Works).
 *
 * Card text: "[On Play] Add up to 1 blue Event card with a cost of 1 from your trash to your hand."
 *
 * Rules: the cost must be exactly 1 (not 0, not 2); the card must be blue and an Event; it comes from
 * your own trash. Q&A (OP02-062, same wording): an Event of cost 0 cannot be added.
 */
import { describe, expect, it } from 'vitest';
import { decision, play } from '../helpers.ts';
import {
  BLUE,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  RED,
  side,
  sortedIds,
} from './kit.ts';
import { SC } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(trash: string[], p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.crocLeader, BLUE, {
      hand: [SC.mr1],
      costArea: { active: 1, rested: 0 },
      trash,
    }),
    side(SC.luffy, RED, p2),
  );
}

describe('OP02-063 Mr.1: [On Play] add up to 1 blue Event with a cost of 1 from your trash', () => {
  it('offers blue cost 1 Events only: not cost 0 or cost 2 Events, not red, not Characters', () => {
    const g = game([
      SC.allStars,
      SC.desertSpada,
      SC.brickFist,
      SC.gumGumRain,
      SC.seaquake,
      SC.mohji,
    ]);
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(choiceCards(g)).toEqual([SC.allStars, SC.desertSpada].sort());
  });

  it('adds the chosen Event to the hand, and it leaves the trash', () => {
    const g = game([SC.allStars, SC.mohji]);
    play(g, g.find('p1', 'hand', SC.mr1));
    choose(g, [g.find('p1', 'trash', SC.allStars)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.allStars]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([SC.mohji]);
  });

  it('"up to 1": exactly one card at most, even with two eligible', () => {
    const g = game([SC.allStars, SC.desertSpada]);
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(decision(g)?.max).toBe(1);
    choose(g, [g.find('p1', 'trash', SC.desertSpada)]);
    expect(count(g, 'p1', 'hand')).toBe(1);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('"up to 1": may add nothing', () => {
    const g = game([SC.allStars]);
    play(g, g.find('p1', 'hand', SC.mr1));
    chooseNone(g);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('Q&A: a blue Event with a cost of 0 cannot be added', () => {
    const g = game([SC.gumGumRain]);
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(choiceCards(g)).toEqual([]);
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p1', 'trash')).toBe(1);
  });

  it('a cost 2 blue Event cannot be added', () => {
    const g = game([SC.brickFist]);
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('a non-blue cost 1 Event cannot be added', () => {
    const g = game([SC.seaquake]);
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('only your own trash is used: an opposing blue cost 1 Event in their trash is not offered', () => {
    const g = game([], { trash: [SC.allStars] });
    play(g, g.find('p1', 'hand', SC.mr1));
    expect(count(g, 'p1', 'hand')).toBe(0);
    expect(count(g, 'p2', 'trash')).toBe(1);
  });
});
