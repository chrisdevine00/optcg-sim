/**
 * OP04-057 Dragon Twister Demolition Breath (Blue Event, cost 2, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +4000 power during this battle. Then,
 * place up to 1 Character with a cost of 1 or less at the bottom of the owner's deck."
 * "[Trigger] Return up to 1 Character with a cost of 6 or less to the owner's hand."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  charIds,
  choiceCards,
  choose,
  chooseNone,
  chooseIfAsked,
  deckIds,
  decision,
  handIds,
  kind,
  LD,
  SC,
  theirs,
  toCounterStep,
  toDamage,
  takeDamage,
  trashIds,
  useCounter,
  lifeIds,
} from './helpers-op04-ind-g3.ts';

const ME = 'OP04-057';

function counterGame(attacker: string, opp: string[], mineChars: string[] = []) {
  const g = theirs(
    { hand: [ME], characters: mineChars },
    { characters: [attacker, ...opp] },
    LD.akpBlue,
  );
  toCounterStep(g, g.find('p2', 'characters', attacker));
  return g;
}
const trig = (opp: string[]) => {
  const g = theirs({ life: [ME, SC.g1, SC.g1] }, { characters: opp }, LD.akpBlue);
  toCounterStep(g, g.find('p2', 'characters', opp[0]!));
  toDamage(g);
  return g;
};

describe('OP04-057 Dragon Twister Demolition Breath', () => {
  it('[Counter]: the Leader gains +4000, so an 8000 attack does not hit a 5000 Leader (9000)', () => {
    const g = counterGame(SC.c6, []);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    chooseNone2(g);
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(4);
    expect(trashIds(g)).toEqual([ME]);
  });

  it('[Counter]: +4000 is not enough against a 10000 attack on the Leader (9000): Life is lost', () => {
    const g = counterGame(SC.c8, []);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    chooseNone2(g);
    act(g, { type: 'endCounter' });
    takeDamage(g);
    expect(lifeIds(g)).toHaveLength(3);
  });

  it('"Then, place up to 1 Character with a cost of 1 or less": a cost 1 Character goes to the bottom of its owner deck', () => {
    const g = counterGame(SC.c6, [SC.c1]);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).toEqual([SC.c1]);
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(charIds(g, 'p2')).toEqual([SC.c6]);
    expect(deckIds(g, 'p2')[deckIds(g, 'p2').length - 1]).toBe(SC.c1);
  });

  it('a cost 2 Character is not a legal target of the placing', () => {
    const g = counterGame(SC.c6, [SC.c2]);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).not.toContain(SC.c2);
    chooseNone2(g);
    expect(charIds(g, 'p2')).toEqual([SC.c6, SC.c2].sort());
  });

  it('my own cost 1 Character can be placed too ("Character" is not limited to the opponent\'s)', () => {
    const g = counterGame(SC.c6, [], [SC.c1]);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    chooseIfAsked(g, [g.leader('p1')]);
    expect(choiceCards(g)).toContain(SC.c1);
  });

  it('the boost may go to a Character of mine instead of the Leader', () => {
    const g = counterGame(SC.c4, [], [SC.c3]);
    // p2's Character attacks my Leader; boost my Character instead: Leader still hit
    useCounter(g, g.find('p1', 'hand', ME), g.find('p1', 'characters', SC.c3));
    chooseIfAsked(g, [g.find('p1', 'characters', SC.c3)]);
    expect(g.power(g.find('p1', 'characters', SC.c3))).toBe(9000);
  });

  it('"up to 1": the boost target and the placing can both be skipped', () => {
    const g = counterGame(SC.c6, [SC.c1]);
    useCounter(g, g.find('p1', 'hand', ME), g.leader('p1'));
    if (kind(g) === 'choose') chooseNone(g);
    chooseNone2(g);
    expect(charIds(g, 'p2')).toEqual([SC.c1, SC.c6].sort());
  });

  it('[Trigger]: returns a Character with cost 6 or less to its owner hand', () => {
    const g = trig([SC.c6, SC.c7]);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g)).toEqual([SC.c6]);
    choose(g, [g.find('p2', 'characters', SC.c6)]);
    expect(charIds(g, 'p2')).toEqual([SC.c7]);
    expect(handIds(g, 'p2')).toContain(SC.c6);
  });

  it('[Trigger]: a cost 7 Character is not a legal target', () => {
    const g = trig([SC.c7]);
    act(g, { type: 'trigger', activate: true });
    chooseNone2(g);
    expect(charIds(g, 'p2')).toEqual([SC.c7]);
  });

  it('[Trigger] not activated: the card goes to hand', () => {
    const g = trig([SC.c6]);
    act(g, { type: 'trigger', activate: false });
    expect(handIds(g, 'p1')).toEqual([ME]);
    expect(charIds(g, 'p2')).toEqual([SC.c6]);
    void decision;
  });
});

/** Finish an open "up to" pick with nothing, if one is pending. */
function chooseNone2(g: ReturnType<typeof trig>) {
  if (kind(g) === 'choose' && g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
}
