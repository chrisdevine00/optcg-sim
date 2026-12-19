/**
 * OP02-047 Paradise Totsuka (Green Event, cost 1, types Land of Wano / Kouzuki Clan).
 *
 * Card text: "[Main] Rest up to 1 of your opponent's Characters with a cost of 4 or less.
 * [Trigger] K.O. up to 1 of your opponent's rested Characters with a cost of 3 or less."
 *
 * Rules: "up to 1" lets the player choose none (CR 8-4-4-1). The cost limit is "or less", so the
 * boundary card is included. The [Trigger] only reaches rested Characters.
 */
import { describe, expect, it } from 'vitest';
import { attack, decision, isLegal, play } from '../helpers.ts';
import {
  choiceCards,
  choose,
  chooseNone,
  kind,
  myTurn,
  RED,
  side,
  sortedIds,
  theirTurn,
  VAN,
} from './kit.ts';
import { SC, takeHit } from './helpers-op02-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

const GREEN = 'OP03-023';

function mainGame(p2: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(SC.luffy, GREEN, { hand: [SC.totsuka], costArea: { active: 1, rested: 0 } }),
    side(SC.luffy, RED, { characters: [VAN.hajrudin, VAN.kingdew, VAN.marco], ...p2 }),
  );
}

describe('OP02-047 Paradise Totsuka: [Main] rest up to 1 opposing Character, cost 4 or less', () => {
  it('rests the chosen cost 4 Character (the boundary), the others stay active', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', SC.totsuka));
    const target = g.find('p2', 'characters', VAN.hajrudin);
    choose(g, [target]);
    expect(g.card(target).rested).toBe(true);
    expect(g.card(g.find('p2', 'characters', VAN.kingdew)).rested).toBe(false);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
  });

  it('offers cost 4 and cost 3 Characters, not the cost 5 one', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', SC.totsuka));
    expect(choiceCards(g)).toEqual([VAN.hajrudin, VAN.marco].sort());
  });

  it('"up to 1": at most one Character is chosen', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', SC.totsuka));
    expect(decision(g)?.max).toBe(1);
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(g.card(g.find('p2', 'characters', VAN.hajrudin)).rested).toBe(false);
  });

  it('"up to 1": the player may rest nothing', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', SC.totsuka));
    chooseNone(g);
    for (const c of g.zone('p2', 'characters')) expect(c.rested).toBe(false);
  });

  it('only the opponent’s Characters are offered, not your own', () => {
    const g = myTurn(
      side(SC.luffy, GREEN, {
        hand: [SC.totsuka],
        costArea: { active: 1, rested: 0 },
        characters: [VAN.sai],
      }),
      side(SC.luffy, RED, { characters: [VAN.marco] }),
    );
    play(g, g.find('p1', 'hand', SC.totsuka));
    expect(choiceCards(g)).toEqual([VAN.marco]);
  });

  it('costs 1 DON!! and the Event goes to the trash after it resolves', () => {
    const g = mainGame();
    play(g, g.find('p1', 'hand', SC.totsuka));
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([SC.totsuka]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([]);
  });

  it('cannot be played with no active DON!!', () => {
    const g = myTurn(
      side(SC.luffy, GREEN, { hand: [SC.totsuka], costArea: { active: 0, rested: 1 } }),
      side(SC.luffy, RED, { characters: [VAN.marco] }),
    );
    expect(isLegal(g, { type: 'playCard', card: g.find('p1', 'hand', SC.totsuka) })).toBe(false);
  });
});

describe('OP02-047 Paradise Totsuka: [Trigger] K.O. up to 1 rested opposing Character, cost 3 or less', () => {
  function triggerGame() {
    return theirTurn(
      side(SC.luffy, GREEN, { life: [SC.totsuka, GREEN, GREEN, GREEN] }),
      side(SC.luffy, RED, {
        characters: [
          { card: VAN.marco, rested: true },
          { card: VAN.hajrudin, rested: true },
          { card: VAN.sai, rested: false },
          { card: VAN.komachiyo, rested: true },
        ],
      }),
    );
  }

  function hitAndActivate() {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    return g;
  }

  it('offers only rested Characters with cost 3 or less (not active ones, not cost 4)', () => {
    const g = hitAndActivate();
    expect(kind(g)).toBe('choose');
    expect(g.decider).toBe('p1');
    expect(choiceCards(g)).toEqual([VAN.komachiyo, VAN.marco].sort());
  });

  it('K.O.s the chosen rested cost 3 Character (the boundary)', () => {
    const g = hitAndActivate();
    choose(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(sortedIds(g, 'p2', 'characters')).toEqual([VAN.hajrudin, VAN.komachiyo, VAN.sai].sort());
    expect(sortedIds(g, 'p2', 'trash')).toEqual([VAN.marco]);
  });

  it('"up to 1": may K.O. nothing', () => {
    const g = hitAndActivate();
    chooseNone(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('declining the [Trigger] leaves the board alone and the Life card goes to hand', () => {
    const g = triggerGame();
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, false);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([SC.totsuka]);
  });

  it('with no rested Character of cost 3 or less, nothing is asked', () => {
    const g = theirTurn(
      side(SC.luffy, GREEN, { life: [SC.totsuka, GREEN, GREEN, GREEN] }),
      side(SC.luffy, RED, {
        characters: [{ card: VAN.hajrudin, rested: true }, { card: VAN.sai }],
      }),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    takeHit(g, true);
    expect(kind(g)).toBe('main');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
