/**
 * OP06-088 Sai (Black Character, cost 3, 4000, {Happosui Army}/{Dressrosa}).
 * Text: "If your Leader has the [Dressrosa] type and is active, this Character gains +2000 power."
 * Rules: a continuous effect (CR 8-1-3); "active" means not rested; only the owner's own Leader counts.
 */
import { describe, expect, it } from 'vitest';
import { attack, noDefence, endTurn } from '../helpers.ts';
import { C, LD, mine, theirs, power } from './helpers-op06-ind-g4.ts';

const SAI = 'OP06-088';
// Kyros EB01-040: type Dressrosa. Luffy ST01-001: not Dressrosa. Hajrudin OP01-018: cost 4, 6000 vanilla.

describe('OP06-088 Sai: +2000 while your Leader is an active Dressrosa Leader', () => {
  it('Dressrosa Leader active: 6000', () => {
    const g = mine({ characters: [SAI] }, {}, LD.dressrosa);
    expect(power(g, 'p1', SAI)).toBe(6000);
  });

  it('Dressrosa Leader rested: 4000', () => {
    const g = mine({ characters: [SAI] }, {}, { card: LD.dressrosa, rested: true });
    expect(power(g, 'p1', SAI)).toBe(4000);
  });

  it('non-Dressrosa Leader: 4000', () => {
    const g = mine({ characters: [SAI] }, {}, LD.neutral);
    expect(power(g, 'p1', SAI)).toBe(4000);
  });

  it("the bonus applies on the opponent's turn too (no turn limit)", () => {
    const g = theirs({ characters: [SAI] }, {}, LD.dressrosa);
    expect(power(g, 'p1', SAI)).toBe(6000);
  });

  it('only the Leader counts: a Dressrosa Character does not give the bonus', () => {
    const g = mine({ characters: [SAI, C.lola] }, {}, LD.neutral);
    // Sai itself is {Dressrosa} but is a Character, not the Leader.
    expect(power(g, 'p1', SAI)).toBe(4000);
  });

  it('only YOUR Leader counts: an opposing Dressrosa Leader gives nothing', () => {
    const g = mine({ characters: [SAI] }, {}, LD.neutral, LD.dressrosa);
    expect(power(g, 'p1', SAI)).toBe(4000);
  });

  it('when the Dressrosa Leader attacks (and rests), the bonus is lost until it is active again', () => {
    const g = mine({ characters: [SAI] }, {}, LD.dressrosa);
    expect(power(g, 'p1', SAI)).toBe(6000);
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(power(g, 'p1', SAI)).toBe(4000);
    noDefence(g);
    endTurn(g);
    endTurn(g);
    // our next turn: the Leader was refreshed
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(power(g, 'p1', SAI)).toBe(6000);
  });

  it('in battle the 6000 beats a rested 6000 Character (a tie K.O.s); at 4000 it would not', () => {
    const withBonus = mine(
      { characters: [SAI] },
      { characters: [{ card: C.c4, rested: true }] },
      LD.dressrosa,
    );
    attack(
      withBonus,
      withBonus.find('p1', 'characters', SAI),
      withBonus.find('p2', 'characters', C.c4),
    );
    noDefence(withBonus);
    expect(withBonus.zone('p2', 'characters')).toHaveLength(0);

    const without = mine(
      { characters: [SAI] },
      { characters: [{ card: C.c4, rested: true }] },
      LD.neutral,
    );
    attack(without, without.find('p1', 'characters', SAI), without.find('p2', 'characters', C.c4));
    noDefence(without);
    expect(without.zone('p2', 'characters')).toHaveLength(1);
  });
});
