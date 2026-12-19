/**
 * OP04-049 Jack (Blue Character, cost 2, 3000, Counter +1000, {Animal Kingdom Pirates}).
 * "[On K.O.] Draw 1 card."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  deckIds,
  fillN,
  handIds,
  koByEffect,
  KO_EVENT,
  LD,
  SC,
  theirs,
  trashIds,
  decision,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-049';
const deck = [SC.c3, SC.c2, ...fillN(SC.g1, 12)];
const koGame = (mineExtra: string[]) =>
  theirs(
    { characters: [ME, ...mineExtra], deck },
    { hand: [KO_EVENT], costArea: { active: 5, rested: 0 } },
    LD.akpBlue,
  );
const defend = (opp: string[] = [SC.c3]) =>
  theirs(
    { characters: [{ card: ME, rested: true } as never], deck },
    { characters: opp },
    LD.akpBlue,
  );

function attackJack(g: ReturnType<typeof defend>, attacker: string) {
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', attacker),
    target: g.find('p1', 'characters', ME),
  });
}

describe('OP04-049 Jack', () => {
  it('[On K.O.] K.O.d in battle: draws 1 card', () => {
    const g = defend([SC.c3]);
    attackJack(g, SC.c3);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(charIds(g)).toEqual([]);
    expect(trashIds(g)).toEqual([ME]);
    expect(handIds(g)).toEqual([SC.c3]);
    expect(deckIds(g)).toHaveLength(13);
  });

  it('the attacker with exactly the same power (3000 vs 3000) K.O.s Jack and he draws', () => {
    const g = defend([SC.c1]);
    attackJack(g, SC.c1);
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(trashIds(g)).toEqual([ME]);
    expect(handIds(g)).toHaveLength(1);
  });

  it('K.O.d by an opponent effect: draws 1 card', () => {
    const h = koGame([]);
    koByEffect(h, h.find('p1', 'characters', ME));
    expect(charIds(h)).toEqual([]);
    expect(handIds(h)).toEqual([SC.c3]);
  });

  it('draws exactly 1 card, not more', () => {
    const h = koGame([]);
    koByEffect(h, h.find('p1', 'characters', ME));
    expect(handIds(h)).toHaveLength(1);
    expect(deckIds(h)).toHaveLength(13);
  });

  it('survives the battle with a +1000 Counter: no K.O., no draw', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true } as never], hand: [SC.c1], deck },
      { characters: [SC.c1] },
      LD.akpBlue,
    );
    attackJack(g, SC.c1);
    act(g, { type: 'block', blocker: null });
    const counter = g
      .legal()
      .find(
        (a) =>
          a.type === 'counter' &&
          a.card === g.find('p1', 'hand', SC.c1) &&
          a.target === g.find('p1', 'characters', ME),
      );
    expect(counter).toBeDefined();
    g.act(counter!);
    act(g, { type: 'endCounter' });
    expect(charIds(g)).toEqual([ME]);
    expect(handIds(g)).toEqual([]);
  });

  it('no draw when Jack is on the field and nothing happens to him', () => {
    const g = defend([SC.c3]);
    expect(handIds(g)).toEqual([]);
    expect(decision(g)?.kind).toBe('main');
  });

  it("another of my Characters being K.O.'d does not draw (only Jack's own K.O.)", () => {
    const h = koGame([SC.c3]);
    // the K.O. Event can take the 5000 power Marco: it is a legal target (5000 or less)
    koByEffect(h, h.find('p1', 'characters', SC.c3));
    expect(charIds(h)).toEqual([ME]);
    expect(handIds(h)).toEqual([]);
  });
});
