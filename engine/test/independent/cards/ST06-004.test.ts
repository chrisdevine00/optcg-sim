/**
 * ST06-004 Smoker (Black Character, cost 5, 7000, {Navy}).
 * "This Character cannot be K.O.'d by effects. [DON!! x1] If there is a Character with a cost of 0,
 *  this Character gains [Double Attack]."
 * Official Q&A: loses [Double Attack] if the cost-0 Character is gone before the Damage Step; not K.O.'d by OP01-094 Kaido's [On Play].
 * A cost-0 Character is made with ST06-008 Hina (-4 cost) on a cost-4 Character.
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  chars,
  choose,
  decision,
  HINA,
  hinaOn,
  kind,
  playFromHand,
  pos,
  resolveHits,
  swing,
  VN,
  act,
  attack,
  passBlock,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-004';
const LION = 'ST05-016'; // Lion's Threat: [Main] DON!! -2: K.O. up to 1 opponent Character with cost 5 or less

/** p2 plays Lion's Threat (DON!! -2) and aims its K.O. at `target`; if the engine does not offer it, nothing is picked. */
function lionKo(g: ReturnType<typeof pos>, target: string) {
  playFromHand(g, LION);
  if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
  for (let i = 0; i < 8 && kind(g) === 'choose'; i++) {
    if (decision(g)?.purpose === 'cost') {
      const pay = g.legal().find((a) => a.type === 'pick');
      if (!pay) break;
      g.act(pay);
    } else {
      if (g.legal().some((a) => a.type === 'pick' && a.choice === target)) choose(g, [target]);
      else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      break;
    }
  }
}

/** Smoker with `don` DON!! attached; with Hina's -4 applied to the opponent's Hajrudin (cost 0) if `zero`. */
function game(don: number, zero: boolean) {
  const g = pos(
    {
      hand: zero ? [HINA] : [],
      characters: [{ card: U, don }],
      costArea: { active: 10 - don, rested: 0 },
    },
    { characters: [VN.c4, VN.c3], life: ['OP01-023', 'OP01-023', 'OP01-023'] },
  );
  if (zero) hinaOn(g, at(g, 'p2', 'characters', VN.c4));
  return g;
}

const lifeOfOpp = (g: ReturnType<typeof game>) => g.zone('p2', 'life').length;

describe('ST06-004 Smoker', () => {
  it('[DON!! x1] with a cost-0 Character on the field: Double Attack, the Leader takes 2 damage', () => {
    const g = game(1, true);
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).toContain('Double Attack');
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeOfOpp(g)).toBe(1);
  });

  it('without the DON!! attached: no Double Attack, 1 damage', () => {
    const g = game(0, true);
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Double Attack');
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeOfOpp(g)).toBe(2);
  });

  it('with the DON!! but no cost-0 Character: no Double Attack, 1 damage', () => {
    const g = game(1, false);
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Double Attack');
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(lifeOfOpp(g)).toBe(2);
  });

  it('Double Attack is not permanent: it is gone the turn after the cost-0 Character recovers', () => {
    const g = game(1, true);
    // the cost reduction lasts this turn only: ending the turn removes the condition
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(g.card(at(g, 'p1', 'characters', U)).keywords).not.toContain('Double Attack');
  });

  it('cannot be K.O.d by effects: an opponent K.O. effect (cost 5 or less) leaves Smoker in play', () => {
    const g = pos(
      { characters: [U] },
      { hand: [LION], leader: 'ST05-001', costArea: { active: 10, rested: 0 } },
      'p2',
    );
    lionKo(g, at(g, 'p1', 'characters', U));
    expect(chars(g)).toEqual([U]);
  });

  it('a K.O. effect still works on other Characters (control) while Smoker stays', () => {
    const g = pos(
      { characters: [U, VN.c4] },
      { hand: [LION], leader: 'ST05-001', costArea: { active: 10, rested: 0 } },
      'p2',
    );
    lionKo(g, at(g, 'p1', 'characters', VN.c4));
    expect(chars(g)).toEqual([U]);
  });

  it('can still be K.O.d in battle (the protection is only against effects)', () => {
    const g = pos({ characters: [{ card: U, rested: true }] }, { characters: [VN.c6] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c6), at(g, 'p1', 'characters', U));
    passBlock(g);
    resolveHits(g);
    expect(chars(g)).toEqual([]);
  });

  it('Double Attack: both damaged Life cards end up in the opponent hand', () => {
    const g = game(1, true);
    swing(g, at(g, 'p1', 'characters', U), g.leader('p2'));
    expect(g.zone('p2', 'hand')).toHaveLength(2);
  });
});
