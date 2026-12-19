/**
 * OP08-076 It's to Die For (Event, Purple, cost 3, types The Four Emperors / Big Mom Pirates).
 *
 * Card text (cards/data):
 *   "[Main] Add up to 1 DON!! card from your DON!! deck and set it as active. Then, if your opponent
 *    has a Character with 6000 power or more, add up to 1 DON!! card from your DON!! deck and set it
 *    as active.
 *    [Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 *
 * Rules: DON!! added "set as active" enter the cost area active (CR 6-5-6); "6000 power or more" is
 * inclusive and reads current power; the opponent's Character may be rested. When DON!! are added
 * "up to N" the engine asks a count (E-Q11); the tests take the most.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence, play, takeMost } from '../helpers.ts';
import { decision } from '../helpers.ts';
import { donOf, kind, settleYes, theirTurn } from './kit.ts';
import { myTurn, optionIds, pickOpt, RED, SC, side } from './helpers-op08-ind-g1.ts';
import type { PlayerSpec } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';

const EVT = 'OP08-076';
const PURPLE = 'ST05-007';

function game(p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.katakuriLeader, PURPLE, { hand: [EVT], costArea: { active: 3, rested: 0 }, ...p1 }),
    side(SC.luffy, RED, p2),
  );
}

/** Play the event and take as many DON!! as each prompt allows. */
function cast(g: TestGame): void {
  play(g, g.find('p1', 'hand', EVT));
  for (let i = 0; i < 4 && decision(g)?.kind === 'choose' && optionIds(g).length; i++) takeMost(g);
}

describe('OP08-076 It’s to Die For: [Main] add 1 active DON!!, +1 more if the opponent has a Character with 6000+', () => {
  it('no 6000+ opposing Character: exactly 1 active DON!! is added', () => {
    const g = game({ characters: [SC.marco] });
    cast(g);
    // 3 DON!! rested to pay, then +1 active
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, rested: 3, deck: 6 });
    expect(kind(g)).toBe('main');
  });

  it('a 6000-power opposing Character is enough ("or more" is inclusive): 2 active DON!! are added', () => {
    const g = game({ characters: [SC.hajrudin] });
    cast(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, rested: 3, deck: 5 });
  });

  it('a 5000-power Character is not enough', () => {
    const g = game({ characters: [SC.marco, SC.sai] });
    cast(g);
    expect(donOf(g, 'p1').active).toBe(1);
  });

  it('a bigger Character (9000) also counts, and still only 1 extra DON!! is added', () => {
    const g = game({ characters: [SC.littleOars, SC.hajrudin] });
    cast(g);
    expect(donOf(g, 'p1')).toMatchObject({ active: 2, deck: 5 });
  });

  it('a rested 6000-power Character still counts', () => {
    const g = game({ characters: [{ card: SC.hajrudin, rested: true }] });
    cast(g);
    expect(donOf(g, 'p1').active).toBe(2);
  });

  it('only the opponent’s Characters are checked: my own 9000 Character does not give the bonus', () => {
    const g = game({ characters: [SC.marco] }, { characters: [SC.littleOars] });
    cast(g);
    expect(donOf(g, 'p1').active).toBe(1);
  });

  it('the DON!! are added active, not rested: they can pay for something right away', () => {
    const g = game({ characters: [SC.marco] }, { hand: [EVT, SC.komachiyo] });
    cast(g);
    play(g, g.find('p1', 'hand', SC.komachiyo));
    expect(donOf(g, 'p1')).toMatchObject({ active: 0, rested: 4 });
  });

  it('"up to 1": the DON!! count prompt allows adding 0', () => {
    const g = game({ characters: [SC.marco] });
    play(g, g.find('p1', 'hand', EVT));
    if (decision(g)?.kind === 'choose' && optionIds(g).length) {
      expect(optionIds(g)).toContain('0');
      pickOpt(g, '0');
    }
    expect(donOf(g, 'p1').active).toBe(0);
  });

  it('with an empty DON!! deck nothing is added', () => {
    // all 10 DON!! are in the cost area, so the DON!! deck is empty
    const h = myTurn(
      side(SC.katakuriLeader, PURPLE, { hand: [EVT], costArea: { active: 3, rested: 7 } }),
      side(SC.luffy, RED, { characters: [SC.hajrudin] }),
    );
    expect(donOf(h, 'p1').deck).toBe(0);
    cast(h);
    expect(donOf(h, 'p1')).toMatchObject({ active: 0, rested: 10, deck: 0 });
  });

  it('[Trigger]: when revealed from Life it adds 1 active DON!!, and the +1 of [Main] does not apply', () => {
    const g = theirTurn(
      side(SC.katakuriLeader, PURPLE, { life: [EVT, PURPLE], costArea: { active: 0, rested: 0 } }),
      side(SC.luffy, RED, { characters: [SC.hajrudin] }),
    );
    attack(g, g.find('p2', 'leader', SC.luffy), g.leader('p1'));
    noDefence(g);
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 1, deck: 9 });
  });
});
