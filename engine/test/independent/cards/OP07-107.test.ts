/**
 * OP07-107 Franky (Character, Yellow, cost 4, 5000, Counter +2000, types Straw Hat Crew / Egghead).
 * No effect text on the field.
 *
 * Card text (cards/data):
 *   "[Trigger] Draw 1 card. Then, if you have 1 or less Life cards, play this card."
 *
 * Rules: the Trigger card has left the Life area when its effect resolves, so the Life count is
 * the cards remaining. Q29: with 2 or more Life cards you draw 1 and the card is trashed (the
 * [Trigger] default). The condition is on Life only, not on the Leader.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import { count, LEAD, RED, settleYes, side, theirTurn, VAN } from './kit.ts';
import { C, LD } from './helpers-op07-ind-g4.ts';

function trig(lifeAfter: number, leader: string = LD.vegapunk) {
  const g = theirTurn(
    side(leader, VAN.mohji, {
      life: [C.franky, ...fill(VAN.mohji, lifeAfter)],
      hand: [VAN.sai],
      deck: [VAN.hajrudin, ...fill(VAN.sunny, 10)],
    }),
    side(LEAD.luffy, RED),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP07-107 Franky: [Trigger] draw 1, then play this card if 1 or less Life', () => {
  it('1 Life left: draws 1 card, then Franky is played', () => {
    const g = trig(1);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([VAN.hajrudin, VAN.sai].sort());
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.franky]);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('0 Life left: it is played too', () => {
    const g = trig(0);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.franky]);
  });

  it('Q29: 2 Life left: draw 1 and Franky is trashed, not played', () => {
    const g = trig(2);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([C.franky]);
  });

  it('3 Life left: still draws 1, still not played', () => {
    const g = trig(3);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(count(g, 'p1', 'hand')).toBe(2);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the play does not depend on the Leader (a non-Egghead Leader works)', () => {
    const g = trig(1, LD.lucci);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([C.franky]);
  });

  it('the draw comes from the top of the deck', () => {
    const g = trig(1);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.zone('p1', 'deck')).toHaveLength(10);
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(VAN.hajrudin);
  });

  it('the played Franky is active', () => {
    const g = trig(1);
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1', 0);
    expect(g.card(g.find('p1', 'characters', C.franky)).rested).toBe(false);
  });

  it('declining the Trigger adds Franky to hand with no draw', () => {
    const g = trig(1);
    act(g, { type: 'trigger', activate: false });
    expect(
      g
        .zone('p1', 'hand')
        .map((c) => c.card)
        .sort(),
    ).toEqual([C.franky, VAN.sai].sort());
    expect(g.zone('p1', 'deck')).toHaveLength(11);
  });
});
