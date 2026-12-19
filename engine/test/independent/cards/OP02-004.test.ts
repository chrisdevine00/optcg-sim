/**
 * OP02-004 Edward.Newgate (Character, Red, cost 9, 10000, {The Four Emperors}/{Whitebeard Pirates}).
 * "[On Play] Up to 1 of your Leader gains +2000 power until the start of your next turn. Then, you
 * cannot add Life cards to your hand using your own effects during this turn.
 * [DON!! x2] [When Attacking] K.O. up to 1 of your opponent's Characters with 3000 power or less."
 * Q&A (QA-OP02, OP02-004): it can be played with no Life; the power boost still happens.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act } from '../helpers.ts';
import {
  attack,
  chooseIfAsked,
  choose,
  chooseNone,
  choices,
  count,
  finishBattle,
  kind,
  myTurn,
  placed,
  play,
  rested,
  SC,
  SX,
  side,
} from './helpers-op02-ind-g1.ts';

const NG = 'OP02-004';

function playGame(p1: Partial<PlayerSpec> = {}, leader: string = SX.newgateLeader) {
  return myTurn(
    side(leader, SC.c1, {
      hand: [NG],
      life: [SC.c2, SC.c3, SC.c4],
      costArea: { active: 9, rested: 0 },
      ...p1,
    }),
    side(SC.croc, SC.mohji, { characters: [SC.c1] }),
  );
}

function atkGame(don: number, opp: PlayerSpec['characters'] = [SC.c1]) {
  return myTurn(
    side(SX.strawLeader, SC.c1, { characters: [placed(NG, { don })] }),
    side(SC.croc, SC.mohji, { characters: opp }),
  );
}

describe('OP02-004 Newgate (Character): [On Play] Leader +2000, no Life to hand; [DON!! x2] [When Attacking] K.O. 3000 or less', () => {
  it('[On Play] the Leader gains +2000 power', () => {
    const g = playGame();
    const ldr = g.leader('p1');
    expect(g.power(ldr)).toBe(6000);
    play(g, g.find('p1', 'hand', NG));
    chooseIfAsked(g, [ldr]);
    expect(g.power(ldr)).toBe(8000);
  });

  it('the +2000 lasts through the opponent’s turn and ends at the start of my next turn', () => {
    const g = playGame();
    const ldr = g.leader('p1');
    play(g, g.find('p1', 'hand', NG));
    chooseIfAsked(g, [ldr]);
    act(g, { type: 'endTurn' }); // p1 ends; Leader would add Life, but cannot
    expect(g.power(ldr)).toBe(8000); // p2's turn: still boosted
    act(g, { type: 'endTurn' }); // p2 ends -> p1's turn
    expect(g.power(ldr)).toBe(6000);
  });

  it('"cannot add Life cards to your hand using your own effects": this Leader’s own End of Turn adds nothing', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', NG));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(3);
    expect(count(g, 'p1', 'hand')).toBe(0);
  });

  it('the Life restriction lasts only this turn: next turn the Leader adds Life again', () => {
    const g = playGame();
    play(g, g.find('p1', 'hand', NG));
    chooseIfAsked(g, [g.leader('p1')]);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' }); // p1's next turn ends
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('without playing it, the Leader’s End of Turn does add Life (control)', () => {
    const g = playGame({ hand: [SC.c1] });
    act(g, { type: 'endTurn' });
    expect(count(g, 'p1', 'life')).toBe(2);
  });

  it('Q&A: it can be played with no Life cards and still gives +2000', () => {
    const g = playGame({ life: [] });
    const ldr = g.leader('p1');
    play(g, g.find('p1', 'hand', NG));
    chooseIfAsked(g, [ldr]);
    expect(g.power(ldr)).toBe(8000);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([NG]);
  });

  it('[When Attacking] with 2 DON!!: K.O. a 3000-power Character', () => {
    const g = atkGame(2);
    attack(g, g.find('p1', 'characters', NG), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', SC.c1)]);
    finishBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toContain(SC.c1);
  });

  it('[When Attacking] a 4000-power Character is not a legal target', () => {
    const g = atkGame(2, [SC.c2, SC.c1]);
    attack(g, g.find('p1', 'characters', NG), g.leader('p2'));
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.c1)]);
  });

  it('[When Attacking] works on a rested Character, and "up to 1" allows choosing none', () => {
    const g = atkGame(2, [rested(SC.c1)]);
    attack(g, g.find('p1', 'characters', NG), g.leader('p2'));
    expect(choices(g)).toHaveLength(1);
    chooseNone(g);
    finishBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[DON!! x2]: with only 1 DON!! given, no K.O. is offered', () => {
    const g = atkGame(1);
    attack(g, g.find('p1', 'characters', NG), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    finishBattle(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[When Attacking] with no DON!! given does nothing', () => {
    const g = atkGame(0);
    attack(g, g.find('p1', 'characters', NG), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
  });
});
