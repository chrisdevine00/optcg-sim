/**
 * P-014 Koby (Red Character, cost 3, 3000, no Counter, <Strike>, {FILM}/{Navy}).
 * "[Blocker]" and "[Trigger] Play this card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  attack,
  blockers,
  chars,
  count,
  finish,
  hand,
  hasKeyword,
  kind,
  LD,
  passBlock,
  theirs,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const K = 'P-014';

function onField(p2: string = V.c2) {
  const g = theirs(
    { leader: LD.luffy, characters: [K], life: [V.c1, V.c2, V.c3] },
    { leader: LD.luffy, characters: [p2] },
  );
  attack(g, g.find('p2', 'characters', p2), g.leader('p1'));
  return g;
}

/** p2 hits p1's Leader; Koby is the top Life card. Stops at the [Trigger] decision. */
function hit() {
  const g = theirs(
    { leader: LD.luffy, life: [K, V.c1, V.c2], characters: [V.c3] },
    { leader: LD.luffy, characters: [V.c4] },
  );
  attack(g, g.find('p2', 'characters', V.c4), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('P-014 Koby', () => {
  it('has [Blocker] and may block an attack on my Leader', () => {
    const g = onField();
    expect(hasKeyword(g, g.find('p1', 'characters', K), 'Blocker')).toBe(true);
    expect(blockers(g)).toEqual([g.find('p1', 'characters', K)]);
  });

  it('blocking rests Koby and the Leader takes no damage (vs a 2000 attacker, OP01-077 Perona)', () => {
    const g = onField('OP01-077');
    act(g, { type: 'block', blocker: g.find('p1', 'characters', K) });
    finish(g);
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(g.card(g.find('p1', 'characters', K)).rested).toBe(true);
  });

  it('a rested Koby cannot block', () => {
    const g = theirs(
      { leader: LD.luffy, characters: [{ card: K, rested: true }] },
      { leader: LD.luffy, characters: [V.c2] },
    );
    attack(g, g.find('p2', 'characters', V.c2), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('a 3000 Koby blocking a 4000 attacker is K.O.d', () => {
    const g = onField(V.c2);
    act(g, { type: 'block', blocker: g.find('p1', 'characters', K) });
    finish(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([K]);
  });

  it('[Trigger] plays Koby onto my field instead of adding him to my hand', () => {
    const g = hit();
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(chars(g, 'p1')).toEqual([V.c3, K]);
    expect(hand(g, 'p1')).toEqual([]);
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('a Koby played by [Trigger] is active (untapped)', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: true });
    expect(g.card(g.find('p1', 'characters', K)).rested).toBe(false);
  });

  it('[Trigger] not activated: Koby goes to my hand', () => {
    const g = hit();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g, 'p1')).toEqual([K]);
    expect(chars(g, 'p1')).toEqual([V.c3]);
  });

  it('it is a 3000 power cost 3 Character with no Counter', () => {
    const g = onField();
    const c = g.card(g.find('p1', 'characters', K));
    expect(c.power).toBe(3000);
    expect(c.cost).toBe(3);
    expect(c.counter ?? null).toBeNull();
  });
});
