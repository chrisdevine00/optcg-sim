/**
 * OP03-013 Marco (Character, Red, cost 5, 6000, Counter +1000, {Whitebeard Pirates}).
 * "[Your Turn] [On Play] K.O. up to 1 of your opponent's Characters with 3000 power or less.
 * [On K.O.] You may trash 1 Event from your hand: You may play this Character card from your trash
 * rested."
 * Scenery: P-015 Sunny-Kun (3000), OP01-012 Sai (4000) as victims; OP12-017 (Event) and OP03-020
 * Striker (Stage) and P-015 in hand.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  act,
  board,
  choose,
  chooseNone,
  choices,
  decline,
  hand,
  kind,
  myTurn,
  play,
  SC,
  side,
  theirTurn,
  trash,
} from './helpers-op03-ind-g1.ts';

const MARCO = 'OP03-013';
const EVENT = 'OP12-017';
const STAGE = 'OP03-020';

function onPlay(p2: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(SC.luffy, SC.c1, { hand: [MARCO], costArea: { active: 5, rested: 0 } }),
    side(SC.croc, SC.mohji, { characters: [SC.c1, SC.c2], ...p2 }),
  );
  play(g, g.find('p1', 'hand', MARCO));
  return g;
}

/** Take Marco back from the trash when the engine asks. */
function replay(g: ReturnType<typeof koed>) {
  if (kind(g) === 'choose') choose(g, [g.find('p1', 'trash', MARCO)]);
}

/** Marco (rested) is attacked and K.O.'d on the opponent's turn. */
function koed(handCards: string[]) {
  const g = theirTurn(
    side(SC.luffy, SC.c1, { hand: handCards, characters: [{ card: MARCO, rested: true }] }),
    side(SC.croc, SC.mohji, { characters: [SC.c4] }),
  );
  act(g, {
    type: 'attack',
    attacker: g.find('p2', 'characters', SC.c4),
    target: g.find('p1', 'characters', MARCO),
  });
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP03-013 Marco: [On Play] K.O. a Character with 3000 power or less; [On K.O.] trash an Event to play it from trash rested', () => {
  it('[On Play]: K.O.s an opposing Character with 3000 power (inclusive)', () => {
    const g = onPlay();
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([SC.c2]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([SC.c1]);
  });

  it('[On Play]: a 4000-power Character is not offered', () => {
    const g = onPlay();
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.c1]);
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });

  it('[On Play]: "up to 1" lets me K.O. nothing', () => {
    const g = onPlay();
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(2);
    expect(board(g, 'p1')).toEqual([MARCO]);
  });

  it('[On Play]: only one Character is K.O.’d even with two eligible', () => {
    const g = onPlay({ characters: [SC.c1, SC.c1] });
    choose(g, [g.find('p2', 'characters', SC.c1, 0)]);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[On K.O.]: trashing an Event from hand lets me play Marco from the trash rested', () => {
    const g = koed([EVENT, SC.c1]);
    expect(trash(g, 'p1')).toContain(MARCO);
    accept(g);
    choose(g, [g.find('p1', 'hand', EVENT)]);
    replay(g);
    expect(board(g, 'p1')).toEqual([MARCO]);
    expect(g.card(g.find('p1', 'characters', MARCO)).rested).toBe(true);
    expect(trash(g, 'p1')).toEqual([EVENT]);
    expect(hand(g, 'p1')).toEqual([SC.c1]);
  });

  it('[On K.O.]: only an Event can be trashed; a Stage and a Character in hand are not offered', () => {
    const g = koed([EVENT, STAGE, SC.c1]);
    accept(g);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([EVENT]);
    choose(g, [g.find('p1', 'hand', EVENT)]);
    replay(g);
  });

  it('[On K.O.]: with no Event in hand the effect cannot be used and Marco stays in the trash', () => {
    const g = koed([STAGE, SC.c1]);
    if (kind(g) === 'optional') {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      decline(g);
    }
    expect(board(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1')).toEqual([MARCO]);
  });

  it('[On K.O.] "you may": declining the first question keeps the Event in hand and Marco in trash', () => {
    const g = koed([EVENT]);
    decline(g);
    expect(hand(g, 'p1')).toEqual([EVENT]);
    expect(trash(g, 'p1')).toEqual([MARCO]);
    expect(board(g, 'p1')).toEqual([]);
  });

  it('[On K.O.]: the play is a second "you may": after paying, I can decline and Marco stays in trash', () => {
    const g = koed([EVENT]);
    accept(g);
    choose(g, [g.find('p1', 'hand', EVENT)]);
    expect(kind(g)).toBe('choose');
    chooseNone(g);
    expect(board(g, 'p1')).toEqual([]);
    expect(trash(g, 'p1').sort()).toEqual([EVENT, MARCO].sort());
  });

  it('[On K.O.]: Marco returns without paying a cost and its [On Play] does not run (it is not my turn)', () => {
    const g = koed([EVENT]);
    accept(g);
    choose(g, [g.find('p1', 'hand', EVENT)]);
    replay(g);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(1);
    expect(board(g, 'p1')).toEqual([MARCO]);
  });
});
