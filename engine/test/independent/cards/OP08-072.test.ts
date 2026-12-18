/**
 * OP08-072 Biscuit Warrior (Character, Purple, cost 5, 5000, Counter +1000, Slash, Big Mom Pirates).
 *
 * Card text: "Under the rules of this game, you may have any number of this card in your deck.
 * [Blocker] (After your opponent declares an attack, you may rest this card to make it the new
 * target of the attack.)"
 */
import { createGame, InvalidSetup } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import { cards } from '../../fixtures/index.ts';
import { attack, blockers } from '../helpers.ts';
import { LEAD, RED, side, theirTurn } from './kit.ts';
import { BM, LD, NO, WB } from './helpers-op08-ind-g3.ts';

const BISCUIT = BM.biscuit;
/** Ten different Purple vanilla cards, four copies of each would make 40. */
const PURPLE_VANILLA = [
  'ST05-007',
  'OP02-084',
  'OP02-080',
  'OP02-077',
  'OP01-103',
  'OP01-107',
  'OP01-110',
  'OP01-092',
  'OP11-078',
  'ST04-007',
];
const times = (n: number, id: string) => Array.from({ length: n }, () => id);

function deckWith(extraId: string, copies: number): string[] {
  const rest = PURPLE_VANILLA.flatMap((id) => times(4, id)); // 40
  return [...times(copies, extraId), ...rest].slice(0, 50);
}
const build = (main: string[]) => () =>
  createGame({
    seed: 1,
    cards: cards(),
    chooser: 'p1',
    decks: {
      p1: { leader: LD.kaido, main },
      p2: { leader: LD.kaido, main: deckWith(BISCUIT, 10) },
    },
  });

describe('OP08-072 Biscuit Warrior: any number in the deck; [Blocker]', () => {
  it('control: a normal card cannot go over 4 copies', () => {
    const rest = PURPLE_VANILLA.flatMap((id) => times(4, id)); // 40
    const main = [
      ...times(10, 'OP02-084'),
      ...rest.filter((c) => c !== 'OP02-084'),
      ...times(4, BISCUIT),
    ];
    expect(main).toHaveLength(50);
    expect(main.filter((c) => c === 'OP02-084')).toHaveLength(10);
    expect(build(main)).toThrow(InvalidSetup);
  });

  it('10 copies of Biscuit Warrior in a 50-card deck are legal', () => {
    const main = [...times(10, BISCUIT), ...PURPLE_VANILLA.flatMap((id) => times(4, id))];
    expect(main).toHaveLength(50);
    expect(build(main)).not.toThrow();
  });

  it('even a deck of 50 Biscuit Warriors is legal (any number)', () => {
    expect(build(times(50, BISCUIT))).not.toThrow();
  });

  it('[Blocker]: it is offered as a blocker when the Leader is attacked', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, { characters: [BISCUIT] }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    attack(g, g.find('p2', 'characters', WB.thatch6), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', BISCUIT)]);
  });

  it('a rested Biscuit Warrior cannot block', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, { characters: [{ card: BISCUIT, rested: true }] }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    attack(g, g.find('p2', 'characters', WB.thatch6), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('blocking rests it and redirects the attack: the Leader takes no damage', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, { characters: [BISCUIT] }),
      side(LEAD.luffy, RED, { characters: [WB.thatch6] }),
    );
    const b = g.find('p1', 'characters', BISCUIT);
    attack(g, g.find('p2', 'characters', WB.thatch6), g.leader('p1'));
    g.act({ type: 'block', blocker: b });
    expect(g.card(b).rested).toBe(true);
    g.act({ type: 'endCounter' });
    expect(g.life('p1')).toBe(4);
  });

  it('printed stats: cost 5, power 5000', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, { characters: [BISCUIT] }),
      side(LEAD.luffy, RED),
    );
    const c = g.card(g.find('p1', 'characters', BISCUIT));
    expect(c.cost).toBe(5);
    expect(c.power).toBe(5000);
  });
});
