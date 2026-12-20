/**
 * P-037 Monkey.D.Luffy (Green Character, cost 2, 4000, no Counter, Strike, {Straw Hat Crew}).
 * "[When Attacking] If you have 2 or more rested Characters, this Character gains +1000 power during this turn."
 * Attacking rests this Character, so it counts itself once it has declared the attack.
 */
import { describe, expect, it } from 'vitest';
import {
  type Side,
  at,
  attackLeader,
  endBattle,
  endTurn,
  kind,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const L = 'P-037';

function swing(
  others: Side['characters'] = [],
  opp: Parameters<typeof pos>[1] = {},
  leader?: Side['leader'],
) {
  const g = pos({ characters: [L, ...(others ?? [])], ...(leader ? { leader } : {}) }, opp);
  attackLeader(g, at(g, 'p1', 'characters', L));
  return g;
}

const power = (g: ReturnType<typeof pos>) => g.power(at(g, 'p1', 'characters', L));

describe('P-037 Monkey.D.Luffy', () => {
  it('one other rested Character + itself (rested by the attack) = 2: +1000 (4000 -> 5000)', () => {
    const g = swing([{ card: VN.c2, rested: true }]);
    expect(power(g)).toBe(5000);
    expect(kind(g)).toBe('block');
  });

  it('two other rested Characters: still just +1000, not more', () => {
    const g = swing([
      { card: VN.c2, rested: true },
      { card: VN.c3, rested: true },
    ]);
    expect(power(g)).toBe(5000);
  });

  it('no other rested Character: only itself is rested (1), so no bonus', () => {
    const g = swing([]);
    expect(power(g)).toBe(4000);
  });

  it('other Characters that are active do not count', () => {
    const g = swing([VN.c2, VN.c3]);
    expect(power(g)).toBe(4000);
  });

  it('rested Characters of the opponent do not count', () => {
    const g = swing([], {
      characters: [
        { card: VN.c2, rested: true },
        { card: VN.c3, rested: true },
      ],
    });
    expect(power(g)).toBe(4000);
  });

  it('a rested Leader is not a Character: Leader + Luffy does not make 2', () => {
    const g = swing([], {}, { card: 'ST01-001', rested: true });
    // A rested Leader cannot attack, so Luffy attacks with the Leader rested already.
    expect(power(g)).toBe(4000);
  });

  it('the bonus lasts through the battle and is gone next turn', () => {
    const g = swing([{ card: VN.c2, rested: true }]);
    endBattle(g);
    expect(power(g)).toBe(5000);
    endTurn(g);
    endTurn(g);
    expect(power(g)).toBe(4000);
  });

  it('the +1000 turns a loss into a win: 5000 Luffy K.O.s a rested 5000 Character, 4000 would not', () => {
    const g = pos(
      { characters: [L, { card: VN.c2, rested: true }] },
      { characters: [{ card: VN.c3, rested: true }] },
    );
    g.act({
      type: 'attack',
      attacker: at(g, 'p1', 'characters', L),
      target: at(g, 'p2', 'characters', VN.c3),
    });
    endBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });
});
