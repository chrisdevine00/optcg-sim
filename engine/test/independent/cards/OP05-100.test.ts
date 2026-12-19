/**
 * OP05-100 Enel (Character, Yellow, cost 7, 7000, Special, Sky Island).
 *
 * Card text: "[Rush] [Once Per Turn] If this Character would leave the field, you may trash 1 card from
 * the top of your Life cards instead. If there is a [Monkey.D.Luffy] Character, this effect is
 * negated."
 *
 * Q&A (QA-OP05):
 *  - if one of my own effects would make it leave the field, I can use the replacement (Yes);
 *  - "You may return 1 Character to your hand:" (Trafalgar Law) with Enel chosen and a Life card
 *    trashed instead: the Law effect that plays a Character cannot then be used (No);
 *  - with a [Monkey.D.Luffy] Character present, the [Rush] is not negated (No, it is not).
 * Law scenery: OP13-031 Trafalgar Law (same shape: return 1 Character: play a Character from hand).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, endTurn, passBlock, play } from '../helpers.ts';
import { myTurn, side, theirTurn, offered, canAttackAny, kind, choices, canFinish } from './kit.ts';
import { C, cardsIn, no, rested, sortedIn, yes } from './helpers-op05-ind-g5.ts';

const ENEL = 'OP05-100';
const LIFE = ['OP02-060', 'OP03-023', 'OP01-010', 'OP01-012']; // distinct ids, top first
const LAW = 'OP13-031';

/** p2's turn 4: p1's rested Enel is attacked by 9000 / 8000 attackers. */
function dg(m: Partial<PlayerSpec> = {}, o: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(C.luffyLeader, C.red, { characters: [rested(ENEL)], life: [...LIFE], ...m }),
    side(C.luffyLeader, C.blue, { characters: [C.c7, C.c6], ...o }),
  );
}
const strike = (g: ReturnType<typeof dg>, attackerCard: string = C.c7) => {
  attack(g, g.find('p2', 'characters', attackerCard), g.find('p1', 'characters', ENEL));
  passBlock(g);
  act(g, { type: 'endCounter' });
};

describe('OP05-100 Enel: [Rush]', () => {
  it('can attack the turn it is played', () => {
    const g = myTurn(
      side(C.luffyLeader, C.red, { hand: [ENEL], costArea: { active: 7, rested: 0 } }),
      side(C.luffyLeader, C.blue),
    );
    play(g, g.find('p1', 'hand', ENEL));
    expect(canAttackAny(g, g.find('p1', 'characters', ENEL))).toBe(true);
  });

  it('Q&A: the [Rush] is not negated while a [Monkey.D.Luffy] Character is on the field (own)', () => {
    const g = myTurn(
      side(C.luffyLeader, C.red, {
        hand: [ENEL],
        characters: [C.luffyChar],
        costArea: { active: 7, rested: 0 },
      }),
      side(C.luffyLeader, C.blue),
    );
    play(g, g.find('p1', 'hand', ENEL));
    expect(canAttackAny(g, g.find('p1', 'characters', ENEL))).toBe(true);
  });

  it('Q&A: nor with the opponent’s [Monkey.D.Luffy] on the field', () => {
    const g = myTurn(
      side(C.luffyLeader, C.red, { hand: [ENEL], costArea: { active: 7, rested: 0 } }),
      side(C.luffyLeader, C.blue, { characters: [C.luffyChar] }),
    );
    play(g, g.find('p1', 'hand', ENEL));
    expect(canAttackAny(g, g.find('p1', 'characters', ENEL))).toBe(true);
  });
});

describe('OP05-100 Enel: [Once Per Turn] instead of leaving the field, trash the top Life card', () => {
  it('K.O. in battle: accept, Enel stays and the TOP Life card is trashed', () => {
    const g = dg();
    strike(g);
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ENEL]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([LIFE[0]]);
    expect(cardsIn(g, 'p1', 'life')).toEqual(LIFE.slice(1));
  });

  it('"you may": declining lets Enel be K.O.’d and leaves Life alone', () => {
    const g = dg();
    strike(g);
    no(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ENEL]);
    expect(g.life('p1')).toBe(4);
  });

  it('the trashed Life card’s [Trigger] does not activate (Speed on top: not played)', () => {
    const g = dg({ life: ['OP01-104', ...LIFE.slice(1)] });
    strike(g);
    yes(g);
    expect(g.decider).toBe('p2');
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ENEL]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual(['OP01-104']);
  });

  it('[Once Per Turn]: a second K.O. attempt in the same turn is not replaced; Enel leaves', () => {
    const g = dg();
    strike(g, C.c7);
    yes(g);
    strike(g, C.c6);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(sortedIn(g, 'p1', 'trash')).toEqual([LIFE[0], ENEL].sort());
    expect(g.life('p1')).toBe(3);
  });

  it('with no Life cards the replacement cannot be paid: Enel is K.O.’d', () => {
    const g = dg({ life: [] });
    strike(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ENEL]);
  });

  it('with 1 Life card it can be paid, leaving 0 Life', () => {
    const g = dg({ life: [LIFE[0]!] });
    strike(g);
    yes(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ENEL]);
    expect(g.life('p1')).toBe(0);
  });

  it('If there is a [Monkey.D.Luffy] Character (mine), the effect is negated: Enel is K.O.’d', () => {
    const g = dg({ characters: [rested(ENEL), C.luffyChar] });
    strike(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([C.luffyChar]);
    expect(g.life('p1')).toBe(4);
  });

  it('...also when the [Monkey.D.Luffy] Character is the opponent’s', () => {
    const g = dg({}, { characters: [C.c7, C.c6, C.luffyChar] });
    strike(g);
    expect(offered(g, 'p1')).toBe(false);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(g.life('p1')).toBe(4);
  });

  it('a different Character that merely has "Luffy" in the type line does not negate it (only a [Monkey.D.Luffy] Character does)', () => {
    // C.c3 Marco (Whitebeard) is not Luffy
    const g = dg({ characters: [rested(ENEL), C.c3] });
    strike(g);
    expect(offered(g, 'p1')).toBe(true);
  });
});

describe('OP05-100 Enel: leaving by one of my own effects (Q&A)', () => {
  /** p1's turn 3: Law in hand with Enel and a Marco in hand. */
  function lawGame() {
    return myTurn(
      side(C.luffyLeader, C.red, {
        characters: [ENEL],
        hand: [LAW, C.c3],
        life: [...LIFE],
        costArea: { active: 10, rested: 0 },
      }),
      side(C.luffyLeader, C.blue),
    );
  }
  /** Play Law, accept "you may return 1 Character", choose Enel. */
  function returnEnel(g: ReturnType<typeof lawGame>) {
    play(g, g.find('p1', 'hand', LAW));
    yes(g); // "You may return 1 of your Characters to the owner's hand"
    const enel = g.find('p1', 'characters', ENEL);
    if (kind(g) === 'choose' && choices(g).includes(enel)) act(g, { type: 'pick', choice: enel });
    if (kind(g) === 'choose' && canFinish(g) && g.legal().some((a) => a.type === 'done'))
      act(g, { type: 'done' });
  }

  it('Q&A: Enel chosen as the Law cost, a Life card trashed instead: Enel stays and the Character from hand is NOT played', () => {
    const g = lawGame();
    returnEnel(g);
    expect(offered(g, 'p1')).toBe(true);
    yes(g);
    expect(sortedIn(g, 'p1', 'characters')).toEqual([ENEL, LAW].sort());
    expect(cardsIn(g, 'p1', 'trash')).toEqual([LIFE[0]]);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([C.c3]);
  });

  it('declining the replacement: Enel is returned to my hand as the cost and the Law effect plays Marco', () => {
    const g = lawGame();
    returnEnel(g);
    expect(offered(g, 'p1')).toBe(true);
    no(g);
    // choose the Character to play
    for (let i = 0; i < 4 && kind(g) === 'choose'; i++) {
      const p = g.legal().find((a) => a.type === 'pick');
      if (p) g.act(p);
      else break;
    }
    expect(cardsIn(g, 'p1', 'hand')).toContain(ENEL);
    expect(sortedIn(g, 'p1', 'characters')).toEqual([C.c3, LAW].sort());
    expect(g.life('p1')).toBe(4);
  });
});

void endTurn;
