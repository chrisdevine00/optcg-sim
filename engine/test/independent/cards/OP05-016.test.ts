/**
 * OP05-016 Morley (Character, Red, cost 3, 5000, no Counter, Giant / Revolutionary Army).
 *
 * Card text: "[When Attacking] If this Character has 7000 power or more, your opponent cannot activate
 * [Blocker] during this battle."
 * "[Trigger] You may trash 1 card from your hand: If your Leader is multicolored, play this card."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, fill, noDefence, passBlock } from '../helpers.ts';
import { accept, offered, payWith, kind } from './kit.ts';
import { mg, og, SC, sorted } from './helpers-op05-ind-g1.ts';

const MORLEY = 'OP05-016';

function game(don: number) {
  return mg(SC.dragon, { characters: [{ card: MORLEY, don }] }, { characters: [SC.chopper] });
}

describe('OP05-016 Morley: [When Attacking] with 7000+ power, the opponent cannot activate [Blocker] this battle', () => {
  it('with 7000 power (2 DON!!) attacking the Leader: Chopper cannot block', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', MORLEY), g.leader('p2'));
    expect(blockers(g)).toEqual([]);
  });

  it('with 6000 power (1 DON!!) the opponent’s [Blocker] is still available', () => {
    const g = game(1);
    attack(g, g.find('p1', 'characters', MORLEY), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.chopper)]);
  });

  it('with no DON!! (5000) the [Blocker] is available', () => {
    const g = game(0);
    attack(g, g.find('p1', 'characters', MORLEY), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.chopper)]);
  });

  it('works when attacking an opposing rested Character as well', () => {
    const g = mg(
      SC.dragon,
      { characters: [{ card: MORLEY, don: 2 }] },
      { characters: [SC.chopper, { card: 'OP01-012', rested: true }] },
    );
    attack(g, g.find('p1', 'characters', MORLEY), g.find('p2', 'characters', 'OP01-012'));
    expect(blockers(g)).toEqual([]);
  });

  it('"during this battle": in a later battle in the same turn the [Blocker] is available again', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', MORLEY), g.leader('p2'));
    noDefence(g);
    expect(kind(g)).toBe('main');
    attack(g, g.leader('p1'), g.leader('p2'));
    expect(blockers(g)).toEqual([g.find('p2', 'characters', SC.chopper)]);
  });

  it('the opponent still has the Counter Step even when Blocker is off', () => {
    const g = game(2);
    attack(g, g.find('p1', 'characters', MORLEY), g.leader('p2'));
    passBlock(g);
    expect(decision(g)).toMatchObject({ kind: 'counter', player: 'p2' });
  });
});

describe('OP05-016 Morley: [Trigger] trash 1 card from hand: if my Leader is multicolored, play this card', () => {
  function lifeGame(leader: string, hand: string[]) {
    return og(leader, { hand, life: [MORLEY, ...fill('P-015', 3)] }, {});
  }
  function hit(g: ReturnType<typeof lifeGame>) {
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
  }

  it('multicolored Leader: trash 1 card from hand, Morley is played', () => {
    const g = lifeGame(SC.law, ['OP01-023']);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'hand', 'OP01-023')]);
    expect(sorted(g, 'p1', 'characters')).toEqual([MORLEY]);
    expect(sorted(g, 'p1', 'trash')).toEqual(['OP01-023']);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
  });

  it('declining the [Trigger] adds Morley to hand and trashes nothing', () => {
    const g = lifeGame(SC.law, ['OP01-023']);
    hit(g);
    act(g, { type: 'trigger', activate: false });
    expect(sorted(g, 'p1', 'hand')).toEqual(['OP01-023', MORLEY].sort());
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('with an empty hand the cost cannot be paid: Morley is not played', () => {
    const g = lifeGame(SC.law, []);
    hit(g);
    act(g, {
      type: 'trigger',
      activate: g.legal().some((a) => a.type === 'trigger' && a.activate),
    });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('a mono-colored Leader (Luffy): Morley is not played', () => {
    const g = lifeGame(SC.luffy, ['OP01-023']);
    hit(g);
    act(g, {
      type: 'trigger',
      activate: g.legal().some((a) => a.type === 'trigger' && a.activate),
    });
    if (offered(g, 'p1')) act(g, { type: 'optional', accept: false });
    expect(g.zone('p1', 'characters')).toHaveLength(0);
  });

  it('the trashed card is the player’s choice among the hand cards', () => {
    const g = lifeGame(SC.law, ['OP01-023', 'OP01-012']);
    hit(g);
    act(g, { type: 'trigger', activate: true });
    if (offered(g, 'p1')) accept(g);
    payWith(g, [g.find('p1', 'hand', 'OP01-012')]);
    expect(sorted(g, 'p1', 'trash')).toEqual(['OP01-012']);
    expect(sorted(g, 'p1', 'hand')).toEqual(['OP01-023']);
  });
});
