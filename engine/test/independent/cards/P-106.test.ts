/**
 * P-106 Monkey.D.Luffy (Yellow Character, cost 5, 6000, Counter +1000, {Straw Hat Crew}/{The Four Emperors}/{Egghead}).
 * "[End of Your Turn] You may turn 1 card from the top of your Life cards face-up: Set up to 1 of your
 *  {Egghead} type Characters as active.
 *  [Trigger] Draw 1 card and K.O. up to 1 of your opponent's Characters with a cost of 2 or less."
 * Q&A Q31: the End of Your Turn effect cannot be used when the top Life card is already face-up.
 */
import { describe, expect, it } from 'vitest';
import {
  type Side,
  accept,
  act,
  at,
  attack,
  chars,
  choose,
  chooseNone,
  decision,
  decline,
  endTurn,
  hand,
  kind,
  offered,
  passBlock,
  pos,
  S,
  VN,
} from './helpers-prest-ind-g2.ts';

const U = 'P-106';
const M = VN.mohji;
/** Face-up flags of my Life cards, top first. */
const faceUps = (g: ReturnType<typeof pos>) => g.zone('p1', 'life').map((c) => c.faceUp);

/** My board: Luffy, a rested Egghead Franky, a rested non-Egghead, a rested Egghead Stussy. */
const board = (life: NonNullable<Side['life']> = [M, M, M]) =>
  pos({
    life,
    characters: [
      U,
      { card: S.egg5, rested: true },
      { card: VN.c3, rested: true },
      { card: S.egg3, rested: true },
    ],
  });

describe('P-106 Monkey.D.Luffy [End of Your Turn]', () => {
  it('at the end of my turn I am asked whether to turn my top Life card face-up', () => {
    const g = board();
    endTurn(g);
    expect(kind(g)).toBe('optional');
    expect(decision(g)?.player).toBe('p1');
  });

  it('accepting turns only the top Life card face-up and sets the chosen {Egghead} Character active', () => {
    const g = board();
    endTurn(g);
    accept(g);
    choose(g, [at(g, 'p1', 'characters', S.egg5)]);
    expect(faceUps(g)).toEqual([true, false, false]);
    expect(g.card(at(g, 'p1', 'characters', S.egg5)).rested).toBe(false);
    // The other rested Characters stay rested.
    expect(g.card(at(g, 'p1', 'characters', S.egg3)).rested).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', VN.c3)).rested).toBe(true);
  });

  it('offers only {Egghead} Characters (Luffy himself is one), not other types', () => {
    const g = board();
    endTurn(g);
    accept(g);
    expect(offered(g)).toEqual([U, S.egg5, S.egg3].sort());
  });

  it('"up to 1": may set none (the Life card was still turned face-up as the cost)', () => {
    const g = board();
    endTurn(g);
    accept(g);
    chooseNone(g);
    expect(faceUps(g)).toEqual([true, false, false]);
    expect(g.card(at(g, 'p1', 'characters', S.egg5)).rested).toBe(true);
  });

  it('declining: no Life card is turned and nothing is set active', () => {
    const g = board();
    endTurn(g);
    decline(g);
    expect(faceUps(g)).toEqual([false, false, false]);
    expect(g.card(at(g, 'p1', 'characters', S.egg5)).rested).toBe(true);
  });

  it('Q&A Q31: with the top Life card already face-up the effect cannot be used (no question)', () => {
    const g = board([{ card: M, faceUp: true }, M, M]);
    endTurn(g);
    expect(decision(g)?.player).toBe('p2');
    expect(g.card(at(g, 'p1', 'characters', S.egg5)).rested).toBe(true);
    expect(faceUps(g)).toEqual([true, false, false]);
  });

  it('only the TOP card matters: top face-down with a face-up card below it can be used', () => {
    const g = board([M, { card: M, faceUp: true }, M]);
    endTurn(g);
    expect(kind(g)).toBe('optional');
    accept(g);
    choose(g, [at(g, 'p1', 'characters', S.egg5)]);
    expect(faceUps(g)).toEqual([true, true, false]);
  });

  it('with no Life cards it cannot be used', () => {
    const g = board([]);
    endTurn(g);
    expect(decision(g)?.player).toBe('p2');
    expect(g.card(at(g, 'p1', 'characters', S.egg5)).rested).toBe(true);
  });

  it('only at the end of MY turn: nothing is asked at the end of the opponent turn', () => {
    const g = pos({ life: [M, M, M], characters: [U, { card: S.egg5, rested: true }] }, {}, 'p2');
    act(g, { type: 'endTurn' });
    expect(faceUps(g)).toEqual([false, false, false]);
    expect(decision(g)?.player).toBe('p1');
    expect(decision(g)?.kind).toBe('main');
  });
});

describe('P-106 Monkey.D.Luffy [Trigger]', () => {
  /** p2 hits my Leader; Luffy is the top Life card. Stops at the Trigger decision. */
  function revealed(p2chars: string[]) {
    const g = pos({ life: [U, M, M] }, { characters: [VN.c3, ...p2chars] }, 'p2');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    return g;
  }

  it('draws 1 card and offers Characters with cost 2 or less (cost 2 is the boundary, cost 3 is out)', () => {
    const g = revealed([VN.c2, VN.c1]);
    act(g, { type: 'trigger', activate: true });
    expect(hand(g)).toHaveLength(1);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c2, VN.c1].sort());
  });

  it('K.O.s the chosen Character', () => {
    const g = revealed([VN.c2]);
    act(g, { type: 'trigger', activate: true });
    choose(g, [at(g, 'p2', 'characters', VN.c2)]);
    expect(chars(g, 'p2')).toEqual([VN.c3]);
  });

  it('"up to 1": may K.O. none (the card is still drawn)', () => {
    const g = revealed([VN.c2]);
    act(g, { type: 'trigger', activate: true });
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([VN.c3, VN.c2]);
    expect(hand(g)).toHaveLength(1);
  });

  it('with no eligible target the card is still drawn', () => {
    const g = revealed([]);
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose') chooseNone(g);
    expect(hand(g)).toHaveLength(1);
  });

  it('declining the [Trigger]: Luffy goes to my hand and nothing is drawn or K.O.d', () => {
    const g = revealed([VN.c2]);
    act(g, { type: 'trigger', activate: false });
    expect(hand(g)).toEqual([U]);
    expect(chars(g, 'p2')).toEqual([VN.c3, VN.c2]);
  });
});
