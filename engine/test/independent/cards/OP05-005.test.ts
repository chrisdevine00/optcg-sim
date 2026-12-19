/**
 * OP05-005 Karasu (Character, Red, cost 4, 5000, Counter +1000, Revolutionary Army).
 *
 * Card text: "[On Play] If your Leader has the [Revolutionary Army] type, give up to 1 of your
 * opponent's Leader or Character cards −1000 power during this turn. [When Attacking] If this
 * Character has 7000 power or more, give up to 1 of your opponent's Leader or Character cards −1000
 * power during this turn."
 * Q&A: the [When Attacking] effect does not need an RA Leader (the condition is the 7000 power).
 */
import { describe, expect, it } from 'vitest';
import { attack, play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, offered, kind } from './kit.ts';
import { endTurn, mg, SC, VAN } from './helpers-op05-ind-g1.ts';

const KAR = SC.karasu;

function playKarasu(leader: string, o: Record<string, unknown> = {}) {
  const g = mg(leader, { hand: [KAR], costArea: { active: 4, rested: 0 } }, o);
  play(g, g.find('p1', 'hand', KAR));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-005 Karasu: [On Play] with an RA Leader, −1000 to an opposing Leader or Character', () => {
  it('RA Leader: the opposing Leader can be chosen and drops to 4000', () => {
    const g = playKarasu(SC.dragon, { characters: [VAN.marco] });
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(4000);
  });

  it('RA Leader: an opposing Character can be chosen instead (Marco 5000 to 4000)', () => {
    const g = playKarasu(SC.dragon, { characters: [VAN.marco] });
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(4000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('only opposing cards are offered: the Leader and Characters, not my own', () => {
    const g = playKarasu(SC.dragon, { characters: [VAN.marco] });
    expect(choices(g).sort()).toEqual(
      [g.leader('p2'), g.find('p2', 'characters', VAN.marco)].sort(),
    );
  });

  it('"up to 1": choosing none leaves everything unchanged', () => {
    const g = playKarasu(SC.dragon, { characters: [VAN.marco] });
    chooseNone(g);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('a non-RA Leader (Luffy): the [On Play] does nothing, no target is asked', () => {
    const g = playKarasu(SC.luffy, { characters: [VAN.marco] });
    expect(kind(g)).toBe('main');
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });

  it('"during this turn": the −1000 is gone on the opponent’s turn', () => {
    const g = playKarasu(SC.dragon);
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(4000);
    endTurn(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});

describe('OP05-005 Karasu: [When Attacking] with 7000+ power, −1000 to an opposing Leader or Character', () => {
  function attackGame(don: number, leader: string = SC.dragon) {
    return mg(leader, { characters: [{ card: KAR, don }] }, { characters: [VAN.marco] });
  }

  it('with 7000 power (2 DON!!): attacking offers the −1000', () => {
    const g = attackGame(2);
    attack(g, g.find('p1', 'characters', KAR), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(4000);
  });

  it('with 6000 power (1 DON!!): no effect', () => {
    const g = attackGame(1);
    attack(g, g.find('p1', 'characters', KAR), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(5000);
  });

  it('Q&A: works with a Leader that is not Revolutionary Army', () => {
    const g = attackGame(2, SC.luffy);
    attack(g, g.find('p1', 'characters', KAR), g.leader('p2'));
    choose(g, [g.leader('p2')]);
    expect(g.power(g.leader('p2'))).toBe(4000);
  });

  it('can be declined with "up to 1" and the attack goes on', () => {
    const g = attackGame(2);
    attack(g, g.find('p1', 'characters', KAR), g.leader('p2'));
    chooseNone(g);
    expect(g.power(g.leader('p2'))).toBe(5000);
  });
});
