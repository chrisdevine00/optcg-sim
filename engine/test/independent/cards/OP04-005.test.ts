/**
 * OP04-005 Kung Fu Jugon (Character, Red, cost 1, 1000, {Animal}/{Alabasta}).
 * "If you have a [Kung Fu Jugon] other than this Character, this Character gains [Blocker]."
 * Rules: "you have" means on my field (CR 2-1-2); [Blocker] lets it rest to become the new target
 * of an attack (CR 10-1-4). A rested Character cannot block.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  attack,
  blockers,
  decision,
  kind,
  rested,
  SC,
  side,
  theirTurn,
} from './helpers-op04-ind-g1.ts';

const JUGON = 'OP04-005';

/** p2's turn: p2's Sunny-Kun attacks p1's Leader; stops at p1's Block Step. */
function blockStep(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.luffy, SC.mohji, { ...p1 }),
    side(SC.luffy, SC.mohji, { characters: [SC.c1], ...p2 }),
  );
  attack(g, g.find('p2', 'characters', SC.c1), g.leader('p1'));
  return g;
}

describe('OP04-005 Kung Fu Jugon: with another [Kung Fu Jugon] this Character gains [Blocker]', () => {
  it('a lone Jugon has no [Blocker]: there is no block decision', () => {
    const g = blockStep({ characters: [JUGON] });
    expect(blockers(g)).toEqual([]);
    expect(g.card(g.find('p1', 'characters', JUGON)).keywords).not.toContain('Blocker');
  });

  it('two Jugon: both gain [Blocker] and both may be chosen to block', () => {
    const g = blockStep({ characters: [JUGON, JUGON] });
    expect(kind(g)).toBe('block');
    const a = g.find('p1', 'characters', JUGON, 0);
    const b = g.find('p1', 'characters', JUGON, 1);
    expect(blockers(g).sort()).toEqual([a, b].sort());
  });

  it('blocking with a Jugon redirects the attack: it is rested and the Leader keeps its Life', () => {
    const g = blockStep({ characters: [JUGON, JUGON], life: [SC.c1, SC.c1, SC.c1] });
    const a = g.find('p1', 'characters', JUGON, 0);
    act(g, { type: 'block', blocker: a });
    expect(g.card(a).rested).toBe(true);
    for (let i = 0; i < 6 && decision(g)?.kind !== 'main'; i++) {
      const k = decision(g)?.kind;
      if (k === 'counter') act(g, { type: 'endCounter' });
      else if (k === 'trigger') act(g, { type: 'trigger', activate: false });
      else break;
    }
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('only the Jugon on my field counts: a Jugon in my hand does not give [Blocker]', () => {
    const g = blockStep({ characters: [JUGON], hand: [JUGON] });
    expect(blockers(g)).toEqual([]);
  });

  it('a Jugon in my trash does not count either', () => {
    const g = blockStep({ characters: [JUGON], trash: [JUGON] });
    expect(blockers(g)).toEqual([]);
  });

  it('the opponent’s Jugon does not count', () => {
    const g = blockStep({ characters: [JUGON] }, { characters: [SC.c1, JUGON] });
    expect(blockers(g)).toEqual([]);
  });

  it('three Jugon: all three can block', () => {
    const g = blockStep({ characters: [JUGON, JUGON, JUGON] });
    expect(blockers(g)).toHaveLength(3);
  });

  it('a rested Jugon cannot block, but the other still can and the rested one still enables it', () => {
    const g = blockStep({ characters: [rested(JUGON), JUGON] });
    expect(blockers(g)).toEqual([g.find('p1', 'characters', JUGON, 1)]);
  });

  it('a different Character with a similar name does not enable it', () => {
    const g = blockStep({ characters: [JUGON, SC.alaC2] });
    expect(blockers(g)).toEqual([]);
  });
});
