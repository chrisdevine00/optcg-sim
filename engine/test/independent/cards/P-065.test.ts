/**
 * P-065 Tony Tony.Chopper (Black Character, cost 3, 4000, Counter +1000, {Animal}/{Straw Hat Crew}).
 * "[When Attacking] If your opponent has a Character with a cost of 0, this Character gains +2000
 *  power until the start of your next turn."
 *
 * No printed Character has cost 0 in this card pool, so the opponent's cost is lowered to 0 with
 * ST06-008 Hina ([On Play] give up to 1 opponent Character -4 cost during this turn).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  chooseIfAsked,
  endBattle,
  endTurn,
  playFromHand,
  pos,
  S,
  VN,
} from './helpers-p2-ind-g2.ts';

const CH = 'P-065';

/** p1 plays Hina on the opponent's Character `victim` (if any), then Chopper attacks the Leader. */
function attackWith(victim: string | null, opp: string[], hina = true) {
  const g = pos({ characters: [CH], hand: hina ? [S.hina] : [] }, { characters: opp });
  if (hina) {
    playFromHand(g, S.hina);
    if (victim) chooseIfAsked(g, [at(g, 'p2', 'characters', victim)]);
  }
  const chopper = at(g, 'p1', 'characters', CH);
  act(g, { type: 'attack', attacker: chopper, target: g.leader('p2') });
  return { g, chopper };
}

describe('P-065 Tony Tony.Chopper', () => {
  it('the opponent has a cost 0 Character (cost 3 -4): +2000 (6000)', () => {
    const { g, chopper } = attackWith(VN.c3, [VN.c3]);
    expect(g.power(chopper)).toBe(6000);
  });

  it('a cost 1 Character reduced by 4 is cost 0 too (cost cannot go below 0): +2000', () => {
    const { g, chopper } = attackWith(VN.c1, [VN.c1]);
    expect(g.power(chopper)).toBe(6000);
  });

  it('no Character with cost 0 (cost 1 Character, no reduction): no bonus', () => {
    const { g, chopper } = attackWith(null, [VN.c1], false);
    expect(g.power(chopper)).toBe(4000);
  });

  it('the opponent has no Characters at all: no bonus', () => {
    const { g, chopper } = attackWith(null, [], false);
    expect(g.power(chopper)).toBe(4000);
  });

  it('a Character reduced from cost 5 to cost 1 is not cost 0: no bonus', () => {
    const { g, chopper } = attackWith(VN.c5, [VN.c5]);
    expect(g.power(chopper)).toBe(4000);
  });

  it('the bonus matters in the battle: 6000 beats the 5000 Leader (1 damage); without it 4000 does not', () => {
    const a = attackWith(VN.c3, [VN.c3]);
    endBattle(a.g);
    expect(a.g.zone('p2', 'life').length).toBe(2);
    const b = attackWith(null, [VN.c3], false);
    endBattle(b.g);
    expect(b.g.zone('p2', 'life').length).toBe(3);
  });

  it('"until the start of your next turn": the +2000 is still there in the opponent’s turn', () => {
    const { g, chopper } = attackWith(VN.c3, [VN.c3]);
    endBattle(g);
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(g.power(chopper)).toBe(6000);
  });

  it('and it is gone when my next turn starts', () => {
    const { g, chopper } = attackWith(VN.c3, [VN.c3]);
    endBattle(g);
    endTurn(g);
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(g.power(chopper)).toBe(4000);
  });

  it('it is a [When Attacking] effect: with a cost 0 Character on their side but no attack there is no bonus', () => {
    const g = pos({ characters: [CH], hand: [S.hina] }, { characters: [VN.c3] });
    playFromHand(g, S.hina);
    chooseIfAsked(g, [at(g, 'p2', 'characters', VN.c3)]);
    expect(g.power(at(g, 'p1', 'characters', CH))).toBe(4000);
  });
});
