/**
 * OP02-095 Onigumo (Black Character, cost 5, 6000, Counter +1000, type Navy).
 *
 * Card text: "If there is a Character with a cost of 0, this Character gains [Banish]. (When this card
 * deals damage, the target card is trashed without activating its Trigger.)"
 *
 * Rules: a continuous condition checked on either player's Characters (permanent effect). No Character has a
 * printed cost of 0, so the tests make one with OP02-096 Kuzan ("[When Attacking] Give up to 1 of
 * your opponent's Characters −4 cost during this turn"). A cost that would go below 0 is treated as 0
 * (CR 1-3-6-2). [Banish] trashes the Life card without activating its [Trigger] (CR 10-1-2).
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence, passBlock } from '../helpers.ts';
import { C, choose, endTurnOf, kind, mine, OP, sorted } from './helpers-op02-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const ME = OP.onigumo;
const hasBanish = (g: TestGame, card: string = ME) =>
  g.card(g.find('p1', 'characters', card)).keywords.includes('Banish');

/** p1 has Kuzan and Onigumo; p2 has the listed Characters. Kuzan attacks the Leader and gives `target` −4 cost. */
function withKuzan(p2Chars: (string | { card: string; rested: boolean })[], target: string) {
  const g = mine({ characters: [OP.kuzan, ME] }, { characters: p2Chars });
  attack(g, g.find('p1', 'characters', OP.kuzan), g.leader('p2'));
  choose(g, [g.find('p2', 'characters', target)]);
  return g;
}

describe('OP02-095 Onigumo: gains [Banish] if there is a Character with a cost of 0', () => {
  it('with no cost-0 Character it has no [Banish]', () => {
    const g = mine({ characters: [ME] }, { characters: [C.c1, C.c4] });
    expect(hasBanish(g)).toBe(false);
  });

  it('a Character reduced to cost 0 (cost 4 −4) gives it [Banish]', () => {
    const g = withKuzan([C.c4], C.c4);
    expect(g.card(g.find('p2', 'characters', C.c4)).cost).toBe(0);
    expect(hasBanish(g)).toBe(true);
  });

  it('a Character reduced only to cost 1 (cost 5 −4) is not enough (the boundary)', () => {
    const g = withKuzan([C.c5], C.c5);
    expect(g.card(g.find('p2', 'characters', C.c5)).cost).toBe(1);
    expect(hasBanish(g)).toBe(false);
  });

  it('a cost that would go below 0 (cost 3 −4) is treated as 0: [Banish] is gained', () => {
    const g = withKuzan([C.c3], C.c3);
    expect(hasBanish(g)).toBe(true);
  });

  it('only Onigumo gains [Banish]; Kuzan does not', () => {
    const g = withKuzan([C.c4], C.c4);
    expect(hasBanish(g, OP.kuzan)).toBe(false);
  });

  it('the cost reduction lasts this turn only: no [Banish] on the opponent’s turn', () => {
    const g = withKuzan([C.c4], C.c4);
    noDefence(g);
    endTurnOf(g, 'p1');
    expect(hasBanish(g)).toBe(false);
  });

  it('the [Banish] ends when the cost-0 Character leaves: Onigumo K.O.s it and loses [Banish]', () => {
    const g = withKuzan([{ card: C.c4, rested: true }, C.c1], C.c4);
    noDefence(g);
    expect(hasBanish(g)).toBe(true);
    attack(g, g.find('p1', 'characters', ME), g.find('p2', 'characters', C.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(sorted(g, 'p2', 'characters')).toEqual([C.c1]);
    expect(hasBanish(g)).toBe(false);
  });
});

describe('OP02-095 Onigumo: [Banish] in play', () => {
  const life = [OP.shiki, C.fill, C.fill, C.fill];

  function hitLeader(g: TestGame) {
    attack(g, g.find('p1', 'characters', ME), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
  }

  it('baseline: without a cost-0 Character the hit Life card offers its [Trigger]', () => {
    const g = mine({ characters: [ME] }, { life });
    hitLeader(g);
    expect(kind(g)).toBe('trigger');
  });

  it('with [Banish] the hit Life card (a [Trigger] card) is trashed, not added to the hand, and no [Trigger] is offered', () => {
    const g = mine(
      { characters: [OP.kuzan, ME] },
      { characters: [{ card: C.c1, rested: true }, C.c4], life },
    );
    // Kuzan K.O.s the rested Komachiyo and gives Hajrudin −4 cost (4 becomes 0).
    attack(g, g.find('p1', 'characters', OP.kuzan), g.find('p2', 'characters', C.c1));
    choose(g, [g.find('p2', 'characters', C.c4)]);
    noDefence(g);
    expect(hasBanish(g)).toBe(true);
    hitLeader(g);
    expect(kind(g)).toBe('main');
    expect(g.life('p2')).toBe(3);
    expect(sorted(g, 'p2', 'trash')).toEqual([C.c1, OP.shiki].sort());
    expect(sorted(g, 'p2', 'hand')).toEqual([]);
  });

  it('with [Banish] each Life card it hits is trashed: a plain Life card is trashed too, not added to the hand', () => {
    const g = mine(
      { characters: [OP.kuzan, ME] },
      {
        characters: [{ card: C.c1, rested: true }, C.c4],
        life: [C.fill, OP.shiki, OP.shiki, C.fill],
      },
    );
    attack(g, g.find('p1', 'characters', OP.kuzan), g.find('p2', 'characters', C.c1));
    choose(g, [g.find('p2', 'characters', C.c4)]);
    noDefence(g);
    hitLeader(g);
    expect(g.life('p2')).toBe(3);
    expect(sorted(g, 'p2', 'trash')).toEqual([C.c1, C.fill].sort());
  });
});
