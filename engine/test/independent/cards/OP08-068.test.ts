/**
 * OP08-068 Charlotte Perospero (Character, Purple, cost 3, 5000, no Counter, Special, Big Mom Pirates).
 *
 * Card text: "[On K.O.] Add up to 1 DON!! card from your DON!! deck and rest it."
 * "[Trigger] DON!! −1 (You may return the specified number of DON!! cards from your field to your
 * DON!! deck.): Play this card."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, decision } from '../helpers.ts';
import { accept, donOf, offered, payDon, LEAD, RED, settleYes, side, theirTurn } from './kit.ts';
import { charsOf, handOf, LD, NO, strike, WB } from './helpers-op08-ind-g3.ts';

const PERO = 'OP08-068';

function ko(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.kaido, NO.gordon1, {
      characters: [{ card: PERO, rested: true }],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
  );
  strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', PERO));
  return g;
}

function triggerGame(p1: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(LD.kaido, NO.gordon1, {
      life: [PERO, NO.gordon1, NO.gordon1],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  act(g, { type: 'block', blocker: null });
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP08-068 Charlotte Perospero: [On K.O.] add 1 DON!! rested; [Trigger] DON!! −1: play this card', () => {
  it('[On K.O.] K.O.d in battle: 1 DON!! is added from the DON!! deck, rested', () => {
    const g = ko();
    settleYes(g, 'p1');
    expect(charsOf(g)).toEqual([]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });

  it('[On K.O.] adds nothing with an empty DON!! deck', () => {
    const g = ko({ costArea: { active: 10, rested: 0 } });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 0 });
  });

  it('[On K.O.] is not used when Perospero is not K.O.d (a different Character of yours is)', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, { characters: [PERO, { card: NO.sai2, rested: true }] }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    strike(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', NO.sai2));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').rested).toBe(0);
  });

  it('[Trigger] DON!! −1: Perospero is played from Life, 1 DON!! goes back to the DON!! deck', () => {
    const g = triggerGame();
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(charsOf(g)).toEqual([PERO]);
    expect(donOf(g, 'p1').deck).toBe(9);
    expect(g.life('p1')).toBe(2);
  });

  it('[Trigger] not activated: the card is added to the hand, DON!! unchanged', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: false });
    expect(handOf(g)).toEqual([PERO]);
    expect(charsOf(g)).toEqual([]);
    expect(donOf(g, 'p1').deck).toBe(8);
  });

  it('[Trigger] with no DON!! on your field the cost cannot be paid: it is not played', () => {
    const g = triggerGame({ costArea: { active: 0, rested: 0 } });
    expect(g.legal().some((a) => a.type === 'trigger' && a.activate)).toBe(false);
    act(g, { type: 'trigger', activate: false });
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toEqual([PERO]);
  });

  it('the DON!! −1 of the [Trigger] may be paid from rested DON!!', () => {
    const g = triggerGame({ costArea: { active: 0, rested: 2 } });
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costRested');
    expect(charsOf(g)).toEqual([PERO]);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1 });
  });

  it('a Perospero played by its [Trigger] is a normal Character: when K.O.d later it adds DON!! (it has [On K.O.])', () => {
    const g = triggerGame();
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1);
    expect(g.card(g.find('p1', 'characters', PERO)).power).toBe(5000);
  });
});
