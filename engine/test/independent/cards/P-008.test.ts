/**
 * P-008 Yamato (Green Character, cost 3, 5000, no Counter, <Strike>, {Land of Wano}).
 * "[Activate: Main] You may rest this Character: Rest 1 of your opponent's Characters with a cost of 2 or less."
 * Official Q&A: it can be used even if the opponent has no Character with cost 2 or less.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  choose,
  kind,
  LD,
  mine,
  offeredCards,
  V,
} from './helpers-st0109-ind-g6.ts';

const Y = 'P-008';

const game = (
  p1: object = {},
  p2chars: (string | { card: string; rested: boolean })[] = [V.c1, V.c2, V.c3],
) => mine({ leader: LD.luffy, characters: [Y], ...p1 }, { leader: LD.luffy, characters: p2chars });
const yamato = (g: ReturnType<typeof game>) => g.find('p1', 'characters', Y);

describe('P-008 Yamato', () => {
  it('the ability is offered in my Main Phase', () => {
    const g = game();
    expect(abilities(g, yamato(g))).toHaveLength(1);
  });

  it('only opponent Characters with cost 2 or less are offered (cost 3 is not)', () => {
    const g = game();
    activate(g, yamato(g));
    expect(kind(g)).toBe('choose');
    expect(offeredCards(g)).toEqual([V.c1, V.c2].sort());
  });

  it('rests this Character as the cost and rests the chosen Character', () => {
    const g = game();
    activate(g, yamato(g));
    choose(g, [at(g, 'p2', 'characters', V.c2)]);
    expect(g.card(yamato(g)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', V.c2)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', V.c1)).rested).toBe(false);
  });

  it('only one Character is rested', () => {
    const g = game();
    activate(g, yamato(g));
    choose(g, [at(g, 'p2', 'characters', V.c1)]);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).rested).toBe(false);
    expect(g.card(at(g, 'p2', 'characters', V.c2)).rested).toBe(false);
  });

  it('Q&A: it can be used with no opponent Character of cost 2 or less; it still rests', () => {
    const g = game({}, [V.c3]);
    expect(abilities(g, yamato(g))).toHaveLength(1);
    activate(g, yamato(g));
    expect(g.card(yamato(g)).rested).toBe(true);
    expect(g.card(at(g, 'p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('Q&A: it can be used when the opponent has no Characters at all', () => {
    const g = game({}, []);
    expect(abilities(g, yamato(g))).toHaveLength(1);
  });

  it('a rested Yamato cannot pay the cost: the ability is not offered', () => {
    const g = game({ characters: [{ card: Y, rested: true }] });
    expect(abilities(g, yamato(g))).toHaveLength(0);
  });

  it('it cannot be used a second time in the turn (it is already rested)', () => {
    const g = game();
    activate(g, yamato(g));
    choose(g, [at(g, 'p2', 'characters', V.c1)]);
    expect(abilities(g, yamato(g))).toHaveLength(0);
  });
});
