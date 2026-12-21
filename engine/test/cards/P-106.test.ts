/** P-106 Monkey.D.Luffy. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, expectDecision, none, pick, V } from './helpers.ts';
import { canPick, EGG3, EGG5, endTurn, mk } from './helpers-prestg2.ts';

const ID = 'P-106';
const rested = (card: string) => ({ card, rested: true });
const lifeOf = (n: number, faceUp = false) =>
  Array.from({ length: n }, () => ({ card: V.c1, faceUp }));
const top = (g: ReturnType<typeof mk>) => g.zone('p1', 'life')[0]!;

describe('P-106 Monkey.D.Luffy', () => {
  it('[End of Your Turn]: turns the top Life card face-up to set an {Egghead} Character as active', () => {
    const g = mk({ characters: [ID, rested(EGG5), rested(V.c3)], life: lifeOf(3) });
    endTurn(g);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(top(g).faceUp).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', EGG5))).toBe(true);
    expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false); // not {Egghead}
    pick(g, [g.find('p1', 'characters', EGG5)]);
    expect(g.card(g.find('p1', 'characters', EGG5)).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(true);
  });

  it('"up to 1": the cost is spent even when no Character is set', () => {
    const g = mk({ characters: [ID, rested(EGG5)], life: lifeOf(3) });
    endTurn(g);
    accept(g);
    none(g);
    expect(top(g).faceUp).toBe(true);
    expect(g.card(g.find('p1', 'characters', EGG5)).rested).toBe(true);
  });

  it('"You may": declining turns nothing and sets nothing', () => {
    const g = mk({ characters: [ID, rested(EGG3)], life: lifeOf(3) });
    endTurn(g);
    decline(g);
    expect(top(g).faceUp).toBe(false);
    expect(g.card(g.find('p1', 'characters', EGG3)).rested).toBe(true);
  });

  it('QA-PROMO Q31: not usable when the top Life card is already face-up', () => {
    const g = mk({ characters: [ID, rested(EGG5)], life: lifeOf(3, true) });
    endTurn(g);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.card(g.find('p1', 'characters', EGG5)).rested).toBe(true);
  });

  it('Luffy is {Egghead} himself: he can set himself active', () => {
    const g = mk({ characters: [rested(ID)], life: lifeOf(3) });
    endTurn(g);
    accept(g);
    pick(g, [g.find('p1', 'characters', ID)]);
    expect(g.card(g.find('p1', 'characters', ID)).rested).toBe(false);
  });

  it('[Trigger]: draws 1 and K.O.s up to 1 opposing Character with a cost of 2 or less', () => {
    const g = mk(
      { hand: [], deck: [V.c4, V.c4, V.c4], life: [ID, V.c1] },
      { characters: [V.c2, V.c3], leader: 'ST03-001' },
      { turn: 4, activePlayer: 'p2' },
    );
    // p2 (active) attacks p1's Leader; the Life card with [Trigger] is revealed
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
    if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'hand').map((c) => c.card)).toContain(V.c4);
    const target = g.find('p2', 'characters', V.c2);
    if (g.legal().some((a) => a.type === 'pick')) {
      expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false); // cost 3
      pick(g, [target]);
    }
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
  });
});
