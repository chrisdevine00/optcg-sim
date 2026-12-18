/**
 * OP08-112 S-Snake (Yellow Character, cost 5, 6000, Counter +1000, {Egghead}/{Seraphim}).
 * "[On Play] Up to 1 of your opponent's Characters with a cost of 6 or less other than
 *  [Monkey.D.Luffy] cannot attack until the end of your opponent's next turn."
 * "[Trigger] Activate this card's [On Play] effect."
 * Scenery: ST09-011 Monkey.D.Luffy (Character, cost 3, named [Monkey.D.Luffy]).
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  attackers,
  chars,
  choices,
  choose,
  drive,
  kind,
  mine,
  offeredCards,
  sorted,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const SNAKE = 'OP08-112';

function game(p2chars: string[]) {
  const g = mine({ hand: [SNAKE] }, { characters: p2chars });
  play(g, g.find('p1', 'hand', SNAKE));
  return g;
}

describe('OP08-112 S-Snake: [On Play] an opponent Character (cost 6 or less, not Monkey.D.Luffy) cannot attack until the end of their next turn', () => {
  it('offers cost 6 or less only (boundary: cost 6 yes, cost 7 no)', () => {
    const g = game([V.c6, V.c7, V.c1]);
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual(sorted([V.c6, V.c1]));
  });

  it('a Character named [Monkey.D.Luffy] is not offered even with a low cost', () => {
    const g = game([V.luffy3, V.c3]);
    expect(offeredCards(g)).toEqual([V.c3]);
  });

  it('the chosen Character cannot attack on the opponent’s next turn; the others can', () => {
    const g = game([V.c3, V.c4]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBe(true);
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    const who = attackers(g);
    expect(who).not.toContain(g.find('p2', 'characters', V.c3));
    expect(who).toContain(g.find('p2', 'characters', V.c4));
  });

  it('the restriction ends with the opponent’s next turn: the Character can attack the turn after', () => {
    const g = game([V.c3]);
    choose(g, [g.find('p2', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p2');
    expect(attackers(g)).toContain(g.find('p2', 'characters', V.c3));
  });

  it('"up to 1": may choose nobody, then everyone can attack', () => {
    const g = game([V.c3]);
    drive(g, 'p1');
    g.act({ type: 'endTurn' });
    expect(attackers(g)).toContain(g.find('p2', 'characters', V.c3));
  });

  it('the Leader is not offered (Characters only)', () => {
    const g = game([V.c3]);
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c3)]);
  });

  it('only a Character of the opponent’s: nothing is offered if the opponent has none', () => {
    const g = game([]);
    expect(kind(g)).toBe('main');
  });

  it('only one Character is affected', () => {
    const g = game([V.c3, V.c4]);
    drive(g, 'p1', { want: [g.find('p2', 'characters', V.c3), g.find('p2', 'characters', V.c4)] });
    g.act({ type: 'endTurn' });
    expect(attackers(g).filter((a) => a !== g.leader('p2'))).toHaveLength(1);
  });

  it('[Trigger]: activating it from Life applies the [On Play] effect', () => {
    const g = triggerHit({ life: [SNAKE, V.gordon, V.gordon, V.gordon] }, { characters: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBe(true);
    expect(chars(g)).toEqual([]);
  });
});
