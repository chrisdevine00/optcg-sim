/**
 * ST10-001 Trafalgar Law (Leader, Purple/Red, 5000, 4 Life, {Heart Pirates}).
 * "[Activate: Main] [Once Per Turn] DON!! -3: Place up to 1 of your opponent's Characters with 3000
 * power or less at the bottom of the owner's deck, and play up to 1 Character card with a cost of 4
 * or less from your hand."
 * Official Q&A: the play works with no target to place; the place works without playing; the effect
 * of OP05-100 Enel may replace the placing with trashing a Life card.
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  at,
  atMain,
  canActivate,
  choose,
  chooseNone,
  chars,
  choices,
  deck,
  hand,
  kind,
  payDon,
  pos,
  PW,
  ST10,
  VN,
  don,
  endTurn,
  skipEmpty,
  playFromHand as play,
  act,
  trash,
} from './helpers-st10-14-ind-g1.ts';

const U = ST10.law;

/** p1 Leader Law, 4 Life. `p1`/`p2` add to the sides. */
function g1(p1: Record<string, unknown> = {}, p2: Record<string, unknown> = {}) {
  return pos({ leader: U, life: ['OP02-060', 'OP02-060', 'OP02-060', 'OP02-060'], ...p1 }, p2);
}

describe('ST10-001 Trafalgar Law', () => {
  it('pays DON!! -3: three DON!! go back to the DON!! deck', () => {
    const g = g1({ hand: [VN.c3] }, { characters: [PW.p2000] });
    const before = don(g, 'p1');
    activate(g, g.leader('p1'));
    payDon(g, 3);
    expect(don(g, 'p1').deck).toBe(before.deck + 3);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(7);
  });

  it("places a Character with 3000 power or less (the boundary) at the bottom of its owner's deck", () => {
    const g = g1({}, { characters: [PW.p2000, VN.c1, VN.c3] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    expect(kind(g)).toBe('choose');
    // 5000 power (Marco) is not offered; 2000 and the 3000 boundary are.
    expect(choices(g)).not.toContain(at(g, 'p2', 'characters', VN.c3));
    expect(choices(g)).toContain(at(g, 'p2', 'characters', VN.c1));
    expect(choices(g)).toContain(at(g, 'p2', 'characters', PW.p2000));
    const n = deck(g, 'p2').length;
    choose(g, [at(g, 'p2', 'characters', VN.c1)]);
    expect(chars(g, 'p2').sort()).toEqual([PW.p2000, VN.c3].sort());
    expect(deck(g, 'p2').length).toBe(n + 1);
    expect(deck(g, 'p2').at(-1)).toBe(VN.c1);
  });

  it('plays up to 1 Character with cost 4 or less from hand, not cost 5, not an Event', () => {
    const g = g1({ hand: [VN.c4, VN.c5, 'ST10-015'] }, { characters: [PW.p2000] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    expect(kind(g)).toBe('choose');
    const offeredCards = choices(g)
      .map((i) => g.card(i).card)
      .sort();
    expect(offeredCards).toEqual([VN.c4]);
    choose(g, [at(g, 'p1', 'hand', VN.c4)]);
    expect(chars(g, 'p1')).toEqual([VN.c4]);
    expect(hand(g).sort()).toEqual(['ST10-015', VN.c5].sort());
  });

  it('the played Character costs no DON!! (played by the effect), only the -3 is paid', () => {
    const g = g1({ hand: [VN.c4] }, { characters: [PW.p2000] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    choose(g, [at(g, 'p1', 'hand', VN.c4)]);
    expect(don(g, 'p1').active + don(g, 'p1').rested).toBe(7);
    expect(don(g, 'p1').rested).toBe(0);
  });

  it('Q&A: the Character can be played even if the opponent has no Character with 3000 power or less', () => {
    const g = g1({ hand: [VN.c4] }, { characters: [VN.c5] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    // Nothing of the opponent's can be placed (7000 power): only the play remains.
    if (kind(g) === 'choose' && !choices(g).includes(at(g, 'p1', 'hand', VN.c4))) chooseNone(g);
    choose(g, [at(g, 'p1', 'hand', VN.c4)]);
    expect(chars(g, 'p1')).toEqual([VN.c4]);
    expect(chars(g, 'p2')).toEqual([VN.c5]);
  });

  it("Q&A: can place the opponent's Character without playing any Character from hand", () => {
    const g = g1({ hand: [VN.c4] }, { characters: [PW.p2000] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    choose(g, [at(g, 'p2', 'characters', PW.p2000)]);
    chooseNone(g);
    expect(chars(g, 'p2')).toEqual([]);
    expect(chars(g, 'p1')).toEqual([]);
    expect(hand(g)).toEqual([VN.c4]);
  });

  it('may place nothing and still play a Character ("up to 1" each)', () => {
    const g = g1({ hand: [VN.c3] }, { characters: [PW.p2000] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    chooseNone(g);
    choose(g, [at(g, 'p1', 'hand', VN.c3)]);
    expect(chars(g, 'p2')).toEqual([PW.p2000]);
    expect(chars(g, 'p1')).toEqual([VN.c3]);
  });

  it("does not offer the controller's own Characters as place targets", () => {
    const g = g1({ characters: [PW.p2000] }, { characters: [VN.c1] });
    activate(g, g.leader('p1'));
    payDon(g, 3);
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', VN.c1)]);
  });

  it('[Once Per Turn]: cannot activate a second time in the same turn', () => {
    const g = g1({}, {});
    activate(g, g.leader('p1'));
    payDon(g, 3);
    skipEmpty(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, g.leader('p1'))).toBe(false);
  });

  it('can be used again on the next turn of its controller', () => {
    const g = g1({}, {});
    activate(g, g.leader('p1'));
    payDon(g, 3);
    skipEmpty(g);
    endTurn(g);
    endTurn(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(canActivate(g, g.leader('p1'))).toBe(true);
  });

  it('needs DON!! -3: with only 2 DON!! on the field it cannot be activated', () => {
    const g = g1({ costArea: { active: 2, rested: 0 } }, { characters: [PW.p2000] });
    expect(abilities(g, g.leader('p1'))).toEqual([]);
  });

  // OP05-100 Enel is not scripted yet (OP-05 is not done), so this Q&A cannot run: skipped, not a disagreement.
  it.skip("Q&A (ST10-001/OP05-100): the opponent may use Enel's replacement (trash a Life) instead of the placing", () => {
    // ST35-002 Lindbergh ([On Play] -3000 power, cost 4) twice takes Enel from 7000 to 1000.
    const g = g1(
      { hand: ['ST35-002', 'ST35-002'] },
      { characters: ['OP05-100'], life: ['OP02-060', 'OP02-060', 'OP02-060'] },
    );
    for (let i = 0; i < 2; i++) {
      play(g, 'ST35-002');
      choose(g, [at(g, 'p2', 'characters', 'OP05-100')]);
    }
    expect(g.power(at(g, 'p2', 'characters', 'OP05-100'))).toBe(1000);
    activate(g, g.leader('p1'));
    payDon(g, 3);
    choose(g, [at(g, 'p2', 'characters', 'OP05-100')]);
    skipEmpty(g);
    // p2 is asked whether to trash the top Life card instead.
    expect(g.decider).toBe('p2');
    expect(kind(g)).toBe('optional');
    act(g, { type: 'optional', accept: true });
    expect(chars(g, 'p2')).toEqual(['OP05-100']);
    expect(g.zone('p2', 'life')).toHaveLength(2);
    expect(trash(g, 'p2')).toEqual(['OP02-060']);
  });
});
