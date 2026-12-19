/**
 * EB01-002 Izo (Character, Red, cost 5, 7000, {Land of Wano}/{Whitebeard Pirates}).
 *
 * Card text (cards/data):
 *   "[On Play] Give up to 1 rested DON!! card to your Leader or 1 of your Characters.
 *    [On Your Opponent's Attack] [Once Per Turn] You may trash 1 card from your hand: If your
 *    Leader has the [Land of Wano] or [Whitebeard Pirates] type, give up to 1 of your opponent's
 *    Leader or Character cards -2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  atMain,
  attack,
  C,
  choiceCards,
  choose,
  chooseNone,
  decline,
  don,
  inst,
  kind,
  LD,
  myTurn,
  offered,
  passBlock,
  passCounter,
  payWith,
  playFromHand,
  side,
  theirTurn,
} from './helpers-eb01-ind-g1.ts';

const ME = 'EB01-002';

/** p1's Main Phase: Izo in hand, `rested` rested DON!! besides the 5 active that pay for it. */
function playGame(rested: number, chars: string[] = [C.c3]) {
  return myTurn(
    side(LD.luffy, C.gordon, {
      hand: [ME],
      characters: chars,
      costArea: { active: 5, rested },
    }),
    side(LD.kaido, C.mohji),
  );
}

/** p2's turn; Izo is on p1's field; p2's Leader attacks p1's Leader. `leader` is p1's Leader. */
function defend(leader: string, hand: string[] = [C.sunny], oppChars: string[] = []) {
  const g = theirTurn(
    side(leader, C.gordon, { characters: [ME, C.c3], hand }),
    side(LD.kaido, C.mohji, { characters: oppChars }),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  return g;
}

describe('EB01-002 Izo [On Play]: give up to 1 rested DON!!', () => {
  it('gives a rested DON!! to the Leader: it ends up on the Leader and leaves the rested pool', () => {
    const g = playGame(2);
    playFromHand(g, ME);
    expect(kind(g)).toBe('choose');
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
    expect(don(g, 'p1').rested).toBe(6); // 5 paid + 2 rested - 1 given
  });

  it('gives it to one of my Characters instead (Leader or Character both offered)', () => {
    const g = playGame(1);
    playFromHand(g, ME);
    expect(choiceCards(g)).toEqual([ME, C.c3, LD.luffy].sort());
    choose(g, [inst(g, 'p1', 'characters', C.c3)]);
    expect(g.card(inst(g, 'p1', 'characters', C.c3)).don).toBe(1);
    expect(g.card(g.leader('p1')).don).toBe(0);
  });

  it('"up to 1": choosing nothing gives no DON!!', () => {
    const g = playGame(2);
    playFromHand(g, ME);
    chooseNone(g);
    expect(g.card(g.leader('p1')).don).toBe(0);
    expect(don(g, 'p1').rested).toBe(7);
  });

  it('with no rested DON!! (the cost DON!! are the only rested ones after paying) it is still a rested card: gives one', () => {
    // Paying 5 rests 5 DON!!, so a rested DON!! always exists after playing Izo from active DON!!.
    const g = playGame(0);
    playFromHand(g, ME);
    choose(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(1);
  });

  it('the Leader is not the only target when no Characters exist: Izo itself is offered', () => {
    const g = playGame(1, []);
    playFromHand(g, ME);
    expect(choiceCards(g)).toEqual([ME, LD.luffy].sort());
  });
});

describe("EB01-002 Izo [On Your Opponent's Attack]: trash 1: -2000", () => {
  it('Whitebeard Pirates Leader: trash 1, the attacking Leader gets -2000 (5000 -> 3000)', () => {
    const g = defend(LD.newgate);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', C.sunny)]);
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.sunny]);
  });

  it('Land of Wano Leader works too', () => {
    const g = defend(LD.yamato);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    payWith(g, [g.find('p1', 'hand', C.sunny)]);
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it("the target may be one of the opponent's Characters as well as the Leader", () => {
    const g = defend(LD.newgate, [C.sunny], [C.c4]);
    accept(g);
    payWith(g, [g.find('p1', 'hand', C.sunny)]);
    expect(choiceCards(g)).toEqual([C.c4, LD.kaido].sort());
    choose(g, [inst(g, 'p2', 'characters', C.c4)]);
    expect(g.power(inst(g, 'p2', 'characters', C.c4))).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('a Leader of another type (Luffy: Straw Hat Crew / Supernovas): the Leader is not reduced', () => {
    const g = defend(LD.luffy);
    // Whether the engine offers the cost or not, the condition fails: no -2000 may land.
    if (offered(g, 'p1')) {
      accept(g);
      payWith(g, [g.find('p1', 'hand', C.sunny)]);
      if (kind(g) === 'choose') chooseNone(g);
    }
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('"You may": declining keeps the card in hand and gives no -2000', () => {
    const g = defend(LD.newgate);
    decline(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('with no card in hand the cost cannot be paid: nothing is offered', () => {
    const g = defend(LD.newgate, []);
    expect(offered(g, 'p1')).toBe(false);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('"during this turn": the -2000 is still on the Leader after the battle', () => {
    const g = defend(LD.newgate);
    accept(g);
    payWith(g, [g.find('p1', 'hand', C.sunny)]);
    choose(g, [g.leader('p2')]);
    passBlock(g);
    passCounter(g);
    expect(g.power(g.leader('p2'))).toBe(3000);
  });

  it('[Once Per Turn]: not offered again on a second attack in the same turn', () => {
    const g = defend(LD.newgate, [C.sunny, C.sunny], [C.c4]);
    accept(g);
    payWith(g, [g.find('p1', 'hand', C.sunny)]);
    choose(g, [g.leader('p2')]);
    passBlock(g);
    passCounter(g);
    expect(atMain(g, 'p2')).toBe(true);
    attack(g, inst(g, 'p2', 'characters', C.c4), g.leader('p1'));
    expect(offered(g, 'p1')).toBe(false);
    void act;
    void myTurn;
  });
});
