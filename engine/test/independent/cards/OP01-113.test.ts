/**
 * OP01-113 Holedem (Purple Character, cost 3, 4000, Counter +1000, {Animal Kingdom Pirates}/{SMILE}).
 * "[On K.O.] Add up to 1 DON!! card from your DON!! deck and rest it."
 * Q&A: the DON!! is added only if Holedem is K.O.'d; "up to 1" can be declined (0).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  chars,
  choices,
  donOf,
  finishBattle,
  kind,
  SC,
  takeMost,
  theirs,
  theyAttack,
} from './helpers-op01-ind-g5.ts';
import { lightning } from './op18/kit-c.ts';

const U = 'OP01-113';

function koInBattle(p1: Parameters<typeof theirs>[0] = {}) {
  const g = theirs(
    { characters: [{ card: U, rested: true }], costArea: { active: 3, rested: 0 }, ...p1 },
    { characters: [SC.thatch] },
  );
  theyAttack(g, SC.thatch, g.find('p1', 'characters', U));
  act(g, { type: 'block', blocker: null });
  if (kind(g) === 'counter') act(g, { type: 'endCounter' });
  return g;
}

describe('OP01-113 Holedem', () => {
  it('K.O.’d in battle: adds 1 DON!! from the DON!! deck, rested', () => {
    const g = theirs(
      { characters: [{ card: U, rested: true }], costArea: { active: 3, rested: 0 } },
      { characters: [SC.thatch] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, SC.thatch, g.find('p1', 'characters', U));
    act(g, { type: 'block', blocker: null });
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    takeMost(g);
    expect(chars(g, 'p1')).toEqual([]);
    const after = donOf(g, 'p1');
    expect(after.deck).toBe(before.deck - 1);
    expect(after.rested).toBe(before.rested + 1);
    expect(after.active).toBe(before.active);
  });

  it('adds at most 1 DON!!', () => {
    const g = koInBattle();
    const before = donOf(g, 'p1').deck;
    takeMost(g);
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('"up to 1": the player may add none', () => {
    const g = koInBattle();
    const before = donOf(g, 'p1');
    if (kind(g) === 'choose') {
      const none = g.legal().find((a) => a.type === 'done');
      const zero = g
        .legal()
        .find(
          (a) =>
            a.type === 'pick' &&
            typeof a.choice === 'object' &&
            'option' in a.choice &&
            /^0$|none|zero/i.test(a.choice.option),
        );
      g.act((none ?? zero)!);
    } else {
      expect(kind(g)).toBe('optional');
      act(g, { type: 'optional', accept: false });
    }
    expect(donOf(g, 'p1').deck).toBe(before.deck);
  });

  it('with an empty DON!! deck nothing is added and play continues', () => {
    const g = koInBattle({ costArea: { active: 10, rested: 0 }, donDeck: 0 });
    takeMost(g);
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(choices(g)).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('also fires when K.O.’d by an opponent’s effect', () => {
    const g = theirs(
      { characters: [U], costArea: { active: 3, rested: 0 } },
      {
        leader: 'ST04-001',
        hand: ['OP09-077'],
        costArea: { active: 10, rested: 0 },
        characters: [SC.sunny],
      },
    );
    const before = donOf(g, 'p1').deck;
    lightning(g, g.find('p1', 'characters', U));
    takeMost(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(before - 1);
  });

  it('does not fire when Holedem is not K.O.’d (it wins the battle)', () => {
    const g = theirs(
      { characters: [{ card: U, rested: true }], costArea: { active: 3, rested: 0 } },
      { characters: ['OP01-006'] },
    );
    const before = donOf(g, 'p1');
    theyAttack(g, 'OP01-006', g.find('p1', 'characters', U));
    finishBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(donOf(g, 'p1')).toMatchObject({ deck: before.deck, rested: before.rested });
  });
});
