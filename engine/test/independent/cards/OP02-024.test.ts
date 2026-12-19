/**
 * OP02-024 Moby Dick (Red Stage, cost 2, {Whitebeard Pirates}).
 * "[Your Turn] If you have 1 or less Life cards, your [Edward.Newgate] and all your Characters with
 * a type including "Whitebeard Pirates" gain +2000 power."
 * "[Trigger] Play this card."
 * Q&A: the Leader [Edward.Newgate] gains +2000; a Character [Edward.Newgate] gains +2000 only, not
 * +4000, although it is both named Newgate and a Whitebeard Pirates Character.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  kind,
  LD2,
  N,
  p2AttacksLeader,
  passBlock,
  playFromHand,
  pos,
  WB2,
  don,
  finishBattle,
} from './helpers-op02-ind-g2.ts';

const M = 'OP02-024';
const life = (n: number) => Array.from({ length: n }, () => N.c1);
/** p1 on its own turn with Moby Dick in play, `n` Life cards and the given Characters. */
const mine = (n: number, characters: string[], leader: string = LD2.newgate) =>
  pos({ leader, stage: M, life: life(n), characters }, {});
const power = (g: ReturnType<typeof pos>, card: string) => g.power(at(g, 'p1', 'characters', card));

describe('OP02-024 Moby Dick', () => {
  it('with 1 Life: a {Whitebeard Pirates} Character gains +2000 on your turn (Kingdew 7000 -> 9000)', () => {
    const g = mine(1, [WB2.kingdew5]);
    expect(power(g, WB2.kingdew5)).toBe(9000);
  });

  it('with 0 Life ("1 or less" includes 0) the bonus applies', () => {
    const g = mine(0, [WB2.kingdew5]);
    expect(power(g, WB2.kingdew5)).toBe(9000);
  });

  it('with 2 Life there is no bonus', () => {
    const g = mine(2, [WB2.kingdew5]);
    expect(power(g, WB2.kingdew5)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('your Leader [Edward.Newgate] gains +2000 (6000 -> 8000)', () => {
    const g = mine(1, [WB2.kingdew5]);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('a Leader with the {Whitebeard Pirates} type that is not named [Edward.Newgate] (Portgas.D.Ace) gets nothing', () => {
    const g = mine(1, [WB2.kingdew5], LD2.ace);
    expect(g.power(g.leader('p1'))).toBe(5000);
    expect(power(g, WB2.kingdew5)).toBe(9000);
  });

  it('a Character [Edward.Newgate] gains +2000, not +4000 (official Q&A)', () => {
    const g = mine(1, [WB2.newgateChar]);
    expect(power(g, WB2.newgateChar)).toBe(8000);
  });

  it.fails(
    'a type "including" Whitebeard Pirates counts: {Former Whitebeard Pirates} Marco gains +2000',
    () => {
      const g = mine(1, [WB2.marco3]);
      expect(power(g, WB2.marco3)).toBe(7000);
    },
  );

  it.fails(
    'a type "including" Whitebeard Pirates counts: {Whitebeard Pirates Allies} LittleOars Jr. gains +2000',
    () => {
      const g = mine(1, [WB2.oars7]);
      expect(power(g, WB2.oars7)).toBe(11000);
    },
  );

  it('a Character without a Whitebeard Pirates type gains nothing', () => {
    const g = mine(1, [WB2.hajrudin4, WB2.sunny1]);
    expect(power(g, WB2.hajrudin4)).toBe(6000);
    expect(power(g, WB2.sunny1)).toBe(3000);
  });

  it('[Your Turn] only: on the opponent turn the bonus is off', () => {
    const g = pos(
      { leader: LD2.newgate, stage: M, life: life(1), characters: [WB2.kingdew5] },
      { characters: [N.c1] },
      'p2',
    );
    expect(power(g, WB2.kingdew5)).toBe(7000);
    expect(g.power(g.leader('p1'))).toBe(6000);
  });

  it('the Life condition is live: losing the 2nd Life card in the opponent turn turns the bonus on at my next turn', () => {
    const g = pos(
      { leader: LD2.newgate, stage: M, life: life(2), characters: [WB2.kingdew5] },
      { characters: [N.c5] },
      'p2',
    );
    p2AttacksLeader(g, N.c5);
    passBlock(g);
    finishBattle(g);
    expect(g.zone('p1', 'life')).toHaveLength(1);
    act(g, { type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(power(g, WB2.kingdew5)).toBe(9000);
  });

  it('can be played from hand for 2 DON!! into the Stage area', () => {
    const g = pos({ hand: [M] }, {});
    playFromHand(g, M);
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([M]);
    expect(don(g, 'p1')).toEqual({ active: 8, rested: 2 });
  });

  it('[Trigger]: plays this card from Life', () => {
    const g = pos({ life: [M, N.c1, N.c1] }, { characters: [N.c3] }, 'p2');
    p2AttacksLeader(g, N.c3);
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([M]);
  });
});
