/**
 * OP03-017 Cross Fire (Red Event, cost 2, {Whitebeard Pirates}).
 * "[Main] / [Counter] If your Leader's type includes "Whitebeard Pirates", give up to 1 of your
 * opponent's Characters -4000 power during this turn."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../../src/testing.ts';
import {
  act,
  at,
  canCounterWith,
  choose,
  chooseNone,
  decision,
  donOf,
  kind,
  LD3,
  offeredCards,
  OPP,
  p2Swing,
  passBlock,
  playFromHand,
  pos,
  useCounter,
} from './helpers-op03-ind-g2.ts';

const X = 'OP03-017';

describe('OP03-017 Cross Fire', () => {
  it('[Main]: with a Whitebeard Pirates Leader, an opposing Character gets -4000 power this turn; costs 2', () => {
    const g = pos({ leader: LD3.ace, hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c5)]);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(3000); // 7000 - 4000
    expect(donOf(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('"type includes": a Leader with two types, one of them Whitebeard Pirates, qualifies', () => {
    const g = pos({ leader: LD3.newgate, hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c5)]);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(3000);
  });

  it('a Leader without the type: nothing is lowered', () => {
    const g = pos({ leader: LD3.luffy, hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    if (kind(g) === 'choose') chooseNone(g);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(7000);
  });

  it('only opposing Characters are offered: not the opposing Leader, not my own Characters', () => {
    const g = pos({ leader: LD3.ace, hand: [X], characters: [OPP.c1] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    expect(offeredCards(g)).toEqual([OPP.c5]);
    chooseNone(g);
  });

  it('"up to 1": may choose none, and lowers only one of two Characters', () => {
    const g = pos({ leader: LD3.ace, hand: [X] }, { characters: [OPP.c5, OPP.c6] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c6)]);
    expect(g.power(at(g, 'p2', 'characters', OPP.c6))).toBe(4000);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(7000);
    const h = pos({ leader: LD3.ace, hand: [X] }, { characters: [OPP.c5] });
    playFromHand(h, X);
    chooseNone(h);
    expect(h.power(at(h, 'p2', 'characters', OPP.c5))).toBe(7000);
  });

  it('the -4000 lasts for the turn: it is gone on the opponent’s next turn', () => {
    const g = pos({ leader: LD3.ace, hand: [X] }, { characters: [OPP.c5] });
    playFromHand(g, X);
    choose(g, [at(g, 'p2', 'characters', OPP.c5)]);
    act(g, { type: 'endTurn' });
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(7000);
  });

  it('[Counter]: used in the Counter Step with a Whitebeard Leader, it shrinks the attacker', () => {
    const g = pos({ leader: LD3.ace, hand: [X] }, { characters: [OPP.c5] }, 'p2');
    // Ace's own "is attacked" prompt is scenery here: the stand-in Leader only supplies the type.
    g.state = withAbilities(g.state, LD3.ace, []);
    p2Swing(g, OPP.c5);
    passBlock(g);
    useCounter(g, at(g, 'p1', 'hand', X), g.leader('p1'));
    choose(g, [at(g, 'p2', 'characters', OPP.c5)]);
    expect(g.power(at(g, 'p2', 'characters', OPP.c5))).toBe(3000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3); // 3000 < 5000: the attack fails
  });

  it('[Counter] is not usable with 0 active DON!!', () => {
    const g = pos(
      { leader: LD3.ace, hand: [X], costArea: { active: 1, rested: 9 } },
      { characters: [OPP.c5] },
      'p2',
    );
    g.state = withAbilities(g.state, LD3.ace, []); // scenery: only the type matters
    p2Swing(g, OPP.c5);
    passBlock(g);
    expect(canCounterWith(g, at(g, 'p1', 'hand', X))).toBe(false);
  });

  it('[Trigger]: revealed as Life, it activates the [Main] effect (needs the Whitebeard Leader)', () => {
    const g = pos(
      { leader: LD3.ace, life: [X, OPP.c1, OPP.c1] },
      { characters: [OPP.c5, OPP.c6] },
      'p2',
    );
    p2Swing(g, OPP.c5);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', OPP.c6)]);
    expect(g.power(at(g, 'p2', 'characters', OPP.c6))).toBe(4000);
    expect(decision(g)?.kind).not.toBe('trigger');
  });
});
