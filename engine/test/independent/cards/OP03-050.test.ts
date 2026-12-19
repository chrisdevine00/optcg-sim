/**
 * OP03-050 Boodle (Blue Character, cost 2, 0 power, Counter +1000, {East Blue}).
 * "[Blocker] [On K.O.] You may trash 1 card from the top of your deck."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  blockers,
  charIds,
  decline,
  deckIds,
  fillN,
  handIds,
  kind,
  koByEffect,
  LD,
  offered,
  oppAttackLeader,
  pass,
  SC,
  theirs,
  trashIds,
  lifeIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-050';
const deck = [SC.c5, SC.c4, ...fillN(SC.blueFill, 13)];
const koGame = () =>
  theirs(
    { characters: [ME], deck },
    { hand: [SC.koEvent], costArea: { active: 5, rested: 0 } },
    LD.blue,
    SC.blueFill,
  );
const blockGame = () =>
  theirs({ characters: [ME], deck }, { characters: [SC.c3] }, LD.blue, SC.blueFill);
const blockAndDie = (g: ReturnType<typeof blockGame>) => {
  act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c3), target: g.leader('p1') });
  act(g, { type: 'block', blocker: g.find('p1', 'characters', ME) });
  pass(g);
};

describe('OP03-050 Boodle', () => {
  it('[Blocker]: Boodle can be declared as a blocker', () => {
    const g = theirs({ characters: [ME] }, {}, LD.blue, SC.blueFill);
    oppAttackLeader(g);
    expect(kind(g)).toBe('block');
    expect(blockers(g)).toEqual([g.find('p1', 'characters', ME)]);
  });

  it('K.O.d by an effect: "you may" is offered and accepting trashes the top card of my deck', () => {
    const g = koGame();
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashIds(g)).toContain(SC.c5);
    expect(trashIds(g)).toContain(ME);
    expect(deckIds(g)).toHaveLength(14);
    expect(deckIds(g)[0]).toBe(SC.c4);
  });

  it('declining the "you may" leaves the deck untouched', () => {
    const g = koGame();
    koByEffect(g, g.find('p1', 'characters', ME));
    decline(g);
    expect(trashIds(g)).toEqual([ME]);
    expect(deckIds(g)).toHaveLength(15);
    expect(deckIds(g)[0]).toBe(SC.c5);
  });

  it('exactly 1 card is trashed, not more', () => {
    const g = koGame();
    koByEffect(g, g.find('p1', 'characters', ME));
    accept(g);
    expect(trashIds(g)).toHaveLength(2);
  });

  it('K.O.d while blocking in battle: the effect is offered too', () => {
    const g = blockGame();
    blockAndDie(g);
    expect(charIds(g)).toEqual([]);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    expect(trashIds(g)).toContain(SC.c5);
    expect(deckIds(g)).toHaveLength(14);
    expect(lifeIds(g)).toHaveLength(4);
  });

  it('the trashed card is the TOP card of the deck, not the bottom', () => {
    const g = blockGame();
    blockAndDie(g);
    accept(g);
    expect(trashIds(g)).not.toContain(SC.blueFill);
    expect(deckIds(g).at(-1)).toBe(SC.blueFill);
  });

  it('Boodle survives a battle once Counters lift it above the attacker: no K.O., no effect', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], hand: [SC.c1, SC.c2, SC.c3, SC.c4], deck },
      { characters: [SC.c1] },
      LD.blue,
      SC.blueFill,
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c1),
      target: g.find('p1', 'characters', ME),
    });
    act(g, { type: 'block', blocker: null });
    for (const c of [SC.c1, SC.c2, SC.c3, SC.c4]) {
      const counter = g
        .legal()
        .find(
          (a) =>
            a.type === 'counter' &&
            a.card === g.find('p1', 'hand', c) &&
            a.target === g.find('p1', 'characters', ME),
        );
      expect(counter).toBeDefined();
      g.act(counter!);
    }
    act(g, { type: 'endCounter' });
    expect(charIds(g)).toEqual([ME]);
    expect(deckIds(g)).toHaveLength(15);
    expect(handIds(g)).toEqual([]);
  });

  it('no trash from the deck while Boodle simply stays on the field', () => {
    const g = koGame();
    expect(deckIds(g)).toHaveLength(15);
    expect(trashIds(g)).toEqual([]);
  });

  it('after the optional trash the game goes on with the Main Phase decision of the opponent', () => {
    const g = koGame();
    koByEffect(g, g.find('p1', 'characters', ME));
    accept(g);
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('main');
  });
});
