/**
 * OP08-056 Moby Dick (Stage, Blue, cost 2, type Whitebeard Pirates).
 *
 * Card text: "[Your Turn] [Once Per Turn] When your Character with a type including "Whitebeard
 * Pirates" is removed from the field by an effect, draw 1 card. Then, place 1 card from your hand
 * at the top or bottom of your deck." [Trigger] "Play this card."
 *
 * Removal used: OP08-055 Phoenix Brand ("place up to 1 Character at the bottom of the owner's
 * deck"), the only removal in these decks that names no owner restriction.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, noDefence, play } from '../helpers.ts';
import type { PlayerSpec } from '@optcg/engine';
import {
  accept,
  choose,
  choices,
  kind,
  LEAD,
  myTurn,
  offered,
  payWith,
  RED,
  side,
  theirTurn,
} from './kit.ts';
import { charsOf, deckOf, handOf, LD, NO, pickOpt, WB } from './helpers-op08-ind-g3.ts';
import type { TestGame } from '../../fixtures/index.ts';

const MD = WB.mobyDick;

function spec(hand: string[], extra: Partial<PlayerSpec> = {}): PlayerSpec {
  return side(LD.croc, NO.mohji1, {
    hand,
    stage: MD,
    deck: [NO.sai2, NO.hajrudin4, ...Array(12).fill(NO.mohji1)],
    costArea: { active: 8, rested: 0 },
    ...extra,
  });
}

/** Use a Brand (the first in hand) revealing the two given hand cards, then target `target`. */
function brand(g: TestGame, reveal: [string, string], target: string) {
  play(g, g.find('p1', 'hand', WB.brand));
  if (offered(g, 'p1')) accept(g);
  const r0 = g.find('p1', 'hand', reveal[0], 0);
  const r1 = g.find('p1', 'hand', reveal[1], reveal[0] === reveal[1] ? 1 : 0);
  payWith(g, [r0, r1]);
  choose(g, [target]);
}

describe('OP08-056 Moby Dick: [Your Turn] [Once Per Turn] a Whitebeard Character removed by an effect: draw 1, then place 1 from hand', () => {
  it('happy path: your Whitebeard Character removed by your effect: draw 1 then place 1 hand card on the deck', () => {
    const g = myTurn(
      spec([WB.brand, WB.atmos4, WB.jil4], { characters: [WB.kingdew5] }),
      side(LEAD.luffy, RED),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', WB.kingdew5));
    // The draw has happened (Sai was on top); now 1 hand card must be placed.
    expect(handOf(g)).toContain(NO.sai2);
    const toPlace = g.find('p1', 'hand', NO.sai2);
    act(g, { type: 'pick', choice: toPlace });
    pickOpt(g, 'top');
    expect(deckOf(g)[0]).toBe(NO.sai2);
    expect(handOf(g)).toEqual([WB.atmos4, WB.jil4].sort());
  });

  it('the placed card may go to the bottom instead', () => {
    const g = myTurn(
      spec([WB.brand, WB.atmos4, WB.jil4], { characters: [WB.kingdew5] }),
      side(LEAD.luffy, RED),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', WB.kingdew5));
    act(g, { type: 'pick', choice: g.find('p1', 'hand', WB.atmos4) });
    pickOpt(g, 'bottom');
    expect(deckOf(g)[deckOf(g).length - 1]).toBe(WB.atmos4);
    expect(handOf(g)).toEqual([NO.sai2, WB.jil4].sort());
  });

  it('removal by effect includes a Character placed in the deck by another effect; net hand size is unchanged', () => {
    const g = myTurn(
      spec([WB.brand, WB.atmos4, WB.jil4], { characters: [WB.kingdew5] }),
      side(LEAD.luffy, RED),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', WB.kingdew5));
    act(g, { type: 'pick', choice: choices(g)[0]! });
    pickOpt(g, 'top');
    expect(handOf(g)).toHaveLength(2);
    expect(kind(g)).toBe('main');
  });

  it('the opponent’s Whitebeard Character being removed does not trigger it ("your Character")', () => {
    const g = myTurn(
      spec([WB.brand, WB.atmos4, WB.jil4]),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p2', 'characters', WB.thatch6));
    expect(kind(g)).toBe('main');
    expect(handOf(g)).toEqual([WB.atmos4, WB.jil4].sort());
  });

  it('a Character that is not a Whitebeard Pirates type does not trigger it', () => {
    const g = myTurn(
      spec([WB.brand, WB.atmos4, WB.jil4], { characters: [NO.sai2] }),
      side(LEAD.luffy, RED),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', NO.sai2));
    expect(kind(g)).toBe('main');
    expect(handOf(g)).toEqual([WB.atmos4, WB.jil4].sort());
  });

  it('removal by battle (K.O.) is not "by an effect": no draw', () => {
    const g = theirTurn(
      spec([], { characters: [{ card: WB.kingdew5, rested: true }] }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    attack(g, g.find('p2', 'characters', WB.thatch6), g.find('p1', 'characters', WB.kingdew5));
    noDefence(g);
    expect(charsOf(g)).toEqual([]);
    expect(handOf(g)).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('[Once Per Turn]: a second Whitebeard Character removed in the same turn does not draw again', () => {
    const g = myTurn(
      spec([WB.brand, WB.brand, WB.atmos4, WB.jil4], { characters: [WB.kingdew5, WB.thatch6] }),
      side(LEAD.luffy, RED),
    );
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', WB.kingdew5));
    act(g, { type: 'pick', choice: g.find('p1', 'hand', NO.sai2) });
    pickOpt(g, 'top');
    expect(deckOf(g)[0]).toBe(NO.sai2);
    brand(g, [WB.atmos4, WB.jil4], g.find('p1', 'characters', WB.thatch6));
    expect(kind(g)).toBe('main');
    expect(handOf(g)).toEqual([WB.atmos4, WB.jil4].sort());
    expect(charsOf(g)).toEqual([]);
  });

  it('[Your Turn] only: removed on the opponent’s turn by their effect, no draw', () => {
    const g = theirTurn(
      spec([], { characters: [WB.kingdew5] }),
      side(LEAD.luffy, RED, {
        hand: [WB.brand, WB.atmos4, WB.jil4],
        costArea: { active: 4, rested: 0 },
      }),
    );
    play(g, g.find('p2', 'hand', WB.brand));
    if (offered(g, 'p2')) accept(g);
    payWith(g, [g.find('p2', 'hand', WB.atmos4), g.find('p2', 'hand', WB.jil4)]);
    choose(g, [g.find('p1', 'characters', WB.kingdew5)]);
    expect(handOf(g, 'p1')).toEqual([]);
    expect(kind(g)).toBe('main');
  });

  it('[Trigger] Play this card: revealed from Life it is played to the Stage area', () => {
    const g = theirTurn(
      side(LD.croc, NO.mohji1, { life: [MD, NO.mohji1, NO.mohji1] }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(g.zone('p1', 'stage').map((c) => c.card)).toEqual([MD]);
  });
});
