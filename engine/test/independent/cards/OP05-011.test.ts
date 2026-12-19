/**
 * OP05-011 Bartholomew Kuma (Character, Red, cost 2, 2000, Counter +1000, Revolutionary Army / The
 * Seven Warlords of the Sea).
 *
 * Card text: "[On Play] K.O. up to 1 of your opponent's Characters with 2000 power or less.
 * [Trigger] If your Leader is multicolored, play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock, play } from '../helpers.ts';
import { accept, choose, choices, kind, offered, VAN } from './kit.ts';
import { mg, og, SC, sorted } from './helpers-op05-ind-g1.ts';

const KUMA = SC.kuma;

describe('OP05-011 Kuma: [On Play] K.O. up to 1 opposing Character with 2000 power or less', () => {
  function playKuma(o: Record<string, unknown> = {}) {
    const g = mg(SC.luffy, { hand: [KUMA], costArea: { active: 2, rested: 0 } }, o);
    play(g, g.find('p1', 'hand', KUMA));
    if (offered(g, 'p1')) accept(g);
    return g;
  }

  it('K.O.s a 2000-power Character (the boundary)', () => {
    const g = playKuma({ characters: [SC.robin] });
    choose(g, [g.find('p2', 'characters', SC.robin)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('a 3000-power Character is not offered', () => {
    const g = playKuma({ characters: [VAN.sunny, SC.robin] });
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.robin)]);
  });

  it('K.O.s a 0-power and a 1000-power Character as targets, only one of them', () => {
    const g = playKuma({ characters: [SC.tohToh, SC.queen1] });
    choose(g, [g.find('p2', 'characters', SC.queen1)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([SC.tohToh]);
  });

  it('with only a 3000-power Character on the opposing side nothing happens', () => {
    const g = playKuma({ characters: [VAN.sunny] });
    expect(kind(g)).toBe('main');
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sunny]);
  });

  it('no Leader condition for the [On Play]: a mono-colored Leader still K.O.s', () => {
    const g = playKuma({ characters: [SC.robin] });
    expect(kind(g)).toBe('choose');
  });
});

describe('OP05-011 Kuma: [Trigger] if my Leader is multicolored, play this card', () => {
  function lifeGame(leader: string, o: Record<string, unknown> = {}) {
    return og(
      leader,
      { life: [KUMA, ...fill('P-015', 3)], costArea: { active: 0, rested: 0 } },
      { characters: [], ...o },
    );
  }
  function hit(g: ReturnType<typeof lifeGame>) {
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
  }

  it('multicolored Leader (Law): the [Trigger] can be activated and Kuma is played to the field', () => {
    const g = lifeGame(SC.law);
    hit(g);
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    expect(sorted(g, 'p1', 'characters')).toEqual([KUMA]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('a multicolored Leader that is also RA (Belo Betty) works the same', () => {
    const g = lifeGame(SC.betty);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    expect(sorted(g, 'p1', 'characters')).toEqual([KUMA]);
  });

  it('the played Kuma’s [On Play] runs: it can K.O. the attacker’s side Character with 2000 power', () => {
    const g = lifeGame(SC.law, { characters: [SC.robin] });
    hit(g);
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p2', 'characters', SC.robin)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('mono-colored Leader (Luffy): activating the [Trigger] does not play Kuma (condition fails)', () => {
    const g = lifeGame(SC.luffy);
    hit(g);
    // Whether or not the engine offers the activation, the condition is false: Kuma is not played.
    act(g, {
      type: 'trigger',
      activate: g.legal().some((a) => a.type === 'trigger' && a.activate),
    });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
    expect(g.zone('p2', 'characters')).toHaveLength(0);
  });

  it('mono-colored Leader (Luffy): declining the [Trigger] adds Kuma to hand', () => {
    const g = lifeGame(SC.luffy);
    hit(g);
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual([KUMA]);
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('declining the [Trigger] with a multicolored Leader adds Kuma to hand', () => {
    const g = lifeGame(SC.law);
    hit(g);
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual([KUMA]);
  });

  it('the [Trigger] play costs no DON!!', () => {
    const g = lifeGame(SC.law);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters')).toHaveLength(1);
  });
});
