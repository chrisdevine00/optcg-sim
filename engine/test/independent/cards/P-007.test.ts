/**
 * P-007 Monkey.D.Luffy (Red Character, cost 4, 5000, Counter +1000, <Strike>).
 * "[DON!! x1] This Character cannot be K.O.'d in battle by <Strike> attribute Leaders or Characters."
 * Official Q&A: it can still be K.O.'d in battle by Characters without the <Strike> attribute.
 */
import { describe, expect, it } from 'vitest';
import { attack, chars, finish, LD, lightning, theirs, V } from './helpers-st0109-ind-g6.ts';

const L = 'P-007';
/** ST03-001 Crocodile: Blue Leader, <Special>, only an [Activate: Main]. */
const CROC = 'ST03-001';

/** p2 attacks p1's rested Luffy (holding `don` DON!!). `attacker` is a Character id, or 'leader'. */
function defend(attacker: string, don = 1, p2leader: string = LD.luffy) {
  const g = theirs(
    { leader: CROC, characters: [{ card: L, rested: true, don }], life: [V.c1, V.c2] },
    { leader: p2leader, characters: attacker === 'leader' ? [] : [attacker] },
  );
  const a = attacker === 'leader' ? g.leader('p2') : g.find('p2', 'characters', attacker);
  attack(g, a, g.find('p1', 'characters', L));
  finish(g);
  return g;
}

describe('P-007 Monkey.D.Luffy', () => {
  it('a <Strike> Character (6000) cannot K.O. it in battle', () => {
    expect(chars(defend(V.c4), 'p1')).toEqual([L]);
  });

  it('a <Strike> Leader (ST01-001, 5000) cannot K.O. it in battle either', () => {
    expect(chars(defend('leader'), 'p1')).toEqual([L]);
  });

  it('Q&A: a <Special> Character (5000) can K.O. it', () => {
    expect(chars(defend(V.c3), 'p1')).toEqual([]);
  });

  it('Q&A: a <Wisdom> Character (8000) can K.O. it', () => {
    expect(chars(defend(V.c6), 'p1')).toEqual([]);
  });

  it('a <Special> Leader (ST03-001) can K.O. it', () => {
    expect(chars(defend('leader', 1, CROC), 'p1')).toEqual([]);
  });

  it('with no DON!! the protection is off: the <Strike> Character K.O.s it', () => {
    expect(chars(defend(V.c4, 0), 'p1')).toEqual([]);
  });

  it('with 2 DON!! (x1 is a minimum) it is protected', () => {
    expect(chars(defend(V.c4, 2), 'p1')).toEqual([L]);
  });

  it('the protection is for battle only: an effect K.O. still works', () => {
    const g = theirs(
      { leader: CROC, characters: [{ card: L, don: 1 }] },
      { leader: LD.akp, hand: ['OP09-077'] },
    );
    lightning(g, g.find('p1', 'characters', L));
    expect(chars(g, 'p1')).toEqual([]);
  });
});
