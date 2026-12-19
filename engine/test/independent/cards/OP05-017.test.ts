/**
 * OP05-017 Lindbergh (Character, Red, cost 4, 5000, Counter +1000, Minks / Revolutionary Army).
 *
 * Card text: "[When Attacking] If this Character has 7000 power or more, K.O. up to 1 of your
 * opponent's Characters with 3000 power or less."
 * "[Trigger] You may trash 1 card from your hand: If your Leader is multicolored, play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, fill, passBlock } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered, payWith, VAN } from './kit.ts';
import { mg, og, SC, sorted } from './helpers-op05-ind-g1.ts';

const LIND = 'OP05-017';

function game(don: number, o: Record<string, unknown> = {}) {
  return mg(
    SC.dragon,
    { characters: [{ card: LIND, don }] },
    { characters: [VAN.sunny, VAN.marco, VAN.sai], ...o },
  );
}

describe('OP05-017 Lindbergh: [When Attacking] with 7000+ power, K.O. up to 1 opposing Character with 3000 power or less', () => {
  it('with 7000 power (2 DON!!): K.O.s a 3000-power Character (the boundary)', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.marco, VAN.sai].sort());
    expect(sorted(g, 'p2', 'trash')).toEqual([VAN.sunny]);
  });

  it('only Characters with 3000 power or less are offered (not 4000 or 5000, not the Leader)', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sunny)]);
  });

  it('with 6000 power (1 DON!!) there is no effect', () => {
    const g = game(1);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
    expect(sorted(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('with no DON!! there is no effect', () => {
    const g = game(0);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    expect(kind(g)).not.toBe('choose');
  });

  it('"up to 1": choosing none K.O.s nothing', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toHaveLength(3);
  });

  it('only 1 is K.O.’d with two 3000-power Characters present', () => {
    const g = game(2, { characters: [VAN.sunny, VAN.komachiyo] });
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    expect(choices(g)).toHaveLength(2);
    choose(g, [choices(g)[0]!]);
    expect(sorted(g, 'p2', 'characters')).toHaveLength(1);
  });

  it('the effect applies on the way into the battle, so the attack still proceeds against the Leader', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', LIND), g.leader('p2'));
    choose(g, [g.find('p2', 'characters', VAN.sunny)]);
    expect(kind(g)).toBe('block');
  });
});

describe('OP05-017 Lindbergh: [Trigger] trash 1 card from hand: if my Leader is multicolored, play this card', () => {
  function lifeGame(leader: string, hand: string[]) {
    return og(leader, { hand, life: [LIND, ...fill('P-015', 3)] }, {});
  }
  function hit(g: ReturnType<typeof lifeGame>) {
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
  }

  it('multicolored Leader: trash 1 card from hand, Lindbergh is played', () => {
    const g = lifeGame(SC.law, ['OP01-023']);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'hand', 'OP01-023')]);
    expect(sorted(g, 'p1', 'characters')).toEqual([LIND]);
    expect(sorted(g, 'p1', 'trash')).toEqual(['OP01-023']);
  });

  it('declining the [Trigger] adds Lindbergh to hand', () => {
    const g = lifeGame(SC.law, ['OP01-023']);
    hit(g);
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual(['OP01-023', LIND].sort());
  });

  it('with an empty hand Lindbergh is not played', () => {
    const g = lifeGame(SC.law, []);
    hit(g);
    act(g, {
      type: 'trigger',
      activate: g.legal().some((a) => a.type === 'trigger' && a.activate),
    });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('a mono-colored Leader (Luffy): Lindbergh is not played', () => {
    const g = lifeGame(SC.luffy, ['OP01-023']);
    hit(g);
    act(g, {
      type: 'trigger',
      activate: g.legal().some((a) => a.type === 'trigger' && a.activate),
    });
    if (offered(g, 'p1')) act(g, { type: 'optional', accept: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });
});
