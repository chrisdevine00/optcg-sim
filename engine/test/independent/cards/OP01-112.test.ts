/**
 * OP01-112 Page One (Purple Character, cost 4, 5000, Counter +1000, {Animal Kingdom Pirates}).
 * "[Activate: Main] [Once Per Turn] DON!! -1 (You may return the specified number of DON!! cards
 * from your field to your DON!! deck.): This Character can also attack your opponent's active
 * Characters during this turn."
 * Normally a Character can attack only the Leader and rested Characters.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  attackTargets,
  canActivate,
  chars,
  donOf,
  endTurn,
  fieldDon,
  kind,
  mine,
  offered,
  SC,
  trash,
} from './helpers-op01-ind-g5.ts';

const U = 'OP01-112';

function game(p1: Parameters<typeof mine>[0] = {}, p2: Parameters<typeof mine>[1] = {}) {
  return mine(
    { characters: [U], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [SC.marco, { card: SC.sai, rested: true }], ...p2 },
  );
}

describe('OP01-112 Page One', () => {
  it('before activating she can attack only the Leader and the rested Character', () => {
    const g = game();
    const t = attackTargets(g, g.find('p1', 'characters', U));
    expect(t).toContain(g.leader('p2'));
    expect(t).toContain(g.find('p2', 'characters', SC.sai));
    expect(t).not.toContain(g.find('p2', 'characters', SC.marco));
  });

  it('after activating she can also attack the active Character', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', U));
    const t = attackTargets(g, g.find('p1', 'characters', U));
    expect(t).toContain(g.find('p2', 'characters', SC.marco));
    expect(t).toContain(g.leader('p2'));
    expect(t).toContain(g.find('p2', 'characters', SC.sai));
  });

  it('the cost returns 1 DON!! from the field to the DON!! deck', () => {
    const g = game();
    const before = fieldDon(g);
    const deck = donOf(g, 'p1').deck;
    activate(g, g.find('p1', 'characters', U));
    expect(fieldDon(g)).toBe(before - 1);
    expect(donOf(g, 'p1').deck).toBe(deck + 1);
  });

  it('the attack on the active Character really happens: 5000 vs 5000 K.O.s it', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', U));
    const marco = g.find('p2', 'characters', SC.marco);
    act(g, { type: 'attack', attacker: g.find('p1', 'characters', U), target: marco });
    act(g, { type: 'block', blocker: null });
    while (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(trash(g, 'p2')).toContain(SC.marco);
    expect(chars(g, 'p2')).toEqual([SC.sai]);
  });

  it('[Once Per Turn]: the ability is not offered a second time', () => {
    const g = game({ costArea: { active: 5, rested: 0 } });
    activate(g, g.find('p1', 'characters', U));
    expect(canActivate(g, g.find('p1', 'characters', U))).toBe(false);
  });

  it('with no DON!! on the field the ability cannot be activated', () => {
    const g = game({ costArea: { active: 0, rested: 0 } });
    const q = g.find('p1', 'characters', U);
    if (canActivate(g, q)) {
      act(g, {
        type: 'activate',
        card: q,
        ability: g.legal().find((a) => a.type === 'activate')!.ability,
      });
      if (offered(g, 'p1')) act(g, { type: 'optional', accept: false });
    }
    expect(attackTargets(g, q)).not.toContain(g.find('p2', 'characters', SC.marco));
  });

  it('the permission lasts this turn only', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', U));
    endTurn(g);
    endTurn(g);
    const t = attackTargets(g, g.find('p1', 'characters', U));
    expect(t).not.toContain(g.find('p2', 'characters', SC.marco));
  });

  it('Q&A: the ability can be activated the turn she is played, but she still cannot attack', () => {
    const g = mine({ hand: [U], costArea: { active: 6, rested: 0 } }, { characters: [SC.marco] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', U) });
    while (
      g.decider === 'p1' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    ) {
      g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    const q = g.find('p1', 'characters', U);
    if (canActivate(g, q)) activate(g, q);
    expect(attackTargets(g, q)).toEqual([]);
  });

  it('it does not stop her attacking the opponent’s Leader', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', U));
    expect(attackTargets(g, g.find('p1', 'characters', U))).toContain(g.leader('p2'));
  });
});
