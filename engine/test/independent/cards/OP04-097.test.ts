/**
 * OP04-097 Otama (Yellow Character, cost 1, 0 power, Counter +1000, {Land of Wano}, <Wisdom>).
 * "[On Play] Add up to 1 of your opponent's [Animal] or [SMILE] type Characters with a cost of 3
 * or less to the top of your opponent's Life cards face-up."
 * No official Q&A names this card. Scenery: Elephant ST12-009 ({Animal}, cost 1), Humandrill
 * ST12-004 ({Animal}, cost 3), Sphinx OP02-088 ({Animal}, cost 4), Ginrummy ST04-009 ({SMILE},
 * cost 1), Solitaire OP02-077 ({SMILE}, cost 3), Marco OP01-023 (neither, cost 3).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import {
  chars,
  choose,
  chooseNone,
  hand,
  kind,
  lifeCards,
  mine,
  offeredCards,
  sortedCards,
  V,
} from './helpers-op04-ind-g5.ts';

const OTAMA = 'OP04-097';

function setup(p2chars: string[], p2life: string[] = [V.c1, V.c2]) {
  const g = mine({ hand: [OTAMA] }, { characters: p2chars, life: p2life });
  play(g, g.find('p1', 'hand', OTAMA));
  return g;
}

describe('OP04-097 Otama: [On Play] put an opposing [Animal] or [SMILE] cost-3-or-less Character into their Life face-up', () => {
  it('offers [Animal] and [SMILE] Characters with cost 3 or less, not other types or cost 4', () => {
    const g = setup([V.animal1, V.animal4, V.smile3, V.c3, V.smile1]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.animal1, V.smile1, V.smile3].sort());
  });

  it('an [Animal] Character goes on the TOP of the opponent’s Life, face-up', () => {
    const g = setup([V.animal3, V.c3]);
    choose(g, [g.find('p2', 'characters', V.animal3)]);
    const life = g.zone('p2', 'life');
    expect(life.map((c) => c.card)).toEqual([V.animal3, V.c1, V.c2]);
    expect(life[0]!.faceUp).toBe(true);
    expect(chars(g, 'p2')).toEqual([V.c3]);
  });

  it('a [SMILE] Character is moved the same way', () => {
    const g = setup([V.smile3]);
    choose(g, [g.find('p2', 'characters', V.smile3)]);
    expect(lifeCards(g, 'p2')).toEqual([V.smile3, V.c1, V.c2]);
    expect(chars(g, 'p2')).toEqual([]);
    expect(g.life('p2')).toBe(3);
  });

  it('cost 3 is the inclusive limit: a cost-4 {Animal} is not offered when it is the only one', () => {
    const g = setup([V.animal4, V.c1]);
    // Nothing is a legal target, so no choice is asked and the turn goes on.
    expect(kind(g)).toBe('main');
    expect(chars(g, 'p2').sort()).toEqual([V.animal4, V.c1].sort());
    expect(g.life('p2')).toBe(2);
  });

  it('"up to 1": may choose no target, and nothing moves', () => {
    const g = setup([V.animal1, V.smile1]);
    chooseNone(g);
    expect(chars(g, 'p2')).toHaveLength(2);
    expect(g.life('p2')).toBe(2);
    expect(kind(g)).toBe('main');
  });

  it('only one Character is moved even with several eligible', () => {
    const g = setup([V.animal1, V.smile1, V.smile3]);
    choose(g, [g.find('p2', 'characters', V.smile1)]);
    expect(chars(g, 'p2').sort()).toEqual([V.animal1, V.smile3].sort());
    expect(g.life('p2')).toBe(3);
  });

  it('does not touch my own Characters or Life (my [Animal] Character is not a target)', () => {
    const g = mine({ hand: [OTAMA], characters: [V.animal1] }, { characters: [V.smile1] });
    play(g, g.find('p1', 'hand', OTAMA));
    expect(offeredCards(g)).toEqual([V.smile1]);
    choose(g, [g.find('p2', 'characters', V.smile1)]);
    expect(g.life('p1')).toBe(4);
    expect(chars(g, 'p1').sort()).toEqual([OTAMA, V.animal1].sort());
  });

  it('with no eligible Character the card is still played and nothing else happens', () => {
    const g = setup([V.c3, V.c4]);
    expect(kind(g)).toBe('main');
    expect(chars(g)).toEqual([OTAMA]);
    expect(g.life('p2')).toBe(2);
    expect(hand(g)).toEqual([]);
  });

  it('works with an empty opposing Life area: the Character becomes its only Life card, face-up', () => {
    const g = setup([V.animal1], []);
    choose(g, [g.find('p2', 'characters', V.animal1)]);
    expect(lifeCards(g, 'p2')).toEqual([V.animal1]);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
    expect(sortedCards(g, 'p2', 'characters')).toEqual([]);
  });

  it('is a printed 0-power Counter-1000 Character with cost 1', () => {
    const g = mine({ hand: [OTAMA] }, { characters: [V.c3] });
    play(g, g.find('p1', 'hand', OTAMA));
    const o = g.card(g.find('p1', 'characters', OTAMA));
    expect(o.power).toBe(0);
    expect(o.cost).toBe(1);
  });
});
