/**
 * OP03-001 Portgas.D.Ace (Leader, Red, 5000, 5 Life, {Whitebeard Pirates}).
 * "When this Leader attacks or is attacked, you may trash any number of Event or Stage cards from
 * your hand. This Leader gains +1000 power during this battle for every card trashed."
 * Q&A: the attack effect resolves before the opponent's Blocker; the "is attacked" effect resolves
 * after a Blocker is chosen (a Blocker becomes the target, so it does not fire) and before the
 * Counter Step; it never fires when one of my Characters is attacked.
 * Scenery in hand: OP03-020 Striker (Stage), OP12-017 Color of Observation Haki (Event), P-015
 * Sunny-Kun (Character).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  act,
  choices,
  choose,
  chooseNone,
  decision,
  hand,
  kind,
  myTurn,
  pow,
  SC,
  side,
  theirTurn,
  trash,
} from './helpers-op03-ind-g1.ts';

const ACE = 'OP03-001';
const STAGE = 'OP03-020';
const EVENT = 'OP12-017';
const BLOCKER = 'OP03-010'; // Fossa, Red, [Blocker], 2000

function mine(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(ACE, SC.c1, { hand: [STAGE, EVENT, SC.c1], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [{ card: SC.c1, rested: true }] }),
  );
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  return g;
}

function attackLeader(g: ReturnType<typeof theirs>) {
  act(g, { type: 'attack', attacker: g.find('p2', 'characters', SC.c3), target: g.leader('p1') });
}

/** Trash these cards whenever the Ace question comes (before or after the Block Step), pass the block. */
function trashWhenAsked(g: ReturnType<typeof theirs>, cards: string[]) {
  const pick = () =>
    choose(
      g,
      cards.map((c) => g.find('p1', 'hand', c)),
    );
  if (kind(g) === 'choose') pick();
  if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
  if (kind(g) === 'choose') pick();
}

function theirs(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(ACE, SC.c1, { hand: [STAGE, EVENT, SC.c1], ...p1 }),
    side(SC.croc, SC.mohji, { characters: [SC.c3] }),
  );
  return g;
}

describe('OP03-001 Ace: trash Events/Stages from hand for +1000 each during this battle', () => {
  it('when attacking: trashing a Stage and an Event gives +2000 during the battle, before the Blocker is asked', () => {
    const g = mine();
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', STAGE), g.find('p1', 'hand', EVENT)]);
    expect(kind(g)).toBe('block'); // the effect resolved before the defender's Block Step
    expect(pow(g, g.leader('p1'))).toBe(7000);
    expect(trash(g, 'p1').sort()).toEqual([EVENT, STAGE].sort());
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });

  it('only Event and Stage cards are offered; a Character in hand is not', () => {
    const g = mine();
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([EVENT, STAGE].sort());
    chooseNone(g);
  });

  it('"any number": trashing exactly one gives +1000', () => {
    const g = mine();
    choose(g, [g.find('p1', 'hand', EVENT)]);
    expect(pow(g, g.leader('p1'))).toBe(6000);
    expect(hand(g, 'p1').sort()).toEqual([STAGE, SC.c1].sort());
  });

  it('"you may": trashing none leaves the Leader at 5000 and the hand intact', () => {
    const g = mine();
    chooseNone(g);
    expect(pow(g, g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('the bonus lasts only this battle', () => {
    const g = mine();
    choose(g, [g.find('p1', 'hand', STAGE)]);
    act(g, { type: 'block', blocker: null });
    expect(pow(g, g.leader('p1'))).toBe(6000); // still in the Counter Step
    act(g, { type: 'endCounter' });
    for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
    }
    expect(kind(g)).toBe('main');
    expect(pow(g, g.leader('p1'))).toBe(5000);
  });

  it('with no Event or Stage in hand there is nothing to trash', () => {
    const g = mine({ hand: [SC.c1, SC.c2] });
    expect(choices(g)).toEqual([]);
    if (kind(g) === 'choose') chooseNone(g);
    expect(pow(g, g.leader('p1'))).toBe(5000);
    expect(hand(g, 'p1')).toHaveLength(2);
  });

  it('when attacked by a Character: trashing gives +1000 per card and it is in force for the Counter Step', () => {
    const g = theirs();
    attackLeader(g);
    trashWhenAsked(g, [STAGE, EVENT]);
    expect(kind(g)).toBe('counter');
    expect(pow(g, g.leader('p1'))).toBe(7000);
  });

  it('when attacked: the +1000 makes the Leader survive an attacker it would otherwise lose to', () => {
    const g = theirs();
    attackLeader(g); // 5000 attacker vs 5000 Leader: it would hit
    trashWhenAsked(g, [STAGE]); // 6000 > 5000
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  // QA-OP17 OP17-040 (newer than QA-OP03 Q4; RL-18, CR 10-2-16-1): "is attacked" activates at the
  // [On Your Opponent's Attack] timing, before the defender's [Blocker] and Counter.
  it('QA-OP17: the "is attacked" effect is asked before the Block Step, so the defender is asked first', () => {
    const g = theirs();
    attackLeader(g);
    expect(kind(g)).toBe('choose');
    expect(decision(g)?.player).toBe('p1');
  });

  it('Q&A: no effect when my Character is attacked instead of my Leader', () => {
    const g = theirs({ characters: [{ card: SC.c1, rested: true }] });
    const atk = g.find('p2', 'characters', SC.c3);
    act(g, { type: 'attack', attacker: atk, target: g.find('p1', 'characters', SC.c1) });
    act(g, { type: 'block', blocker: null });
    expect(kind(g)).not.toBe('choose');
    expect(hand(g, 'p1')).toHaveLength(3);
  });

  it('QA-OP17: the effect is asked before a Blocker is chosen; a block afterwards leaves the +1000 on a Leader no longer attacked', () => {
    const g = theirs({ characters: [BLOCKER] });
    attackLeader(g);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', STAGE)]);
    expect(kind(g)).toBe('block');
    act(g, { type: 'block', blocker: g.find('p1', 'characters', BLOCKER) });
    expect(decision(g)?.kind).not.toBe('choose');
    expect(hand(g, 'p1')).toHaveLength(2);
    expect(pow(g, g.leader('p1'))).toBe(6000);
  });
});
