/**
 * OP01-003 Monkey.D.Luffy (Leader, Green/Red, 5000, 4 Life, {Straw Hat Crew}/{Supernovas}).
 * "[Activate: Main] [Once Per Turn] (4): Set up to 1 of your "Supernovas" or "Straw Hat Crew" type
 * Character cards with a cost of 5 or less as active. It gains +1000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  attack,
  canAttack,
  choiceCards,
  choose,
  chooseNone,
  don,
  endTurn,
  kind,
  myTurn,
  noDefence,
  SG,
  side,
} from './helpers-op01-ind-g1.ts';

const SHC4 = 'ST01-010'; // Red, cost 4, 6000, {Straw Hat Crew}. Vanilla.
const SHC3 = 'ST01-008'; // Red, cost 3, 5000, {Straw Hat Crew}. Vanilla.
const NOVA = 'OP01-008'; // Cavendish: Red, cost 4, 5000, {Beautiful Pirates}/{Supernovas}. [On Play] only.

function game(chars: (string | object)[], active = 4) {
  return myTurn(
    side('OP01-003', SG.red1, { characters: chars as never, costArea: { active, rested: 0 } }),
    side(SG.blueLeader, SG.blue1, { characters: [SG.blue1] }),
  );
}

describe('OP01-003 Luffy (Leader): [Activate: Main] set a Supernovas/Straw Hat Crew Character active, +1000', () => {
  it('sets a rested {Straw Hat Crew} Character active and gives it +1000', () => {
    const g = game([{ card: SHC4, rested: true }]);
    const c = g.find('p1', 'characters', SHC4);
    activate(g, g.leader('p1'));
    choose(g, [c]);
    expect(g.card(c).rested).toBe(false);
    expect(g.power(c)).toBe(7000);
  });

  it('works on a {Supernovas} Character (no Straw Hat Crew type)', () => {
    const g = game([{ card: NOVA, rested: true }]);
    const c = g.find('p1', 'characters', NOVA);
    activate(g, g.leader('p1'));
    choose(g, [c]);
    expect(g.card(c).rested).toBe(false);
    expect(g.power(c)).toBe(6000);
  });

  it('pays 4 DON!! (rested)', () => {
    const g = game([{ card: SHC4, rested: true }]);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SHC4)]);
    expect(don(g, 'p1').active).toBe(0);
    expect(don(g, 'p1').rested).toBe(4);
  });

  it('a Character of another type (Marco, {Former Whitebeard Pirates}) is not offered', () => {
    const g = game([
      { card: SG.red3, rested: true },
      { card: SHC3, rested: true },
    ]);
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual([SHC3]);
  });

  it('a cost 6 {Straw Hat Crew} Character is not offered, a cost 5 one is (boundary)', () => {
    // OP05-065: Purple, cost 6, 8000, {Straw Hat Crew}. OP02-039: Green, cost 5, 7000, {FILM}/{Straw Hat Crew}.
    const g = game([
      { card: 'OP05-065', rested: true },
      { card: 'OP02-039', rested: true },
    ]);
    activate(g, g.leader('p1'));
    expect(choiceCards(g)).toEqual(['OP02-039']);
  });

  it('only Character cards: the Leader itself (also Straw Hat Crew) is not offered', () => {
    const g = game([{ card: SHC4, rested: true }]);
    activate(g, g.leader('p1'));
    const leader = g.leader('p1');
    expect(choiceCards(g)).toEqual([SHC4]);
    expect(g.legal().some((a) => a.type === 'pick' && a.choice === leader)).toBe(false);
  });

  it('"up to 1": choosing none sets nothing active and gives no power', () => {
    const g = game([{ card: SHC4, rested: true }]);
    const c = g.find('p1', 'characters', SHC4);
    activate(g, g.leader('p1'));
    chooseNone(g);
    expect(g.card(c).rested).toBe(true);
    expect(g.power(c)).toBe(6000);
  });

  it('[Once Per Turn]: not offered a second time (with 8 DON!! available)', () => {
    const g = game([{ card: SHC4, rested: true }], 8);
    activate(g, g.leader('p1'));
    choose(g, [g.find('p1', 'characters', SHC4)]);
    expect(kind(g)).toBe('main');
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('needs 4 active DON!!: with 3 it is not offered', () => {
    const g = game([{ card: SHC4, rested: true }], 3);
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  it('a Character that attacked can attack again after being set active', () => {
    const g = game([SHC4]);
    const c = g.find('p1', 'characters', SHC4);
    attack(g, c, g.leader('p2'));
    noDefence(g);
    expect(canAttack(g, c, g.leader('p2'))).toBe(false);
    activate(g, g.leader('p1'));
    choose(g, [c]);
    expect(canAttack(g, c, g.leader('p2'))).toBe(true);
  });

  it('the +1000 lasts this turn only', () => {
    const g = game([SHC4]);
    const c = g.find('p1', 'characters', SHC4);
    activate(g, g.leader('p1'));
    choose(g, [c]);
    expect(g.power(c)).toBe(7000);
    endTurn(g);
    endTurn(g);
    expect(g.power(c)).toBe(6000);
  });
});
