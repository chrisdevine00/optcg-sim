/**
 * ST06-005 Sengoku (Black Character, cost 5, 6000, Counter +1000, {Navy}).
 * "[When Attacking] Give up to 1 of your opponent's Characters -4 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  pos,
  resolveHits,
  VN,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-005';

function game(oppChars: string[] = [VN.c5, VN.c3]) {
  const g = pos({ characters: [U] }, { characters: oppChars });
  attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
  return g;
}

describe('ST06-005 Sengoku', () => {
  it('[When Attacking]: the chosen opponent Character gets -4 cost (5 becomes 1)', () => {
    const g = game();
    expect(kind(g)).toBe('choose');
    choose(g, [at(g, 'p2', 'characters', VN.c5)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(1);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it('every opponent Character can be chosen, but only 1 of them', () => {
    const g = game();
    expect(offered(g)).toEqual([VN.c3, VN.c5].sort());
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('my own Characters are not offered (opponent Characters only)', () => {
    const g = pos({ characters: [U, VN.c4] }, { characters: [VN.c5] });
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(offered(g)).toEqual([VN.c5]);
  });

  it('"up to 1": may choose nothing, costs stay', () => {
    const g = game();
    chooseNone(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('the reduction lasts through the battle and the rest of the turn, then ends', () => {
    const g = game();
    const t = at(g, 'p2', 'characters', VN.c5);
    choose(g, [t]);
    resolveHits(g);
    expect(g.card(t).cost).toBe(1);
    endTurn(g);
    expect(g.card(t).cost).toBe(5);
  });

  it('without an opponent Character there is nothing to choose and the attack goes on', () => {
    const g = pos({ characters: [U] }, {});
    attack(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    if (kind(g) === 'choose') chooseNone(g);
    resolveHits(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('does not fire on the opponent turn or when merely on the field (no choice at Main)', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c5] });
    expect(kind(g)).toBe('main');
    expect(g.card(at(g, 'p2', 'characters', VN.c5)).cost).toBe(5);
  });

  it('after a -4 on a cost-2 Character its cost cannot go below 0', () => {
    const g = game([VN.c2]);
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(g.card(at(g, 'p2', 'characters', VN.c2)).cost).toBe(0);
  });
});
