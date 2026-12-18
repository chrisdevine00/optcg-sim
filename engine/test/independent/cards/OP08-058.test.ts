/**
 * OP08-058 Charlotte Pudding (Leader, Purple/Yellow, 5000, 4 Life, type Big Mom Pirates).
 *
 * Card text (cards/data):
 *   "[When Attacking] You may turn 2 cards from the top of your Life cards face-up: Add up to 1 DON!!
 *    card from your DON!! deck and rest it."
 *
 * Rules: a "You may ...:" cost is optional and is paid first; "turn 2 cards from the top face-up"
 * needs the top 2 Life cards to be face-down (QA-OP08 Q15: the number form of the cost needs them
 * face-down). Turning a card face-up does not move it, so the Life count is unchanged. The DON!! is
 * added rested (CR 6-5-6-1) and "up to 1" may be 0.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, noDefence } from '../helpers.ts';
import { donOf, kind, offered, skipUnusable } from './kit.ts';
import { myTurn, optionIds, pickOpt, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { CardPlacement, PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const PUDDING = 'OP08-058';
const PURPLE = 'ST05-007';

const up = (card = PURPLE): CardPlacement => ({ card, faceUp: true });

function game(p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(PUDDING, PURPLE, {
      life: [PURPLE, PURPLE, PURPLE],
      costArea: { active: 3, rested: 0 },
      ...p1,
    }),
    side(SC.luffy, RED, { characters: [SC.komachiyo] }),
  );
}

const faces = (g: TestGame) => g.zone('p1', 'life').map((c) => c.faceUp);

/** Attack with the Leader and answer the [When Attacking] prompt. */
function swing(g: TestGame, use: boolean | null): void {
  attack(g, g.leader('p1'), g.leader('p2'));
  skipUnusable(g, 'p1');
  if (offered(g, 'p1') && use !== null) act(g, { type: 'optional', accept: use });
  if (kind(g) === 'choose' && optionIds(g).length) pickOpt(g, '1');
}

describe('OP08-058 Charlotte Pudding: [When Attacking] turn 2 Life face-up: add up to 1 DON!! rested', () => {
  it('happy path: the top 2 Life cards turn face-up and 1 rested DON!! is added', () => {
    const g = game();
    swing(g, true);
    expect(faces(g)).toEqual([true, true, false]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 1, deck: 6 });
  });

  it('it is optional: declining changes nothing', () => {
    const g = game();
    swing(g, false);
    expect(faces(g)).toEqual([false, false, false]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });

  it('the Life count is unchanged: the cards turn over, they do not leave the Life area', () => {
    const g = game();
    swing(g, true);
    expect(g.life('p1')).toBe(3);
  });

  it('QA-OP08 Q15: the cost needs the top 2 to be face-down; a face-up top card means it cannot be paid', () => {
    const g = game({ life: [up(), PURPLE, PURPLE] });
    swing(g, true);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expect(faces(g)).toEqual([true, false, false]);
  });

  it('QA-OP08 Q15: the second Life card face-up also blocks the cost', () => {
    const g = game({ life: [PURPLE, up(), PURPLE] });
    swing(g, true);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
  });

  it('with only 1 Life card the cost cannot be paid', () => {
    const g = game({ life: [PURPLE] });
    swing(g, true);
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expect(faces(g)).toEqual([false]);
  });

  it('with exactly 2 face-down Life cards the cost can be paid', () => {
    const g = game({ life: [PURPLE, PURPLE] });
    swing(g, true);
    expect(faces(g)).toEqual([true, true]);
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('"up to 1": adding 0 DON!! is allowed (the cost is already paid)', () => {
    const g = game();
    attack(g, g.leader('p1'), g.leader('p2'));
    act(g, { type: 'optional', accept: true });
    expect(optionIds(g)).toContain('0');
    pickOpt(g, '0');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 7 });
    expect(faces(g)).toEqual([true, true, false]);
  });

  it('it triggers on the Leader’s attack only: a Character attack asks nothing', () => {
    const h = myTurn(
      side(PUDDING, PURPLE, {
        life: [PURPLE, PURPLE, PURPLE],
        characters: [SC.sai],
        costArea: { active: 3, rested: 0 },
      }),
      side(SC.luffy, RED, { characters: [SC.komachiyo] }),
    );
    attack(h, h.find('p1', 'characters', SC.sai), h.leader('p2'));
    expect(decision(h)?.kind).not.toBe('optional');
    expect(faces(h)).toEqual([false, false, false]);
  });

  it('next turn the top 2 Life cards are face-up from the last use, so the cost is blocked (Q15 again)', () => {
    const g = game();
    swing(g, true);
    expect(donOf(g, 'p1').rested).toBe(1);
    noDefence(g);
    endTurn(g);
    endTurn(g);
    // next own turn, DON!! refreshed; the top two cards are now face-up, so the cost is blocked (Q15)
    attack(g, g.leader('p1'), g.leader('p2'));
    skipUnusable(g, 'p1');
    expect(offered(g, 'p1')).toBe(false);
  });
});
