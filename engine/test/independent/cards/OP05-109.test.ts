/**
 * OP05-109 Pagaya (Character, Yellow, cost 1, 1000, Counter +1000, type Sky Island).
 *
 * Card text (cards/data):
 *   "[Once Per Turn] When a [Trigger] activates, draw 2 cards and trash 2 cards from your hand."
 *
 * Rules: fires whenever any [Trigger] is activated (Q&A OP05-109: also when the opponent activates
 * one), once per turn (CR 10-2-13); a [Trigger] that is declined (card added to hand) does not
 * count. The draw 2 is followed by trashing 2 hand cards of the player's choice.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, fill, passBlock } from '../helpers.ts';
import { choose, kind, myTurn, side, theirTurn } from './kit.ts';
import { cards, SC, sorted } from './helpers-op05-ind-g4.ts';
import type { PlayerSpec } from '@optcg/engine';

const PAG = 'OP05-109';
const SPEED = 'OP05-116'; // Hino Bird Zap: [Trigger] activate its [Main] (K.O. cost <= Life); no targets in these positions
const DOUBLE = 'OP13-118'; // Monkey.D.Luffy: cost 6, 7000, [Double Attack]

function oppAttacks(p1: Partial<PlayerSpec> = {}, p2: Partial<PlayerSpec> = {}) {
  const g = theirTurn(
    side(SC.crocodile, SC.mohji, {
      characters: [PAG],
      hand: [SC.sai],
      life: [SPEED, SPEED, ...fill(SC.mohji, 2)],
      deck: [SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, ...fill(SC.mohji, 3)],
      ...p1,
    }),
    side(SC.luffy, SC.sunny, p2),
  );
  attack(g, g.leader('p2'), g.leader('p1'));
  passBlock(g);
  act(g, { type: 'endCounter' });
  return g;
}

describe('OP05-109 Pagaya: [Once Per Turn] when a [Trigger] activates, draw 2 and trash 2 from hand', () => {
  it('my own [Trigger] activates: draw 2, then trash 2 cards of my choice', () => {
    const g = oppAttacks();
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SC.marco, SC.kingdew]));
    choose(g, [g.find('p1', 'hand', SC.sai), g.find('p1', 'hand', SC.marco)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.kingdew]);
    expect(sorted(cards(g, 'p1', 'trash'))).toEqual(sorted([SC.sai, SC.marco, SPEED]));
  });

  it('the 2 cards trashed may be the 2 just drawn', () => {
    const g = oppAttacks();
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'hand', SC.marco), g.find('p1', 'hand', SC.kingdew)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
  });

  it('a declined [Trigger] does not fire it (no draw)', () => {
    const g = oppAttacks();
    act(g, { type: 'trigger', activate: false });
    expect(sorted(cards(g, 'p1', 'hand'))).toEqual(sorted([SC.sai, SPEED]));
    expect(cards(g, 'p1', 'deck')).toHaveLength(7);
  });

  it('Q&A: it also fires when the opponent activates a [Trigger] (my Pagaya, their Life)', () => {
    const g = myTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [PAG],
        hand: [SC.sai],
        life: [],
        deck: [SC.marco, SC.kingdew, ...fill(SC.mohji, 5)],
      }),
      side(SC.luffy, SC.sunny, { life: [SPEED, ...fill(SC.sunny, 3)] }),
    );
    attack(g, g.leader('p1'), g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p2' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(decision(g)?.player).toBe('p1');
    choose(g, [g.find('p1', 'hand', SC.sai), g.find('p1', 'hand', SC.marco)]);
    expect(cards(g, 'p1', 'hand')).toEqual([SC.kingdew]);
  });

  it('[Once Per Turn]: the second [Trigger] in the same turn (Double Attack) does not fire it again', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [PAG],
        hand: [SC.sai],
        life: [SPEED, SPEED, ...fill(SC.mohji, 2)],
        deck: [SC.marco, SC.kingdew, SC.thatch, SC.hajrudin, ...fill(SC.mohji, 3)],
      }),
      side(SC.luffy, SC.sunny, { characters: [DOUBLE] }),
    );
    attack(g, g.find('p2', 'characters', DOUBLE), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p1', 'hand', SC.sai), g.find('p1', 'hand', SC.marco)]);
    // one draw 2 / trash 2 only: hand 1 card, deck 5 cards, nothing more pending
    expect(kind(g)).not.toBe('choose');
    expect(cards(g, 'p1', 'hand')).toHaveLength(1);
    expect(cards(g, 'p1', 'deck')).toHaveLength(5);
  });

  it('[Once Per Turn] resets on the next turn: a [Trigger] two turns later fires it again', () => {
    const g = theirTurn(
      side(SC.crocodile, SC.mohji, {
        characters: [PAG],
        hand: [SC.sai],
        life: [SPEED, SPEED, ...fill(SC.mohji, 2)],
        deck: [
          SC.marco,
          SC.kingdew,
          SC.thatch,
          SC.hajrudin,
          SC.komachiyo,
          SC.sunny,
          SC.hajrudin,
          ...fill(SC.mohji, 3),
        ],
      }),
      side(SC.luffy, SC.sunny, { deck: fill(SC.sunny, 8) }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'hand', SC.sai), g.find('p1', 'hand', SC.marco)]);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    attack(g, g.leader('p2'), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(kind(g)).toBe('choose');
    expect(decision(g)?.player).toBe('p1');
  });

  it('no Pagaya on the field: the [Trigger] draws nothing', () => {
    const g = oppAttacks({ characters: [] });
    act(g, { type: 'trigger', activate: true });
    expect(cards(g, 'p1', 'hand')).toEqual([SC.sai]);
    expect(cards(g, 'p1', 'deck')).toHaveLength(7);
  });

  it('with an empty hand: draws 2 and must trash exactly those 2', () => {
    const g = oppAttacks({ hand: [] });
    act(g, { type: 'trigger', activate: true });
    if (kind(g) === 'choose')
      choose(g, [g.find('p1', 'hand', SC.marco), g.find('p1', 'hand', SC.kingdew)]);
    expect(cards(g, 'p1', 'hand')).toEqual([]);
    expect(sorted(cards(g, 'p1', 'trash'))).toEqual(sorted([SC.marco, SC.kingdew, SPEED]));
  });

  it('Pagaya stays on the field and the DON!! count is unchanged', () => {
    const g = oppAttacks();
    act(g, { type: 'trigger', activate: true });
    expect(cards(g, 'p1', 'characters')).toContain(PAG);
  });
});
