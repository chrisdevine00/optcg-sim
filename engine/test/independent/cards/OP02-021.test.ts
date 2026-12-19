/**
 * OP02-021 Seaquake (Event, Red, cost 1, {The Four Emperors}/{Whitebeard Pirates}).
 * "[Main] If your Leader's type includes "Whitebeard Pirates", K.O. up to 1 of your opponent's
 * Characters with 3000 power or less.
 * [Trigger] Give up to 1 of your opponent's Leader or Character cards -3000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  attack,
  choiceCards,
  choose,
  chooseNone,
  count,
  don,
  finishBattle,
  kind,
  myTurn,
  placed,
  play,
  rested,
  SC,
  SX,
  side,
  theirTurn,
  trash,
} from './helpers-op02-ind-g1.ts';

const SQK = 'OP02-021';

function game(opp: PlayerSpec['characters'], leader: string = SX.newgateLeader) {
  return myTurn(
    side(leader, SC.c1, { hand: [SQK], costArea: { active: 1, rested: 0 } }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-021 Seaquake: [Main] with a Whitebeard Pirates Leader K.O. 3000 or less; [Trigger] -3000 power', () => {
  it('[Main] K.O.s a 3000-power Character, pays 1, and the Event goes to the trash', () => {
    const g = game([SC.c1]);
    play(g, g.find('p1', 'hand', SQK));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 1 });
    expect(trash(g, 'p1')).toEqual([SQK]);
  });

  it('a 4000-power Character is not offered', () => {
    const g = game([SC.c2, SC.c1]);
    play(g, g.find('p1', 'hand', SQK));
    expect(choiceCards(g)).toEqual([SC.c1]);
  });

  it('a Leader whose type does not include Whitebeard Pirates: no K.O.', () => {
    const g = game([SC.c1], SX.strawLeader);
    play(g, g.find('p1', 'hand', SQK));
    expect(kind(g)).not.toBe('choose');
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game([SC.c1]);
    play(g, g.find('p1', 'hand', SQK));
    chooseNone(g);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('a rested Character can be K.O.’d', () => {
    const g = game([rested(SC.c1)]);
    play(g, g.find('p1', 'hand', SQK));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    expect(count(g, 'p2', 'characters')).toBe(0);
  });

  it('only 1 Character is K.O.’d', () => {
    const g = game([SC.c1, SC.p2000]);
    play(g, g.find('p1', 'hand', SQK));
    choose(g, [g.find('p2', 'characters', SC.p2000)]);
    expect(count(g, 'p2', 'characters')).toBe(1);
  });

  it('with no opposing Characters the Event is still playable and does nothing more', () => {
    const g = game([]);
    play(g, g.find('p1', 'hand', SQK));
    if (kind(g) === 'choose') chooseNone(g);
    expect(trash(g, 'p1')).toEqual([SQK]);
  });

  it('[Trigger]: from the Life area, gives -3000 power to an opposing Character this turn', () => {
    const g = theirTurn(
      side(SX.newgateLeader, SC.c1, { life: [SQK, SC.c2] }),
      side(placed(SC.croc, { don: 2 }), SC.mohji, { characters: [SC.c3] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    finishBattle(g, true);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.c3)]);
    expect(g.power(g.find('p2', 'characters', SC.c3))).toBe(2000);
  });

  it('[Trigger]: it may also target the opponent’s Leader (-3000)', () => {
    const g = theirTurn(
      side(SX.newgateLeader, SC.c1, { life: [SQK, SC.c2] }),
      side(placed(SC.croc, { don: 2 }), SC.mohji, { characters: [SC.c3] }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    finishBattle(g, true);
    act(g, { type: 'trigger', activate: true });
    expect(choiceCards(g).sort()).toEqual([SC.c3, SC.croc].sort());
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(4000); // 5000 + 2000 (DON!!) - 3000
  });
});
