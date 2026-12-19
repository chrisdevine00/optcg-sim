/**
 * OP08-088 Duval (Black Character, cost 1, 2000, Counter +2000).
 * "[On Play] Up to 1 of your Characters gains +1 cost until the end of your opponent's next turn."
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { choices, choose, drive, kind, mine, V } from './helpers-op08-ind-g4.ts';

const DUVAL = 'OP08-088';

function game(chars: string[] = [V.c3]) {
  const g = mine({ characters: chars, hand: [DUVAL] });
  play(g, g.find('p1', 'hand', DUVAL));
  return g;
}

describe('OP08-088 Duval: [On Play] +1 cost to up to 1 of your Characters until the end of the opponent’s next turn', () => {
  it('another Character of yours gains +1 cost', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(4);
  });

  it('Duval itself is a legal choice ("your Characters")', () => {
    const g = game();
    expect(choices(g)).toContain(g.find('p1', 'characters', DUVAL));
    choose(g, [g.find('p1', 'characters', DUVAL)]);
    expect(g.card(g.find('p1', 'characters', DUVAL)).cost).toBe(2);
  });

  it('only Characters are offered: not the Leader and not the opponent’s Characters', () => {
    const g = mine({ characters: [V.c3], hand: [DUVAL] }, { characters: [V.c4] });
    play(g, g.find('p1', 'hand', DUVAL));
    expect(choices(g).sort()).toEqual(
      [g.find('p1', 'characters', DUVAL), g.find('p1', 'characters', V.c3)].sort(),
    );
  });

  it('"up to 1": may choose nothing, no cost changes', () => {
    const g = game();
    drive(g, 'p1');
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
    expect(kind(g)).toBe('main');
  });

  it('still +1 during the opponent’s next turn', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(4);
  });

  it('ends after the opponent’s next turn: back to the printed cost on my following turn', () => {
    const g = game();
    choose(g, [g.find('p1', 'characters', V.c3)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(g.card(g.find('p1', 'characters', V.c3)).cost).toBe(3);
  });

  it('with Duval as the only Character, the single choice is still Duval (+1 cost, 2)', () => {
    const g = game([]);
    drive(g, 'p1', { want: [g.find('p1', 'characters', DUVAL)] });
    expect(g.card(g.find('p1', 'characters', DUVAL)).cost).toBe(2);
  });
});
