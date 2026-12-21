/**
 * P-097 Shanks: "[On Play]/[When Attacking] Your opponent cannot activate [Blocker] during this
 * turn." A restriction on the opponent as a player (P-rest wave G1): a [Blocker] they play later in
 * the turn cannot block either. No QA-PROMO ruling names it.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, type Ability } from '../../src/testing.ts';
import { mk, play, SUPERNOVA_VANILLA, V } from './helpers-st0109g2.ts';
import { finishBattle } from './helpers-w4sb.ts';
import { dec, endCounter, passBlock, payDon, times } from './helpers.ts';
import type { TestGame } from '../fixtures/index.ts';

const ID = 'P-097';
const BEGE = SUPERNOVA_VANILLA; // ST02-004, cost 1, [Blocker]

const attack = (g: TestGame, card: string) =>
  g.act({ type: 'attack', attacker: g.find('p1', 'characters', card), target: g.leader('p2') });
const blockers = (g: TestGame) =>
  g.legal().flatMap((a) => (a.type === 'block' && a.blocker !== null ? [a.blocker] : []));
const bege = (g: TestGame) => g.find('p2', 'characters', BEGE);

describe('P-097 Shanks', () => {
  it('[When Attacking]: the opponent cannot block it, nor a later attack the same turn', () => {
    const g = mk({ characters: [ID, V.c5] }, { characters: [BEGE] });
    attack(g, ID);
    expect(dec(g)).toMatchObject({ kind: 'block', player: 'p2' });
    expect(blockers(g)).toEqual([]);
    finishBattle(g);
    attack(g, V.c5);
    expect(blockers(g)).toEqual([]);
  });

  it('[On Play]: played from hand, no [Blocker] may block for the rest of the turn', () => {
    const g = mk({ characters: [V.c5], hand: [ID] }, { characters: [BEGE] });
    play(g, ID);
    payDon(g);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    attack(g, V.c5);
    expect(blockers(g)).toEqual([]);
  });

  it('control: on the field, before it attacks, the [Blocker] may block another attacker', () => {
    const g = mk({ characters: [ID, V.c5] }, { characters: [BEGE] });
    attack(g, V.c5);
    expect(blockers(g)).toEqual([bege(g)]);
  });

  it('a [Blocker] the opponent plays later in the turn (a [Trigger]) cannot block either', () => {
    const trigger = {
      id: 'trig',
      kind: 'trigger',
      effect: [{ do: { play: { what: { from: 'self', owner: 'you' } } } }],
    } as unknown as Ability;
    const g = mk({ characters: [ID, V.c5] }, { life: times(3, V.c1) });
    g.state = withKeywords(withAbilities(g.state, V.c1, [trigger]), V.c1, ['Blocker']);
    attack(g, ID);
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    const played = g.find('p2', 'characters', V.c1);
    expect(g.card(played).keywords).toContain('Blocker');
    expect(g.card(played).rested).toBe(false);
    attack(g, V.c5);
    expect(dec(g)).toMatchObject({ kind: 'block', player: 'p2' });
    expect(blockers(g)).toEqual([]);
  });

  it('it lasts this turn only: next turn the [Blocker] may block again', () => {
    const g = mk({ characters: [ID, V.c5] }, { characters: [BEGE] });
    attack(g, ID);
    finishBattle(g);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    g.act({ type: 'endTurn' });
    attack(g, V.c5);
    expect(blockers(g)).toEqual([bege(g)]);
  });
});
