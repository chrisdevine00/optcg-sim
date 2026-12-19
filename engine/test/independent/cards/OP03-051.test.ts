/**
 * OP03-051 Bell-mere (Blue Character, cost 4, 5000, {Former Navy}/{East Blue}, Counter 1000. "[DON!! x1] When this Character's attack deals damage to your opponent's Life, you may trash 7 cards from the top of your deck. [On K.O.] You may trash 3 cards from the top of your deck.")
 * Q&A: the Life is checked first, then this effect, then the [Trigger] of the Life card (if any).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  answerOptional,
  answerTrigger,
  charIds,
  deckIds,
  deckOfN,
  defendNothing,
  finish,
  hitGame,
  hitLeader,
  kind,
  SCN,
  trashIds,
  pos,
  times,
} from './helpers-op03-ind-g6.ts';

const X = 'OP03-051';

const game = (o: Parameters<typeof hitGame>[2] = {}) => hitGame(X, false, o);

/** p2 (active) attacks Bell-mere (rested, p1) with a 7000-power Character: she is K.O.'d unless countered. */
function koGame(deck = deckOfN(12)) {
  return pos(
    { characters: [{ card: X, rested: true }], deck },
    { characters: [SCN.c5], life: times(3, SCN.c1), deck: deckOfN(10) },
    'p2',
  );
}
function koIt(g: ReturnType<typeof koGame>): void {
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', SCN.c5),
    target: g.find('p1', 'characters', X),
  });
  defendNothing(g);
}
const me = (g: ReturnType<typeof game>) => g.find('p1', 'characters', X);

describe('OP03-051 Bell-mere: [DON!! x1] when its attack deals damage to Life, may trash 7 from the deck top', () => {
  it('with 1 DON!! given, a hit on the Leader offers the effect; yes trashes exactly 7 cards', () => {
    const g = game();
    hitLeader(g, me(g));
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toHaveLength(7);
    expect(deckIds(g)).toHaveLength(5);
    finish(g);
    expect(g.life('p2')).toBe(2);
  });

  it('"you may": declining trashes nothing and the damage still stands', () => {
    const g = game();
    hitLeader(g, me(g));
    answerOptional(g, false);
    finish(g);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
    expect(g.life('p2')).toBe(2);
  });

  it('the 7 trashed are the top 7 of the deck', () => {
    const deck = [SCN.c1, SCN.c2, SCN.c3, SCN.c4, SCN.c5, SCN.c1, SCN.c2, ...deckOfN(5)];
    const g = game({ deck });
    hitLeader(g, me(g));
    answerOptional(g, true);
    expect(trashIds(g).sort()).toEqual(
      [SCN.c1, SCN.c2, SCN.c3, SCN.c4, SCN.c5, SCN.c1, SCN.c2].sort(),
    );
    expect(deckIds(g)).toEqual(deckOfN(5));
  });

  it('without a DON!! given there is no effect: the hit lands and nothing is offered', () => {
    const g = game({ don: 0 });
    hitLeader(g, me(g));
    finish(g);
    expect(g.life('p2')).toBe(2);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('a blocked attack deals no damage to Life, so the effect does not fire', () => {
    const g = game({ p2chars: [SCN.blocker] });
    act(g, { type: 'attack', attacker: me(g), target: g.leader('p2') });
    expect(kind(g)).toBe('block');
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SCN.blocker) });
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('an attack stopped by a Counter deals no damage, so the effect does not fire', () => {
    // The attacker has 5000 + 1000 (DON!!); the Leader has 5000 and two Counters of +1000.
    const g = game({ p2hand: ['OP02-060', 'OP02-060', 'OP02-060'] });
    act(g, { type: 'attack', attacker: me(g), target: g.leader('p2') });
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    for (let i = 0; i < 2; i++) {
      act(g, {
        type: 'counter',
        card: g.find('p2', 'hand', 'OP02-060', 0),
        target: g.leader('p2'),
      });
    }
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
  });

  it('an attack on a Character deals no damage to Life, so the effect does not fire', () => {
    const g = game({ p2chars: [{ card: SCN.c1, rested: true }] });
    act(g, { type: 'attack', attacker: me(g), target: g.find('p2', 'characters', SCN.c1) });
    defendNothing(g);
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('Q&A: the effect resolves before the [Trigger] of the Life card; both then happen', () => {
    const g = game({ life: [SCN.speed, SCN.c1, SCN.c1] });
    hitLeader(g, me(g));
    expect(kind(g)).toBe('optional'); // this effect first, not the defender's [Trigger]
    answerOptional(g, true);
    expect(trashIds(g)).toHaveLength(7);
    expect(kind(g)).toBe('trigger');
    answerTrigger(g, true);
    finish(g);
    expect(charIds(g, 'p2')).toContain(SCN.speed);
  });

  it('a deck of fewer than 7: the effect trashes what is there (the deck is emptied)', () => {
    const g = game({ deck: deckOfN(5) });
    hitLeader(g, me(g));
    answerOptional(g, true);
    expect(trashIds(g)).toHaveLength(5);
    expect(deckIds(g)).toHaveLength(0);
  });

  it('it is the attacker that matters: another Character’s hit does not trigger it', () => {
    const g = game({ p1chars: [SCN.c3] });
    hitLeader(g, g.find('p1', 'characters', SCN.c3));
    finish(g);
    expect(g.life('p2')).toBe(2);
    expect(trashIds(g)).toEqual([]);
  });

  it('[On K.O.]: when K.O.’d in battle, its controller may trash 3 from the deck top (yes)', () => {
    const g = koGame();
    koIt(g);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toContain(X);
    expect(trashIds(g)).toHaveLength(4); // Bell-mere herself plus 3 from the deck
    expect(deckIds(g)).toHaveLength(9);
  });

  it('[On K.O.] "you may": declining trashes only Bell-mere herself', () => {
    const g = koGame();
    koIt(g);
    answerOptional(g, false);
    finish(g);
    expect(trashIds(g)).toEqual([X]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('[On K.O.]: the 3 trashed are the top 3 of the deck', () => {
    const g = koGame([SCN.c5, SCN.c4, SCN.c3, ...deckOfN(9)]);
    koIt(g);
    answerOptional(g, true);
    expect(trashIds(g).sort()).toEqual([X, SCN.c3, SCN.c4, SCN.c5].sort());
    expect(deckIds(g)).toEqual(deckOfN(9));
  });

  it('[On K.O.] does not fire when the attack on her fails (she survives)', () => {
    const g = pos(
      { characters: [{ card: X, rested: true }], deck: deckOfN(12) },
      { characters: [SCN.c1], life: times(3, SCN.c1), deck: deckOfN(10) },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SCN.c1),
      target: g.find('p1', 'characters', X),
    });
    defendNothing(g);
    finish(g);
    expect(charIds(g, 'p1')).toEqual([X]);
    expect(trashIds(g)).toEqual([]);
  });
});
