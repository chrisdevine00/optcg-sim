/**
 * ST06-016 White Out (Black Event, cost 1, {Navy}).
 * "[Counter] Up to 1 of your Leader or Character cards gains +2000 power during this battle."
 * "[Trigger] Draw 1 card and none of your Characters can be K.O.'d during this turn."
 * Official Q&A: the K.O. protection does not apply to Characters played after the [Trigger] activated.
 * Scenery: ST07-007 Charlotte Brulee ([Trigger] Play this card), ST06-012 Garp ([Activate: Main] K.O. cost 4 or less).
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  activate,
  at,
  attack,
  chars,
  choose,
  chooseIfAsked,
  chooseNone,
  hand,
  kind,
  accept,
  passBlock,
  pos,
  useCounter,
  VN,
  deck,
  resolveHits,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST06-016';
const BRULEE = 'ST07-007';
const GARP = 'ST06-012';

describe('ST06-016 White Out', () => {
  it('[Counter] +2000: Leader 5000 -> 7000 survives a 6000 attack', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    if (kind(g) === 'optional') accept(g);
    chooseIfAsked(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).power).toBe(7000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('without the Counter the same 6000 attack hits the 5000 Leader', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    resolveHits(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  it('+2000 only until the end of the battle', () => {
    const g = pos({ hand: [U] }, { characters: [VN.c4] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c4), g.leader('p1'));
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', U), g.leader('p1'));
    if (kind(g) === 'optional') accept(g);
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(g.card(g.leader('p1')).power).toBe(5000);
  });

  it('the Counter can go on a Character: a rested 4000 Character +2000 = 6000 survives a 5000 attack', () => {
    const g = pos(
      { hand: [U], characters: [{ card: VN.c2, rested: true }] },
      { characters: [VN.c3] },
      'p2',
    );
    const target = at(g, 'p1', 'characters', VN.c2);
    attack(g, at(g, 'p2', 'characters', VN.c3), target);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', U), target);
    if (kind(g) === 'optional') accept(g);
    chooseIfAsked(g, [target]);
    act(g, { type: 'endCounter' });
    expect(chars(g)).toEqual([VN.c2]);
  });

  /** p2 attacks twice (c6, then the Leader); p1's Life is [White Out, Brulee, Marco-filler]. */
  function triggerGame() {
    const g = pos(
      { characters: [VN.c3], life: [U, BRULEE, VN.c1], deck: [VN.c4, ...Array(9).fill(VN.gordon)] },
      { characters: [VN.c6, GARP], hand: [VN.c1] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('[Trigger]: draws 1 card', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    expect(hand(g)).toEqual([VN.c4]);
    expect(deck(g)).toHaveLength(9);
  });

  it("[Trigger]: none of my Characters can be K.O.'d this turn, even by an effect", () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    // p2's Garp tries to K.O. my Marco (cost 3)
    activate(g, at(g, 'p2', 'characters', GARP));
    choose(g, [at(g, 'p2', 'hand', VN.c1)]);
    if (kind(g) === 'choose') {
      const t = at(g, 'p1', 'characters', VN.c3);
      if (g.legal().some((a) => a.type === 'pick' && a.choice === t)) choose(g, [t]);
      else chooseNone(g);
    }
    expect(chars(g)).toEqual([VN.c3]);
  });

  it('[Trigger]: protects in battle too (a rested Character attacked and beaten stays)', () => {
    const g = pos(
      { characters: [{ card: VN.c3, rested: true }], life: [U, VN.c1, VN.c1] },
      { characters: [VN.c6, VN.c5] },
      'p2',
    );
    attack(g, at(g, 'p2', 'characters', VN.c6), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    attack(g, at(g, 'p2', 'characters', VN.c5), at(g, 'p1', 'characters', VN.c3));
    resolveHits(g);
    expect(chars(g)).toEqual([VN.c3]);
  });

  it("Q&A: a Character played afterwards (Brulee's [Trigger]) is NOT protected", () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true }); // White Out
    // second attack: the opposing Leader attacks, the next Life card is Brulee
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true }); // Brulee is played
    expect(chars(g).sort()).toEqual([BRULEE, VN.c3].sort());
    activate(g, at(g, 'p2', 'characters', GARP));
    choose(g, [at(g, 'p2', 'hand', VN.c1)]);
    choose(g, [at(g, 'p1', 'characters', BRULEE)]);
    expect(chars(g)).toEqual([VN.c3]);
  });

  it('[Trigger] declined: no draw and no protection', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(deck(g)).toHaveLength(10);
  });
});
