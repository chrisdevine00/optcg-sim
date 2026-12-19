/**
 * OP08-087 Scratchmen Apoo (Black Character, cost 4, 5000, Counter +1000, [Blocker]).
 * "[Activate: Main] [Once Per Turn] Give up to 1 of your opponent's Characters -1 cost during this turn."
 */
import { describe, expect, it } from 'vitest';
import { attack } from '../helpers.ts';
import {
  abilities,
  activate,
  canActivate,
  choices,
  choose,
  drive,
  kind,
  mine,
  theirs,
  V,
} from './helpers-op08-ind-g4.ts';
import type { TestGame } from '../../fixtures/index.ts';

const APOO = 'OP08-087';

function game(p2chars: string[], p1extra: string[] = []) {
  return mine({ characters: [APOO, ...p1extra] }, { characters: p2chars });
}
const apoo = (g: TestGame) => g.find('p1', 'characters', APOO);

describe('OP08-087 Scratchmen Apoo: [Blocker]; [Activate: Main] [Once Per Turn] -1 cost to an opponent Character', () => {
  it('gives the chosen opponent Character -1 cost', () => {
    const g = game([V.c4, V.c3]);
    activate(g, apoo(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', V.c3)).cost).toBe(3);
    expect(kind(g)).toBe('main');
  });

  it('only opponent Characters are offered (not the Leader, not its own side)', () => {
    const g = game([V.c4], [V.c2]);
    activate(g, apoo(g));
    expect(kind(g)).toBe('choose');
    expect(choices(g)).toEqual([g.find('p2', 'characters', V.c4)]);
  });

  it('a cost of 1 becomes 0', () => {
    const g = game([V.c1]);
    activate(g, apoo(g));
    choose(g, [g.find('p2', 'characters', V.c1)]);
    expect(g.card(g.find('p2', 'characters', V.c1)).cost).toBe(0);
  });

  it('[Once Per Turn]: not offered a second time in the same turn', () => {
    const g = game([V.c4]);
    activate(g, apoo(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    expect(canActivate(g, apoo(g))).toBe(false);
    expect(abilities(g, apoo(g))).toEqual([]);
  });

  it('"up to 1": the choice may be left empty and no cost changes', () => {
    const g = game([V.c4]);
    activate(g, apoo(g));
    drive(g, 'p1');
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });

  it('"during this turn": the opponent’s Character has its printed cost again on their turn', () => {
    const g = game([V.c4]);
    activate(g, apoo(g));
    choose(g, [g.find('p2', 'characters', V.c4)]);
    g.act({ type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', V.c4)).cost).toBe(4);
  });

  it('CR 3-7-4 only limits attacks: Apoo played this turn can still activate', () => {
    const g = mine({ characters: [{ card: APOO, playedThisTurn: true }] }, { characters: [V.c4] });
    expect(canActivate(g, apoo(g))).toBe(true);
  });

  it('[Blocker]: on the opponent’s turn Apoo can be rested to block an attack on the Leader', () => {
    const g = theirs({ characters: [APOO] }, { characters: [V.c3] });
    attack(g, g.find('p2', 'characters', V.c3), g.leader('p1'));
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === apoo(g))).toBe(true);
    g.act({ type: 'block', blocker: apoo(g) });
    expect(g.card(apoo(g)).rested).toBe(true);
    expect(g.life('p1')).toBe(4);
  });
});
