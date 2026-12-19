/**
 * OP03-069 Minorhinoceros (Purple Character, cost 3, 5000, no Counter, {Impel Down}/{Jailer Beast}).
 * "[On K.O.] If your Leader has the [Impel Down] type, draw 2 cards and trash 1 card from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  choiceCards,
  choose,
  choices,
  deckIds,
  fillN,
  handIds,
  kind,
  koByEffect,
  LD,
  SC,
  theirs,
  trashIds,
} from './helpers-op03-ind-g3.ts';

const ME = 'OP03-069';
const deck = [SC.c5, SC.c4, ...fillN(SC.purpleFill, 13)];
const koGame = (leader: string, hand: string[] = [SC.c1]) =>
  theirs(
    { characters: [ME], hand, deck },
    { hand: [SC.koEvent], costArea: { active: 5, rested: 0 } },
    leader,
  );

describe('OP03-069 Minorhinoceros', () => {
  it('K.O.d by an effect with an [Impel Down] Leader: draws 2 (the top two) then asks to trash 1 from hand', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(charIds(g)).toEqual([]);
    expect(kind(g)).toBe('choose');
    expect(handIds(g)).toEqual([SC.c1, SC.c4, SC.c5].sort());
    expect(deckIds(g)).toHaveLength(13);
  });

  it('the trashed card may be the one that was already in hand', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(handIds(g)).toEqual([SC.c4, SC.c5].sort());
    expect(trashIds(g)).toEqual(expect.arrayContaining([SC.c1, ME]));
  });

  it('the trashed card may be one just drawn (draw first, then trash)', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    choose(g, [g.find('p1', 'hand', SC.c5)]);
    expect(handIds(g)).toEqual([SC.c1, SC.c4].sort());
  });

  it('with an empty hand the choice is between the 2 drawn cards; exactly 1 is trashed', () => {
    const g = koGame(LD.impel, []);
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(choiceCards(g).sort()).toEqual([SC.c4, SC.c5].sort());
    choose(g, [choices(g)[0]!]);
    expect(handIds(g)).toHaveLength(1);
    expect(trashIds(g)).toHaveLength(2); // Minorhinoceros itself and the discarded card
  });

  it('K.O.d in battle: the effect works the same', () => {
    const g = theirs(
      { characters: [{ card: ME, rested: true }], hand: [SC.c1], deck },
      { characters: [SC.c4] },
      LD.impel,
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SC.c4),
      target: g.find('p1', 'characters', ME),
    });
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('choose');
    expect(handIds(g)).toHaveLength(3);
    choose(g, [g.find('p1', 'hand', SC.c1)]);
    expect(handIds(g)).toHaveLength(2);
  });

  it('a Leader without the [Impel Down] type: nothing is drawn or trashed', () => {
    const g = koGame(LD.purple);
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(handIds(g)).toEqual([SC.c1]);
    expect(deckIds(g)).toHaveLength(15);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('a [Galley-La Company] Leader is not [Impel Down]: nothing happens', () => {
    const g = koGame(LD.ws);
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(handIds(g)).toEqual([SC.c1]);
  });

  it('draws exactly 2 cards (the deck is down by 2)', () => {
    const g = koGame(LD.impel);
    koByEffect(g, g.find('p1', 'characters', ME));
    expect(deckIds(g)).toHaveLength(13);
  });

  it('nothing is drawn while Minorhinoceros simply stays on the field', () => {
    const g = koGame(LD.impel);
    expect(handIds(g)).toEqual([SC.c1]);
    expect(deckIds(g)).toHaveLength(15);
  });
});
