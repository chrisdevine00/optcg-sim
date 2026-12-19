/**
 * OP08-063 Charlotte Katakuri (Character, Purple, cost 6, 7000, Counter +1000, Strike, Big Mom Pirates).
 *
 * Card text: "[On Play] You may turn 1 card from the top of your Life cards face-down: Add up to 1
 * DON!! card from your DON!! deck and set it as active."
 *
 * Official Q&A (qa_op08 Q17): if the card chosen from the top of your Life is already face-down,
 * you cannot use this [On Play] effect.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, decision, play } from '../helpers.ts';
import {
  accept,
  decline,
  donOf,
  kind,
  LEAD,
  myTurn,
  offered,
  RED,
  settleYes,
  side,
} from './kit.ts';
import { LD, NO } from './helpers-op08-ind-g3.ts';

const KAT = 'OP08-063';

function game(life: PlayerSpec['life'], p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.kaido, NO.gordon1, {
      hand: [KAT],
      life,
      costArea: { active: 6, rested: 0 },
      donDeck: 4,
      ...p1,
    }),
    side(LEAD.luffy, RED),
  );
  play(g, g.find('p1', 'hand', KAT));
  return g;
}

const UP = (c: string) => ({ card: c, faceUp: true });

describe('OP08-063 Charlotte Katakuri: [On Play] turn the top Life face-down: add 1 DON!! active', () => {
  it('happy path: the top face-up Life card turns face-down and 1 DON!! is added active', () => {
    const g = game([UP(NO.mohji1), NO.mohji1, NO.mohji1]);
    if (offered(g, 'p1')) accept(g);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(false);
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 6, deck: 3 });
  });

  it('Q17: the top Life card is already face-down: the cost cannot be paid, no DON!! is added', () => {
    const g = game([NO.mohji1, UP(NO.mohji1), UP(NO.mohji1)]);
    if (offered(g, 'p1')) {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 6, deck: 4 });
  });

  it('only the top card is turned: the second Life card stays face-up', () => {
    const g = game([UP(NO.mohji1), UP(NO.sai2), NO.mohji1]);
    if (offered(g, 'p1')) accept(g);
    settleYes(g, 'p1');
    const life = g.zone('p1', 'life');
    expect(life[0]!.faceUp).toBe(false);
    expect(life[1]!.faceUp).toBe(true);
  });

  it('turning a Life card face-down does not remove it: the Life count is unchanged', () => {
    const g = game([UP(NO.mohji1), NO.mohji1, NO.mohji1]);
    if (offered(g, 'p1')) accept(g);
    settleYes(g, 'p1');
    expect(g.life('p1')).toBe(3);
  });

  it('"you may": declining leaves the Life face-up and adds no DON!!', () => {
    const g = game([UP(NO.mohji1), NO.mohji1, NO.mohji1]);
    if (offered(g, 'p1')) decline(g);
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(donOf(g, 'p1').deck).toBe(4);
    expect(kind(g)).toBe('main');
  });

  it('the added DON!! is active, not rested (the six that paid for Katakuri stay rested)', () => {
    const g = game([UP(NO.mohji1), NO.mohji1, NO.mohji1]);
    if (offered(g, 'p1')) accept(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').active).toBe(1);
    expect(decision(g)).toMatchObject({ kind: 'main' });
  });

  it('with no Life cards the cost cannot be paid', () => {
    const g = game([]);
    if (offered(g, 'p1')) {
      expect(g.legal().some((a) => a.type === 'optional' && a.accept)).toBe(false);
      act(g, { type: 'optional', accept: false });
    }
    expect(donOf(g, 'p1').deck).toBe(4);
  });

  it('with an empty DON!! deck nothing is added (no DON!! to add) and the game continues', () => {
    const g = game([UP(NO.mohji1), NO.mohji1], { donDeck: 0, costArea: { active: 10, rested: 0 } });
    if (offered(g, 'p1')) accept(g);
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').deck).toBe(0);
    expect(donOf(g, 'p1').active).toBe(4);
  });
});
