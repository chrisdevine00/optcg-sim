/**
 * OP03-047 Zeff (Blue Character, cost 5, 6000, {East Blue}, Counter 1000. "[DON!! x1] When this Character's attack deals damage to your opponent's Life, you may trash 7 cards from the top of your deck. [On Play] Return up to 1 Character with a cost of 3 or less to the owner's hand, and you may trash 2 cards from the top of your deck.")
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
  choose,
  chooseNone,
  handIds,
  offered,
  playFromHand,
  pos,
} from './helpers-op03-ind-g6.ts';

const X = 'OP03-047';

const game = (o: Parameters<typeof hitGame>[2] = {}) => hitGame(X, false, o);

/** p1 plays Zeff from hand (10 active DON!!); p2 has `p2c` Characters, p1 has `p1c` already. */
function onPlay(p2: { characters: string[] }, p1c: string[] = [], deck = deckOfN(12)) {
  const g = pos(
    { hand: [X], characters: p1c, deck, costArea: { active: 10, rested: 0 } },
    { characters: p2.characters, deck: deckOfN(10) },
  );
  playFromHand(g, X);
  return g;
}
const offeredIds = (g: ReturnType<typeof game>) => offered(g);
const me = (g: ReturnType<typeof game>) => g.find('p1', 'characters', X);

describe('OP03-047 Zeff: [DON!! x1] when its attack deals damage to Life, may trash 7 from the deck top', () => {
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
    // The attacker has 6000 + 1000 (DON!!); the Leader has 5000 and three Counters of +1000.
    const g = game({ p2hand: ['OP02-060', 'OP02-060', 'OP02-060'] });
    act(g, { type: 'attack', attacker: me(g), target: g.leader('p2') });
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).toBe('counter');
    for (let i = 0; i < 3; i++) {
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

  it('[On Play]: returns an opponent Character of cost 3 to its owner’s hand, then may trash 2 (yes)', () => {
    const g = onPlay({ characters: [SCN.c3, SCN.c4] });
    expect(offeredIds(g)).toContain(SCN.c3);
    choose(g, [g.find('p2', 'characters', SCN.c3)]);
    expect(handIds(g, 'p2')).toContain(SCN.c3);
    expect(charIds(g, 'p2')).toEqual([SCN.c4]);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toHaveLength(2);
    expect(deckIds(g)).toHaveLength(10);
  });

  it('[On Play]: a Character with a cost of 4 is not a candidate, nor is Zeff (cost 5)', () => {
    const g = onPlay({ characters: [SCN.c3, SCN.c4] });
    const names = offeredIds(g);
    expect(names).toEqual([SCN.c3]);
    chooseNone(g);
  });

  it('[On Play]: "Character" is not limited to the opponent’s, so my own cost-2 Character may be returned', () => {
    const g = onPlay({ characters: [SCN.c4] }, [SCN.c2]);
    expect(offeredIds(g)).toEqual([SCN.c2]);
    choose(g, [g.find('p1', 'characters', SCN.c2)]);
    expect(handIds(g, 'p1')).toContain(SCN.c2);
    expect(charIds(g, 'p1')).toEqual([X]);
  });

  it('Q&A: returns a Character and chooses not to trash 2: it is allowed, nothing is trashed', () => {
    const g = onPlay({ characters: [SCN.c3] });
    choose(g, [g.find('p2', 'characters', SCN.c3)]);
    answerOptional(g, false);
    expect(handIds(g, 'p2')).toContain(SCN.c3);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('[On Play]: "up to 1" may be nothing, and the "you may trash 2" is still available', () => {
    const g = onPlay({ characters: [SCN.c3] });
    chooseNone(g);
    expect(charIds(g, 'p2')).toEqual([SCN.c3]);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toHaveLength(2);
  });

  it('[On Play]: the 2 trashed are the top 2 of the deck', () => {
    const g = onPlay({ characters: [] }, [], [SCN.c5, SCN.c4, ...deckOfN(10)]);
    if (kind(g) === 'choose') chooseNone(g);
    answerOptional(g, true);
    expect(trashIds(g).sort()).toEqual([SCN.c4, SCN.c5].sort());
    expect(deckIds(g)).toEqual(deckOfN(10));
  });
});
