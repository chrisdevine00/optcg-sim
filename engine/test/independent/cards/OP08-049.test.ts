/**
 * OP08-049 Speed Jil (Character, Blue, cost 4, 5000, Counter +1000, Slash, type Whitebeard Pirates).
 *
 * Card text: "[On Play] Reveal 1 card from the top of your deck and place it at the top or bottom of
 * your deck. If the revealed card's type includes "Whitebeard Pirates", this Character gains [Rush]
 * during this turn."
 *
 * Rules: a type "including" a name means any of its types contains it (so "Whitebeard Pirates
 * Allies" and "Former Whitebeard Pirates" count). A Character played this turn cannot attack unless
 * it has [Rush] (CR 3-7-4, 10-1-1). "During this turn" ends in the End Phase.
 */
import { describe, expect, it } from 'vitest';
import { canAttack, endTurn, play } from '../helpers.ts';
import { hasEvent, LEAD, myTurn, outcomes, RED, side } from './kit.ts';
import { deckOf, handOf, LD, NO, pickOpt, WB } from './helpers-op08-ind-g3.ts';

const JIL = 'OP08-049';

function game(top: string[], leader: string = LD.croc) {
  const g = myTurn(
    side(leader, NO.mohji1, {
      hand: [JIL],
      deck: [...top, NO.mohji1, NO.mohji1],
      costArea: { active: 4, rested: 0 },
    }),
    side(LEAD.luffy, RED),
  );
  play(g, g.find('p1', 'hand', JIL));
  return g;
}

const jil = (g: ReturnType<typeof game>) => g.find('p1', 'characters', JIL);

describe('OP08-049 Speed Jil: [On Play] reveal 1, top or bottom; Rush if it is a Whitebeard Pirates card', () => {
  it('a Whitebeard Pirates card on top: Jil gains Rush and may attack the turn it is played', () => {
    const g = game([WB.atmos4]);
    pickOpt(g, 'top');
    expect(g.card(jil(g)).keywords).toContain('Rush');
    expect(canAttack(g, jil(g), g.leader('p2'))).toBe(true);
  });

  it('a card that is not Whitebeard Pirates on top: no Rush, Jil cannot attack this turn', () => {
    const g = game([NO.hajrudin4]);
    pickOpt(g, 'top');
    expect(g.card(jil(g)).keywords).not.toContain('Rush');
    expect(canAttack(g, jil(g), g.leader('p2'))).toBe(false);
  });

  it('Rush is granted whichever way the card is placed (top or bottom)', () => {
    const g = game([WB.atmos4]);
    pickOpt(g, 'bottom');
    expect(g.card(jil(g)).keywords).toContain('Rush');
  });

  it('the revealed card goes back into the deck, on top or at the bottom, and no card is drawn', () => {
    const g = game([WB.atmos4]);
    const ends = outcomes(g, 'p1', (b) => `${deckOf(b).join(',')}|${handOf(b).join(',')}`);
    expect(ends).toEqual(
      new Set([
        `${WB.atmos4},${NO.mohji1},${NO.mohji1}|`,
        `${NO.mohji1},${NO.mohji1},${WB.atmos4}|`,
      ]),
    );
  });

  it('the revealed card is revealed to both players (CardRevealed)', () => {
    const g = game([WB.atmos4]);
    pickOpt(g, 'top');
    expect(hasEvent(g, 'CardRevealed', { card: WB.atmos4 })).toBe(true);
  });

  it('"type includes": Whitebeard Pirates Allies counts', () => {
    const g = game([WB.oars7]);
    pickOpt(g, 'top');
    expect(g.card(jil(g)).keywords).toContain('Rush');
  });

  it('"type includes": a card with several types counts when one of them is Whitebeard Pirates', () => {
    const g = game([WB.namule3]);
    pickOpt(g, 'top');
    expect(g.card(jil(g)).keywords).toContain('Rush');
  });

  it('the condition reads the revealed card, not the Leader: a Whitebeard Leader with a non-Whitebeard card gives no Rush', () => {
    const g = game([NO.hajrudin4], LD.marco);
    pickOpt(g, 'top');
    expect(g.card(jil(g)).keywords).not.toContain('Rush');
  });

  it('"during this turn": the Rush is gone once the turn has ended', () => {
    const g = game([WB.atmos4]);
    pickOpt(g, 'top');
    endTurn(g);
    expect(g.card(jil(g)).keywords).not.toContain('Rush');
  });
});
