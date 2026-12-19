/**
 * OP06-014 Ratchet (Red Character, cost 1, 0 power, Counter +1000, {FILM}/{Mecha Island}).
 * "[On Your Opponent's Attack] You may trash any number of [FILM] type cards from your hand. Your
 * Leader or 1 of your Characters gains +1000 power during this battle for every card trashed."
 * QA-OP06: you cannot trash 2 cards and give 2 Characters +1000 each (one recipient only).
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  attack,
  chars,
  decision,
  endBattle,
  FILM,
  hand,
  kind,
  NF,
  pos,
  pw,
  run,
  trash,
} from './helpers-op06-ind-g1.ts';

const RATCHET = 'OP06-014';

/** p2's Leader attacks p1's Leader; p1 owns Ratchet and `hand`. */
function attacked(handCards: string[], p1chars: string[] = [RATCHET]) {
  const g = pos({ hand: handCards, characters: p1chars }, {}, 'p2');
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}

describe('OP06-014 Ratchet', () => {
  it('trashing 2 FILM cards gives my Leader +2000 power for the battle', () => {
    const g = attacked([FILM.p3000, FILM.p5000, NF.p3000]);
    const leader = g.leader('p1');
    run(g, { who: 'p1', prefer: [FILM.p3000, FILM.p5000, leader], max: 8 });
    expect(trash(g).sort()).toEqual([FILM.p3000, FILM.p5000].sort());
    expect(hand(g)).toEqual([NF.p3000]);
    expect(kind(g)).toBe('block');
    expect(pw(g, leader)).toBe(7000);
  });

  it('1 card trashed gives +1000', () => {
    const g = attacked([FILM.p3000, FILM.p5000]);
    const leader = g.leader('p1');
    run(g, { who: 'p1', prefer: [FILM.p5000, leader], max: 8 });
    expect(trash(g)).toEqual([FILM.p5000]);
    expect(pw(g, leader)).toBe(6000);
  });

  it('"any number": trashing 0 cards gives no power', () => {
    const g = attacked([FILM.p3000, FILM.p5000]);
    run(g, { who: 'p1', say: 'yes', prefer: [g.leader('p1')], max: 8 });
    expect(pw(g, g.leader('p1'))).toBe(5000);
    expect(hand(g).sort()).toEqual([FILM.p3000, FILM.p5000].sort());
  });

  it('it is optional: declining the whole effect trashes nothing', () => {
    const g = attacked([FILM.p3000, FILM.p5000]);
    run(g, { who: 'p1', say: 'no', max: 8 });
    expect(trash(g)).toEqual([]);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('only FILM cards can be trashed, non-FILM cards in hand are never trashed', () => {
    const g = attacked([FILM.p3000, NF.p3000, NF.p4000]);
    run(g, { who: 'p1', prefer: [FILM.p3000, g.leader('p1')], max: 8 });
    expect(trash(g)).toEqual([FILM.p3000]);
    expect(hand(g).sort()).toEqual([NF.p3000, NF.p4000].sort());
  });

  it('the +1000 per card can go to a Character instead of the Leader', () => {
    const g = attacked([FILM.p3000, FILM.p5000], [RATCHET, NF.p4000]);
    const target = at(g, 'p1', 'characters', NF.p4000);
    run(g, { who: 'p1', prefer: [FILM.p3000, FILM.p5000, target], max: 8 });
    expect(pw(g, target)).toBe(6000);
    expect(pw(g, g.leader('p1'))).toBe(5000);
  });

  it('QA-OP06: one recipient only: 2 cards trashed give +2000 to one card, not +1000 to two', () => {
    const g = attacked([FILM.p3000, FILM.p5000], [RATCHET, NF.p4000, NF.p5000]);
    const a = at(g, 'p1', 'characters', NF.p4000);
    const b = at(g, 'p1', 'characters', NF.p5000);
    run(g, { who: 'p1', prefer: [FILM.p3000, FILM.p5000, a, b], max: 12 });
    expect(pw(g, a)).toBe(6000);
    expect(pw(g, b)).toBe(5000);
  });

  it('the boost lasts for the battle only', () => {
    const g = attacked([FILM.p3000, FILM.p5000]);
    const leader = g.leader('p1');
    run(g, { who: 'p1', prefer: [FILM.p3000, FILM.p5000, leader], max: 8 });
    expect(pw(g, leader)).toBe(7000);
    endBattle(g);
    expect(pw(g, leader)).toBe(5000);
  });

  it('the boosted Leader survives an attacker that would otherwise hit it (7000 vs 6000 leaves Life alone)', () => {
    const g = pos(
      { hand: [FILM.p3000, FILM.p5000], characters: [RATCHET] },
      { characters: [NF.p6000] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', NF.p6000), g.leader('p1'));
    run(g, { who: 'p1', prefer: [FILM.p3000, FILM.p5000, g.leader('p1')], max: 8 });
    endBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(chars(g)).toEqual([RATCHET]);
    void decision;
  });

  it('it does not ask when I attack: only on the opponent\'s attack', () => {
    const g = pos({ hand: [FILM.p3000], characters: [RATCHET] });
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(decision(g)?.player).toBe('p2');
  });
});
