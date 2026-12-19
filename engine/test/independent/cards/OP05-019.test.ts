/**
 * OP05-019 Fire Fist (Event, Red, cost 2, Revolutionary Army).
 *
 * Card text: "[Main] Give up to 1 of your opponent's Characters −4000 power during this turn. Then, if
 * you have 2 or less Life cards, K.O. up to 1 of your opponent's Characters with 0 power or less."
 * "[Trigger] Activate this card's [Main] effect."
 * Q&A: the −4000 target and the K.O. target can be different Characters.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock, play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered, VAN } from './kit.ts';
import { endTurn, mg, og, SC, sorted } from './helpers-op05-ind-g1.ts';

const FF = 'OP05-019';

function cast(life: number, opp: string[]) {
  const g = mg(SC.dragon, { hand: [FF], costArea: { active: 2, rested: 0 }, life: fill('P-015', life) }, { characters: opp });
  play(g, g.find('p1', 'hand', FF));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-019 Fire Fist: [Main] −4000 to an opposing Character, then K.O. a 0-power Character if I have 2 or less Life', () => {
  it('−4000: Marco (5000) goes to 1000; with 3 Life nothing is K.O.’d', () => {
    const g = cast(3, [VAN.marco]);
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    expect(g.power(marco)).toBe(1000);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('2 Life, a 3000 Character: −4000 puts it at 0 or less and the K.O. step removes it', () => {
    const g = cast(2, [VAN.sunny]);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(sorted(g, 'p2', 'trash')).toEqual([VAN.sunny]);
  });

  it('boundary: 3 Life does not K.O. a Character at 0 or less', () => {
    const g = cast(3, [VAN.sunny]);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(kind(g)).toBe('main');
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sunny]);
  });

  it('boundary: 1 Life (fewer than 2) also counts as "2 or less"', () => {
    const g = cast(1, [VAN.sunny]);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('Q&A: −4000 on one Character and K.O. of a different Character that already has 0 power', () => {
    const g = cast(2, [VAN.marco, SC.tohToh]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    choose(g, [g.find('p2', 'characters', SC.tohToh)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco]);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(1000);
  });

  it('the K.O. only offers Characters with 0 power or less (Marco at 1000 is not offered)', () => {
    const g = cast(2, [VAN.marco, SC.tohToh]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.tohToh)]);
  });

  it('2 Life but nobody at 0 or less after the −4000: nothing is K.O.’d', () => {
    const g = cast(2, [VAN.marco]);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco]);
  });

  it('the −4000 only targets Characters, never the Leader', () => {
    const g = cast(3, [VAN.marco]);
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.marco)]);
  });

  it('K.O. is "up to 1": with two 0-power Characters and 2 Life, only one is K.O.’d', () => {
    const g = cast(2, [SC.tohToh, SC.tohToh]);
    chooseNone(g);
    choose(g, [g.find('p2', 'characters', SC.tohToh, 0)]);
    expect(sorted(g, 'p2', 'characters')).toHaveLength(1);
  });

  it('"during this turn": the −4000 is gone on the opponent’s turn', () => {
    const g = cast(3, [VAN.marco]);
    const marco = g.find('p2', 'characters', VAN.marco);
    choose(g, [marco]);
    endTurn(g);
    expect(g.power(marco)).toBe(5000);
  });
});

describe('OP05-019 Fire Fist: [Trigger] activate this card’s [Main] effect', () => {
  function lifeGame(lifeCards: number, opp: string[]) {
    return og(
      SC.dragon,
      { life: [FF, ...fill('P-015', lifeCards - 1)] },
      { characters: opp },
    );
  }
  function hit(g: ReturnType<typeof lifeGame>) {
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
  }

  it('the [Trigger] gives −4000 to a Character of the attacker', () => {
    const g = lifeGame(4, [VAN.marco]);
    hit(g);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.power(g.find('p2', 'characters', VAN.marco))).toBe(1000);
  });

  it('with 3 Life before the hit (2 after), the K.O. clause is live: a 3000 Character is K.O.’d', () => {
    const g = lifeGame(3, [VAN.sunny]);
    hit(g);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    if (kind(g) === 'choose') choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('with 4 Life before the hit (3 after), the K.O. clause is not met', () => {
    const g = lifeGame(4, [VAN.sunny]);
    hit(g);
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sunny]);
  });
});
