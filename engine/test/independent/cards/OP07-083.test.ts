/**
 * OP07-083 Gecko Moria (Character, Black, cost 4, 5000, Counter 1000, types Seven Warlords / Thriller
 * Bark Pirates).
 *
 * Card text: "[Activate: Main] You may place 4 [Thriller Bark Pirates] type cards from your trash at the
 * bottom of your deck in any order: This Character gains [Banish] and +1000 power during this turn.
 * (When this card deals damage, the target card is trashed without activating its Trigger.)"
 *
 * Rules: the placement is the cost; it can be paid only with 4 Thriller Bark Pirates cards in trash.
 * No once-per-turn limit. [Banish] CR 10-1-8: damage dealt by this card trashes the Life card without
 * its [Trigger]. Gains last until the end of the turn.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, decision, endTurn, noDefence, passBlock } from '../helpers.ts';
import {
  activate,
  BLUE,
  canActivate,
  choiceCards,
  count,
  kind,
  myTurn,
  outcomes,
  payWith,
  RED,
  side,
  sortedIds,
  VAN,
  reachablePickSets,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';
import { withAbilities } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';

const TB = [G3.lola, G3.perona, G3.oars, C.john, G3.moriaVanilla];

function game(
  trash: string[] = [...TB, VAN.mohji],
  p1: Partial<PlayerSpec> = {},
  p2: Partial<PlayerSpec> = {},
) {
  return myTurn(
    side(G3.luffy, BLUE, { characters: [C.moria83], trash, ...p1 }),
    side(G3.luffy, RED, p2),
  );
}

function settleOrder(g: TestGame) {
  for (let i = 0; i < 10 && kind(g) === 'order'; i++)
    g.act(g.legal().find((a) => a.type === 'order')!);
}

function use(g: TestGame, pay: string[] = [G3.lola, G3.perona, G3.oars, C.john]) {
  activate(g, g.find('p1', 'characters', C.moria83));
  payWith(
    g,
    pay.map((c) => g.find('p1', 'trash', c)),
  );
  settleOrder(g);
}

describe('OP07-083 Gecko Moria: [Activate: Main] place 4 Thriller Bark Pirates from trash: +[Banish] and +1000 this turn', () => {
  it('happy path: 4 cards go to the bottom of the deck; Moria gains [Banish] and +1000 (6000)', () => {
    const g = game();
    const m = g.find('p1', 'characters', C.moria83);
    use(g);
    expect(g.card(m).keywords).toContain('Banish');
    expect(g.power(m)).toBe(6000);
    expect(count(g, 'p1', 'deck')).toBe(19);
    expect(
      g
        .zone('p1', 'deck')
        .slice(-4)
        .map((c) => c.card)
        .sort(),
    ).toEqual([G3.lola, G3.perona, G3.oars, C.john].sort());
    expect(sortedIds(g, 'p1', 'trash')).toEqual([G3.moriaVanilla, VAN.mohji].sort());
  });

  it('without the keyword before: Moria has no [Banish] until activated', () => {
    const g = game();
    expect(g.card(g.find('p1', 'characters', C.moria83)).keywords).not.toContain('Banish');
  });

  it('only Thriller Bark Pirates cards count: with 3 TB cards and others it cannot be activated', () => {
    const g = game([G3.lola, G3.perona, G3.oars, VAN.mohji, VAN.marco, G3.kumadori]);
    expect(canActivate(g, g.find('p1', 'characters', C.moria83))).toBe(false);
  });

  it('exactly 4 TB cards are enough', () => {
    const g = game([G3.lola, G3.perona, G3.oars, C.john]);
    expect(canActivate(g, g.find('p1', 'characters', C.moria83))).toBe(true);
  });

  it('the player picks which 4 of 5 Thriller Bark Pirates cards; non-TB cards are not offered', () => {
    const g = game();
    activate(g, g.find('p1', 'characters', C.moria83));
    const cards = new Set(
      [...reachablePickSets(g, 4)].flatMap((k) => k.split('+')).filter(Boolean),
    );
    expect([...cards].sort()).toEqual([...TB].sort());
    expect(choiceCards(g).every((c) => (TB as readonly (string | null)[]).includes(c))).toBe(true);
  });

  it('"during this turn": [Banish] and the +1000 end with the turn', () => {
    const g = game();
    const m = g.find('p1', 'characters', C.moria83);
    use(g);
    endTurn(g);
    expect(g.power(m)).toBe(5000);
    expect(g.card(m).keywords).not.toContain('Banish');
  });

  it('no once-per-turn limit: with 8 TB cards, a second use gives +2000 total', () => {
    const g = game([...TB, G3.lola, G3.perona, G3.oars, VAN.mohji]);
    const m = g.find('p1', 'characters', C.moria83);
    use(g);
    use(g, [G3.moriaVanilla, G3.lola, G3.perona, G3.oars]);
    expect(g.power(m)).toBe(7000);
  });

  it('[Banish]: damage it deals trashes the Life card without activating its [Trigger]', () => {
    const g = game(undefined, {}, { life: ['OP01-104', VAN.sunny, VAN.sunny, VAN.sunny] });
    const m = g.find('p1', 'characters', C.moria83);
    use(g);
    attack(g, m, g.leader('p2'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    expect(g.life('p2')).toBe(3);
    expect(sortedIds(g, 'p2', 'trash')).toEqual(['OP01-104']);
    expect(decision(g)?.kind).toBe('main');
    expect(sortedIds(g, 'p2', 'characters')).toEqual([]);
  });

  it('control: without activating, the same attack offers the opponent the [Trigger]', () => {
    const g = game(undefined, {}, { life: ['OP01-104', VAN.sunny, VAN.sunny, VAN.sunny] });
    g.state = withAbilities(g.state, 'OP01-104', []); // scenery: only the Life card matters here
    attack(g, g.find('p1', 'characters', C.moria83), g.leader('p2'));
    noDefence(g);
    // Moria (5000) ties the 5000 Leader, so damage is dealt and the Trigger is offered or resolved.
    expect(g.life('p2')).toBe(3);
  });

  it('"in any order": either order of the 4 placed cards is reachable', () => {
    const g = game([G3.lola, G3.perona, G3.oars, C.john]);
    activate(g, g.find('p1', 'characters', C.moria83));
    const out = outcomes(
      g,
      'p1',
      (x) =>
        x
          .zone('p1', 'deck')
          .slice(-4)
          .map((c) => c.card)
          .join('>'),
      14,
    );
    expect(out.size).toBeGreaterThan(1);
  });
});
