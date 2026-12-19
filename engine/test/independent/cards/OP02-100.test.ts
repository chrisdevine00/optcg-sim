/**
 * OP02-100 Jango (Navy Character, cost 2, 3000, Counter +1000, <Slash>).
 * "If you have [Fullbody], this Character cannot be K.O.'d in battle."
 * Scenery: OP02-111 Fullbody (the named card); OP18-115 Ten Finger Pistol (Event, [Main] K.O. up to 1
 * Character with a cost of 5 or less), used to K.O. by an effect.
 */
import { describe, expect, it } from 'vitest';
import {
  attack,
  C,
  chars,
  hand,
  mine,
  noDefence,
  passBlock,
  passCounter,
  playAndChoose,
  SC,
  theirs,
  useCounter,
  V,
} from './helpers-op02-ind-g5.ts';

const J = C.jango;
const F = C.fullbody;

/** p2 attacks p1's rested Jango with a 7000 Character; `more` are further p1 Characters. */
function attacked(more: (string | { card: string; rested?: boolean })[], p2: object = {}) {
  const g = theirs(
    { characters: [{ card: J, rested: true }, ...more] },
    { characters: [V.c5], ...p2 },
  );
  attack(g, g.find('p2', 'characters', V.c5), g.find('p1', 'characters', J));
  noDefence(g);
  return g;
}

describe('OP02-100 Jango: with [Fullbody], cannot be K.O.d in battle', () => {
  it('with [Fullbody] on your field, a 7000 attacker does not K.O. Jango (3000)', () => {
    const g = attacked([F]);
    expect(chars(g)).toContain(J);
  });

  it('without [Fullbody], the same attack K.O.s Jango', () => {
    const g = attacked([]);
    expect(chars(g)).not.toContain(J);
  });

  it('[Fullbody] in the hand is not "having" it: Jango is K.O.d', () => {
    const g = theirs(
      { characters: [{ card: J, rested: true }], hand: [F] },
      { characters: [V.c5] },
    );
    attack(g, g.find('p2', 'characters', V.c5), g.find('p1', 'characters', J));
    noDefence(g);
    expect(chars(g)).not.toContain(J);
  });

  it('the opponent having [Fullbody] does not protect Jango', () => {
    const g = attacked([], { characters: [V.c5, F] });
    expect(chars(g)).not.toContain(J);
  });

  it('a rested [Fullbody] still counts as having it', () => {
    const g = attacked([{ card: F, rested: true }]);
    expect(chars(g)).toContain(J);
  });

  it('Jango attacking a rested 7000 Character: Jango is not K.O.d (it cannot be on defence only)', () => {
    const g = mine({ characters: [J, F] }, { characters: [{ card: V.c5, rested: true }] });
    attack(g, g.find('p1', 'characters', J), g.find('p2', 'characters', V.c5));
    noDefence(g);
    expect(chars(g)).toContain(J);
  });

  it('it only stops K.O. in battle: an effect K.O. (OP18-115) still K.O.s Jango', () => {
    const g = mine({ hand: [SC.pistol] }, { characters: [J, F] });
    playAndChoose(g, g.find('p1', 'hand', SC.pistol), [g.find('p2', 'characters', J)]);
    expect(chars(g, 'p2')).toEqual([F]);
    expect(hand(g)).toEqual([]);
  });

  it('the protection is not permanent: once [Fullbody] has been K.O.d by an effect, Jango can be K.O.d in battle', () => {
    const g = mine(
      { hand: [SC.pistol], characters: [V.c5] },
      { characters: [{ card: J, rested: true }, F] },
    );
    playAndChoose(g, g.find('p1', 'hand', SC.pistol), [g.find('p2', 'characters', F)]);
    expect(chars(g, 'p2')).toEqual([J]);
    attack(g, g.find('p1', 'characters', V.c5), g.find('p2', 'characters', J));
    noDefence(g);
    expect(chars(g, 'p2')).toEqual([]);
  });

  it('printed Counter +1000: discarding Jango from hand stops a 5000 Leader attack on a 5000 Leader', () => {
    const g = theirs({ hand: [J] });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    useCounter(g, g.find('p1', 'hand', J), g.leader('p1'));
    passCounter(g);
    expect(g.life('p1')).toBe(4);
  });
});
