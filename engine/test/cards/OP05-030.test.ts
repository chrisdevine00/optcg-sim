/** OP05-030 Donquixote Rosinante ([Blocker]; [Opponent's Turn] K.O. replacement). */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import type { Ability } from '@optcg/cards';
import { withAbilities } from '../../src/testing.ts';
import {
  accept,
  cardsIn,
  dec,
  decline,
  endCounter,
  expectDecision,
  hand,
  koBy,
  mk,
  OPP,
  passBlock,
  pick,
  plantOpponentEffect,
  rested,
  V,
  at,
  PLAIN_BLUE,
} from './helpers-op05g2.ts';

const ID = 'OP05-030';
const koOne = { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } };
const koAll = { ko: { from: 'characters', owner: 'opponent' } };
const oppTurn = (chars: PlayerSpec['characters']) => mk({ characters: chars }, {}, OPP);

describe('OP05-030 Donquixote Rosinante', () => {
  it('has [Blocker] (printed)', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it("[Opponent's Turn]: a rested Character that would be K.O.'d stays when you trash this Character instead", () => {
    const g = oppTurn([ID, rested(V.c3)]);
    plantOpponentEffect(g, koOne);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('may be declined: the Character is K.O.ed and Rosinante stays', () => {
    const g = oppTurn([ID, rested(V.c3)]);
    plantOpponentEffect(g, koOne);
    pick(g, [g.find('p1', 'characters', V.c3)]);
    decline(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([ID]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([V.c3]);
  });

  it('Q13: covers a K.O. in battle (any cause); the battle still happened, the Character is trashed instead', () => {
    const g = mk({ characters: [ID, rested(V.c3)] }, { characters: [V.c7] }, OPP);
    g.act({
      type: 'attack',
      attacker: g.find('p2', 'characters', V.c7),
      target: g.find('p1', 'characters', V.c3),
    });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c3]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  it('Q14: one use covers both rested Characters of one K.O. effect', () => {
    const g = oppTurn([ID, rested(V.c3), rested(V.c2)]);
    plantOpponentEffect(g, koAll);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'characters').sort()).toEqual([V.c2, V.c3].sort());
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('reading R1: Rosinante, when rested herself, may be trashed instead of K.O.ed (and there is no [On K.O.])', () => {
    const g = oppTurn([rested(ID)]);
    plantOpponentEffect(g, koOne);
    pick(g, [g.find('p1', 'characters', ID)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([ID]);
  });

  describe('Q15: a trash is not a K.O.: an opponent\'s "Character is K.O.\'d" watcher does not see it', () => {
    const watched = () => {
      const g = oppTurn([ID, rested(V.c3)]);
      g.state = withAbilities(g.state, PLAIN_BLUE, [
        {
          id: 'watch',
          kind: 'auto',
          when: [{ event: 'koed', owner: 'opponent', filter: { category: ['Character'] } }],
          effect: [{ do: { draw: 1 } }],
        },
        {
          id: 'planted',
          kind: 'activate',
          when: 'activateMain',
          effect: [{ do: koOne }],
        },
      ] as unknown as Ability[]);
      g.act({ type: 'activate', card: g.leader('p2'), ability: 'planted' });
      pick(g, [g.find('p1', 'characters', V.c3)]);
      return g;
    };

    it('replaced by the trash: the watcher does not fire', () => {
      const g = watched();
      accept(g);
      expect(hand(g, 'p2')).toEqual([]);
    });

    it('declined, the real K.O. does fire it (the watcher works)', () => {
      const g = watched();
      decline(g);
      expect(hand(g, 'p2')).toHaveLength(1);
    });
  });

  it("must not cover an active Character, nor a K.O. on your own turn, nor a rest-free K.O. of the opponent's Character", () => {
    const active = oppTurn([ID, V.c3]);
    plantOpponentEffect(active, koOne);
    pick(active, [active.find('p1', 'characters', V.c3)]);
    expect(dec(active)?.kind).toBe('main');
    expect(cardsIn(active, 'p1', 'characters')).toEqual([ID]);

    const own = mk({ characters: [ID, rested(V.c3)] });
    koBy(own, 'p1', V.c3, 'p2');
    expect(cardsIn(own, 'p1', 'characters')).toEqual([ID]);
    expect(cardsIn(own, 'p1', 'trash')).toEqual([V.c3]);

    const theirs = mk({ characters: [ID] }, { characters: [rested(V.c3)] }, OPP);
    koBy(theirs, 'p2', V.c3, 'p1');
    expect(cardsIn(theirs, 'p2', 'trash')).toEqual([V.c3]);
    expect(at(theirs, 'p1', 'characters', ID)).toBeDefined();
  });
});
