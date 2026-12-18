/** OP08-111 S-Shark. */
import { describe, expect, it } from 'vitest';
import { endCounter, expectDecision, hand, pick } from './helpers.ts';
import { ids, mk, triggerGame, V } from './helpers-op08g4.ts';

const ID = 'OP08-111';
const BLOCKER = 'OP04-077'; // Ideo, a [Blocker] vanilla
const start = (don: number) =>
  mk(
    { characters: [{ card: ID, don }], costArea: { active: 5, rested: 0 } },
    { characters: [BLOCKER] },
  );
const attack = (g: ReturnType<typeof mk>, attacker: string) =>
  g.act({ type: 'attack', attacker, target: g.leader('p2') });
const canBlock = (g: ReturnType<typeof mk>) =>
  g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p2', 'characters', BLOCKER));

describe('OP08-111 S-Shark', () => {
  it('[DON!! x1] [When Attacking]: the opponent cannot activate [Blocker] during this battle', () => {
    const g = start(1);
    attack(g, g.find('p1', 'characters', ID));
    expect(canBlock(g)).toBe(false);
  });

  it('without the DON!! given it does not apply: the [Blocker] can block', () => {
    const g = start(0);
    attack(g, g.find('p1', 'characters', ID));
    expect(canBlock(g)).toBe(true);
  });

  it('only this battle: in the next battle (another attacker) a [Blocker] works again', () => {
    const g = mk(
      { characters: [{ card: ID, don: 1 }, V.c4], costArea: { active: 5, rested: 0 } },
      { characters: [BLOCKER] },
    );
    attack(g, g.find('p1', 'characters', ID));
    g.act({ type: 'block', blocker: null });
    endCounter(g);
    g.act({ type: 'trigger', activate: false });
    attack(g, g.find('p1', 'characters', V.c4));
    expect(canBlock(g)).toBe(true);
  });

  it('[Trigger]: trash 1 card from hand: with 2 or less Life, play this card', () => {
    const g = triggerGame(ID, { hand: [V.c2] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
  });

  it('[Trigger]: with 3 or more Life left the cost is paid but the card is not played', () => {
    const g = triggerGame(ID, { hand: [V.c2], life: [ID, V.c1, V.c1, V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expect(hand(g, 'p1')).toEqual([]);
    expectDecision(g, 'main', 'p2');
  });

  it('[Trigger]: boundary, exactly 2 Life left plays it; an empty hand cannot pay', () => {
    const g = triggerGame(ID, { hand: [V.c2], life: [ID, V.c1, V.c1] });
    g.act({ type: 'trigger', activate: true });
    pick(g, [g.find('p1', 'hand', V.c2)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ID]);
    const h = triggerGame(ID, { hand: [] });
    expect(h.isLegal({ type: 'trigger', activate: true, player: 'p1' })).toBe(false);
  });
});
