/**
 * OP01-074 Bartholomew Kuma (Blue Character, cost 4, 5000, Counter +1000, {Revolutionary Army}/{The Seven Warlords of the Sea}).
 * Card text: "[Blocker] [On K.O.] Play up to 1 [Pacifista] with a cost of 4 or less from your hand."
 */
import { describe, expect, it } from 'vitest';
import {
  at,
  atMain,
  attack,
  C4,
  chars,
  choose,
  chooseNone,
  endBattle,
  hand,
  kind,
  offered,
  playFromHand,
  pos,
  S4,
  trash,
  VN,
  act,
  restedDon,
} from './helpers-op01-ind-g4.ts';

const U = C4.kuma;
const PAC = C4.pacifista;

/** p2's 6000 power Hajrudin attacks p1's Leader; p1 blocks with Kuma (5000) and loses the battle. */
function kumaBlocksAndDies(p1hand: string[], atk: string = VN.c4) {
  const g = pos({ characters: [U], hand: p1hand }, { characters: [atk] }, 'p2');
  attack(g, at(g, 'p2', 'characters', atk), g.leader('p1'));
  act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
  endBattle(g);
  return g;
}

describe('OP01-074 Bartholomew Kuma', () => {
  it('[Blocker]: rests to become the new target of the attack, so the Leader takes no damage', () => {
    const g = pos({ characters: [U] }, { characters: [VN.c1] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c1), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    expect(g.card(at(g, 'p1', 'characters', U)).rested).toBe(true);
    endBattle(g);
    expect(g.life('p1')).toBe(3);
    expect(chars(g, 'p1')).toEqual([U]);
  });

  it('[On K.O.]: K.O.’d while blocking, it plays [Pacifista] from the hand', () => {
    const g = kumaBlocksAndDies([PAC]);
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    choose(g, [at(g, 'p1', 'hand', PAC)]);
    expect(chars(g, 'p1')).toEqual([PAC]);
    expect(trash(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([]);
  });

  it('only [Pacifista] cards of the hand are offered, not other Characters of cost 4 or less', () => {
    const g = kumaBlocksAndDies([VN.c3, PAC, VN.c4]);
    expect(offered(g)).toEqual([PAC]);
  });

  it('the Pacifista is played for free: no DON!! is rested', () => {
    const g = kumaBlocksAndDies([PAC]);
    const before = restedDon(g, 'p1');
    choose(g, [at(g, 'p1', 'hand', PAC)]);
    expect(restedDon(g, 'p1')).toBe(before);
  });

  it('"up to 1": may play nothing; the Pacifista stays in the hand', () => {
    const g = kumaBlocksAndDies([PAC]);
    chooseNone(g);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([PAC]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('"up to 1": with two [Pacifista] in the hand only one is played', () => {
    const g = kumaBlocksAndDies([PAC, PAC]);
    choose(g, [at(g, 'p1', 'hand', PAC)]);
    expect(chars(g, 'p1')).toEqual([PAC]);
    expect(hand(g, 'p1')).toEqual([PAC]);
  });

  it('with no [Pacifista] in the hand nothing is played', () => {
    const g = kumaBlocksAndDies([VN.c3]);
    if (kind(g) === 'choose') {
      expect(offered(g)).toEqual([]);
      chooseNone(g);
    }
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([VN.c3]);
  });

  it('not K.O.’d (placed at the bottom of the deck by Mihawk): [On K.O.] does not activate', () => {
    const g = pos({ characters: [U], hand: [PAC] }, { hand: [S4.mihawk] }, 'p2');
    playFromHand(g, S4.mihawk);
    choose(g, [at(g, 'p1', 'characters', U)]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([PAC]);
    expect(atMain(g, 'p2')).toBe(true);
  });

  it('a Kuma that survives its battle does not trigger [On K.O.]', () => {
    const g = pos({ characters: [U], hand: [PAC] }, { characters: [VN.c2] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c2), g.leader('p1'));
    act(g, { type: 'block', blocker: at(g, 'p1', 'characters', U) });
    endBattle(g);
    expect(chars(g, 'p1')).toEqual([U]);
    expect(hand(g, 'p1')).toEqual([PAC]);
  });
});
