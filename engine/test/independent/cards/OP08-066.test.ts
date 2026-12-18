/**
 * OP08-066 Charlotte Brulee (Character, Purple, cost 4, 1000, Counter +1000, Special, Big Mom Pirates).
 *
 * Card text: "[Blocker] (After your opponent declares an attack, you may rest this card to make it the
 * new target of the attack.) [On K.O.] Add up to 1 DON!! card from your DON!! deck and rest it."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, blockers } from '../helpers.ts';
import { donOf, kind, LEAD, RED, settleYes, side, theirTurn } from './kit.ts';
import { LD, NO, strike, strikeBlocked, WB } from './helpers-op08-ind-g3.ts';

const BRU = 'OP08-066';

function game(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  return theirTurn(
    side(LD.kaido, NO.gordon1, { characters: [BRU], costArea: { active: 2, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, { characters: [WB.thatch6], ...p2 }),
  );
}
const bru = (g: ReturnType<typeof game>) => g.find('p1', 'characters', BRU);
const thatch = (g: ReturnType<typeof game>) => g.find('p2', 'characters', WB.thatch6);

describe('OP08-066 Charlotte Brulee: [Blocker]; [On K.O.] add 1 DON!! from the DON!! deck, rested', () => {
  it('[Blocker]: it may be declared as the new target when the Leader is attacked', () => {
    const g = game();
    attack(g, thatch(g), g.leader('p1'));
    expect(blockers(g)).toEqual([bru(g)]);
  });

  it('K.O.d while blocking: 1 DON!! is added from the DON!! deck, and it enters rested', () => {
    const g = game();
    strikeBlocked(g, thatch(g), g.leader('p1'), bru(g));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([BRU]);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });

  it('K.O.d while being attacked as a rested Character: same effect', () => {
    const g = game({ characters: [{ card: BRU, rested: true }] });
    strike(g, thatch(g), bru(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 1, deck: 7 });
  });

  it('"up to 1": exactly one DON!! is added, not more', () => {
    const g = game();
    strikeBlocked(g, thatch(g), g.leader('p1'), bru(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').deck).toBe(7);
  });

  it('with an empty DON!! deck nothing is added and the game goes on', () => {
    const g = game({ costArea: { active: 10, rested: 0 } });
    strikeBlocked(g, thatch(g), g.leader('p1'), bru(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 10, rested: 0, deck: 0 });
    expect(['main', 'trigger', 'block', 'counter']).toContain(kind(g) ?? 'none');
  });

  it('it does not fire when it is not K.O.d: a Character of yours being K.O.d instead adds nothing', () => {
    const g = game({ characters: [BRU, { card: NO.sai2, rested: true }] });
    strike(g, thatch(g), g.find('p1', 'characters', NO.sai2));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ rested: 0, deck: 8 });
  });

  it('the block rests Brulee, and a Brulee that blocked and was not K.O.d would stay rested (no DON!! added)', () => {
    const g = game({}, { characters: [{ card: NO.sunny1 }] });
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', NO.sunny1),
      target: g.leader('p1'),
    });
    expect(blockers(g)).toEqual([bru(g)]);
    act(g, { type: 'block', blocker: bru(g) });
    expect(g.card(bru(g)).rested).toBe(true);
  });
});
