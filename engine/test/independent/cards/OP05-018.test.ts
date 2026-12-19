/**
 * OP05-018 Emporio Energy Hormone (Event, Red, cost 3, Revolutionary Army).
 *
 * Card text: "[Counter] Up to 1 of your Leader or Character cards gains +3000 power during this
 * battle. Then, play up to 1 [Revolutionary Army] type Character card with 5000 power or less from
 * your hand."
 * "[Trigger] Play up to 1 [Revolutionary Army] type Character card with 5000 power or less from your
 * hand."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock, passCounter } from '../helpers.ts';
import {
  accept,
  canCounterWith,
  choose,
  chooseNone,
  choices,
  kind,
  offered,
  useCounter,
  VAN,
} from './kit.ts';
import { og, SC, sorted } from './helpers-op05-ind-g1.ts';

const EVENT = 'OP05-018';

function counterGame(hand: string[], don = 3, chars: string[] = []) {
  const g = og(
    SC.dragon,
    { hand: [EVENT, ...hand], costArea: { active: don, rested: 0 }, characters: chars },
    { characters: [VAN.kingdew] },
  );
  attack(g, g.find('p2', 'characters', VAN.kingdew), g.leader('p1'));
  passBlock(g);
  return g;
}
function use(g: ReturnType<typeof counterGame>, target: string) {
  useCounter(g, g.find('p1', 'hand', EVENT), target);
  if (offered(g, 'p1')) accept(g);
}

describe('OP05-018 Emporio Energy Hormone: [Counter] +3000 power, then play an RA Character (5000 or less) from hand', () => {
  it('+3000 to my Leader during the battle (5000 to 8000), then plays Hack from hand', () => {
    const g = counterGame([SC.hack]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(g.power(g.leader('p1'))).toBe(8000);
    expect(sorted(g, 'p1', 'characters')).toEqual([SC.hack]);
  });

  it('the +3000 can go to one of my Characters instead', () => {
    const g = counterGame([], 3, [VAN.marco]);
    const marco = g.find('p1', 'characters', VAN.marco);
    use(g, g.leader('p1'));
    choose(g, [marco]);
    expect(g.power(marco)).toBe(8000);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('the boost makes the Leader (8000) beat a 7000 attacker: no Life is lost', () => {
    const g = counterGame([SC.hack]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('without the Counter the same 7000 attack takes a Life card', () => {
    const g = counterGame([SC.hack]);
    passCounter(g);
    expect(g.life('p1')).toBe(3);
  });

  it('only RA Characters with 5000 power or less are offered from hand', () => {
    const g = counterGame([SC.morley6, VAN.marco, SC.koala4, SC.hack]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    expect(
      choices(g)
        .map((i) => g.card(i).card)
        .sort(),
    ).toEqual([SC.hack, SC.koala4].sort());
  });

  it('"up to 1": the play can be declined and the boost still applies', () => {
    const g = counterGame([SC.hack]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    chooseNone(g);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.power(g.leader('p1'))).toBe(8000);
  });

  it('the played Character costs no extra DON!! beyond the Event’s 3', () => {
    const g = counterGame([SC.hack]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([SC.hack]);
  });

  it('the Event costs 3: with only 2 active DON!! it cannot be used as a Counter', () => {
    const g = counterGame([SC.hack], 2);
    expect(canCounterWith(g, g.find('p1', 'hand', EVENT))).toBe(false);
  });

  it('"during this battle": the +3000 is gone after the battle', () => {
    const g = counterGame([]);
    use(g, g.leader('p1'));
    choose(g, [g.leader('p1')]);
    if (kind(g) === 'choose') chooseNone(g);
    act(g, { type: 'endCounter' });
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP05-018 Emporio Energy Hormone: [Trigger] play an RA Character (5000 or less) from hand', () => {
  function lifeGame(hand: string[]) {
    return og(
      SC.dragon,
      { hand, life: [EVENT, ...fill('P-015', 3)], costArea: { active: 0, rested: 0 } },
      {},
    );
  }
  function hit(g: ReturnType<typeof lifeGame>) {
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
  }

  it('activating the [Trigger] plays Hack from hand for free; no power boost is asked', () => {
    const g = lifeGame([SC.hack]);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p1', 'hand', SC.hack)]);
    expect(sorted(g, 'p1', 'characters')).toEqual([SC.hack]);
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('only eligible Characters are offered', () => {
    const g = lifeGame([SC.morley6, VAN.marco, SC.hack]);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    expect(choices(g).map((i) => g.card(i).card)).toEqual([SC.hack]);
  });
});
